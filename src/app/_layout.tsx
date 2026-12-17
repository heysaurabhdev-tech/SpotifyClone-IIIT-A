
import React from 'react';

import {
  Stack,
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
  const { isLoading } = useAuth();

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
