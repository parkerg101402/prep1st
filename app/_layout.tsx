import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider } from './src/context/AuthContext';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />
          <Stack.Screen name="student-home" />
          <Stack.Screen name="student-history" />
          <Stack.Screen name="instructor-dashboard" />
          <Stack.Screen name="admin-dashboard" />
          <Stack.Screen name="student-detail" />
          <Stack.Screen name="(tabs)" options={{ headerShown: false, href: null }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal', href: null }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </AuthProvider>
  );
}
