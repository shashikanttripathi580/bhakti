import { create } from 'zustand';

export interface Track {
  id: string;
  title: string;
  deityName?: string;
  aartiTitle?: string;
  mantraPreview?: string;
  url: string;
  thumbnailUrl?: string;
  imageSource?: any;
  audioSource?: any;
  type?: string;
  lyrics?: string[];
}

export interface AudioStore {
  currentTrack: Track | null;
  playlist: Track[];
  isPlaying: boolean;
  duration: number;
  position: number;
  isLooping: boolean;
  seekTarget: number | null;

  // Actions
  setCurrentTrack: (track: Track | null) => void;
  setPlaylist: (tracks: Track[]) => void;
  playNextTrack: () => void;
  playPreviousTrack: () => void;
  setIsPlaying: (isPlaying?: boolean) => void;
  setIsLooping: (isLooping?: boolean) => void;
  seekTo: (positionMillis: number) => void;
  clearSeekTarget: () => void;
  updateProgress: (position: number, duration: number) => void;
  resetTrack: () => void;
}

export const useAudioStore = create<AudioStore>((set) => ({
  currentTrack: null,
  playlist: [],
  isPlaying: false,
  duration: 0,
  position: 0,
  isLooping: false,
  seekTarget: null,

  setCurrentTrack: (track: Track | null) =>
    set({
      currentTrack: track,
      position: 0,
      duration: 0,
      seekTarget: null,
    }),

  setPlaylist: (playlist: Track[]) => set({ playlist }),

  setIsLooping: (isLooping?: boolean) =>
    set((state) => ({
      isLooping: typeof isLooping === 'boolean' ? isLooping : !state.isLooping,
    })),

  seekTo: (positionMillis: number) =>
    set({
      position: positionMillis,
      seekTarget: positionMillis,
    }),

  clearSeekTarget: () => set({ seekTarget: null }),

  playNextTrack: () =>
    set((state) => {
      if (!state.currentTrack || state.playlist.length === 0) return {};
      const currentIndex = state.playlist.findIndex((t) => t.id === state.currentTrack?.id);
      const nextIndex = (currentIndex + 1) % state.playlist.length;
      return {
        currentTrack: state.playlist[nextIndex],
        position: 0,
        duration: 0,
        seekTarget: null,
        isPlaying: true,
      };
    }),

  playPreviousTrack: () =>
    set((state) => {
      if (!state.currentTrack || state.playlist.length === 0) return {};
      if (state.position > 3000) {
        return { position: 0, seekTarget: 0 };
      }
      const currentIndex = state.playlist.findIndex((t) => t.id === state.currentTrack?.id);
      const prevIndex = (currentIndex - 1 + state.playlist.length) % state.playlist.length;
      return {
        currentTrack: state.playlist[prevIndex],
        position: 0,
        duration: 0,
        seekTarget: null,
        isPlaying: true,
      };
    }),

  setIsPlaying: (isPlaying?: boolean) =>
    set((state) => ({
      isPlaying: typeof isPlaying === 'boolean' ? isPlaying : !state.isPlaying,
    })),

  updateProgress: (position: number, duration: number) =>
    set({
      position,
      duration,
    }),

  resetTrack: () =>
    set({
      currentTrack: null,
      isPlaying: false,
      position: 0,
      duration: 0,
      seekTarget: null,
    }),
}));
