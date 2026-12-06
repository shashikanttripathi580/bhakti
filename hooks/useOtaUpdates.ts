import { useEffect, useRef } from 'react';
import { Alert, AppState, type AppStateStatus } from 'react-native';
import * as Updates from 'expo-updates';

const MIN_CHECK_INTERVAL_MS = 60_000;
const INITIAL_CHECK_DELAY_MS = 3_000;

/**
 * Checks for Expo OTA updates after initial startup settles and when returning
 * to foreground in release builds. Downloads updates in the background and offers
 * a clean restart so startup is never interrupted.
 */
export function useOtaUpdates() {
  const lastCheckRef = useRef<number>(0);
  const isCheckingRef = useRef<boolean>(false);
  const promptedUpdateRef = useRef<boolean>(false);

  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) {
      return;
    }

    const checkAndApplyUpdate = async (promptRestart: boolean) => {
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
        if (fetched.isNew && promptRestart && !promptedUpdateRef.current) {
          promptedUpdateRef.current = true;
          Alert.alert(
            'Update Ready',
            'A new update for Bhakti has been downloaded. Restart now to apply it?',
            [
              { text: 'Later', style: 'cancel' },
              {
                text: 'Restart Now',
                onPress: () => {
                  Updates.reloadAsync().catch(() => {});
                },
              },
            ]
          );
        }
      } catch {
        // Ignore network/offline errors silently during automatic update checks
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
