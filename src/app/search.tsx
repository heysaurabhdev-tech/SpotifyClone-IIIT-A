
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Image,
  Linking,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

import ScreenShell from '../components/ScreenShell';
import SongRow from '../components/SongRow';
import { Song } from '../constants/music';
import { theme } from '../constants/theme';
import { searchTracks } from '../services/audius';
import {
  searchYouTubeMusic,
  YouTubeMusicResult,
} from '../services/youtube';
import { usePlayback } from '../context/PlaybackContext';

const categories = [
  { title: 'Hindi', color: '#8D67AB', query: 'hindi' },
  { title: 'Punjabi', color: '#BA5D07', query: 'punjabi' },
  { title: 'Bollywood', color: '#A83C55', query: 'bollywood' },
  { title: 'Indian Indie', color: '#006450', query: 'indian indie' },
  { title: 'Classical', color: '#477D95', query: 'indian classical' },
  { title: 'Tamil', color: '#9A633E', query: 'tamil' },
  { title: 'Telugu', color: '#557A4A', query: 'telugu' },
  { title: 'Bengali', color: '#8A557C', query: 'bengali' },
  { title: 'Marathi', color: '#A14E3C', query: 'marathi' },
  { title: 'Bhojpuri', color: '#477D95', query: 'bhojpuri' },
  { title: 'Hip-Hop', color: '#503750', query: 'hip hop' },
  { title: 'Lofi', color: '#777777', query: 'lofi' },
  { title: 'Party', color: '#AF2896', query: 'party' },
  { title: 'Rock', color: '#E61E32', query: 'rock' },
];

