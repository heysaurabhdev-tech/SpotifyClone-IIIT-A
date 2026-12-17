
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import ScreenShell from '../../components/ScreenShell';
import SongRow from '../../components/SongRow';

import { Playlist, Song, playlists } from '../../constants/music';
import { theme } from '../../constants/theme';
import { searchTracks, getTrendingTracks } from '../../services/audius';
import { usePlayback } from '../../context/PlaybackContext';

const playlistQueries: Record<string, string> = {
  p2: 'popular electronic dance music',
  p3: 'new trending music',
  p4: 'chill relaxing music',
  p5: 'top hits popular songs',
};

export default function PlaylistDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();

  const playlistId = Array.isArray(params.id)
    ? params.id[0]
    : params.id;

  const playlist: Playlist | undefined = playlists.find(
    (item) => item.id === playlistId
  );

  const { playSong, toggleShuffle } = usePlayback();

  const [tracks, setTracks] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadPlaylist() {
      if (!playlist) {
        setLoading(false);
        setError('Playlist not found.');
        return;
      }

      try {
        const query = playlistQueries[playlist.id] || playlist.title;

        let results = await searchTracks(query);

        if (results.length === 0) {
          results = await getTrendingTracks();
        }

        if (!cancelled) {
          setTracks(results);
          setError(
            results.length === 0
              ? 'No songs found in this playlist.'
              : ''
          );
        }
      } catch {
        if (!cancelled) {
          setError('Could not load songs. Please check your connection.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPlaylist();

    return () => {
      cancelled = true;
    };
  }, [playlistId]);

  const playAll = async () => {
    if (tracks.length === 0) return;

    await playSong(tracks[0], tracks);
    router.push('/player');
  };

  const shuffleAll = async () => {
    if (tracks.length === 0) return;

    const shuffled = [...tracks];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    toggleShuffle();
    await playSong(shuffled[0], shuffled);
    router.push('/player');
  };

  const openSong = async (song: Song) => {
    await playSong(song, tracks);
    router.push('/player');
  };

  if (playlistId === 'p1') {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.green} size="large" />
        <Text style={styles.loadingText}>Opening Liked Songs...</Text>
        <TouchableOpacity onPress={() => router.replace('/liked')}>
          <Text style={styles.backText}>Open Liked Songs</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!playlist) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={55} color={theme.muted} />
        <Text style={styles.emptyTitle}>Playlist not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScreenShell>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={29} color="white" />
          </TouchableOpacity>

          <Text style={styles.topBarTitle}>Playlist</Text>

          <TouchableOpacity onPress={() => router.push('/search')}>
            <Ionicons name="search" size={24} color="white" />
          </TouchableOpacity>
        </View>

        <View style={styles.hero}>
          <Image
            source={{ uri: playlist.image }}
            style={styles.cover}
            resizeMode="cover"
          />

          <Text style={styles.playlistTitle}>{playlist.title}</Text>
          <Text style={styles.description}>{playlist.subtitle}</Text>

          <Text style={styles.creator}>Made for you · Audius Music</Text>

          <Text style={styles.songCount}>
            {loading ? 'Loading songs...' : `${tracks.length} songs`}
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-horizontal" size={25} color={theme.muted} />
          </TouchableOpacity>

          <View style={styles.playActions}>
            <TouchableOpacity
              style={styles.shuffleButton}
              onPress={shuffleAll}
              disabled={loading || tracks.length === 0}
            >
              <Ionicons name="shuffle" size={23} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.playButton,
                (loading || tracks.length === 0) && styles.disabledButton,
              ]}
              onPress={playAll}
              disabled={loading || tracks.length === 0}
            >
              <Ionicons name="play" size={29} color="black" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.trackSection}>
          <Text style={styles.sectionTitle}>Songs</Text>

          {loading && (
            <View style={styles.message}>
              <ActivityIndicator size="large" color={theme.green} />
              <Text style={styles.messageText}>Finding songs for you...</Text>
            </View>
          )}

          {!loading && error !== '' && (
            <View style={styles.message}>
              <Ionicons
                name="cloud-offline-outline"
                size={35}
                color={theme.muted}
              />
              <Text style={styles.messageText}>{error}</Text>
            </View>
          )}

          {!loading &&
            tracks.map((song) => (
              <SongRow
                key={song.id}
                song={song}
                onPress={() => openSong(song)}
              />
            ))}
        </View>

        <View style={{ height: 35 }} />
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 15,
  },
  topBarTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  hero: {
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingTop: 12,
  },
  cover: {
    width: 230,
    height: 230,
    borderRadius: 8,
    backgroundColor: theme.surfaceLight,
  },
  playlistTitle: {
    color: 'white',
    fontSize: 27,
    fontWeight: '900',
    marginTop: 23,
    textAlign: 'center',
  },
  description: {
    color: theme.muted,
    fontSize: 14,
    marginTop: 7,
    textAlign: 'center',
  },
  creator: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 15,
  },
  songCount: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 7,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 27,
    marginBottom: 20,
  },
  moreButton: {
    padding: 8,
  },
  playActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  shuffleButton: {
    width: 43,
    height: 43,
    borderRadius: 25,
    backgroundColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 30,
    backgroundColor: theme.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.45,
  },
  trackSection: {
    paddingHorizontal: 17,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 8,
  },
  message: {
    alignItems: 'center',
    paddingVertical: 35,
  },
  messageText: {
    color: theme.muted,
    textAlign: 'center',
    marginTop: 12,
  },
  center: {
    flex: 1,
    backgroundColor: theme.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  loadingText: {
    color: theme.muted,
    marginTop: 12,
  },
  emptyTitle: {
    color: 'white',
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 15,
  },
  backText: {
    color: theme.green,
    fontWeight: '700',
    marginTop: 20,
  },
});
