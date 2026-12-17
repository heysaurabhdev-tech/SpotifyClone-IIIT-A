
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import ScreenShell from '../components/ScreenShell';
import PlaylistCard from '../components/PlaylistCard';
import SongRow from '../components/SongRow';

import { playlists, Song } from '../constants/music';
import { theme } from '../constants/theme';
import { getTrendingTracks } from '../services/audius';
import { usePlayback } from '../context/PlaybackContext';

const indiaCollections = [
  { title: 'Hindi', subtitle: 'Hindi music discovery', query: 'hindi', color: '#A83C55', icon: '🇮🇳' },
  { title: 'Punjabi', subtitle: 'Punjabi sounds', query: 'punjabi', color: '#B76B22', icon: '🎤' },
  { title: 'Bollywood', subtitle: 'Indian film music', query: 'bollywood', color: '#8D67AB', icon: '🎬' },
  { title: 'Indian Indie', subtitle: 'Independent artists', query: 'indian indie', color: '#267A69', icon: '🎸' },
  { title: 'Classical', subtitle: 'Classical and instrumental', query: 'indian classical', color: '#586D9B', icon: '🎻' },
  { title: 'Tamil', subtitle: 'Tamil music discovery', query: 'tamil', color: '#9A633E', icon: '🎶' },
  { title: 'Telugu', subtitle: 'Telugu music discovery', query: 'telugu', color: '#557A4A', icon: '🎧' },
  { title: 'Bengali', subtitle: 'Bengali music discovery', query: 'bengali', color: '#8A557C', icon: '🎼' },
  { title: 'Marathi', subtitle: 'Marathi music discovery', query: 'marathi', color: '#A14E3C', icon: '🎵' },
  { title: 'Bhojpuri', subtitle: 'Bhojpuri music discovery', query: 'bhojpuri', color: '#477D95', icon: '🥁' },
];

