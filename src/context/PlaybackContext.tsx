
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  useAudioPlayer,
  useAudioPlayerStatus,
  setAudioModeAsync,
} from 'expo-audio';

import { Platform } from 'react-native';

import { Song } from '../constants/music';
import { getStreamUrl } from '../services/audius';
import { useListeningHistory } from './ListeningHistoryContext';

type RepeatMode = 'off' | 'all' | 'one';

type PlaybackContextType = {
  currentSong: Song | null;
  queue: Song[];
  currentIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  loading: boolean;
  error: string;
  shuffleEnabled: boolean;
  repeatMode: RepeatMode;
  playSong: (song: Song, songList?: Song[]) => Promise<void>;
  playQueueSong: (song: Song) => Promise<void>;
  playNext: () => void;
  playPrevious: () => void;
  togglePlayback: () => void;
  pausePlayback: () => void;
  toggleShuffle: () => void;
  cycleRepeatMode: () => void;
  seekTo: (seconds: number) => void;
};

const PlaybackContext = createContext<PlaybackContextType | undefined>(
  undefined
);

// Safe initial value for server rendering.
const EMPTY_PLAYBACK_VALUE: PlaybackContextType = {
  currentSong: null,
  queue: [],
  currentIndex: -1,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  loading: false,
  error: '',
  shuffleEnabled: false,
  repeatMode: 'off',
  playSong: async () => {},
  playQueueSong: async () => {},
  playNext: () => {},
  playPrevious: () => {},
  togglePlayback: () => {},
  pausePlayback: () => {},
  toggleShuffle: () => {},
  cycleRepeatMode: () => {},
  seekTo: () => {},
};

export function PlaybackProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMounted, setIsMounted] = useState(false);

  // Do not initialize expo-audio during server rendering.
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <PlaybackContext.Provider value={EMPTY_PLAYBACK_VALUE}>
        {children}
      </PlaybackContext.Provider>
    );
  }

  return <PlaybackEngine>{children}</PlaybackEngine>;
}

function PlaybackEngine({
  children,
}: {
  children: React.ReactNode;
}) {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);

  const { recordPlay } = useListeningHistory();

  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [queue, setQueue] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');

  const handledFinish = useRef(false);

  useEffect(() => {
    // Native audio mode configuration.
    if (Platform.OS === 'web') return;

    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'doNotMix',
    }).catch((err) => {
      console.log('Audio mode setup error:', err);
    });
  }, []);

  const playSong = async (song: Song, songList?: Song[]) => {
    try {
      setLoading(true);
      setError('');
      handledFinish.current = false;

      const newQueue = songList ? [...songList] : [...queue];

      const songIndex = newQueue.findIndex(
        (item) => item.id === song.id
      );

      if (songIndex === -1) {
        newQueue.push(song);
        setCurrentIndex(newQueue.length - 1);
      } else {
        setCurrentIndex(songIndex);
      }

      setQueue(newQueue);
      setCurrentSong(song);

      recordPlay(song);

      player.replace({
        uri: getStreamUrl(song.id),
      });

      player.play();
    } catch (err) {
      console.log('Playback error:', err);
      setError('Unable to play this song. Please try another track.');
    } finally {
      setLoading(false);
    }
  };

  const playAtIndex = (index: number) => {
    if (index < 0 || index >= queue.length) return;

    const song = queue[index];

    handledFinish.current = false;
    setCurrentIndex(index);
    setCurrentSong(song);
    setError('');

    recordPlay(song);

    try {
      player.replace({
        uri: getStreamUrl(song.id),
      });

      player.play();
    } catch (err) {
      console.log('Playback error:', err);
      setError('Unable to play this song.');
    }
  };

  const playNext = () => {
    if (queue.length === 0) return;

    let nextIndex = currentIndex + 1;

    if (shuffleEnabled && queue.length > 1) {
      const availableIndexes = queue
        .map((_, index) => index)
        .filter((index) => index !== currentIndex);

      nextIndex =
        availableIndexes[
          Math.floor(Math.random() * availableIndexes.length)
        ];
    } else if (nextIndex >= queue.length) {
      if (repeatMode === 'all') {
        nextIndex = 0;
      } else {
        return;
      }
    }

    playAtIndex(nextIndex);
  };

  const playPrevious = () => {
    if (!currentSong) return;

    if (status.currentTime > 3) {
      player.seekTo(0);
      return;
    }

    if (queue.length === 0) return;

    let previousIndex = currentIndex - 1;

    if (previousIndex < 0) {
      if (repeatMode === 'all') {
        previousIndex = queue.length - 1;
      } else {
        player.seekTo(0);
        return;
      }
    }

    playAtIndex(previousIndex);
  };

  const playQueueSong = async (song: Song) => {
    await playSong(song, queue);
  };

  const togglePlayback = () => {
    if (status.playing) {
      player.pause();
    } else if (currentSong) {
      player.play();
    }
  };

  const pausePlayback = () => {
    player.pause();
  };

  const toggleShuffle = () => {
    setShuffleEnabled((previous) => !previous);
  };

  const cycleRepeatMode = () => {
    setRepeatMode((previous) => {
      if (previous === 'off') return 'all';
      if (previous === 'all') return 'one';
      return 'off';
    });
  };

  const seekTo = (seconds: number) => {
    if (Number.isFinite(seconds) && seconds >= 0) {
      player.seekTo(seconds);
    }
  };

  useEffect(() => {
    if (!status.didJustFinish || handledFinish.current) return;

    handledFinish.current = true;

    if (repeatMode === 'one') {
      player.seekTo(0);
      player.play();
      handledFinish.current = false;
      return;
    }

    if (shuffleEnabled && queue.length > 1) {
      playNext();
      return;
    }

    if (currentIndex < queue.length - 1) {
      playAtIndex(currentIndex + 1);
      return;
    }

    if (repeatMode === 'all' && queue.length > 0) {
      playAtIndex(0);
    }
  }, [
    status.didJustFinish,
    repeatMode,
    shuffleEnabled,
    currentIndex,
    queue,
  ]);

  const value = useMemo(
    () => ({
      currentSong,
      queue,
      currentIndex,
      isPlaying: status.playing,
      currentTime: status.currentTime || 0,
      duration: status.duration || 0,
      loading,
      error,
      shuffleEnabled,
      repeatMode,
      playSong,
      playQueueSong,
      playNext,
      playPrevious,
      togglePlayback,
      pausePlayback,
      toggleShuffle,
      cycleRepeatMode,
      seekTo,
    }),
    [
      currentSong,
      queue,
      currentIndex,
      status.playing,
      status.currentTime,
      status.duration,
      loading,
      error,
      shuffleEnabled,
      repeatMode,
    ]
  );

  return (
    <PlaybackContext.Provider value={value}>
      {children}
    </PlaybackContext.Provider>
  );
}

export function usePlayback() {
  const context = useContext(PlaybackContext);

  if (!context) {
    throw new Error(
      'usePlayback must be used inside PlaybackProvider'
    );
  }

  return context;
}
