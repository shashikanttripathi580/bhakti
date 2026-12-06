import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import * as Updates from 'expo-updates';

const MIN_CHECK_INTERVAL_MS = 60_000;

/**
 * Checks for Expo OTA updates on cold launch and when returning to foreground
 * in release builds. Automatically fetches and reloads on launch when a new
 * update is available so pushed changes reflect immediately.
 */
export function useOtaUpdates() {
  const lastCheckRef = useRef<number>(0);
  const isCheckingRef = useRef<boolean>(false);

  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) {
      return;
    }

    const checkAndApplyUpdate = async (reloadImmediately: boolean) => {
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
        if (fetched.isNew && reloadImmediately) {
          await Updates.reloadAsync({
            reloadScreenOptions: {
              backgroundColor: '#121212',
              fade: true,
              spinner: {
                enabled: true,
                color: '#FF7F50',
                size: 'medium',
              },
            },
          });
        }
      } catch {
        // Ignore network/offline errors silently during automatic update checks
      } finally {
        isCheckingRef.current = false;
      }
    };

    void checkAndApplyUpdate(true);

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        void checkAndApplyUpdate(false);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);
}
