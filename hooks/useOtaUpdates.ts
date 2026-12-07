import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import * as Updates from 'expo-updates';

const MIN_CHECK_INTERVAL_MS = 60_000;
const INITIAL_CHECK_DELAY_MS = 3_500;

/**
 * Automatically checks for and downloads Expo OTA updates in the background
 * after startup settles. Downloaded updates apply cleanly on next app launch
 * so active audio, animations, and Reanimated worklets are never interrupted.
 */
export function useOtaUpdates() {
  const lastCheckRef = useRef<number>(0);
  const isCheckingRef = useRef<boolean>(false);

  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) {
      return;
    }

    const fetchUpdateInBackground = async () => {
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
        await Updates.fetchUpdateAsync();
      } catch {
        // Ignore network/offline errors silently during automatic background update checks
      } finally {
        isCheckingRef.current = false;
      }
    };

    const timer = setTimeout(() => {
      void fetchUpdateInBackground();
    }, INITIAL_CHECK_DELAY_MS);

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        void fetchUpdateInBackground();
      }
    });

    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);
}
