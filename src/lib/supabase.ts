
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();

const supabaseKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing Supabase environment variables. Check your .env file.'
  );
}

// Empty storage used only during server-side rendering.
const serverStorage = {
  getItem: async (_key: string): Promise<string | null> => null,

  setItem: async (
    _key: string,
    _value: string
  ): Promise<void> => {},

  removeItem: async (_key: string): Promise<void> => {},
};

// Use AsyncStorage on Android/iOS and in the browser.
// Avoid browser storage during server-side rendering.
const isServerRendering =
  Platform.OS === 'web' && typeof window === 'undefined';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  global: {
    headers: {
      apikey: supabaseKey,
    },
  },
  auth: {
    storage: isServerRendering ? serverStorage : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce',
  },
});