const campusCollections = [
  {
    title: 'Campus Beats',
    subtitle: 'Indie sounds for campus life',
    query: 'indian indie',
    icon: '🎓',
    color: '#315C83',
  },
  {
    title: 'Midnight Coding',
    subtitle: 'Focus and late-night listening',
    query: 'lofi chill instrumental',
    icon: '🌙',
    color: '#493E72',
  },
  {
    title: 'Fest Mode',
    subtitle: 'Energy for the next fest',
    query: 'indian electronic dance',
    icon: '⚡',
    color: '#92502D',
  },
  {
    title: 'Sangam Sessions',
    subtitle: 'Folk and fusion discovery',
    query: 'indian folk fusion',
    icon: '🌊',
    color: '#286B65',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { playSong } = usePlayback();

  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadMusic() {
      try {
        const tracks = await getTrendingTracks();

        if (!cancelled) {
          setSongs(tracks);
          setError('');
        }
      } catch {
        if (!cancelled) {
          setError('Could not load trending music. Check your connection.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMusic();

    return () => {
      cancelled = true;
    };
  }, []);

  const openPlayer = async (song: Song) => {
    await playSong(song, songs);

    router.push({
      pathname: '/player',
      params: { songId: song.id },
    });
  };

  const openPlaylist = (id: string) => {
    if (id === 'p1') {
      router.push('/liked');
      return;
    }

    router.push({
      pathname: '/playlist/[id]',
      params: { id },
    });
  };

  const openSearch = (query: string) => {
    router.push({
      pathname: '/search',
      params: { q: query },
    });
  };

  return (
    <ScreenShell>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Your sound, your campus.</Text>
            <Text style={styles.headerSubtitle}>
              Music made for every side of you.
            </Text>
          </View>

          <TouchableOpacity onPress={() => router.push('/login')}>
            <Ionicons name="person-circle-outline" size={31} color="white" />
          </TouchableOpacity>
        </View>

        <View style={styles.filters}>
          {['All', 'Music', 'Podcasts'].map((item, index) => (
            <TouchableOpacity
              key={item}
              style={[styles.filter, index === 0 && styles.activeFilter]}
            >
              <Text
                style={[
                  styles.filterText,
                  index === 0 && styles.activeFilterText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.quickGrid}>
          {playlists.slice(0, 4).map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.quickCard}
              activeOpacity={0.8}
              onPress={() => openPlaylist(item.id)}
            >
              <Image source={{ uri: item.image }} style={styles.quickImage} />
              <Text numberOfLines={2} style={styles.quickTitle}>
                {item.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.dnaCard}
          activeOpacity={0.85}
          onPress={() => router.push('/music-dna')}
        >
          <View style={styles.dnaIcon}>
            <Ionicons name="finger-print" size={31} color={theme.green} />
          </View>

          <View style={styles.dnaText}>
            <Text style={styles.dnaEyebrow}>MADE FROM YOUR LISTENING</Text>
            <Text style={styles.dnaTitle}>Discover your Music DNA</Text>
            <Text style={styles.dnaSubtitle}>
              Your artists. Your tracks. Your story.
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={22} color="white" />
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Made for you</Text>

          <TouchableOpacity onPress={() => router.push('/library')}>
            <Text style={styles.seeAll}>Show all</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontal}
        >
          {playlists
            .filter((item) => item.id !== 'p1')
            .map((item) => (
              <PlaylistCard
                key={item.id}
                item={item}
                onPress={() => openPlaylist(item.id)}
              />
            ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Discover India 🇮🇳</Text>
            <Text style={styles.sectionSubtitle}>
              Explore sounds across languages and styles.
            </Text>
          </View>
        </View>

        <View style={styles.collectionGrid}>
          {indiaCollections.map((item) => (
            <TouchableOpacity
              key={item.title}
              style={[styles.collectionCard, { backgroundColor: item.color }]}
              onPress={() => openSearch(item.query)}
              activeOpacity={0.85}
            >
              <Text style={styles.collectionIcon}>{item.icon}</Text>
              <Text style={styles.collectionTitle}>{item.title}</Text>
              <Text style={styles.collectionSubtitle}>
                {item.subtitle}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>IIITA Universe 🎓</Text>
            <Text style={styles.sectionSubtitle}>
              A musical tribute to campus life at IIIT Allahabad.
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontal}
        >
          {campusCollections.map((item) => (
            <TouchableOpacity
              key={item.title}
              style={[styles.campusCard, { backgroundColor: item.color }]}
              onPress={() => openSearch(item.query)}
              activeOpacity={0.85}
            >
              <Text style={styles.campusIcon}>{item.icon}</Text>
              <Text style={styles.campusTitle}>{item.title}</Text>
              <Text style={styles.campusSubtitle}>
                {item.subtitle}
              </Text>
              <View style={styles.campusPlay}>
                <Ionicons name="play" size={17} color="black" />
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Trending music</Text>

          <TouchableOpacity onPress={() => router.push('/search')}>
            <Text style={styles.seeAll}>Search</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.songList}>
          {loading && (
            <View style={styles.message}>
              <ActivityIndicator color={theme.green} size="large" />
              <Text style={styles.messageText}>
                Loading trending music...
              </Text>
            </View>
          )}

          {!loading && error !== '' && (
            <Text style={styles.messageText}>{error}</Text>
          )}

          {!loading && error === '' && songs.length === 0 && (
            <Text style={styles.messageText}>
              No trending tracks available right now.
            </Text>
          )}

          {!loading &&
            songs.map((song) => (
              <SongRow
                key={song.id}
                song={song}
                onPress={() => openPlayer(song)}
              />
            ))}
        </View>

        <View style={{ height: 25 }} />
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 18,
    paddingTop: 15,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    color: 'white',
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 5,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 9,
    marginBottom: 17,
  },
  filter: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#292929',
    borderRadius: 25,
  },
  activeFilter: {
    backgroundColor: theme.green,
  },
  filterText: {
    color: 'white',
    fontSize: 13,
  },
  activeFilterText: {
    color: '#000',
    fontWeight: '700',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    justifyContent: 'space-between',
  },
  quickCard: {
    width: '48.5%',
    height: 64,
    backgroundColor: '#303030',
    borderRadius: 5,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickImage: {
    width: 64,
    height: 64,
  },
  quickTitle: {
    flex: 1,
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 9,
  },
  dnaCard: {
    marginHorizontal: 17,
    marginTop: 17,
    backgroundColor: '#202A25',
    borderRadius: 13,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dnaIcon: {
    width: 48,
    height: 48,
    borderRadius: 25,
    backgroundColor: '#183D2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dnaText: {
    flex: 1,
    marginLeft: 12,
  },
  dnaEyebrow: {
    color: theme.green,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  dnaTitle: {
    color: 'white',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
  },
  dnaSubtitle: {
    color: '#B4BDB7',
    fontSize: 11,
    marginTop: 4,
  },
  sectionHeader: {
    paddingHorizontal: 18,
    marginTop: 27,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: 'white',
    fontSize: 21,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: theme.muted,
    fontSize: 11,
    marginTop: 5,
  },
  seeAll: {
    color: '#B3B3B3',
    fontSize: 12,
    fontWeight: '600',
  },
  horizontal: {
    paddingLeft: 18,
    paddingRight: 4,
  },
  collectionGrid: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  collectionCard: {
    width: '48.5%',
    height: 105,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    justifyContent: 'flex-end',
  },
  collectionIcon: {
    position: 'absolute',
    right: 11,
    top: 10,
    fontSize: 27,
  },
  collectionTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '900',
  },
  collectionSubtitle: {
    color: '#FFFFFFCC',
    fontSize: 10,
    marginTop: 4,
  },
  campusCard: {
    width: 205,
    height: 145,
    borderRadius: 12,
    padding: 15,
    marginRight: 11,
    justifyContent: 'flex-end',
  },
  campusIcon: {
    position: 'absolute',
    top: 12,
    right: 13,
    fontSize: 31,
  },
  campusTitle: {
    color: 'white',
    fontSize: 17,
    fontWeight: '900',
  },
  campusSubtitle: {
    color: '#FFFFFFCC',
    fontSize: 11,
    marginTop: 5,
    maxWidth: 145,
  },
  campusPlay: {
    position: 'absolute',
    right: 13,
    bottom: 13,
    width: 34,
    height: 34,
    borderRadius: 20,
    backgroundColor: theme.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  songList: {
    paddingHorizontal: 17,
  },
  message: {
    alignItems: 'center',
    paddingVertical: 25,
  },
  messageText: {
    color: theme.muted,
    textAlign: 'center',
    marginTop: 12,
    marginHorizontal: 18,
  },
});
