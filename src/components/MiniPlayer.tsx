
import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { usePlayback } from '../context/PlaybackContext';
import { theme } from '../constants/theme';

export default function MiniPlayer() {
  const router = useRouter();

  const {
    currentSong,
    isPlaying,
    loading,
    togglePlayback,
    currentTime,
    duration,
  } = usePlayback();

  if (!currentSong) {
    return null;
  }

  const progress =
    duration > 0
      ? Math.min(currentTime / duration, 1)
      : 0;

  return (
    <TouchableOpacity
      activeOpacity={0.95}
      style={styles.container}
      onPress={() =>
        router.push({
          pathname: '/player',
          params: { songId: currentSong.id },
        })
      }
    >
      <View style={styles.content}>
        <Image
          source={{ uri: currentSong.image }}
          style={styles.cover}
        />

        <View style={styles.details}>
          <Text numberOfLines={1} style={styles.title}>
            {currentSong.title}
          </Text>

          <Text numberOfLines={1} style={styles.artist}>
            {currentSong.artist}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.control}
          onPress={(event) => {
            event.stopPropagation();
            togglePlayback();
          }}
          disabled={loading}
        >
          <Ionicons
            name={
              loading
                ? 'hourglass-outline'
                : isPlaying
                ? 'pause'
                : 'play'
            }
            size={27}
            color="white"
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.control}
          onPress={(event) => {
            event.stopPropagation();
            router.push({
              pathname: '/player',
              params: { songId: currentSong.id },
            });
          }}
        >
          <Ionicons
            name="musical-notes-outline"
            size={22}
            color="white"
          />
        </TouchableOpacity>
      </View>

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progress,
            { width: `${progress * 100}%` },
          ]}
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#282828',
    marginHorizontal: 8,
    marginBottom: 5,
    borderRadius: 6,
    overflow: 'hidden',
  },
  content: {
    height: 59,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
  },
  cover: {
    width: 43,
    height: 43,
    borderRadius: 4,
    backgroundColor: '#444',
  },
  details: {
    flex: 1,
    marginLeft: 10,
  },
  title: {
    color: theme.white,
    fontSize: 13,
    fontWeight: '700',
  },
  artist: {
    color: theme.muted,
    fontSize: 11,
    marginTop: 3,
  },
  control: {
    width: 39,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBackground: {
    height: 2,
    backgroundColor: '#555',
  },
  progress: {
    height: 2,
    backgroundColor: theme.green,
  },
});

