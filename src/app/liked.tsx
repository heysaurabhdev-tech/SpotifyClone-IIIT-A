
import React from 'react';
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
import { useRouter } from 'expo-router';

import ScreenShell from '../components/ScreenShell';
import { theme } from '../constants/theme';
import { useLikedSongs } from '../context/LikedSongsContext';
import { usePlayback } from '../context/PlaybackContext';

export default function LikedSongsScreen() {
  const router = useRouter();

  const {
    likedSongs,
    isLoaded,
    toggleLike,
  } = useLikedSongs();

  const { playSong } = usePlayback();

  const openSong = async (index: number) => {
    const song = likedSongs[index];

    await playSong(song, likedSongs);

    router.push({
      pathname: '/player',
      params: { songId: song.id },
    });
  };

  const playAll = async () => {
    if (likedSongs.length === 0) return;

    await playSong(likedSongs[0], likedSongs);

    router.push({
      pathname: '/player',
      params: { songId: likedSongs[0].id },
    });
  };

  return (
    <ScreenShell>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={28} color="white" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Your Library</Text>

          <View style={{ width: 28 }} />
        </View>

        <View style={styles.hero}>
          <View style={styles.cover}>
            <Ionicons name="heart" size={75} color="white" />
          </View>

          <Text style={styles.title}>Liked Songs</Text>

          <Text style={styles.subtitle}>
            {likedSongs.length} {likedSongs.length === 1 ? 'song' : 'songs'}
          </Text>

          <TouchableOpacity
            style={styles.playButton}
            onPress={playAll}
            disabled={likedSongs.length === 0}
          >
            <Ionicons name="play" size={25} color="#000" />
          </TouchableOpacity>
        </View>

        <View style={styles.list}>
          {!isLoaded ? (
            <ActivityIndicator color={theme.green} size="large" />
          ) : likedSongs.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons
                name="heart-outline"
                size={55}
                color={theme.muted}
              />

              <Text style={styles.emptyTitle}>
                Songs you like will appear here
              </Text>

              <Text style={styles.emptyText}>
                Tap the heart beside any song on Home or Search to save it.
              </Text>

              <TouchableOpacity
                style={styles.discoverButton}
                onPress={() => router.push('/search')}
              >
                <Text style={styles.discoverText}>Discover music</Text>
              </TouchableOpacity>
            </View>
          ) : (
            likedSongs.map((song, index) => (
              <View key={song.id} style={styles.songRow}>
                <TouchableOpacity
                  style={styles.songButton}
                  onPress={() => openSong(index)}
                >
                  <Image
                    source={{ uri: song.image }}
                    style={styles.songImage}
                  />

                  <View style={styles.songInfo}>
                    <Text numberOfLines={1} style={styles.songTitle}>
                      {song.title}
                    </Text>

                    <Text numberOfLines={1} style={styles.artist}>
                      {song.artist}
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => toggleLike(song)}
                >
                  <Ionicons name="heart" size={23} color={theme.green} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  headerTitle: {
    color: 'white',
    fontSize: 17,
    fontWeight: '700',
  },
  hero: {
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 25,
  },
  cover: {
    width: 190,
    height: 190,
    backgroundColor: '#4936A5',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    elevation: 10,
  },
  title: {
    color: 'white',
    fontSize: 29,
    fontWeight: '900',
    marginTop: 22,
  },
  subtitle: {
    color: theme.muted,
    fontSize: 13,
    marginTop: 7,
  },
  playButton: {
    width: 58,
    height: 58,
    borderRadius: 35,
    backgroundColor: theme.green,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    marginTop: 18,
    marginRight: 23,
  },
  list: {
    paddingHorizontal: 17,
    paddingTop: 10,
  },
  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
  },
  songButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  songImage: {
    width: 53,
    height: 53,
    borderRadius: 5,
    backgroundColor: theme.surfaceLight,
  },
  songInfo: {
    flex: 1,
    marginLeft: 13,
  },
  songTitle: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  artist: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 5,
  },
  removeButton: {
    padding: 11,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 35,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 17,
  },
  emptyText: {
    color: theme.muted,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 9,
  },
  discoverButton: {
    backgroundColor: 'white',
    borderRadius: 25,
    paddingHorizontal: 23,
    paddingVertical: 11,
    marginTop: 20,
  },
  discoverText: {
    color: '#121212',
    fontWeight: '700',
  },
});
