import { create } from 'zustand';
import { VIEWS_API_URL } from '@/constants/viewsConfig';

const REQUEST_TIMEOUT_MS = 8000;
const RECORD_COOLDOWN_MS = 15_000;

export interface ViewsStore {
  counts: Record<string, number>;
  totalViews: number;
  isFetching: boolean;
  lastSyncedAt: number | null;
  lastRecordedByTrack: Record<string, number>;
  fetchViews: (force?: boolean) => Promise<void>;
  recordTrackPlay: (trackId: string, force?: boolean) => Promise<void>;
}

function sumCounts(counts: Record<string, number>): number {
  let total = 0;
  for (const val of Object.values(counts)) {
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      total += Math.trunc(val);
    }
  }
  return total;
}

export const useViewsStore = create<ViewsStore>((set, get) => ({
  counts: {},
  totalViews: 0,
  isFetching: false,
  lastSyncedAt: null,
  lastRecordedByTrack: {},

  fetchViews: async (force = false) => {
    if (!VIEWS_API_URL || get().isFetching) return;

    set({ isFetching: true });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const url = force
        ? `${VIEWS_API_URL}${VIEWS_API_URL.includes('?') ? '&' : '?'}t=${Date.now()}`
        : VIEWS_API_URL;
      const response = await fetch(url, {
        signal: controller.signal,
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error(`Views fetch failed (${response.status})`);
      }

      const data = (await response.json()) as {
        counts?: Record<string, number>;
      };

      if (data?.counts && typeof data.counts === 'object') {
        const currentCounts = get().counts;
        const merged: Record<string, number> = { ...data.counts };
        for (const [id, localVal] of Object.entries(currentCounts)) {
          if (typeof localVal === 'number' && localVal > (merged[id] ?? 0)) {
            merged[id] = localVal;
          }
        }
        set({
          counts: merged,
          totalViews: sumCounts(merged),
          lastSyncedAt: Date.now(),
          isFetching: false,
        });
        return;
      }
      set({ isFetching: false });
    } catch {
      set({ isFetching: false });
    } finally {
      clearTimeout(timer);
    }
  },

  recordTrackPlay: async (trackId: string, force = false) => {
    const cleanId = trackId?.trim();
    if (!cleanId || !VIEWS_API_URL) return;

    const now = Date.now();
    const lastRecorded = get().lastRecordedByTrack[cleanId] ?? 0;
    if (!force && now - lastRecorded < RECORD_COOLDOWN_MS) {
      return;
    }

    // Optimistic UI increment + record timestamp to prevent double counts
    set((state) => {
      const nextCount = (state.counts[cleanId] ?? 0) + 1;
      const nextCounts = { ...state.counts, [cleanId]: nextCount };
      return {
        counts: nextCounts,
        totalViews: sumCounts(nextCounts),
        lastRecordedByTrack: { ...state.lastRecordedByTrack, [cleanId]: now },
      };
    });

    try {
      const response = await fetch(VIEWS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackId: cleanId }),
      });
      if (!response.ok) return;

      const data = (await response.json()) as {
        trackId?: string;
        views?: number;
      };
      if (typeof data?.views === 'number' && Number.isFinite(data.views)) {
        const authoritative = Math.trunc(data.views);
        set((state) => {
          const nextCounts = {
            ...state.counts,
            [cleanId]: Math.max(authoritative, state.counts[cleanId] ?? 0),
          };
          return {
            counts: nextCounts,
            totalViews: sumCounts(nextCounts),
          };
        });
      }
    } catch {
      // Keep optimistic count silently if network is temporarily unavailable
    }
  },
}));
