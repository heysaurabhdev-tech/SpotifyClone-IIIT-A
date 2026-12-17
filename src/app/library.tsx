
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  TextInput,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import ScreenShell from '../components/ScreenShell';
import { playlists } from '../constants/music';
import { theme } from '../constants/theme';
import { useLikedSongs } from '../context/LikedSongsContext';

export default function LibraryScreen() {
  const router = useRouter();

  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [searchVisible, setSearchVisible] = useState(false);

  const { likedSongs } = useLikedSongs();

  const filters = ['All', 'Playlists', 'Artists', 'Albums'];

  const visiblePlaylists = useMemo(() => {
    return playlists.filter(
      (item) =>
        item.id !== 'p1' &&
        item.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  const openPlaylist = (id: string) => {
    router.push({
      pathname: '/playlist/[id]',
      params: { id },
    });
  };

  return (
    <ScreenShell>
      <StatusBar barStyle="light-content"  />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.profile}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={20} color="#121212" />
            </View>
            <Text style={styles.heading}>Your Library</Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.action}
              onPress={() => setSearchVisible(!searchVisible)}
            >
              <Ionicons name="search" size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.action}
              onPress={() => router.push('/liked')}
            >
              <Ionicons name="heart" size={25} color={theme.green} />
            </TouchableOpacity>
          </View>
        </View>

        {searchVisible && (
          <View style={styles.searchBox}>
            <Ionicons name="search" size={19} color={theme.muted} />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search your playlists"
              placeholderTextColor={theme.muted}
              style={styles.searchInput}
              autoFocus
            />

            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={19} color={theme.muted} />
              </TouchableOpacity>
            )}
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {filters.map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setFilter(item)}
              style={[
                styles.filter,
                filter === item && styles.selectedFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === item && styles.selectedText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sortRow}>
          <Ionicons name="swap-vertical" size={17} color="white" />
          <Text style={styles.sortText}>Recently played</Text>

          <Ionicons
            name="grid-outline"
            size={20}
            color="white"
            style={{ marginLeft: 'auto' }}
          />
        </View>

        {filter === 'All' || filter === 'Playlists' ? (
          <View style={styles.list}>
            <TouchableOpacity
              style={styles.item}
              activeOpacity={0.8}
              onPress={() => router.push('/liked')}
            >
              <View style={styles.likedCover}>
                <Ionicons name="heart" size={27} color="white" />
              </View>

              <View style={styles.details}>
                <Text style={styles.name}>Liked Songs</Text>
                <Text style={styles.subtitle}>
                  Playlist · {likedSongs.length} songs
                </Text>
              </View>

              <Ionicons name="pin" size={17} color={theme.green} />
            </TouchableOpacity>

            {visiblePlaylists
              .filter((item) =>
                item.title.toLowerCase().includes(search.toLowerCase())
              )
              .map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.item}
                  activeOpacity={0.8}
                  onPress={() => openPlaylist(item.id)}
                >
                  <Image source={{ uri: item.image }} style={styles.cover} />

                  <View style={styles.details}>
                    <Text style={styles.name}>{item.title}</Text>
                    <Text style={styles.subtitle}>
                      Playlist · {item.subtitle}
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={theme.muted}
                  />
                </TouchableOpacity>
              ))}

            {visiblePlaylists.length === 0 && search !== '' && (
              <Text style={styles.emptyText}>No playlists found.</Text>
            )}
          </View>
        ) : (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.emptyText}>
              Your {filter.toLowerCase()} will appear here when you add them.
            </Text>
          </View>
        )}

        <View style={{ height: 25 }} />
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 17,
    paddingTop: 14,
    paddingBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 20,
    backgroundColor: '#D9A7F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heading: {
    color: 'white',
    fontSize: 23,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 17,
  },
  action: {
    padding: 3,
  },
  searchBox: {
    marginHorizontal: 17,
    marginBottom: 15,
    paddingHorizontal: 12,
    backgroundColor: '#292929',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    color: 'white',
    paddingVertical: 12,
    paddingHorizontal: 10,
    fontSize: 14,
  },
  filters: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 18,
  },
  filter: {
    borderWidth: 1,
    borderColor: '#535353',
    borderRadius: 22,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  selectedFilter: {
    backgroundColor: theme.green,
    borderColor: theme.green,
  },
  filterText: {
    color: 'white',
    fontSize: 13,
  },
  selectedText: {
    color: '#000',
    fontWeight: '700',
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 19,
    marginBottom: 14,
    gap: 8,
  },
  sortText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: 17,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
  },
  cover: {
    width: 57,
    height: 57,
    borderRadius: 4,
    backgroundColor: theme.surfaceLight,
  },
  likedCover: {
    width: 57,
    height: 57,
    borderRadius: 4,
    backgroundColor: '#4936A5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  details: {
    flex: 1,
    marginLeft: 13,
  },
  name: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  subtitle: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 5,
  },
  emptyBox: {
    alignItems: 'center',
    padding: 35,
  },
  emptyTitle: {
    color: 'white',
    fontSize: 19,
    fontWeight: '700',
  },
  emptyText: {
    color: theme.muted,
    textAlign: 'center',
    marginTop: 9,
  },
});
