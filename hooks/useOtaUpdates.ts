import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import * as Updates from 'expo-updates';
import { useAudioStore } from '@/store/useAudioStore';

const MIN_CHECK_INTERVAL_MS = 60_000;
const INITIAL_CHECK_DELAY_MS = 400;
const AUTO_RELOAD_STARTUP_WINDOW_MS = 6_000;

/**
 * Automatically checks for, downloads, and applies Expo OTA updates in release builds
 * without any manual button or intrusive restart alert.
 * - During initial startup (when no audio is playing), newly fetched updates reload seamlessly.
 * - If audio is actively playing or the check finishes mid-session, the downloaded update
 *   is staged silently and applies automatically on the next app launch.
 */
export function useOtaUpdates() {
  const mountTimeRef = useRef<number>(Date.now());
  const lastCheckRef = useRef<number>(0);
  const isCheckingRef = useRef<boolean>(false);

  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) {
      return;
    }

    const checkAndApplyUpdate = async (allowAutoReload: boolean) => {
      const now = Date.now();
      if (isCheckingRef.current || now - lastCheckRef.current < MIN_CHECK_INTERVAL_MS) {
        return;
      }

      isCheckingRef.current = true;
      lastCheckRef.current = now;

      try {
        const update = await Updates.checkForUpdateAsync();
        if (!update.isAvailable) {
          return;
        }

        const fetched = await Updates.fetchUpdateAsync();
        if (!fetched.isNew) {
          return;
        }

        const { isPlaying, currentTrack } = useAudioStore.getState();
        const withinStartupWindow = Date.now() - mountTimeRef.current <= AUTO_RELOAD_STARTUP_WINDOW_MS;

        if (allowAutoReload && withinStartupWindow && !isPlaying && !currentTrack) {
          await Updates.reloadAsync();
        }
      } catch {
        // Ignore network/offline errors silently during automatic background update checks
      } finally {
        isCheckingRef.current = false;
      }
    };

    const timer = setTimeout(() => {
      void checkAndApplyUpdate(true);
    }, INITIAL_CHECK_DELAY_MS);

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        void checkAndApplyUpdate(false);
      }
    });

    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);
}
