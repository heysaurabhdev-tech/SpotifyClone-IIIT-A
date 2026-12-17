
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Song } from '../constants/music';

const STORAGE_KEY = '@spotify_clone_liked_songs';

type LikedSongsContextType = {
  likedSongs: Song[];
  isLoaded: boolean;
  isLiked: (songId: string) => boolean;
  toggleLike: (song: Song) => Promise<void>;
  removeLikedSong: (songId: string) => Promise<void>;
  clearLikedSongs: () => Promise<void>;
};

const LikedSongsContext = createContext<LikedSongsContextType | undefined>(
  undefined
);

export function LikedSongsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadLikedSongs() {
      try {
        const savedSongs = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedSongs && active) {
          const parsedSongs = JSON.parse(savedSongs);

          if (Array.isArray(parsedSongs)) {
            setLikedSongs(parsedSongs);
          }
        }
      } catch (error) {
        console.log('Could not load liked songs:', error);
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    }

    loadLikedSongs();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(likedSongs)
    ).catch((error) => {
      console.log('Could not save liked songs:', error);
    });
  }, [likedSongs, isLoaded]);

  const isLiked = (songId: string) => {
    return likedSongs.some((song) => song.id === songId);
  };

  const toggleLike = async (song: Song) => {
    setLikedSongs((previous) => {
      const alreadyLiked = previous.some(
        (item) => item.id === song.id
      );

      if (alreadyLiked) {
        return previous.filter((item) => item.id !== song.id);
      }

      return [song, ...previous];
    });
  };

  const removeLikedSong = async (songId: string) => {
    setLikedSongs((previous) =>
      previous.filter((song) => song.id !== songId)
    );
  };

  const clearLikedSongs = async () => {
    setLikedSongs([]);
  };

  const value = useMemo(
    () => ({
      likedSongs,
      isLoaded,
      isLiked,
      toggleLike,
      removeLikedSong,
      clearLikedSongs,
    }),
    [likedSongs, isLoaded]
  );

  return (
    <LikedSongsContext.Provider value={value}>
      {children}
    </LikedSongsContext.Provider>
  );
}

export function useLikedSongs() {
  const context = useContext(LikedSongsContext);

  if (!context) {
    throw new Error(
      'useLikedSongs must be used inside LikedSongsProvider'
    );
  }

  return context;
}
