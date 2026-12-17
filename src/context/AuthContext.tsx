
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

const GUEST_KEY = 'spotifyclone_guest_mode';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthContextType = {
  session: Session | null;
  isLoading: boolean;
  isGuest: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<boolean>;
  continueAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadAuth() {
      try {
        const [{ data, error }, guestValue] = await Promise.all([
          supabase.auth.getSession(),
          AsyncStorage.getItem(GUEST_KEY),
        ]);

        if (error) throw error;

        if (mounted) {
          setSession(data.session);
          setIsGuest(!data.session && guestValue === 'true');
        }
      } catch (error) {
        console.error('Authentication initialization error:', error);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    loadAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return;

      setSession(newSession);

      if (newSession) {
        setIsGuest(false);
        AsyncStorage.removeItem(GUEST_KEY).catch(console.error);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    // Web uses its own browser URL.
    // Native uses the app's deep-link callback.
    const redirectTo =
      Platform.OS === 'web'
        ? `${window.location.origin}/auth/callback`
        : Linking.createURL('auth/callback');

    console.log('Google OAuth redirect:', redirectTo);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        skipBrowserRedirect: Platform.OS !== 'web',
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (error) throw error;

    if (!data.url) {
      throw new Error('Could not create Google sign-in URL.');
    }

    // On web, Supabase redirects the browser automatically.
    if (Platform.OS === 'web') {
      return;
    }

    // On Android/iOS, open Google's authentication page.
    const result = await WebBrowser.openAuthSessionAsync(
      data.url,
      redirectTo
    );

    if (result.type !== 'success' || !result.url) {
      if (result.type === 'cancel' || result.type === 'dismiss') {
        return;
      }

      throw new Error('Google sign-in was not completed.');
    }

    const callbackUrl = Linking.parse(result.url);

    const errorDescription =
      callbackUrl.queryParams?.error_description;

    if (errorDescription) {
      throw new Error(String(errorDescription));
    }

    const code = callbackUrl.queryParams?.code;

    if (!code) {
      throw new Error(
        'Authentication code was not received. Please try again.'
      );
    }

    const { error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(String(code));

    if (exchangeError) throw exchangeError;
  };

  const signInWithEmail = async (
    email: string,
    password: string
  ) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) throw error;
  };

  const signUpWithEmail = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    if (error) throw error;

    return !data.session;
  };

  const continueAsGuest = async () => {
    await AsyncStorage.setItem(GUEST_KEY, 'true');
    setIsGuest(true);
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    await AsyncStorage.removeItem(GUEST_KEY);
    setSession(null);
    setIsGuest(false);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading,
        isGuest,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        continueAsGuest,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
