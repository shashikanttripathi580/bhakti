import { create } from 'zustand';
import { YOUTUBE_LATEST_API_URL } from '@/constants/viewsConfig';

export interface YoutubeLatestVideo {
  videoId: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  publishedAt: string;
}

export interface YoutubeStore {
  channelTitle: string;
  channelUrl: string;
  latest: YoutubeLatestVideo | null;
  videos: YoutubeLatestVideo[];
  isLoading: boolean;
  lastSyncedAt: number | null;
  fetchLatestYoutube: (forceRefresh?: boolean) => Promise<void>;
}

const REQUEST_TIMEOUT_MS = 8000;
const DEFAULT_CHANNEL_URL = 'https://www.youtube.com/@NirakaarTmmBhakti';

export const useYoutubeStore = create<YoutubeStore>((set, get) => ({
  channelTitle: 'Nirakaar TMM Bhaktimay',
  channelUrl: DEFAULT_CHANNEL_URL,
  latest: null,
  videos: [],
  isLoading: false,
  lastSyncedAt: null,

  fetchLatestYoutube: async (forceRefresh = false) => {
    if (!YOUTUBE_LATEST_API_URL || get().isLoading) return;

    set({ isLoading: true });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const url = forceRefresh
        ? `${YOUTUBE_LATEST_API_URL}${YOUTUBE_LATEST_API_URL.includes('?') ? '&' : '?'}t=${Date.now()}`
        : YOUTUBE_LATEST_API_URL;
      const response = await fetch(url, {
        signal: controller.signal,
        cache: forceRefresh ? 'no-store' : 'default',
      });
      if (!response.ok) {
        throw new Error(`YouTube latest fetch failed (${response.status})`);
      }

      const data = (await response.json()) as {
        channelTitle?: string;
        channelUrl?: string;
        latest?: YoutubeLatestVideo | null;
        videos?: YoutubeLatestVideo[];
      };

      const videos = Array.isArray(data.videos)
        ? data.videos.filter((v) => v && v.videoId && v.url)
        : [];
      const latest = data.latest && data.latest.url ? data.latest : videos[0] ?? null;

      set({
        channelTitle: data.channelTitle || 'Nirakaar TMM Bhaktimay',
        channelUrl: data.channelUrl || DEFAULT_CHANNEL_URL,
        latest,
        videos,
        isLoading: false,
        lastSyncedAt: Date.now(),
      });
    } catch {
      set({ isLoading: false });
    } finally {
      clearTimeout(timer);
    }
  },
}));
