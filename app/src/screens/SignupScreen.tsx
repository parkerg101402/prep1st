import { Prep1stColors } from '@/constants/theme';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { checkEmailExists, createUserAccount } from '../services/backend';
import { UserRole } from '../types';

// Helper to safely require logo image
let logoSource: any = null;
try {
  logoSource = require('@/assets/images/Logo.jpg');
} catch (e) {
  console.log('Logo image not found at @/assets/images/Logo.jpg');
  logoSource = null;
}

export default function SignupScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState<UserRole>('student');
  const [isLoading, setIsLoading] = useState(false);
  const [logoError, setLogoError] = useState(!logoSource);
  const { login } = useAuth();

  const handleSignup = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }

    if (!password.trim()) {
      Alert.alert('Error', 'Please enter a password');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      // Note: We skip checkEmailExists because Firebase Auth will handle duplicate emails
      // and createUserAccount will throw an error if email already exists
      
      const newUser = await createUserAccount(
        email.toLowerCase().trim(),
        password,
        name.trim(),
        role
      );

      await login(newUser);

      Alert.alert(
        'Success',
        'Account created successfully! A verification email has been sent to your email address. Please check your inbox and verify your email.',
        [
          {
            text: 'OK',
            onPress: () => {
              if (newUser.role === 'student') {
                router.replace('/student-home');
              } else if (newUser.role === 'instructor') {
                router.replace('/instructor-dashboard');
              }
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create account. Please try again.');
      console.error('Signup error:', error);
    } finally {
      setIsLoading(false);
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
          {/* Prep1st Logo */}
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
            Create Account
          </Text>

          <View style={styles.form}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your name"
              placeholderTextColor="#999"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              editable={!isLoading}
            />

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
            />

            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter password (min 6 characters)"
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

            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Confirm your password"
                placeholderTextColor="#999"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                editable={!isLoading}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={isLoading}>
                <Text style={styles.eyeIcon}>{showConfirmPassword ? '👁️' : '👁️‍🗨️'}</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Account Type</Text>
            <View style={styles.roleContainer}>
              <TouchableOpacity
                style={[styles.roleButton, role === 'student' && styles.roleButtonActive]}
                onPress={() => setRole('student')}
                disabled={isLoading}>
                <Text style={[styles.roleButtonText, role === 'student' && styles.roleButtonTextActive]}>
                  Student
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.roleButton, role === 'instructor' && styles.roleButtonActive]}
                onPress={() => setRole('instructor')}
                disabled={isLoading}>
                <Text style={[styles.roleButtonText, role === 'instructor' && styles.roleButtonTextActive]}>
                  Instructor
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleSignup}
              disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color={Prep1stColors.white} />
              ) : (
                <Text style={styles.buttonText}>Sign Up</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.loginLink}
              onPress={() => router.back()}
              disabled={isLoading}>
              <Text style={styles.loginLinkText}>
                Already have an account? Login
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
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
    marginBottom: 24,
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
    marginBottom: 32,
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
    marginTop: 16,
    color: Prep1stColors.white,
  },
  input: {
    backgroundColor: Prep1stColors.white,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Prep1stColors.purpleLight,
    color: '#11181C',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Prep1stColors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Prep1stColors.purpleLight,
    marginBottom: 8,
  },
  passwordInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#11181C',
  },
  eyeButton: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeIcon: {
    fontSize: 20,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  roleButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  roleButtonActive: {
    backgroundColor: Prep1stColors.gold,
    borderColor: Prep1stColors.white,
  },
  roleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Prep1stColors.white,
  },
  roleButtonTextActive: {
    color: Prep1stColors.white,
    fontWeight: '700',
  },
  button: {
    backgroundColor: Prep1stColors.gold,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    marginTop: 8,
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
  loginLink: {
    marginTop: 24,
    alignItems: 'center',
  },
  loginLinkText: {
    color: Prep1stColors.white,
    fontSize: 16,
    textDecorationLine: 'underline',
    opacity: 0.9,
  },
});



