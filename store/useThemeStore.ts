import { Platform, useColorScheme } from 'react-native';
import { create } from 'zustand';
import {
  AppTheme,
  DARK_THEME,
  LIGHT_THEME,
  ThemeMode,
  ThemePreference,
} from '@/constants/theme';

export interface ThemeStore {
  preference: ThemePreference;
  isHydrated: boolean;
  hydrateTheme: () => Promise<void>;
  setThemePreference: (preference: ThemePreference) => void;
  toggleLightDark: (systemScheme?: 'light' | 'dark' | 'unspecified' | null) => ThemeMode;
}

const STORAGE_KEY = 'nirakaar_bhaktimay_theme_v1';
const THEME_FILENAME = 'nirakaar-theme-preference.json';

function getLegacyFileSystem(): typeof import('expo-file-system/legacy') | null {
  try {
    return require('expo-file-system/legacy') as typeof import('expo-file-system/legacy');
  } catch {
    return null;
  }
}

function parsePreference(raw: string | null): ThemePreference | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { preference?: unknown };
    if (
      parsed?.preference === 'dark' ||
      parsed?.preference === 'light' ||
      parsed?.preference === 'system'
    ) {
      return parsed.preference;
    }
  } catch {
    // Ignore malformed JSON
  }
  return null;
}

async function readStoredPreferenceAsync(): Promise<ThemePreference | null> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.localStorage) {
        return parsePreference(window.localStorage.getItem(STORAGE_KEY));
      }
      return null;
    }

    const fs = getLegacyFileSystem();
    if (!fs || !fs.documentDirectory) {
      return null;
    }

    const uri = `${fs.documentDirectory}${THEME_FILENAME}`;
    const info = await fs.getInfoAsync(uri);
    if (!info.exists) {
      return null;
    }

    const raw = await fs.readAsStringAsync(uri);
    return parsePreference(raw);
  } catch {
    return null;
  }
}

async function writeStoredPreferenceAsync(preference: ThemePreference): Promise<void> {
  try {
    const payload = JSON.stringify({ preference });
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, payload);
      }
      return;
    }

    const fs = getLegacyFileSystem();
    if (!fs || !fs.documentDirectory) {
      return;
    }

    const uri = `${fs.documentDirectory}${THEME_FILENAME}`;
    await fs.writeAsStringAsync(uri, payload);
  } catch {
    // Ignore storage write failures gracefully
  }
}

export function resolveThemeMode(
  preference: ThemePreference,
  systemScheme?: 'light' | 'dark' | 'unspecified' | null
): ThemeMode {
  if (preference === 'light') return 'light';
  if (preference === 'dark') return 'dark';
  return systemScheme === 'light' ? 'light' : 'dark';
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  preference: 'dark',
  isHydrated: false,

  hydrateTheme: async () => {
    if (get().isHydrated) return;
    const stored = await readStoredPreferenceAsync();
    if (stored) {
      set({ preference: stored, isHydrated: true });
    } else {
      set({ isHydrated: true });
    }
  },

  setThemePreference: (preference: ThemePreference) => {
    set({ preference, isHydrated: true });
    void writeStoredPreferenceAsync(preference);
  },

  toggleLightDark: (systemScheme?: 'light' | 'dark' | 'unspecified' | null) => {
    const currentResolved = resolveThemeMode(get().preference, systemScheme);
    const nextMode: ThemeMode = currentResolved === 'dark' ? 'light' : 'dark';
    set({ preference: nextMode, isHydrated: true });
    void writeStoredPreferenceAsync(nextMode);
    return nextMode;
  },
}));

/**
 * Returns the active AppTheme colors and metadata based on stored preference
 * (`dark` default, `light`, or `system`).
 */
export function useAppTheme(): AppTheme & { preference: ThemePreference } {
  const preference = useThemeStore((state) => state.preference);
  const systemScheme = useColorScheme();
  const mode = resolveThemeMode(preference, systemScheme);
  const base = mode === 'light' ? LIGHT_THEME : DARK_THEME;
  return {
    ...base,
    preference,
  };
}
