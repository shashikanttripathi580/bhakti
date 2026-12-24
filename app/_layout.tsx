import '../global.css';
import React, { useEffect } from 'react';
import { AppState, LogBox, View, Text, TouchableOpacity } from 'react-native';
import { preloadTempleBellAudio } from '@/utils/bellAudio';
import { preloadFlowerAssets } from '@/components/interactive/FlowerDrop';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAudioController } from '@/hooks/useAudioController';
import { useOtaUpdates } from '@/hooks/useOtaUpdates';
import { OmLaunchLoader } from '@/components/common/OmLoader';
import { WelcomeAuthModal } from '@/components/auth/WelcomeAuthModal';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useUserStore } from '@/store/useUserStore';
import { useAppTheme, useThemeStore } from '@/store/useThemeStore';
import { useViewsStore } from '@/store/useViewsStore';
import { useYoutubeStore } from '@/store/useYoutubeStore';

// Suppress known non-critical Expo Go environment warning regarding ExponentAV native module
LogBox.ignoreLogs([
  'ExponentAV',
  'Cannot find native module',
  'expo-av',
]);

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View
          style={{
            flex: 1,
            backgroundColor: '#121212',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 24,
          }}
        >
          <Text style={{ color: '#FFD700', fontSize: 36, marginBottom: 12 }}>ॐ</Text>
          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 18,
              fontWeight: '700',
              textAlign: 'center',
              marginBottom: 8,
            }}
          >
            Nirakaar Bhaktimay
          </Text>
          <Text
            style={{
              color: '#A3A3A3',
              fontSize: 12,
              textAlign: 'center',
              marginBottom: 20,
            }}
          >
            {this.state.message}
          </Text>
          <TouchableOpacity
            onPress={() => this.setState({ hasError: false, message: '' })}
            style={{
              backgroundColor: '#FF7F50',
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderRadius: 12,
            }}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>
              Retry
            </Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function RootLayout() {
  const theme = useAppTheme();

  // Global audio engine controller for background audio and store sync
  useAudioController();
  // Check and download Expo OTA updates silently in release builds
  useOtaUpdates();

  // Hydrate stored theme, user name/profile, and fetch remote song/lyrics catalog & global views
  useEffect(() => {
    preloadTempleBellAudio();
    preloadFlowerAssets();
    void useThemeStore.getState().hydrateTheme();
    void useUserStore.getState().hydrateUser();
    void useCatalogStore.getState().fetchCatalog();
    void useViewsStore.getState().fetchViews();
    void useYoutubeStore.getState().fetchLatestYoutube();

    let lastSyncAt = Date.now();
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active' && Date.now() - lastSyncAt > 300_000) {
        lastSyncAt = Date.now();
        void useUserStore.getState().hydrateUser();
      }
    });
    return () => sub.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.background }}>
      <SafeAreaProvider>
        <AppErrorBoundary>
          <StatusBar style={theme.statusBar} />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: theme.background },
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
            <Stack.Screen
              name="oauthredirect"
              options={{
                headerShown: false,
                animation: 'none',
              }}
            />
          </Stack>
          <OmLaunchLoader />
          <WelcomeAuthModal />
        </AppErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
