
import React, { useEffect } from 'react';

import {
  Stack,
  useRouter,
  useSegments,
} from 'expo-router';

import {
  View,
  ActivityIndicator,
} from 'react-native';

import { AuthProvider, useAuth } from '../context/AuthContext';

import { PlaybackProvider } from '../context/PlaybackContext';
import { LikedSongsProvider } from '../context/LikedSongsContext';
import { ListeningHistoryProvider } from '../context/ListeningHistoryContext';

function AppNavigator() {
  const { session, isGuest, isLoading } = useAuth();

  const router = useRouter();
  const segments = useSegments();

  const currentScreen = segments[0] as string | undefined;
  const isLoginScreen = currentScreen === 'login';

  useEffect(() => {
    if (isLoading) {
      return;
    }

    // Redirect unauthenticated users to login.
    if (!session && !isGuest && !isLoginScreen) {
      router.replace('/login');
    }

    // Redirect authenticated users away from login.
    // Guests are allowed to open login to sign in with Google.
    else if (session && isLoginScreen) {
      router.replace('/');
    }
  }, [session, isGuest, isLoading, isLoginScreen, router]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#121212',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color="#1ED760" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: '#121212',
        },
        animation: 'fade',
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ListeningHistoryProvider>
        <PlaybackProvider>
          <LikedSongsProvider>
            <AppNavigator />
          </LikedSongsProvider>
        </PlaybackProvider>
      </ListeningHistoryProvider>
    </AuthProvider>
  );
}
