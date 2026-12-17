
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
  ImageBackground,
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
  { title: 'Made For You', color: '#8D67AB', query: 'music mix', image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500' },
  { title: 'New Releases', color: '#BA5D07', query: 'new music', image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500' },
  { title: 'Hindi', color: '#A83C55', query: 'hindi songs', image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500' },
  { title: 'Punjabi', color: '#006450', query: 'punjabi songs', image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500' },
  { title: 'Bollywood', color: '#9A633E', query: 'bollywood songs', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500' },
  { title: 'Indian Indie', color: '#477D95', query: 'indian indie music', image: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=500' },
  { title: 'Pop', color: '#557A4A', query: 'pop music', image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=500' },
  { title: 'Hip-Hop', color: '#503750', query: 'hip hop music', image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500' },
  { title: 'Dance & Electronic', color: '#AF2896', query: 'electronic dance music', image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=500' },
  { title: 'Rock', color: '#E61E32', query: 'rock music', image: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=500' },
  { title: 'Tamil', color: '#8A557C', query: 'tamil songs', image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500' },
  { title: 'Lofi', color: '#777777', query: 'lofi chill music', image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=500' },
  { title: 'R&B', color: '#6D426D', query: 'rnb soul music', image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500' },
  { title: 'Jazz', color: '#385B70', query: 'jazz music', image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=500' },
  { title: 'Workout', color: '#B94B32', query: 'workout motivation music', image: 'https://images.unsplash.com/photo-1534258936925-c58bed479fcb?w=500' },
  { title: 'Chill', color: '#426C82', query: 'chill music', image: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=500' },
  { title: 'Focus', color: '#536B54', query: 'focus instrumental music', image: 'https://images.unsplash.com/photo-1497250681960-ef046c08a56e?w=500' },
  { title: 'Devotional', color: '#A66A36', query: 'indian devotional music', image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500' },
  { title: 'Retro', color: '#8B5944', query: 'retro classic songs', image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500' },
  { title: 'Instrumental', color: '#456B76', query: 'instrumental music', image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500' },
];

const campusCategories = [
  {
    title: 'Campus Beats',
    subtitle: 'The sound of campus',
    query: 'indian indie',
    color: '#315C83',
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=700',
  },
  {
    title: 'Midnight Coding',
    subtitle: 'Code with the perfect vibe',
    query: 'lofi chill instrumental',
    color: '#493E72',
    image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=700',
  },
  {
    title: 'Fest Mode',
    subtitle: 'Turn up the energy',
    query: 'indian electronic dance',
    color: '#92502D',
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=700',
  },
  {
    title: 'Sangam Sessions',
    subtitle: 'Music, culture and memories',
    query: 'indian folk fusion',
    color: '#286B65',
    image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=700',
  },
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
          <Ionicons name="search" size={23} color="#121212" />

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="What do you want to play?"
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
            <Text style={styles.browseHeading}>Browse all</Text>

            <View style={styles.grid}>
              {categories.map(category => (
                <TouchableOpacity
                  key={category.title}
                  style={[
                    styles.category,
                    { backgroundColor: category.color },
                  ]}
                  activeOpacity={0.85}
                  onPress={() => setQuery(category.query)}
                >
                  <Text style={styles.categoryTitle}>
                    {category.title}
                  </Text>

                  <Image
                    source={{ uri: category.image }}
                    style={styles.categoryImage}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>IIITA Universe 🎓</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.campusScroll}
            >
              {campusCategories.map(category => (
                <TouchableOpacity
                  key={category.title}
                  style={[
                    styles.campusCard,
                    { backgroundColor: category.color },
                  ]}
                  onPress={() => setQuery(category.query)}
                  activeOpacity={0.85}
                >
                  <ImageBackground
                    source={{ uri: category.image }}
                    style={styles.campusImageBackground}
                    imageStyle={styles.campusImageStyle}
                    resizeMode="cover"
                  >
                    <View style={styles.campusOverlay} />

                    <View style={styles.campusTextContainer}>
                      <Text style={styles.campusSubtitle}>
                        {category.subtitle}
                      </Text>

                      <Text style={styles.campusTitle}>
                        {category.title}
                      </Text>
                    </View>

                    <View style={styles.campusPlayBackground}>
                      <Ionicons
                        name="play"
                        size={19}
                        color="#121212"
                      />
                    </View>
                  </ImageBackground>
                </TouchableOpacity>
              ))}
            </ScrollView>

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
    fontSize: 30,
    fontWeight: '800',
    marginHorizontal: 18,
    marginTop: 17,
    marginBottom: 20,
  },
  searchBox: {
    backgroundColor: 'white',
    height: 53,
    borderRadius: 8,
    marginHorizontal: 17,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  input: {
    flex: 1,
    color: '#121212',
    fontSize: 15,
    marginLeft: 11,
    paddingVertical: 0,
  },
  browseHeading: {
    color: 'white',
    fontSize: 21,
    fontWeight: '800',
    marginHorizontal: 18,
    marginBottom: 15,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 15,
    marginTop: 20,
    marginHorizontal: 18,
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
    height: 116,
    borderRadius: 9,
    marginBottom: 12,
    padding: 13,
    overflow: 'hidden',
  },
  categoryTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '800',
    maxWidth: '85%',
    zIndex: 2,
  },
  categoryImage: {
    width: 88,
    height: 88,
    position: 'absolute',
    right: -5,
    bottom: -8,
    borderRadius: 8,
    transform: [{ rotate: '22deg' }],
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
  campusScroll: {
    paddingHorizontal: 17,
    paddingBottom: 8,
    gap: 13,
  },
  campusCard: {
    width: 260,
    height: 155,
    borderRadius: 12,
    overflow: 'hidden',
  },
  campusImageBackground: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  campusImageStyle: {
    borderRadius: 12,
  },
  campusOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },
  campusTextContainer: {
    padding: 15,
    zIndex: 2,
    paddingRight: 55,
  },
  campusSubtitle: {
    color: '#E0E0E0',
    fontSize: 11,
    marginBottom: 5,
  },
  campusTitle: {
    color: 'white',
    fontSize: 19,
    fontWeight: '800',
  },
  campusPlayBackground: {
    position: 'absolute',
    right: 13,
    bottom: 13,
    width: 38,
    height: 38,
    borderRadius: 25,
    backgroundColor: '#1ED760',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
  },
  note: {
    color: theme.muted,
    fontSize: 11,
    lineHeight: 17,
    marginHorizontal: 18,
    marginTop: 15,
  },
});
