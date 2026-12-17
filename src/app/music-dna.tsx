
import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import ScreenShell from '../components/ScreenShell';
import { theme } from '../constants/theme';
import { useListeningHistory } from '../context/ListeningHistoryContext';

export default function MusicDNAScreen() {
  const router = useRouter();
  const { events, isLoaded, clearHistory } = useListeningHistory();

  const stats = useMemo(() => {
    const artistCounts: Record<string, number> = {};
    const trackCounts: Record<string, {
      song: typeof events[number]['song'];
      count: number;
    }> = {};

    events.forEach((event) => {
      const artist = event.song.artist || 'Unknown Artist';

      artistCounts[artist] = (artistCounts[artist] || 0) + 1;

      const id = event.song.id;

      if (!trackCounts[id]) {
        trackCounts[id] = {
          song: event.song,
          count: 0,
        };
      }

      trackCounts[id].count += 1;
    });

    const topArtists = Object.entries(artistCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const topTracks = Object.values(trackCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const recentTracks: typeof events[number]['song'][] = [];
    const seen = new Set<string>();

    events.forEach((event) => {
      if (!seen.has(event.song.id)) {
        seen.add(event.song.id);
        recentTracks.push(event.song);
      }
    });

    return {
      totalPlays: events.length,
      uniqueTracks: Object.keys(trackCounts).length,
      uniqueArtists: Object.keys(artistCounts).length,
      topArtists,
      topTracks,
      recentTracks: recentTracks.slice(0, 6),
    };
  }, [events]);

  return (
    <ScreenShell>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={25} color="white" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>YOUR MUSIC DNA</Text>

          <View style={{ width: 25 }} />
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>YOUR SOUND. YOUR STORY.</Text>
          <Text style={styles.title}>Music DNA</Text>
          <Text style={styles.subtitle}>
            A snapshot of the music you've played on this device.
          </Text>
        </View>

        {!isLoaded ? (
          <Text style={styles.message}>Loading your listening history...</Text>
        ) : events.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons
              name="musical-notes"
              size={48}
              color={theme.green}
            />

            <Text style={styles.emptyTitle}>
              Your story starts here.
            </Text>

            <Text style={styles.emptyText}>
              Play some music and your listening history, favourite artists
              and most-played tracks will appear here.
            </Text>

            <TouchableOpacity
              style={styles.discoverButton}
              onPress={() => router.push('/search')}
            >
              <Text style={styles.discoverButtonText}>
                Discover music
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {stats.totalPlays}
                </Text>
                <Text style={styles.statLabel}>Total plays</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {stats.uniqueTracks}
                </Text>
                <Text style={styles.statLabel}>Unique tracks</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {stats.uniqueArtists}
                </Text>
                <Text style={styles.statLabel}>Artists explored</Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your top artists</Text>

              {stats.topArtists.map(([artist, count], index) => (
                <View key={artist} style={styles.artistRow}>
                  <Text style={styles.rank}>{index + 1}</Text>

                  <View style={styles.artistInfo}>
                    <Text style={styles.artistName}>{artist}</Text>
                    <Text style={styles.artistPlays}>
                      {count} {count === 1 ? 'play' : 'plays'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Most played tracks</Text>

              {stats.topTracks.map((item, index) => (
                <View key={item.song.id} style={styles.trackRow}>
                  <Text style={styles.rank}>{index + 1}</Text>

                  <Image
                    source={{ uri: item.song.image }}
                    style={styles.trackImage}
                  />

                  <View style={styles.trackInfo}>
                    <Text numberOfLines={1} style={styles.trackTitle}>
                      {item.song.title}
                    </Text>

                    <Text numberOfLines={1} style={styles.trackArtist}>
                      {item.song.artist}
                    </Text>
                  </View>

                  <Text style={styles.playCount}>
                    {item.count}×
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recently played</Text>

              {stats.recentTracks.map((song) => (
                <View key={song.id} style={styles.trackRow}>
                  <Image
                    source={{ uri: song.image }}
                    style={styles.trackImage}
                  />

                  <View style={styles.trackInfo}>
                    <Text numberOfLines={1} style={styles.trackTitle}>
                      {song.title}
                    </Text>

                    <Text numberOfLines={1} style={styles.trackArtist}>
                      {song.artist}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={styles.clearButton}
              onPress={clearHistory}
            >
              <Text style={styles.clearButtonText}>
                Clear listening history
              </Text>
            </TouchableOpacity>
          </>
        )}

        <Text style={styles.footer}>
          Your listening history is stored locally on this device.
        </Text>

        <View style={{ height: 30 }} />
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 18,
    paddingTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: 'white',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  hero: {
    paddingHorizontal: 20,
    paddingTop: 35,
    paddingBottom: 25,
  },
  eyebrow: {
    color: theme.green,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: {
    color: 'white',
    fontSize: 36,
    fontWeight: '900',
    marginTop: 8,
  },
  subtitle: {
    color: theme.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    gap: 9,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#242424',
    paddingVertical: 20,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    color: theme.green,
    fontSize: 25,
    fontWeight: '900',
  },
  statLabel: {
    color: theme.muted,
    fontSize: 10,
    marginTop: 7,
    textAlign: 'center',
  },
  section: {
    marginTop: 30,
    paddingHorizontal: 18,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 21,
    fontWeight: '800',
    marginBottom: 15,
  },
  artistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },
  rank: {
    color: theme.muted,
    width: 28,
    fontSize: 15,
    fontWeight: '700',
  },
  artistInfo: {
    flex: 1,
  },
  artistName: {
    color: 'white',
    fontSize: 15,
    fontWeight: '700',
  },
  artistPlays: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 4,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
  },
  trackImage: {
    width: 48,
    height: 48,
    borderRadius: 5,
    backgroundColor: '#303030',
  },
  trackInfo: {
    flex: 1,
    marginLeft: 12,
  },
  trackTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  trackArtist: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 4,
  },
  playCount: {
    color: theme.green,
    fontWeight: '800',
    marginLeft: 10,
  },
  emptyCard: {
    marginHorizontal: 18,
    marginTop: 10,
    backgroundColor: '#242424',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
  },
  emptyTitle: {
    color: 'white',
    fontSize: 21,
    fontWeight: '800',
    marginTop: 18,
  },
  emptyText: {
    color: theme.muted,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 10,
  },
  discoverButton: {
    backgroundColor: theme.green,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 20,
  },
  discoverButtonText: {
    color: 'black',
    fontWeight: '800',
  },
  message: {
    color: theme.muted,
    textAlign: 'center',
    marginTop: 40,
  },
  clearButton: {
    alignSelf: 'center',
    padding: 14,
    marginTop: 25,
  },
  clearButtonText: {
    color: '#FF7777',
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    color: '#777777',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 25,
    paddingHorizontal: 25,
  },
});
