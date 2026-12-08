import { ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { InstallPrompt } from '@/components/pwa/install-prompt';
import { AnimatedSplash } from '@/components/splash/animated-splash';
import { AppTheme } from '@/constants/theme';
import { UnreadMessagesProvider } from '@/contexts/unread-messages-context';
import { UserProvider } from '@/contexts/user-context';
import { useAppSplash } from '@/hooks/use-app-splash';

export const unstable_settings = {
  initialRouteName: 'index',
};

export default function RootLayout() {
  const { isSplashVisible } = useAppSplash();

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaProvider>
        <UserProvider>
          <UnreadMessagesProvider>
            <ThemeProvider value={AppTheme}>
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: '#0D0D0D' },
                }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="login" />
                <Stack.Screen name="register" />
                <Stack.Screen name="register-identity" />
                <Stack.Screen name="onboarding" />
                <Stack.Screen name="profile/[id]" />
                <Stack.Screen name="chat/[id]" />
                <Stack.Screen name="room/[id]" />
                <Stack.Screen name="event/[id]" />
                <Stack.Screen name="notifications" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
              </Stack>
              <StatusBar style="light" />
              {!isSplashVisible ? <InstallPrompt /> : null}
            </ThemeProvider>
          </UnreadMessagesProvider>
        </UserProvider>
      </SafeAreaProvider>

      {isSplashVisible ? <AnimatedSplash /> : null}
    </View>
  );
}
