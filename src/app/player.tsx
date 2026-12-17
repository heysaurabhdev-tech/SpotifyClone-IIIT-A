
import React, { useState } from 'react';

import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  Pressable,
  StatusBar,
  ScrollView,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { usePlayback } from '../context/PlaybackContext';
import { useLikedSongs } from '../context/LikedSongsContext';
import { theme } from '../constants/theme';
import { Song } from '../constants/music';

export default function PlayerScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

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

  const artworkSize = Math.min(
    width - 40,
    height * 0.43,
    390
  );

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) {
      return '0:00';
    }

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return `${minutes}:${String(remaining).padStart(2, '0')}`;
  };

  const progress =
    duration > 0
      ? Math.min(Math.max(currentTime / duration, 0), 1)
      : 0;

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
        activeOpacity={0.75}
        onPress={() => {
          playQueueSong(item);
          setQueueVisible(false);
        }}
      >
        <Image
          source={{ uri: item.image }}
          style={styles.queueImage}
        />

        <View style={styles.queueDetails}>
          <Text
            numberOfLines={1}
            style={[
              styles.queueTitle,
              isCurrent && styles.currentQueueTitle,
            ]}
          >
            {item.title}
          </Text>

          <Text
            numberOfLines={1}
            style={styles.queueArtist}
          >
            {item.artist}
          </Text>
        </View>

        {isCurrent && (
          <Ionicons
            name="volume-high"
            size={21}
            color={theme.green}
          />
        )}
      </TouchableOpacity>
    );
  };

  if (!currentSong) {
    return (
      <View style={styles.emptyContainer}>
        <StatusBar barStyle="light-content" />

        <Ionicons
          name="musical-notes"
          size={65}
          color={theme.muted}
        />

        <Text style={styles.emptyTitle}>
          Nothing playing
        </Text>

        <Text style={styles.emptySubtitle}>
          Choose a song to start listening.
        </Text>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>
            Go Back
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const liked = isLiked(currentSong.id);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#06350F"
      />

      {/* Dynamic artwork background */}
      <ImageBackground
        key={currentSong.id}
        source={{ uri: currentSong.image }}
        resizeMode="cover"
        blurRadius={85}
        style={StyleSheet.absoluteFillObject}
        imageStyle={styles.ambientImage}
        pointerEvents="none"
      >
        <View style={styles.ambientOverlay} />
        <View style={styles.greenOverlay} />
      </ImageBackground>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => router.back()}
          hitSlop={10}
        >
          <Ionicons
            name="chevron-down"
            size={30}
            color="white"
          />
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.playingLabel}>
            PLAYING FROM PLAYLIST
          </Text>

          <Text style={styles.headerTitle}>
            INDIA SOUND SYSTEM
          </Text>
        </View>

        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => setQueueVisible(true)}
          hitSlop={10}
        >
          <Ionicons
            name="list"
            size={28}
            color="white"
          />
        </TouchableOpacity>
      </View>

      {/* Main player content */}
      <ScrollView
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            minHeight: Math.max(height - 180, 0),
          },
        ]}
      >
        {/* Album artwork */}
        <View style={styles.artworkSection}>
          <View
            style={[
              styles.artworkShadow,
              {
                width: artworkSize,
                height: artworkSize,
              },
            ]}
          >
            <Image
              key={currentSong.id}
              source={{ uri: currentSong.image }}
              style={styles.artwork}
              resizeMode="cover"
            />
          </View>
        </View>

        {/* Song details */}
        <View style={styles.songDetails}>
          <View style={styles.songText}>
            <Text
              numberOfLines={2}
              style={styles.songTitle}
            >
              {currentSong.title}
            </Text>

            <Text
              numberOfLines={1}
              style={styles.artist}
            >
              {currentSong.artist}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.likeButton}
            onPress={() => toggleLike(currentSong)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={30}
              color={liked ? theme.green : 'white'}
            />
          </TouchableOpacity>
        </View>

        {/* Progress bar */}
        <View style={styles.progressSection}>
          <View
            style={styles.progressTouchArea}
            onLayout={(event) => {
              setProgressWidth(event.nativeEvent.layout.width);
            }}
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderGrant={(event) => {
              handleSeek(event.nativeEvent.locationX);
            }}
            onResponderMove={(event) => {
              handleSeek(event.nativeEvent.locationX);
            }}
          >
            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progress * 100}%`,
                  },
                ]}
              />
            </View>

            <View
              style={[
                styles.progressThumb,
                {
                  left: `${progress * 100}%`,
                },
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
          <Text style={styles.errorText}>
            {error}
          </Text>
        )}

        {/* Playback controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.sideControl}
            onPress={toggleShuffle}
            activeOpacity={0.7}
          >
            <Ionicons
              name="shuffle"
              size={27}
              color={
                shuffleEnabled
                  ? theme.green
                  : '#FFFFFFB0'
              }
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipButton}
            onPress={playPrevious}
            activeOpacity={0.7}
          >
            <Ionicons
              name="play-skip-back"
              size={34}
              color="white"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.playButton}
            onPress={togglePlayback}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Ionicons
              name={
                loading
                  ? 'hourglass-outline'
                  : isPlaying
                    ? 'pause'
                    : 'play'
              }
              size={38}
              color="black"
              style={
                isPlaying || loading
                  ? undefined
                  : { marginLeft: 4 }
              }
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipButton}
            onPress={playNext}
            activeOpacity={0.7}
          >
            <Ionicons
              name="play-skip-forward"
              size={34}
              color="white"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sideControl}
            onPress={cycleRepeatMode}
            activeOpacity={0.7}
          >
            <View>
              <Ionicons
                name="repeat"
                size={27}
                color={
                  repeatMode !== 'off'
                    ? theme.green
                    : '#FFFFFFB0'
                }
              />

              {repeatMode === 'one' && (
                <View style={styles.repeatOne}>
                  <Text style={styles.repeatOneText}>
                    1
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Fixed bottom queue section */}
      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={styles.queueButton}
          onPress={() => setQueueVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons
            name="list-outline"
            size={23}
            color="#FFFFFFC0"
          />

          <Text style={styles.queueButtonText}>
            Play queue
          </Text>
        </TouchableOpacity>

        <Text style={styles.queueCount}>
          {queue.length} songs
        </Text>
      </View>

      {/* Queue modal */}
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
          <Pressable
            style={styles.modalContent}
            onPress={() => {}}
          >
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  Play Queue
                </Text>

                <Text style={styles.modalSubtitle}>
                  {queue.length} songs in queue
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => setQueueVisible(false)}
                hitSlop={10}
              >
                <Ionicons
                  name="close"
                  size={28}
                  color="white"
                />
              </TouchableOpacity>
            </View>

            <FlatList
              data={queue}
              keyExtractor={(item, index) =>
                `${item.id}-${index}`
              }
              renderItem={renderQueueItem}
              showsVerticalScrollIndicator={false}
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
    backgroundColor: '#09220F',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 12,
  },

  ambientImage: {
    opacity: 0.9,
  },

  ambientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 25, 8, 0.48)',
  },

  greenOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 90, 20, 0.20)',
  },

  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },

  headerButton: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    flex: 1,
    alignItems: 'center',
  },

  playingLabel: {
    color: '#FFFFFFB0',
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: '700',
  },

  headerTitle: {
    color: 'white',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 5,
    letterSpacing: 1.3,
  },

  mainScroll: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingTop: 28,
    paddingBottom: 20,
  },

  artworkSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  artworkShadow: {
    borderRadius: 13,
    backgroundColor: '#242424',
    overflow: 'hidden',
    elevation: 16,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.45,
    shadowRadius: 18,
  },

  artwork: {
    width: '100%',
    height: '100%',
    backgroundColor: '#242424',
  },

  songDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    minHeight: 62,
  },

  songText: {
    flex: 1,
    marginRight: 15,
  },

  songTitle: {
    color: 'white',
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.5,
  },

  artist: {
    color: '#FFFFFFB5',
    fontSize: 15,
    fontWeight: '500',
    marginTop: 6,
  },

  likeButton: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },

  progressSection: {
    marginTop: 18,
  },

  progressTouchArea: {
    height: 25,
    justifyContent: 'center',
  },

  progressBackground: {
    height: 4,
    width: '100%',
    backgroundColor: '#FFFFFF50',
    borderRadius: 5,
    overflow: 'hidden',
  },

  progressFill: {
    height: 4,
    backgroundColor: theme.green,
    borderRadius: 5,
  },

  progressThumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 7,
    backgroundColor: 'white',
    marginLeft: -6,
    elevation: 3,
  },

  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 3,
  },

  timeText: {
    color: '#FFFFFFB0',
    fontSize: 12,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },

  errorText: {
    color: '#FF7777',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 8,
  },

  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingHorizontal: 1,
  },

  sideControl: {
    width: 34,
    height: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },

  skipButton: {
    width: 42,
    height: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },

  playButton: {
    width: 76,
    height: 76,
    borderRadius: 40,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 7,
  },

  repeatOne: {
    position: 'absolute',
    backgroundColor: '#101010',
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
    minHeight: 48,
    borderTopWidth: 1,
    borderTopColor: '#FFFFFF20',
    paddingTop: 10,
  },

  queueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },

  queueButtonText: {
    color: '#FFFFFFD0',
    fontSize: 14,
    fontWeight: '600',
  },

  queueCount: {
    color: '#FFFFFF90',
    fontSize: 13,
  },

  emptyContainer: {
    flex: 1,
    backgroundColor: theme.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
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
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },

  modalContent: {
    backgroundColor: '#181818',
    height: '75%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
    borderRadius: 6,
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

  currentQueueTitle: {
    color: theme.green,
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
