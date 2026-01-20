import { Prep1stColors } from '@/constants/theme';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { authenticateUser, sendVerificationEmail, sendPasswordReset, isEmailVerified, reloadCurrentUser } from '../services/backend';

// Helper to safely require logo image
let logoSource: any = null;
try {
  logoSource = require('@/assets/images/Logo.jpg');
} catch (e) {
  console.log('Logo image not found at @/assets/images/Logo.jpg');
  logoSource = null;
}

export default function RoleSelectScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [logoError, setLogoError] = useState(!logoSource);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }

    if (!password.trim()) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }

    setIsLoading(true);
    try {
      const user = await authenticateUser(email, password);

      if (user) {
        await login(user);
        // Navigation will be handled by the root layout based on user role
        if (user.role === 'student') {
          router.replace('/student-home');
        } else if (user.role === 'instructor') {
          router.replace('/instructor-dashboard');
        } else if (user.role === 'admin') {
          router.replace('/admin-dashboard');
        }
      } else {
        Alert.alert('Error', 'Invalid email or password. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to login. Please try again.');
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!resetEmail.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    setIsResettingPassword(true);
    try {
      await sendPasswordReset(resetEmail.toLowerCase().trim());
      Alert.alert(
        'Password Reset Email Sent',
        'If an account exists with this email address, you will receive a password reset link. Please check your inbox.',
        [
          {
            text: 'OK',
            onPress: () => {
              setShowForgotPasswordModal(false);
              setResetEmail('');
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Failed to send password reset email. Please check your email address and try again.'
      );
      console.error('Password reset error:', error);
    } finally {
      setIsResettingPassword(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Prep1st Logo - Full Logo Image */}
          <View style={styles.logoContainer}>
            {logoError || !logoSource ? (
              <View style={styles.logoFallback}>
                <Text style={styles.logoText}>Prep1st</Text>
                <View style={styles.logoUnderline} />
                <Text style={styles.logoTagline}>EMBRACE THE IMPOSSIBLE</Text>
              </View>
            ) : (
              <Image
                source={logoSource}
                style={styles.logoImage}
                contentFit="contain"
                transition={200}
                onError={() => {
                  console.log('Logo image failed to load, showing fallback');
                  setLogoError(true);
                }}
              />
            )}
          </View>
          
          <Text style={styles.subtitle}>
            SAT Study Check-In
          </Text>

          <View style={styles.form}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              editable={!isLoading}
              importantForAutofill="no"
            />

            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!isLoading}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
                disabled={isLoading}>
                <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color={Prep1stColors.white} />
              ) : (
                <Text style={styles.buttonText}>Login</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.forgotPasswordLink}
              onPress={() => setShowForgotPasswordModal(true)}
              disabled={isLoading}>
              <Text style={styles.forgotPasswordLinkText}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.signupLink}
              onPress={() => router.push('/signup')}
              disabled={isLoading}>
              <Text style={styles.signupLinkText}>
                Don't have an account? Sign Up
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Forgot Password Modal */}
      <Modal
        visible={showForgotPasswordModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowForgotPasswordModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Reset Password</Text>
            <Text style={styles.modalSubtitle}>
              Enter your email address and we'll send you a link to reset your password.
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              value={resetEmail}
              onChangeText={setResetEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              editable={!isResettingPassword}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setShowForgotPasswordModal(false);
                  setResetEmail('');
                }}
                disabled={isResettingPassword}>
                <Text style={styles.modalButtonCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={handleForgotPassword}
                disabled={isResettingPassword}>
                {isResettingPassword ? (
                  <ActivityIndicator color={Prep1stColors.white} />
                ) : (
                  <Text style={styles.modalButtonPrimaryText}>Send Reset Email</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Prep1stColors.purple,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    width: '100%',
    paddingHorizontal: 20,
  },
  logoImage: {
    width: 280,
    height: 100,
    maxWidth: '90%',
    resizeMode: 'contain',
  },
  logoFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 40,
    fontWeight: '900',
    color: Prep1stColors.white,
    letterSpacing: 0.5,
    marginBottom: 6,
    fontFamily: Platform.select({
      ios: 'System',
      android: 'sans-serif-condensed',
      default: 'system-ui',
    }),
  },
  logoUnderline: {
    height: 2,
    width: 200,
    backgroundColor: Prep1stColors.white,
    marginBottom: 8,
    opacity: 0.9,
  },
  logoTagline: {
    fontSize: 11,
    fontWeight: '700',
    color: Prep1stColors.white,
    letterSpacing: 2,
    textTransform: 'uppercase',
    opacity: 0.95,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 48,
    color: Prep1stColors.white,
    opacity: 0.9,
    fontSize: 18,
    fontWeight: '500',
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: Prep1stColors.white,
  },
  input: {
    backgroundColor: Prep1stColors.white,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Prep1stColors.purpleLight,
    color: '#11181C',
    fontFamily: undefined,
    letterSpacing: 0,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Prep1stColors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Prep1stColors.purpleLight,
    marginBottom: 24,
  },
  passwordInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#11181C',
    fontFamily: undefined,
    letterSpacing: 0,
  },
  eyeButton: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeIcon: {
    fontSize: 20,
  },
  button: {
    backgroundColor: Prep1stColors.gold,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: Prep1stColors.white,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  forgotPasswordLink: {
    marginTop: 12,
    alignItems: 'center',
  },
  forgotPasswordLinkText: {
    color: Prep1stColors.white,
    fontSize: 14,
    textDecorationLine: 'underline',
    opacity: 0.8,
  },
  signupLink: {
    marginTop: 16,
    alignItems: 'center',
  },
  signupLinkText: {
    color: Prep1stColors.white,
    fontSize: 16,
    textDecorationLine: 'underline',
    opacity: 0.9,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: Prep1stColors.purple,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    borderWidth: 2,
    borderColor: Prep1stColors.gold,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Prep1stColors.white,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: Prep1stColors.white,
    opacity: 0.9,
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 20,
  },
  modalInput: {
    backgroundColor: Prep1stColors.white,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Prep1stColors.purpleLight,
    color: '#11181C',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  modalButtonCancel: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  modalButtonPrimary: {
    backgroundColor: Prep1stColors.gold,
  },
  modalButtonCancelText: {
    color: Prep1stColors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  modalButtonPrimaryText: {
    color: Prep1stColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

