
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageBackground,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import ScreenShell from '../components/ScreenShell';
import PlaylistCard from '../components/PlaylistCard';

import { playlists, Song } from '../constants/music';
import { theme } from '../constants/theme';

import {
  getTrendingTracks,
  searchTracks,
} from '../services/audius';

import { usePlayback } from '../context/PlaybackContext';

// DISCOVER INDIA COLLECTIONS

const indiaCollections = [
  {
    title: 'Hindi',
    subtitle: 'The sound of Hindi music',
    query: 'hindi',
    icon: '🇮🇳',
    image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=600',
  },
  {
    title: 'Punjabi',
    subtitle: 'Punjabi beats and vibes',
    query: 'punjabi',
    icon: '🎤',
    image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600',
  },
  {
    title: 'Bollywood',
    subtitle: 'Music from Indian cinema',
    query: 'bollywood',
    icon: '🎬',
    image: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=600',
  },
  {
    title: 'Indian Indie',
    subtitle: 'Discover independent artists',
    query: 'indian indie',
    icon: '🎸',
    image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=600',
  },
  {
    title: 'Classical',
    subtitle: 'Timeless Indian melodies',
    query: 'indian classical',
    icon: '🎻',
    image: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=600',
  },
  {
    title: 'Tamil',
    subtitle: 'Explore Tamil sounds',
    query: 'tamil',
    icon: '🎶',
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600',
  },
  {
    title: 'Telugu',
    subtitle: 'Telugu music favourites',
    query: 'telugu',
    icon: '🎧',
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=600',
  },
  {
    title: 'Bengali',
    subtitle: 'Melodies from Bengal',
    query: 'bengali',
    icon: '🎼',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600',
  },
  {
    title: 'Marathi',
    subtitle: 'Discover Marathi music',
    query: 'marathi',
    icon: '🎵',
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600',
  },
  {
    title: 'Bhojpuri',
    subtitle: 'Bhojpuri music and beats',
    query: 'bhojpuri',
    icon: '🥁',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600',
  },
];

// IIITA UNIVERSE COLLECTIONS

const campusCollections = [
  {
    title: 'Campus Beats',
    subtitle: 'Indie sounds for campus life',
    query: 'indian indie',
    icon: '🎓',
    color: '#315C83',
    image: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=600',
  },
  {
    title: 'Midnight Coding',
    subtitle: 'Focus and late-night listening',
    query: 'lofi chill instrumental',
    icon: '🌙',
    color: '#493E72',
    image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=600',
  },
  {
    title: 'Fest Mode',
    subtitle: 'Energy for the next fest',
    query: 'indian electronic dance',
    icon: '⚡',
    color: '#92502D',
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600',
  },
  {
    title: 'Sangam Sessions',
    subtitle: 'Folk and fusion discovery',
    query: 'indian folk fusion',
    icon: '🌊',
    color: '#286B65',
    image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=600',
  },
];

// MUSIC SHELVES

const musicShelves = [
  {
    id: 'biggest-hits',
    title: 'Trending Now',
    subtitle: 'Popular tracks on Audius',
    query: '',
    trending: true,
  },
  {
    id: 'hip-hop',
    title: 'Hip-Hop & Rap',
    subtitle: 'Rap tracks and hip-hop favourites',
    query: 'hip hop rap',
  },
  {
    id: 'dance',
    title: 'Dance Floor Favourites',
    subtitle: 'Beats that keep you moving',
    query: 'dance electronic',
  },
  {
    id: 'pop',
    title: 'Pop Picks',
    subtitle: 'Catchy tracks and pop discoveries',
    query: 'pop music',
  },
  {
    id: 'rock',
    title: 'Rock Anthems',
    subtitle: 'Guitars, energy and great music',
    query: 'rock music',
  },
  {
    id: 'rnb',
    title: 'R&B Grooves',
    subtitle: 'Smooth rhythms and soulful sounds',
    query: 'rnb soul',
  },
  {
    id: 'drum-bass',
    title: 'Drum & Bass',
    subtitle: 'Fast-paced beats and bass',
    query: 'drum and bass',
  },
  {
    id: 'workout',
    title: 'Workout Energy',
    subtitle: 'High-energy tracks for your session',
    query: 'workout electronic music',
  },

  // NEW MUSIC SHELVES

  {
    id: 'acoustic',
    title: 'Acoustic Vibes',
    subtitle: 'Beautiful acoustic and unplugged sounds',
    query: 'acoustic guitar music',
  },
  {
    id: 'romantic',
    title: 'Romantic Hits',
    subtitle: 'Songs for every romantic mood',
    query: 'romantic love songs',
  },
  {
    id: 'feel-good',
    title: 'Feel-Good Music',
    subtitle: 'Positive sounds to brighten your day',
    query: 'feel good happy music',
  },
  {
    id: 'jazz',
    title: 'Jazz & Blues',
    subtitle: 'Smooth jazz and soulful blues',
    query: 'jazz blues music',
  },
  {
    id: 'classical',
    title: 'Classical Favourites',
    subtitle: 'Timeless instrumental masterpieces',
    query: 'classical instrumental music',
  },
  {
    id: 'indie',
    title: 'Indie Discoveries',
    subtitle: 'Fresh sounds from independent artists',
    query: 'indie alternative music',
  },
];

