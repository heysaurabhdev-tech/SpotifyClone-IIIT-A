
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const { session, isLoading } = useAuth();

  const params = useLocalSearchParams<{
    error?: string;
    error_description?: string;
  }>();

  const [message, setMessage] = useState(
    'Completing Google sign-in...'
  );

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (params.error || params.error_description) {
      setFailed(true);
      setMessage(
        params.error_description ||
        params.error ||
        'Google sign-in failed.'
      );
      return;
    }

    if (isLoading) return;

    if (session) {
      setMessage('Sign-in successful! Opening Spotify...');
      router.replace('/');
    }
  }, [
    session,
    isLoading,
    params.error,
    params.error_description,
    router,
  ]);

  return (
    <View style={styles.container}>
      {!failed && (
        <ActivityIndicator size="large" color="#1ED760" />
      )}

      <Text style={styles.title}>
        {failed ? 'Sign-in failed' : 'Spotify'}
      </Text>

      <Text style={styles.message}>{message}</Text>

      {failed && (
        <Text
          style={styles.back}
          onPress={() => router.replace('/login')}
        >
          Return to login
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 24,
  },
  message: {
    color: '#B3B3B3',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 12,
  },
  back: {
    color: '#1ED760',
    fontSize: 16,
    marginTop: 24,
  },
});
