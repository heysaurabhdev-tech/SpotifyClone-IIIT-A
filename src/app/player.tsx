
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  Pressable,
  StatusBar,
  ScrollView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { usePlayback } from '../context/PlaybackContext';
import { useLikedSongs } from '../context/LikedSongsContext';
import { theme } from '../constants/theme';
import { Song } from '../constants/music';

export default function PlayerScreen() {
  const router = useRouter();

  const {
    currentSong,
    queue,
    isPlaying,
    loading,
    error,
    currentTime,
    duration,
    shuffleEnabled,
    repeatMode,
    togglePlayback,
    playNext,
    playPrevious,
    toggleShuffle,
    cycleRepeatMode,
    seekTo,
    playQueueSong,
  } = usePlayback();

  const { isLiked, toggleLike } = useLikedSongs();

  const [queueVisible, setQueueVisible] = useState(false);
  const [progressWidth, setProgressWidth] = useState(0);

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds)) return '0:00';

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return `${minutes}:${String(remaining).padStart(2, '0')}`;
  };

  const progress =
    duration > 0 ? Math.min(currentTime / duration, 1) : 0;

  const handleSeek = (locationX: number) => {
    if (progressWidth <= 0 || duration <= 0) return;

    const percentage = Math.max(
      0,
      Math.min(locationX / progressWidth, 1)
    );

    seekTo(percentage * duration);
  };

  const renderQueueItem = ({
    item,
  }: {
    item: Song;
    index: number;
  }) => {
    const isCurrent = currentSong?.id === item.id;

    return (
      <TouchableOpacity
        style={styles.queueItem}
        onPress={() => {
          playQueueSong(item);
          setQueueVisible(false);
        }}
      >
        <Image source={{ uri: item.image }} style={styles.queueImage} />

        <View style={styles.queueDetails}>
          <Text
            numberOfLines={1}
            style={[
              styles.queueTitle,
              isCurrent && { color: theme.green },
            ]}
          >
            {item.title}
          </Text>

          <Text numberOfLines={1} style={styles.queueArtist}>
            {item.artist}
          </Text>
        </View>

        {isCurrent && (
          <Ionicons name="volume-high" size={20} color={theme.green} />
        )}
      </TouchableOpacity>
    );
  };

  if (!currentSong) {
    return (
      <View style={styles.emptyContainer}>
        <StatusBar barStyle="light-content" />

        <Ionicons name="musical-notes" size={65} color={theme.muted} />

        <Text style={styles.emptyTitle}>Nothing playing</Text>

        <Text style={styles.emptySubtitle}>
          Choose a song to start listening.
        </Text>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const liked = isLiked(currentSong.id);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-down" size={30} color="white" />
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.playingLabel}>NOW PLAYING</Text>
          <Text style={styles.headerTitle}>INDIA SOUND SYSTEM</Text>
        </View>

        <TouchableOpacity onPress={() => setQueueVisible(true)}>
          <Ionicons name="list" size={27} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.artworkContainer}>
          <Image
            source={{ uri: currentSong.image }}
            style={styles.artwork}
            resizeMode="cover"
          />
        </View>

        <View style={styles.songDetails}>
          <View style={styles.songText}>
            <Text numberOfLines={2} style={styles.songTitle}>
              {currentSong.title}
            </Text>

            <Text numberOfLines={1} style={styles.artist}>
              {currentSong.artist}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.likeButton}
            onPress={() => toggleLike(currentSong)}
          >
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={30}
              color={liked ? theme.green : 'white'}
            />
          </TouchableOpacity>
        </View>

        {/* Simple original-style progress bar */}
        <View style={styles.progressSection}>
          <View
            style={styles.progressTouchArea}
            onLayout={(event) =>
              setProgressWidth(event.nativeEvent.layout.width)
            }
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderGrant={(event) =>
              handleSeek(event.nativeEvent.locationX)
            }
            onResponderMove={(event) =>
              handleSeek(event.nativeEvent.locationX)
            }
          >
            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progress * 100}%` },
                ]}
              />
            </View>

            <View
              style={[
                styles.progressThumb,
                { left: `${progress * 100}%` },
              ]}
            />
          </View>

          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>
              {formatTime(currentTime)}
            </Text>

            <Text style={styles.timeText}>
              {formatTime(duration)}
            </Text>
          </View>
        </View>

        {error !== '' && (
          <Text style={styles.errorText}>{error}</Text>
        )}

        <View style={styles.controls}>
          <TouchableOpacity onPress={toggleShuffle}>
            <Ionicons
              name="shuffle"
              size={25}
              color={shuffleEnabled ? theme.green : theme.muted}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={playPrevious}>
            <Ionicons name="play-skip-back" size={34} color="white" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.playButton}
            onPress={togglePlayback}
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
              size={34}
              color="#000000"
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={playNext}>
            <Ionicons name="play-skip-forward" size={34} color="white" />
          </TouchableOpacity>

          <TouchableOpacity onPress={cycleRepeatMode}>
            <View>
              <Ionicons
                name="repeat"
                size={25}
                color={repeatMode !== 'off' ? theme.green : theme.muted}
              />

              {repeatMode === 'one' && (
                <View style={styles.repeatOne}>
                  <Text style={styles.repeatOneText}>1</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.queueButton}
            onPress={() => setQueueVisible(true)}
          >
            <Ionicons name="list-outline" size={22} color={theme.muted} />
            <Text style={styles.queueButtonText}>Play queue</Text>
          </TouchableOpacity>

          <Text style={styles.queueCount}>
            {queue.length} songs
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={queueVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setQueueVisible(false)}
      >
        <Pressable
          style={styles.modalBackground}
          onPress={() => setQueueVisible(false)}
        >
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Play Queue</Text>
                <Text style={styles.modalSubtitle}>
                  {queue.length} songs in queue
                </Text>
              </View>

              <TouchableOpacity onPress={() => setQueueVisible(false)}>
                <Ionicons name="close" size={28} color="white" />
              </TouchableOpacity>
            </View>

            <FlatList
              data={queue}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              renderItem={renderQueueItem}
              ListEmptyComponent={
                <Text style={styles.emptyQueue}>
                  Your queue is empty.
                </Text>
              }
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
    paddingHorizontal: 24,
    paddingTop: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerText: {
    alignItems: 'center',
  },
  playingLabel: {
    color: theme.muted,
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '700',
  },
  headerTitle: {
    color: 'white',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 4,
    letterSpacing: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  artworkContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  artwork: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: 340,
    borderRadius: 14,
    backgroundColor: '#282828',
  },
  songDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 25,
  },
  songText: {
    flex: 1,
    marginRight: 15,
  },
  songTitle: {
    color: 'white',
    fontSize: 23,
    fontWeight: '800',
  },
  artist: {
    color: theme.muted,
    fontSize: 15,
    marginTop: 7,
  },
  likeButton: {
    padding: 5,
  },
  progressSection: {
    marginTop: 29,
  },
  progressTouchArea: {
    height: 24,
    justifyContent: 'center',
  },
  progressBackground: {
    height: 4,
    width: '100%',
    backgroundColor: '#555555',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: 4,
    backgroundColor: 'white',
    borderRadius: 5,
  },
  progressThumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'white',
    marginLeft: -6,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 3,
  },
  timeText: {
    color: theme.muted,
    fontSize: 12,
  },
  errorText: {
    color: '#FF7777',
    textAlign: 'center',
    marginTop: 12,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
  },
  playButton: {
    width: 65,
    height: 65,
    borderRadius: 40,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatOne: {
    position: 'absolute',
    backgroundColor: theme.background,
    width: 12,
    height: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    right: -4,
    bottom: -3,
  },
  repeatOneText: {
    color: theme.green,
    fontSize: 9,
    fontWeight: 'bold',
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 15,
  },
  queueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  queueButtonText: {
    color: theme.muted,
    fontSize: 13,
  },
  queueCount: {
    color: theme.muted,
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: theme.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    color: 'white',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 20,
  },
  emptySubtitle: {
    color: theme.muted,
    marginTop: 8,
  },
  backButton: {
    backgroundColor: theme.green,
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 30,
    marginTop: 25,
  },
  backButtonText: {
    color: 'black',
    fontWeight: 'bold',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#181818',
    height: '75%',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
  },
  modalSubtitle: {
    color: theme.muted,
    marginTop: 5,
    fontSize: 12,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  queueImage: {
    width: 48,
    height: 48,
    borderRadius: 5,
    backgroundColor: '#333',
  },
  queueDetails: {
    flex: 1,
    marginLeft: 12,
  },
  queueTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  queueArtist: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 4,
  },
  emptyQueue: {
    color: theme.muted,
    textAlign: 'center',
    marginTop: 40,
  },
});