const fallbackQueries: Record<string, string> = {
  'hip-hop': 'rap music',
  dance: 'dance music',
  pop: 'popular music',
  rock: 'alternative rock',
  rnb: 'soul music',
  'drum-bass': 'electronic bass',
  workout: 'edm dance',
  acoustic: 'acoustic songs',
  romantic: 'love songs',
  'feel-good': 'happy upbeat music',
  jazz: 'smooth jazz',
  classical: 'classical piano music',
  indie: 'independent alternative music',
};

type ShelfState = {
  songs: Song[];
  loading: boolean;
  error: boolean;
};

export default function HomeScreen() {
  const router = useRouter();
  const { playSong } = usePlayback();

  const [shelfData, setShelfData] = useState<
    Record<string, ShelfState>
  >({});

  const [refreshing, setRefreshing] = useState(false);

  const isRefreshing = useRef(false);

  // LOAD AND REFRESH MUSIC SHELVES

  const refreshShelves = useCallback(async () => {
    if (isRefreshing.current) {
      return;
    }

    isRefreshing.current = true;
    setRefreshing(true);

    let nextIndex = 0;
    let trendingFallback: Promise<Song[]> | null = null;

    async function loadShelf(
      shelf: (typeof musicShelves)[number]
    ) {
      setShelfData((previous) => ({
        ...previous,
        [shelf.id]: {
          songs: previous[shelf.id]?.songs || [],
          loading: true,
          error: false,
        },
      }));

      try {
        let tracks: Song[] = [];

        try {
          tracks = shelf.trending
            ? await getTrendingTracks()
            : await searchTracks(shelf.query);
        } catch {
          tracks = [];
        }

        if (!shelf.trending && tracks.length < 8) {
          try {
            const fallbackQuery = fallbackQueries[shelf.id];

            if (fallbackQuery) {
              const extraTracks =
                await searchTracks(fallbackQuery);

              tracks = [...tracks, ...extraTracks];
            }
          } catch {
            // Continue to trending fallback.
          }
        }

        if (!shelf.trending && tracks.length < 8) {
          try {
            if (!trendingFallback) {
              trendingFallback = getTrendingTracks();
            }

            const trendingTracks = await trendingFallback;

            tracks = [...tracks, ...trendingTracks];
          } catch {
            // Keep the tracks already found.
          }
        }

        const uniqueTracks = Array.from(
          new Map(
            tracks.map((song) => [song.id, song])
          ).values()
        );

        setShelfData((previous) => ({
          ...previous,
          [shelf.id]: {
            songs: uniqueTracks,
            loading: false,
            error: uniqueTracks.length === 0,
          },
        }));
      } catch {
        setShelfData((previous) => ({
          ...previous,
          [shelf.id]: {
            songs: [],
            loading: false,
            error: true,
          },
        }));
      }
    }

    async function worker() {
      while (nextIndex < musicShelves.length) {
        const shelf = musicShelves[nextIndex];

        nextIndex += 1;

        await loadShelf(shelf);
      }
    }

    try {
      await Promise.all([
        worker(),
        worker(),
        worker(),
      ]);
    } finally {
      isRefreshing.current = false;
      setRefreshing(false);
    }
  }, []);

  // INITIAL LOAD + AUTOMATIC REFRESH EVERY 10 MINUTES

  useEffect(() => {
    refreshShelves();

    const refreshInterval = setInterval(() => {
      refreshShelves();
    }, 10 * 60 * 1000);

    return () => {
      clearInterval(refreshInterval);
    };
  }, [refreshShelves]);

  // PLAYER

  const openPlayer = async (
    song: Song,
    songs: Song[]
  ) => {
    await playSong(song, songs);

    router.push({
      pathname: '/player',
      params: { songId: song.id },
    });
  };

  // PLAYLIST NAVIGATION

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

  // SEARCH NAVIGATION

  const openSearch = (query: string) => {
    router.push({
      pathname: '/search',
      params: { q: query },
    });
  };

  // MUSIC SHELF COMPONENT

  const renderMusicShelf = (
    shelf: (typeof musicShelves)[number]
  ) => {
    const data = shelfData[shelf.id];

    return (
      <View key={shelf.id} style={styles.musicShelf}>
        <View style={styles.sectionHeader}>
          <View style={styles.shelfHeading}>
            <Text style={styles.sectionTitle}>
              {shelf.title}
            </Text>

            <Text style={styles.sectionSubtitle}>
              {shelf.subtitle}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() =>
              openSearch(shelf.query || 'trending')
            }
          >
            <Text style={styles.seeAll}>Show all</Text>
          </TouchableOpacity>
        </View>

        {!data || (data.loading && data.songs.length === 0) ? (
          <View style={styles.shelfLoading}>
            <ActivityIndicator
              color={theme.green}
              size="small"
            />

            <Text style={styles.shelfMessage}>
              Finding music for you...
            </Text>
          </View>
        ) : data.error && data.songs.length === 0 ? (
          <View style={styles.shelfEmpty}>
            <Ionicons
              name="cloud-offline-outline"
              size={23}
              color={theme.muted}
            />

            <Text style={styles.shelfMessage}>
              Couldn't load this shelf.
            </Text>

            <TouchableOpacity
              onPress={() =>
                openSearch(shelf.query || 'trending')
              }
            >
              <Text style={styles.tryAgain}>
                Explore instead
              </Text>
            </TouchableOpacity>
          </View>
        ) : data.songs.length === 0 ? (
          <View style={styles.shelfEmpty}>
            <Text style={styles.shelfMessage}>
              No tracks available right now.
            </Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.musicHorizontal}
          >
            {data.songs.map((song, index) => (
              <TouchableOpacity
                key={`${shelf.id}-${song.id}`}
                style={styles.musicCard}
                activeOpacity={0.8}
                onPress={() =>
                  openPlayer(song, data.songs)
                }
              >
                <View style={styles.musicImageContainer}>
                  <Image
                    source={{ uri: song.image }}
                    style={styles.musicImage}
                  />

                  <View style={styles.cardPlay}>
                    <Ionicons
                      name="play"
                      size={18}
                      color="#000"
                    />
                  </View>

                  {index === 0 && shelf.trending && (
                    <View style={styles.trendingTag}>
                      <Ionicons
                        name="trending-up"
                        size={11}
                        color="#000"
                      />

                      <Text style={styles.trendingTagText}>
                        HOT
                      </Text>
                    </View>
                  )}
                </View>

                <Text
                  numberOfLines={1}
                  style={styles.musicTitle}
                >
                  {song.title}
                </Text>

                <Text
                  numberOfLines={1}
                  style={styles.musicArtist}
                >
                  {song.artist}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
    );
  };

  // HOME SCREEN

  return (
    <ScreenShell>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshShelves}
            tintColor={theme.green}
            colors={[theme.green]}
            progressBackgroundColor="#202020"
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.greeting}>
              Your sound, your campus.
            </Text>

            <Text style={styles.headerSubtitle}>
              Music made for every side of you.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => router.push('/login')}
          >
            <Ionicons
              name="person-circle-outline"
              size={34}
              color="white"
            />
          </TouchableOpacity>
        </View>

        {/* FILTERS */}

        <View style={styles.filters}>
          {['All', 'Music', 'Podcasts'].map(
            (item, index) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.filter,
                  index === 0 && styles.activeFilter,
                ]}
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
            )
          )}
        </View>

        {/* QUICK PLAYLISTS */}

        <View style={styles.quickGrid}>
          {playlists.slice(0, 4).map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.quickCard}
              activeOpacity={0.8}
              onPress={() => openPlaylist(item.id)}
            >
              <Image
                source={{ uri: item.image }}
                style={styles.quickImage}
              />

              <Text
                numberOfLines={2}
                style={styles.quickTitle}
              >
                {item.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* MUSIC DNA */}

        <TouchableOpacity
          style={styles.dnaCard}
          activeOpacity={0.85}
          onPress={() => router.push('/music-dna')}
        >
          <View style={styles.dnaIcon}>
            <Ionicons
              name="finger-print"
              size={31}
              color={theme.green}
            />
          </View>

          <View style={styles.dnaText}>
            <Text style={styles.dnaEyebrow}>
              MADE FROM YOUR LISTENING
            </Text>

            <Text style={styles.dnaTitle}>
              Discover your Music DNA
            </Text>

            <Text style={styles.dnaSubtitle}>
              Your artists. Your tracks. Your story.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={22}
            color="white"
          />
        </TouchableOpacity>

        {/* MADE FOR YOU */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Made for you
          </Text>

          <TouchableOpacity
            onPress={() => router.push('/library')}
          >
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

        {/* DISCOVER INDIA */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Discover India 🇮🇳
            </Text>

            <Text style={styles.sectionSubtitle}>
              Explore sounds across languages and styles.
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.collectionHorizontal}
        >
          {indiaCollections.map((item) => (
            <TouchableOpacity
              key={item.title}
              activeOpacity={0.85}
              style={styles.collectionCard}
              onPress={() => openSearch(item.query)}
            >
              <ImageBackground
                source={{ uri: item.image }}
                style={styles.collectionImage}
                imageStyle={styles.collectionImageStyle}
              >
                <View style={styles.collectionOverlay} />

                <Text style={styles.collectionIcon}>
                  {item.icon}
                </Text>

                <View style={styles.collectionText}>
                  <Text style={styles.collectionTitle}>
                    {item.title}
                  </Text>

                  <Text style={styles.collectionSubtitle}>
                    {item.subtitle}
                  </Text>
                </View>

                <View style={styles.collectionArrow}>
                  <Ionicons
                    name="arrow-up-right"
                    size={17}
                    color="white"
                  />
                </View>
              </ImageBackground>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* IIITA UNIVERSE */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              IIITA Universe 🎓
            </Text>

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
              style={styles.campusCard}
              onPress={() => openSearch(item.query)}
              activeOpacity={0.85}
            >
              <ImageBackground
                source={{ uri: item.image }}
                style={styles.campusImage}
                imageStyle={styles.campusImageStyle}
              >
                <View style={styles.campusOverlay} />

                <Text style={styles.campusIcon}>
                  {item.icon}
                </Text>

                <View style={styles.campusText}>
                  <Text style={styles.campusTitle}>
                    {item.title}
                  </Text>

                  <Text style={styles.campusSubtitle}>
                    {item.subtitle}
                  </Text>
                </View>

                <View style={styles.campusPlay}>
                  <Ionicons
                    name="play"
                    size={17}
                    color="black"
                  />
                </View>
              </ImageBackground>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* DISCOVERY HEADING */}

        <View style={styles.discoveryHeading}>
          <Text style={styles.discoveryEyebrow}>
            YOUR DAILY SOUNDTRACK
          </Text>

          <Text style={styles.discoveryTitle}>
            Discover your next favourite.
          </Text>

          <Text style={styles.discoverySubtitle}>
            Fresh tracks, different moods and endless music.
          </Text>
        </View>

        {/* MUSIC SHELVES */}

        {musicShelves.map(renderMusicShelf)}

        {/* FOOTER */}

        <View style={styles.footer}>
          <Ionicons
            name="musical-notes"
            size={22}
            color={theme.green}
          />

          <Text style={styles.footerText}>
            Made for music lovers at IIITA.
          </Text>

          <Text style={styles.footerHint}>
            Pull down anytime to refresh your music.
          </Text>
        </View>

        <View style={{ height: 25 }} />
      </ScrollView>
    </ScreenShell>
  );
}

// STYLES

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 10,
  },

  header: {
    paddingHorizontal: 18,
    paddingTop: 17,
    paddingBottom: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerText: {
    flex: 1,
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

  profileButton: {
    width: 43,
    height: 43,
    borderRadius: 24,
    backgroundColor: '#252525',
    alignItems: 'center',
    justifyContent: 'center',
  },

  filters: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 9,
    marginBottom: 17,
  },

  filter: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: '#292929',
    borderRadius: 25,
  },

  activeFilter: {
    backgroundColor: theme.green,
  },

  filterText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },

  activeFilterText: {
    color: '#000',
    fontWeight: '800',
  },

  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    justifyContent: 'space-between',
  },

  quickCard: {
    width: '48.5%',
    height: 67,
    backgroundColor: '#292929',
    borderRadius: 7,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 9,
  },

  quickImage: {
    width: 67,
    height: 67,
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
    marginTop: 16,
    backgroundColor: '#202A25',
    borderRadius: 15,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#294D3B',
  },

  dnaIcon: {
    width: 49,
    height: 49,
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
    marginTop: 28,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionTitle: {
    color: 'white',
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.4,
  },

  sectionSubtitle: {
    color: theme.muted,
    fontSize: 11,
    marginTop: 5,
  },

  seeAll: {
    color: '#B3B3B3',
    fontSize: 12,
    fontWeight: '700',
  },

  horizontal: {
    paddingLeft: 18,
    paddingRight: 4,
  },

  collectionHorizontal: {
    paddingLeft: 18,
    paddingRight: 4,
  },

  collectionCard: {
    width: 185,
    height: 145,
    borderRadius: 13,
    overflow: 'hidden',
    marginRight: 12,
    backgroundColor: '#292929',
  },

  collectionImage: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 13,
  },

  collectionImageStyle: {
    borderRadius: 13,
  },

  collectionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.42)',
  },

  collectionIcon: {
    fontSize: 27,
    alignSelf: 'flex-end',
  },

  collectionText: {
    paddingRight: 20,
  },

  collectionTitle: {
    color: 'white',
    fontSize: 17,
    fontWeight: '900',
  },

  collectionSubtitle: {
    color: '#FFFFFFDD',
    fontSize: 10,
    marginTop: 4,
  },

  collectionArrow: {
    position: 'absolute',
    right: 11,
    bottom: 11,
  },

  campusCard: {
    width: 205,
    height: 145,
    borderRadius: 13,
    overflow: 'hidden',
    marginRight: 11,
    backgroundColor: '#292929',
  },

  campusImage: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 15,
  },

  campusImageStyle: {
    borderRadius: 13,
  },

  campusOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.48)',
  },

  campusIcon: {
    fontSize: 32,
    alignSelf: 'flex-end',
  },

  campusText: {
    paddingRight: 35,
  },

  campusTitle: {
    color: 'white',
    fontSize: 17,
    fontWeight: '900',
  },

  campusSubtitle: {
    color: '#FFFFFFDD',
    fontSize: 11,
    marginTop: 5,
  },

  campusPlay: {
    position: 'absolute',
    right: 13,
    bottom: 13,
    width: 35,
    height: 35,
    borderRadius: 20,
    backgroundColor: theme.green,
    alignItems: 'center',
    justifyContent: 'center',
  },

  discoveryHeading: {
    marginTop: 35,
    marginHorizontal: 18,
    marginBottom: 2,
    padding: 18,
    borderRadius: 14,
    backgroundColor: '#202A25',
    borderWidth: 1,
    borderColor: '#294D3B',
  },

  discoveryEyebrow: {
    color: theme.green,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  discoveryTitle: {
    color: 'white',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 8,
    letterSpacing: -0.5,
  },

  discoverySubtitle: {
    color: '#B4BDB7',
    fontSize: 11,
    marginTop: 6,
    lineHeight: 17,
  },

  musicShelf: {
    marginBottom: 5,
  },

  shelfHeading: {
    flex: 1,
    paddingRight: 8,
  },

  musicHorizontal: {
    paddingLeft: 18,
    paddingRight: 4,
  },

  musicCard: {
    width: 148,
    marginRight: 14,
  },

  musicImageContainer: {
    width: 148,
    height: 148,
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: '#292929',
    marginBottom: 9,
  },

  musicImage: {
    width: '100%',
    height: '100%',
  },

  cardPlay: {
    position: 'absolute',
    right: 9,
    bottom: 9,
    width: 37,
    height: 37,
    borderRadius: 22,
    backgroundColor: theme.green,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },

  trendingTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 5,
    backgroundColor: theme.green,
  },

  trendingTagText: {
    color: '#000',
    fontSize: 9,
    fontWeight: '900',
  },

  musicTitle: {
    color: 'white',
    fontSize: 13,
    fontWeight: '800',
  },

  musicArtist: {
    color: theme.muted,
    fontSize: 11,
    marginTop: 5,
  },

  shelfLoading: {
    height: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  shelfEmpty: {
    minHeight: 90,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },

  shelfMessage: {
    color: theme.muted,
    fontSize: 11,
    marginTop: 7,
    textAlign: 'center',
  },

  tryAgain: {
    color: theme.green,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
  },

  footer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 38,
    gap: 8,
  },

  footerText: {
    color: theme.muted,
    fontSize: 11,
  },

  footerHint: {
    color: '#777777',
    fontSize: 10,
  },
});
