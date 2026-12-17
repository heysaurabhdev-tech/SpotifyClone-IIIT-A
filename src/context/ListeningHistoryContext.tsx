
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Song } from '../constants/music';

const STORAGE_KEY = '@spotify_clone_listening_history';

export type PlayEvent = {
  id: string;
  song: Song;
  playedAt: number;
};

type ListeningHistoryContextType = {
  events: PlayEvent[];
  isLoaded: boolean;
  recordPlay: (song: Song) => void;
  clearHistory: () => Promise<void>;
};

const ListeningHistoryContext =
  createContext<ListeningHistoryContextType | undefined>(undefined);

export function ListeningHistoryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [events, setEvents] = useState<PlayEvent[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);

        if (saved && active) {
          const parsed = JSON.parse(saved);

          if (Array.isArray(parsed)) {
            setEvents(parsed);
          }
        }
      } catch (error) {
        console.log('Could not load listening history:', error);
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(events)
    ).catch((error) => {
      console.log('Could not save listening history:', error);
    });
  }, [events, isLoaded]);

  const recordPlay = useCallback((song: Song) => {
    const event: PlayEvent = {
      id: `${Date.now()}-${Math.random()}`,
      song,
      playedAt: Date.now(),
    };

    setEvents((previous) => [
      event,
      ...previous,
    ].slice(0, 500));
  }, []);

  const clearHistory = useCallback(async () => {
    setEvents([]);
  }, []);

  const value = useMemo(
    () => ({
      events,
      isLoaded,
      recordPlay,
      clearHistory,
    }),
    [events, isLoaded, recordPlay, clearHistory]
  );

  return (
    <ListeningHistoryContext.Provider value={value}>
      {children}
    </ListeningHistoryContext.Provider>
  );
}

export function useListeningHistory() {
  const context = useContext(ListeningHistoryContext);

  if (!context) {
    throw new Error(
      'useListeningHistory must be used inside ListeningHistoryProvider'
    );
  }

  return context;
}
