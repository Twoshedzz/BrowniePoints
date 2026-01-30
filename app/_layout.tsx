import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { DevToolbar } from '@/components/DevToolbar';
import { AuthProvider } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="tasks" options={{ title: 'Tasks' }} />
          <Stack.Screen name="earn" options={{ title: 'Earn Points' }} />
          <Stack.Screen name="spend" options={{ title: 'Spend Points' }} />
          <Stack.Screen name="couple/create" options={{ title: 'Create Couple' }} />
          <Stack.Screen name="couple/join" options={{ title: 'Join Couple' }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <DevToolbar />
        <StatusBar style="auto" />
      </ThemeProvider>
    </AuthProvider>
  );
}