const campusCategories = [
  { title: 'Campus Beats', query: 'indian indie', color: '#315C83' },
  { title: 'Midnight Coding', query: 'lofi chill instrumental', color: '#493E72' },
  { title: 'Fest Mode', query: 'indian electronic dance', color: '#92502D' },
  { title: 'Sangam Sessions', query: 'indian folk fusion', color: '#286B65' },
];

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const { playSong } = usePlayback();

  const [query, setQuery] = useState('');
  const [audiusResults, setAudiusResults] = useState<Song[]>([]);
  const [youtubeResults, setYoutubeResults] = useState<YouTubeMusicResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (params.q) {
      setQuery(Array.isArray(params.q) ? params.q[0] : params.q);
    }
  }, [params.q]);

  useEffect(() => {
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      setAudiusResults([]);
      setYoutubeResults([]);
      setErrors([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setLoading(true);
      setErrors([]);

      const [audius, youtube] = await Promise.allSettled([
        searchTracks(cleanQuery),
        searchYouTubeMusic(cleanQuery),
      ]);

      if (cancelled) return;

      if (audius.status === 'fulfilled') {
        setAudiusResults(audius.value);
      } else {
        setAudiusResults([]);
        setErrors(previous => [...previous, 'Audius search unavailable.']);
      }

      if (youtube.status === 'fulfilled') {
        setYoutubeResults(youtube.value);
      } else {
        setYoutubeResults([]);
        setErrors(previous => [
          ...previous,
          'YouTube search unavailable. Check your API key and quota.',
        ]);
      }

      setLoading(false);
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const openPlayer = async (song: Song) => {
    await playSong(song, audiusResults);

    router.push({
      pathname: '/player',
      params: { songId: song.id },
    });
  };

  const openYouTube = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      console.log('Could not open YouTube video');
    }
  };

  const renderSectionTitle = (title: string, count: number) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.count}>{count}</Text>
    </View>
  );

  return (
    <ScreenShell>
      <StatusBar barStyle="light-content" />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Search</Text>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={22} color="#121212" />

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Songs, artists, Indian music..."
            placeholderTextColor="#555"
            style={styles.input}
            returnKeyType="search"
            autoCorrect={false}
          />

          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={20} color="#555" />
            </TouchableOpacity>
          )}
        </View>

        {query.trim().length > 0 ? (
          <View style={styles.results}>
            {loading && (
              <View style={styles.message}>
                <ActivityIndicator color={theme.green} size="large" />
                <Text style={styles.messageText}>
                  Searching Audius and YouTube...
                </Text>
              </View>
            )}

            {!loading && (
              <>
                {errors.map((error, index) => (
                  <Text key={index} style={styles.warning}>
                    {error}
                  </Text>
                ))}

                {renderSectionTitle(
                  'Play in this app · Audius',
                  audiusResults.length
                )}

                {audiusResults.length > 0 ? (
                  audiusResults.map(song => (
                    <SongRow
                      key={song.id}
                      song={song}
                      onPress={() => openPlayer(song)}
                    />
                  ))
                ) : (
                  <Text style={styles.emptyText}>
                    No playable Audius tracks found.
                  </Text>
                )}

                {renderSectionTitle(
                  'YouTube Music videos',
                  youtubeResults.length
                )}

                {youtubeResults.map(video => (
                  <TouchableOpacity
                    key={video.id}
                    style={styles.mediaRow}
                    activeOpacity={0.8}
                    onPress={() => openYouTube(video.videoUrl)}
                  >
                    <Image
                      source={{ uri: video.thumbnail }}
                      style={styles.thumbnail}
                    />

                    <View style={styles.mediaInfo}>
                      <Text style={styles.mediaTitle} numberOfLines={2}>
                        {video.title}
                      </Text>
                      <Text style={styles.mediaArtist} numberOfLines={1}>
                        {video.artist}
                      </Text>
                      <Text style={styles.provider}>
                        YOUTUBE · OPEN VIDEO
                      </Text>
                    </View>

                    <Ionicons
                      name="logo-youtube"
                      size={25}
                      color="#FF3333"
                    />
                  </TouchableOpacity>
                ))}

                {audiusResults.length === 0 &&
                  youtubeResults.length === 0 && (
                    <Text style={styles.emptyText}>
                      No results found. Try another search.
                    </Text>
                  )}
              </>
            )}
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>
              Discover Indian music 🇮🇳
            </Text>

            <View style={styles.grid}>
              {categories.map(category => (
                <TouchableOpacity
                  key={category.title}
                  style={[
                    styles.category,
                    { backgroundColor: category.color },
                  ]}
                  activeOpacity={0.8}
                  onPress={() => setQuery(category.query)}
                >
                  <Text style={styles.categoryTitle}>
                    {category.title}
                  </Text>

                  <View style={styles.decor}>
                    <Ionicons
                      name="musical-notes"
                      size={48}
                      color="#FFFFFF"
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>IIITA Universe 🎓</Text>

            <View style={styles.campusGrid}>
              {campusCategories.map(category => (
                <TouchableOpacity
                  key={category.title}
                  style={[
                    styles.campusCategory,
                    { backgroundColor: category.color },
                  ]}
                  onPress={() => setQuery(category.query)}
                  activeOpacity={0.85}
                >
                  <Ionicons name="headset" size={24} color="white" />
                  <Text style={styles.campusTitle}>
                    {category.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.note}>
              Search music across Audius and YouTube. Playback depends
              on the provider.
            </Text>
          </>
        )}

        <View style={{ height: 25 }} />
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heading: {
    color: 'white',
    fontSize: 29,
    fontWeight: '800',
    marginHorizontal: 18,
    marginTop: 17,
    marginBottom: 20,
  },
  searchBox: {
    backgroundColor: 'white',
    height: 49,
    borderRadius: 6,
    marginHorizontal: 17,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 27,
  },
  input: {
    flex: 1,
    color: '#121212',
    fontSize: 15,
    marginLeft: 10,
    paddingVertical: 0,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 15,
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 13,
    marginBottom: 12,
  },
  count: {
    color: theme.muted,
    fontSize: 12,
  },
  grid: {
    paddingHorizontal: 17,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  category: {
    width: '48.5%',
    height: 100,
    borderRadius: 7,
    marginBottom: 12,
    padding: 12,
    overflow: 'hidden',
  },
  categoryTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '800',
    maxWidth: '80%',
  },
  decor: {
    position: 'absolute',
    right: 7,
    bottom: 5,
    transform: [{ rotate: '-20deg' }],
    opacity: 0.8,
  },
  results: {
    paddingHorizontal: 17,
  },
  message: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  messageText: {
    color: theme.muted,
    marginTop: 12,
    textAlign: 'center',
  },
  emptyText: {
    color: theme.muted,
    fontSize: 13,
    marginBottom: 15,
  },
  warning: {
    color: '#E6B85C',
    fontSize: 12,
    marginBottom: 7,
  },
  mediaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    minHeight: 78,
  },
  thumbnail: {
    width: 62,
    height: 62,
    borderRadius: 5,
    backgroundColor: '#282828',
  },
  mediaInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  mediaTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  mediaArtist: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 4,
  },
  provider: {
    color: theme.green,
    fontSize: 9,
    fontWeight: '800',
    marginTop: 5,
    letterSpacing: 0.5,
  },
  campusGrid: {
    paddingHorizontal: 17,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  campusCategory: {
    width: '48.5%',
    minHeight: 85,
    borderRadius: 9,
    marginBottom: 11,
    padding: 13,
    justifyContent: 'space-between',
  },
  campusTitle: {
    color: 'white',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 10,
  },
  note: {
    color: theme.muted,
    fontSize: 11,
    lineHeight: 17,
    marginHorizontal: 18,
    marginTop: 8,
  },
});
