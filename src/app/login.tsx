
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { theme } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const router = useRouter();

  const {
    session,
    isGuest,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    continueAsGuest,
    signOut,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);

  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isGuestLoading, setIsGuestLoading] = useState(false);
  const [isLogoutLoading, setIsLogoutLoading] = useState(false);

  const isLoading =
    isEmailLoading ||
    isGoogleLoading ||
    isGuestLoading ||
    isLogoutLoading;

  const isAuthenticated = !!session || isGuest;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleLogout = async () => {
    try {
      setIsLogoutLoading(true);
      await signOut();

      setEmail('');
      setPassword('');
      setIsCreatingAccount(false);

      Alert.alert('Logged Out', 'You have been logged out successfully.');
    } catch (error: any) {
      Alert.alert(
        'Logout Failed',
        error?.message || 'Could not log out. Please try again.'
      );
    } finally {
      setIsLogoutLoading(false);
    }
  };

  const handleEmailAuth = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Details', 'Please enter your email address and password.');
      return;
    }

    if (!email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    if (isCreatingAccount && password.length < 6) {
      Alert.alert('Password Too Short', 'Your password must contain at least 6 characters.');
      return;
    }

    try {
      setIsEmailLoading(true);

      if (isCreatingAccount) {
        const needsVerification = await signUpWithEmail(email, password);

        if (needsVerification) {
          Alert.alert(
            'Verify Your Email',
            'Your account has been created. Please check your email and verify your account before signing in.',
            [{
              text: 'OK',
              onPress: () => {
                setIsCreatingAccount(false);
                setPassword('');
              },
            }]
          );
        } else {
          Alert.alert('Account Created', 'Your account has been created successfully.');
          router.replace('/');
        }
      } else {
        await signInWithEmail(email, password);
        router.replace('/');
      }
    } catch (error: any) {
      Alert.alert(
        isCreatingAccount ? 'Sign-Up Failed' : 'Login Failed',
        error?.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setIsGoogleLoading(true);
      await signInWithGoogle();
      router.replace('/');
    } catch (error: any) {
      Alert.alert('Google Sign-In Failed', error?.message || 'Please try again.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    try {
      setIsGuestLoading(true);
      await continueAsGuest();
      router.replace('/');
    } catch (error: any) {
      Alert.alert('Guest Login Failed', error?.message || 'Could not continue as guest.');
    } finally {
      setIsGuestLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.logo}>
            <Ionicons name="musical-notes" size={36} color="#000000" />
          </View>

          <Text style={styles.heading}>Millions of songs.</Text>
          <Text style={styles.heading}>One place.</Text>

          <Text style={styles.description}>
            {isCreatingAccount
              ? 'Create your account and start enjoying your favourite music.'
              : 'Log in to continue listening to your favourite music.'}
          </Text>

          {isAuthenticated && (
            <Text style={styles.accountStatus}>
              {isGuest
                ? 'You are currently using Guest mode.'
                : `Logged in as ${session?.user?.email || 'User'}`}
            </Text>
          )}

          <Text style={styles.inputLabel}>Email address</Text>

          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={19} color="#AAAAAA" />
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#888888"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
              returnKeyType="next"
            />
          </View>

          <Text style={styles.inputLabel}>Password</Text>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={19} color="#AAAAAA" />
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#888888"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              editable={!isLoading}
              returnKeyType="done"
              onSubmitEditing={handleEmailAuth}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              disabled={isLoading}
            >
              <Ionicons
                name={showPassword ? 'eye-off' : 'eye'}
                size={21}
                color="#AAAAAA"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.disabledButton]}
            onPress={handleEmailAuth}
            disabled={isLoading}
          >
            {isEmailLoading
              ? <ActivityIndicator color="#000000" />
              : <Text style={styles.loginButtonText}>
                  {isCreatingAccount ? 'CREATE ACCOUNT' : 'LOG IN'}
                </Text>
            }
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => {
              setIsCreatingAccount(!isCreatingAccount);
              setPassword('');
            }}
            disabled={isLoading}
          >
            <Text style={styles.switchText}>
              {isCreatingAccount
                ? 'Already have an account? Log In'
                : "Don't have an account? Sign Up"}
            </Text>
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={[styles.googleButton, isLoading && styles.disabledButton]}
            onPress={handleGoogleLogin}
            disabled={isLoading}
          >
            {isGoogleLoading
              ? <ActivityIndicator color="#FFFFFF" />
              : <>
                  <Ionicons name="logo-google" size={21} color="#FFFFFF" />
                  <Text style={styles.googleButtonText}>Continue with Google</Text>
                </>
            }
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.guestButton, isLoading && styles.disabledButton]}
            onPress={handleGuestLogin}
            disabled={isLoading}
          >
            {isGuestLoading
              ? <ActivityIndicator color="#FFFFFF" />
              : <Text style={styles.guestButtonText}>Continue as Guest</Text>
            }
          </TouchableOpacity>

          {/* LOGOUT AT THE BOTTOM */}
          {isAuthenticated && (
            <TouchableOpacity
              style={[styles.logoutButton, isLoading && styles.disabledButton]}
              onPress={handleLogout}
              disabled={isLoading}
            >
              {isLogoutLoading
                ? <ActivityIndicator color="#FFFFFF" />
                : <>
                    <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.logoutButtonText}>LOG OUT</Text>
                  </>
              }
            </TouchableOpacity>
          )}

          <Text style={styles.footer}>
            Your music. Your library. Your experience.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    height: 55,
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  backButton: {
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingTop: 15,
    paddingBottom: 35,
  },
  logo: {
    width: 68,
    height: 68,
    borderRadius: 40,
    backgroundColor: theme.green,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 25,
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    color: theme.muted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 24,
  },
  accountStatus: {
    color: theme.green,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 12,
  },
  inputLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 9,
    marginTop: 13,
  },
  inputContainer: {
    height: 54,
    borderWidth: 1,
    borderColor: '#555555',
    borderRadius: 9,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#242424',
    gap: 11,
  },
  input: {
    flex: 1,
    height: '100%',
    color: '#FFFFFF',
    fontSize: 15,
  },
  loginButton: {
    height: 54,
    borderRadius: 30,
    backgroundColor: theme.green,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 23,
  },
  loginButtonText: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  switchButton: {
    alignItems: 'center',
    marginTop: 17,
  },
  switchText: {
    color: theme.green,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 23,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#444444',
  },
  orText: {
    color: '#AAAAAA',
    fontSize: 12,
    marginHorizontal: 15,
  },
  googleButton: {
    height: 54,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#777777',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  googleButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  guestButton: {
    height: 54,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#777777',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 14,
  },
  guestButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  logoutButton: {
    height: 50,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#777777',
    backgroundColor: '#333333',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    marginTop: 14,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.55,
  },
  footer: {
    color: '#777777',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 25,
  },
});
