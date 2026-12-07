import { Platform } from 'react-native';
import { create } from 'zustand';

export interface UserProfile {
  name: string;
  email?: string;
  photoUrl?: string;
  authProvider: 'name' | 'google';
  signedInAt: number;
}

export interface UserStore {
  user: UserProfile | null;
  isHydrated: boolean;
  hydrateUser: () => Promise<void>;
  signInWithName: (name: string) => boolean;
  signInWithGoogleUser: (payload: {
    name: string;
    email?: string;
    photoUrl?: string;
  }) => void;
  updateDisplayName: (name: string) => boolean;
  signOut: () => void;
}

const STORAGE_KEY = 'nirakaar_bhaktimay_user_v1';
const PROFILE_FILENAME = 'nirakaar-user-profile.json';

function getLegacyFileSystem(): typeof import('expo-file-system/legacy') | null {
  try {
    return require('expo-file-system/legacy') as typeof import('expo-file-system/legacy');
  } catch {
    return null;
  }
}

function parseStoredProfile(raw: string | null): UserProfile | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (parsed && typeof parsed.name === 'string' && parsed.name.trim().length > 0) {
      return {
        name: parsed.name.trim(),
        email: parsed.email,
        photoUrl: parsed.photoUrl,
        authProvider: parsed.authProvider === 'google' ? 'google' : 'name',
        signedInAt: typeof parsed.signedInAt === 'number' ? parsed.signedInAt : Date.now(),
      };
    }
  } catch {
    // Ignore malformed JSON
  }
  return null;
}

async function readStoredProfileAsync(): Promise<UserProfile | null> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.localStorage) {
        return parseStoredProfile(window.localStorage.getItem(STORAGE_KEY));
      }
      return null;
    }

    const fs = getLegacyFileSystem();
    if (!fs || !fs.documentDirectory) {
      return null;
    }

    const uri = `${fs.documentDirectory}${PROFILE_FILENAME}`;
    const info = await fs.getInfoAsync(uri);
    if (!info.exists) {
      return null;
    }

    const raw = await fs.readAsStringAsync(uri);
    return parseStoredProfile(raw);
  } catch {
    return null;
  }
}

async function writeStoredProfileAsync(profile: UserProfile | null): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.localStorage) {
        if (profile) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
        } else {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      }
      return;
    }

    const fs = getLegacyFileSystem();
    if (!fs || !fs.documentDirectory) {
      return;
    }

    const uri = `${fs.documentDirectory}${PROFILE_FILENAME}`;
    if (!profile) {
      await fs.deleteAsync(uri, { idempotent: true });
      return;
    }

    await fs.writeAsStringAsync(uri, JSON.stringify(profile));
  } catch {
    // Ignore storage write errors gracefully
  }
}

export const useUserStore = create<UserStore>((set, get) => ({
  user: null,
  isHydrated: false,

  hydrateUser: async () => {
    if (get().isHydrated) return;
    const existing = await readStoredProfileAsync();
    // Preserve any immediate sign-in that completed while reading disk
    const current = get().user;
    set({ user: current ?? existing, isHydrated: true });
  },

  signInWithName: (rawName: string) => {
    const clean = rawName.trim();
    if (!clean) return false;
    const profile: UserProfile = {
      name: clean,
      authProvider: 'name',
      signedInAt: Date.now(),
    };
    set({ user: profile, isHydrated: true });
    void writeStoredProfileAsync(profile);
    return true;
  },

  signInWithGoogleUser: ({ name, email, photoUrl }) => {
    const clean = (name || email || 'Bhakt').trim();
    const profile: UserProfile = {
      name: clean,
      email: email?.trim() || undefined,
      photoUrl: photoUrl?.trim() || undefined,
      authProvider: 'google',
      signedInAt: Date.now(),
    };
    set({ user: profile, isHydrated: true });
    void writeStoredProfileAsync(profile);
  },

  updateDisplayName: (rawName: string) => {
    const clean = rawName.trim();
    const current = get().user;
    if (!clean || !current) return false;
    const updated: UserProfile = {
      ...current,
      name: clean,
    };
    set({ user: updated });
    void writeStoredProfileAsync(updated);
    return true;
  },

  signOut: () => {
    set({ user: null, isHydrated: true });
    void writeStoredProfileAsync(null);
  },
}));
