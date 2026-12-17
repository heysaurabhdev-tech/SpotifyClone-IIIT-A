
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
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    continueAsGuest,
  } = useAuth();

  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isGuestLoading, setIsGuestLoading] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);

  const [emailMode, setEmailMode] = useState(false);
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      setIsSigningIn(true);
      await signInWithGoogle();
    } catch (error: any) {
      Alert.alert(
        'Google Sign-In Failed',
        error?.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleEmailLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Details', 'Please enter your email and password.');
      return;
    }

    try {
      setIsEmailLoading(true);

      if (isCreatingAccount) {
        const needsVerification = await signUpWithEmail(email, password);

        if (needsVerification) {
          Alert.alert(
            'Check Your Email',
            'Your account has been created. Please verify your email using the link we sent you before signing in.'
          );
        } else {
          Alert.alert(
            'Account Created',
            'Your account has been created successfully.'
          );
        }
      } else {
        await signInWithEmail(email, password);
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

  const handleGuestLogin = async () => {
    try {
      setIsGuestLoading(true);
      await continueAsGuest();
      router.replace('/');
    } catch (error: any) {
      Alert.alert(
        'Guest Login Failed',
        error?.message || 'Could not continue as guest.'
      );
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

      <TouchableOpacity
        style={styles.back}
        onPress={() => {
          if (emailMode) {
            setEmailMode(false);
            setPassword('');
          } else {
            router.back();
          }
        }}
      >
        <Ionicons name="arrow-back" size={25} color="white" />
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <View style={styles.logo}>
            <Ionicons name="musical-notes" size={38} color="#000" />
          </View>

          {emailMode ? (
            <>
              <Text style={styles.heading}>
                {isCreatingAccount ? 'Create account.' : 'Welcome back.'}
              </Text>

              <Text style={styles.description}>
                {isCreatingAccount
                  ? 'Create your account and start enjoying your music.'
                  : 'Sign in with your email to continue listening.'}
              </Text>

              <Text style={styles.inputLabel}>Email address</Text>

              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#888"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Text style={styles.inputLabel}>Password</Text>

              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter your password"
                  placeholderTextColor="#888"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />

                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={22}
                    color="#aaa"
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[
                  styles.googleButton,
                  isEmailLoading && styles.disabledButton,
                ]}
                onPress={handleEmailLogin}
                disabled={isEmailLoading}
              >
                {isEmailLoading ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <Text style={styles.googleText}>
                    {isCreatingAccount ? 'Create Account' : 'Sign In'}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.switchButton}
                onPress={() => {
                  setIsCreatingAccount(!isCreatingAccount);
                  setPassword('');
                }}
              >
                <Text style={styles.switchText}>
                  {isCreatingAccount
                    ? 'Already have an account? Sign In'
                    : "Don't have an account? Create Account"}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.heading}>Millions of songs.</Text>
              <Text style={styles.heading}>One place.</Text>

              <Text style={styles.description}>
                Sign in to enjoy your favourite music and keep your
                experience connected across sessions.
              </Text>

              <TouchableOpacity
                style={[
                  styles.googleButton,
                  (isSigningIn || isGuestLoading) && styles.disabledButton,
                ]}
                onPress={handleGoogleLogin}
                disabled={isSigningIn || isGuestLoading}
              >
                {isSigningIn ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <>
                    <Ionicons name="logo-google" size={20} color="#000" />
                    <Text style={styles.googleText}>
                      Continue with Google
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.emailButton}
                onPress={() => setEmailMode(true)}
                disabled={isSigningIn || isGuestLoading}
              >
                <Ionicons name="mail-outline" size={20} color="white" />
                <Text style={styles.guestText}>
                  Continue with Email
                </Text>
              </TouchableOpacity>

              <View style={styles.dividerRow}>
                <View style={styles.line} />
                <Text style={styles.or}>OR</Text>
                <View style={styles.line} />
              </View>

              <TouchableOpacity
                style={[
                  styles.guestButton,
                  (isSigningIn || isGuestLoading) && styles.disabledButton,
                ]}
                onPress={handleGuestLogin}
                disabled={isSigningIn || isGuestLoading}
              >
                {isGuestLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.guestText}>
                    Continue as guest
                  </Text>
                )}
              </TouchableOpacity>

              <Text style={styles.footer}>
                Sign in to keep your music experience connected.
              </Text>
            </>
          )}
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
  back: {
    marginTop: 18,
    marginLeft: 22,
    zIndex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 25,
  },
  logo: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: theme.green,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 40,
  },
  heading: {
    color: 'white',
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    color: theme.muted,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 18,
    marginBottom: 35,
  },
  googleButton: {
    height: 54,
    borderRadius: 30,
    backgroundColor: theme.green,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginTop: 5,
  },
  googleText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '800',
  },
  emailButton: {
    height: 54,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#777',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginTop: 15,
  },
  inputLabel: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 9,
    marginTop: 14,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 10,
    paddingHorizontal: 15,
    color: 'white',
    fontSize: 15,
    backgroundColor: '#202020',
  },
  passwordContainer: {
    height: 52,
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 10,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#202020',
  },
  passwordInput: {
    flex: 1,
    color: 'white',
    fontSize: 15,
  },
  switchButton: {
    alignItems: 'center',
    marginTop: 25,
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
    marginVertical: 28,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#555',
  },
  or: {
    color: '#aaa',
    marginHorizontal: 15,
    fontSize: 12,
  },
  guestButton: {
    height: 52,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#777',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.6,
  },
  footer: {
    color: '#888',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 28,
  },
});
