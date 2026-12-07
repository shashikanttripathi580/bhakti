import { Platform } from 'react-native';
import { create } from 'zustand';
import { File, Paths } from 'expo-file-system';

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
  hydrateUser: () => void;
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

function readStoredProfile(): UserProfile | null {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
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
      }
      return null;
    }

    const file = new File(Paths.document, PROFILE_FILENAME);
    if (!file.exists) {
      return null;
    }
    const raw = file.textSync();
    if (!raw) return null;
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
    // Return null cleanly if storage is empty or corrupted
  }
  return null;
}

function writeStoredProfile(profile: UserProfile | null): void {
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

    const file = new File(Paths.document, PROFILE_FILENAME);
    if (!profile) {
      if (file.exists) {
        file.delete();
      }
      return;
    }

    if (!file.exists) {
      file.create({ intermediates: true, overwrite: true });
    }
    file.write(JSON.stringify(profile));
  } catch {
    // Ignore storage write errors gracefully
  }
}

export const useUserStore = create<UserStore>((set, get) => ({
  user: null,
  isHydrated: false,

  hydrateUser: () => {
    if (get().isHydrated) return;
    const existing = readStoredProfile();
    set({ user: existing, isHydrated: true });
  },

  signInWithName: (rawName: string) => {
    const clean = rawName.trim();
    if (!clean) return false;
    const profile: UserProfile = {
      name: clean,
      authProvider: 'name',
      signedInAt: Date.now(),
    };
    writeStoredProfile(profile);
    set({ user: profile, isHydrated: true });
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
    writeStoredProfile(profile);
    set({ user: profile, isHydrated: true });
  },

  updateDisplayName: (rawName: string) => {
    const clean = rawName.trim();
    const current = get().user;
    if (!clean || !current) return false;
    const updated: UserProfile = {
      ...current,
      name: clean,
    };
    writeStoredProfile(updated);
    set({ user: updated });
    return true;
  },

  signOut: () => {
    writeStoredProfile(null);
    set({ user: null, isHydrated: true });
  },
}));
