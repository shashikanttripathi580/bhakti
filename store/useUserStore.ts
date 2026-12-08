import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { USER_SYNC_API_URL } from '@/constants/viewsConfig';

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
const INSTALL_ID_KEY = 'nirakaar_bhaktimay_install_id_v1';
const PROFILE_FILENAME = 'nirakaar-user-profile.json';
const INSTALL_ID_FILENAME = 'nirakaar-install-id.txt';

let cachedInstallId: string | null = null;

async function getOrCreateInstallIdAsync(): Promise<string> {
  if (cachedInstallId) return cachedInstallId;
  const fallbackId = `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;

  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.localStorage) {
        const existing = window.localStorage.getItem(INSTALL_ID_KEY);
        if (existing && existing.trim().length >= 4) {
          cachedInstallId = existing.trim();
          return cachedInstallId;
        }
        window.localStorage.setItem(INSTALL_ID_KEY, fallbackId);
      }
      cachedInstallId = fallbackId;
      return cachedInstallId;
    }

    const fs = getLegacyFileSystem();
    if (!fs || !fs.documentDirectory) {
      cachedInstallId = fallbackId;
      return cachedInstallId;
    }

    const uri = `${fs.documentDirectory}${INSTALL_ID_FILENAME}`;
    const info = await fs.getInfoAsync(uri);
    if (info.exists) {
      const stored = (await fs.readAsStringAsync(uri)).trim();
      if (stored.length >= 4) {
        cachedInstallId = stored;
        return stored;
      }
    }

    await fs.writeAsStringAsync(uri, fallbackId);
    cachedInstallId = fallbackId;
    return fallbackId;
  } catch {
    cachedInstallId = fallbackId;
    return fallbackId;
  }
}

async function syncUserPresenceAsync(profile: UserProfile | null): Promise<void> {
  if (!USER_SYNC_API_URL) return;
  try {
    const installId = await getOrCreateInstallIdAsync();
    const userKey =
      profile?.authProvider === 'google' && profile.email
        ? `google:${profile.email.trim().toLowerCase()}`
        : `device:${installId}`;

    await fetch(USER_SYNC_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userKey,
        name: profile?.name || 'Guest Bhakt',
        email: profile?.email || '',
        photoUrl: profile?.photoUrl || '',
        authProvider: profile?.authProvider ?? 'guest',
        platform: Platform.OS,
        appVersion: Constants.expoConfig?.version || '1.0.0',
      }),
    });
  } catch {
    // Non-critical background sync — ignore offline errors silently
  }
}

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
    if (get().isHydrated) {
      void syncUserPresenceAsync(get().user);
      return;
    }
    const existing = await readStoredProfileAsync();
    // Preserve any immediate sign-in that completed while reading disk
    const current = get().user;
    const resolved = current ?? existing;
    set({ user: resolved, isHydrated: true });
    void syncUserPresenceAsync(resolved);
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
    void syncUserPresenceAsync(profile);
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
    void syncUserPresenceAsync(profile);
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
    void syncUserPresenceAsync(updated);
    return true;
  },

  signOut: () => {
    set({ user: null, isHydrated: true });
    void writeStoredProfileAsync(null);
  },
}));
