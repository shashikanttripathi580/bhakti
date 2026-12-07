import '../global.css';
import React, { useEffect } from 'react';
import { LogBox } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAudioController } from '@/hooks/useAudioController';
import { useOtaUpdates } from '@/hooks/useOtaUpdates';
import { OmLaunchLoader } from '@/components/common/OmLoader';
import { WelcomeAuthModal } from '@/components/auth/WelcomeAuthModal';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useUserStore } from '@/store/useUserStore';

// Suppress known non-critical Expo Go environment warning regarding ExponentAV native module
LogBox.ignoreLogs([
  'ExponentAV',
  'Cannot find native module',
  'expo-av',
]);

export default function RootLayout() {
  // Global audio engine controller for background audio and store sync
  useAudioController();
  // Check and apply Expo OTA updates automatically in release builds
  useOtaUpdates();

  // Hand off seamlessly from native Om splash to animated OmLaunchLoader on mount
  useEffect(() => {
    void SplashScreen.hideAsync().catch(() => {});
  }, []);

  // Hydrate stored user name/profile and fetch remote song/lyrics catalog
  useEffect(() => {
    useUserStore.getState().hydrateUser();
    void useCatalogStore.getState().fetchCatalog();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#121212' }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#121212' },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="player"
            options={{
              presentation: 'modal',
              headerShown: false,
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen
            name="aarti-reader"
            options={{
              presentation: 'card',
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
        </Stack>
        <OmLaunchLoader />
        <WelcomeAuthModal />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
