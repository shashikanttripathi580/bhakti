import { create } from 'zustand';
import { CATALOG_URL } from '@/constants/catalogConfig';
import { DEITY_AARTIS, DeityCardItem } from '@/constants/deitiesData';
import { DEFAULT_MANTRAS } from '@/constants/mantrasData';
import { DEFAULT_STUTIS } from '@/constants/stutisData';
import { Track } from '@/store/useAudioStore';

interface RemoteAartiPayload {
  id: string;
  title: string;
  deityName: string;
  aartiTitle: string;
  tagline: string;
  type?: string;
  url: string;
  thumbnailUrl?: string;
  mantraPreview?: string;
  blessing?: string;
  lyrics: string[];
}

interface RemoteMantraPayload {
  id: string;
  title: string;
  type?: string;
  url: string;
  thumbnailUrl?: string;
  lyrics?: string[];
}

interface RemoteCatalogPayload {
  aartis?: RemoteAartiPayload[];
  mantras?: RemoteMantraPayload[];
  stutis?: RemoteAartiPayload[];
}

export interface CatalogStore {
  aartis: DeityCardItem[];
  mantras: Track[];
  stutis: DeityCardItem[];
  source: 'local' | 'remote';
  isLoading: boolean;
  error: string | null;
  lastSyncedAt: number | null;
  fetchCatalog: (forceRefresh?: boolean) => Promise<void>;
}

const REQUEST_TIMEOUT_MS = 8000;

function mapRemoteDeityCard(
  item: RemoteAartiPayload,
  fallbackList: DeityCardItem[],
  defaultType: string
): DeityCardItem {
  const localMatch = fallbackList.find((a) => a.id === item.id);
  const remoteImage = item.thumbnailUrl ? { uri: item.thumbnailUrl } : undefined;
  return {
    id: item.id,
    title: item.title,
    deityName: item.deityName,
    aartiTitle: item.aartiTitle,
    tagline: item.tagline,
    type: item.type ?? localMatch?.type ?? defaultType,
    url: item.url,
    thumbnailUrl: item.thumbnailUrl,
    imageSource: remoteImage ?? localMatch?.imageSource,
    audioSource: item.url ? undefined : localMatch?.audioSource,
    mantraPreview: item.mantraPreview ?? localMatch?.mantraPreview ?? '',
    blessing: item.blessing ?? localMatch?.blessing ?? '',
    lyrics: Array.isArray(item.lyrics) ? item.lyrics : (localMatch?.lyrics ?? []),
  };
}

function mapRemoteMantra(item: RemoteMantraPayload): Track {
  const localMatch = DEFAULT_MANTRAS.find((m) => m.id === item.id);
  const remoteImage = item.thumbnailUrl ? { uri: item.thumbnailUrl } : undefined;
  return {
    id: item.id,
    title: item.title,
    type: item.type ?? localMatch?.type ?? 'Mantra',
    url: item.url,
    thumbnailUrl: item.thumbnailUrl,
    imageSource: remoteImage ?? localMatch?.imageSource,
    audioSource: item.url ? undefined : localMatch?.audioSource,
    lyrics: Array.isArray(item.lyrics) ? item.lyrics : (localMatch?.lyrics ?? []),
  };
}

export const useCatalogStore = create<CatalogStore>((set, get) => ({
  aartis: DEITY_AARTIS,
  mantras: DEFAULT_MANTRAS,
  stutis: DEFAULT_STUTIS,
  source: 'local',
  isLoading: false,
  error: null,
  lastSyncedAt: null,

  fetchCatalog: async (forceRefresh = false) => {
    if (!CATALOG_URL || get().isLoading) {
      return;
    }

    set({ isLoading: true, error: null });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const requestUrl = forceRefresh
        ? `${CATALOG_URL}${CATALOG_URL.includes('?') ? '&' : '?'}t=${Date.now()}`
        : CATALOG_URL;
      const response = await fetch(requestUrl, {
        signal: controller.signal,
        cache: forceRefresh ? 'no-store' : 'default',
        headers: forceRefresh ? { 'Cache-Control': 'no-cache' } : undefined,
      });
      if (!response.ok) {
        throw new Error(`Catalog fetch failed (${response.status})`);
      }

      const data = (await response.json()) as RemoteCatalogPayload;
      const nextAartis =
        Array.isArray(data.aartis) && data.aartis.length > 0
          ? data.aartis
              .filter((a) => a && a.id && a.title && a.url)
              .map((a) => mapRemoteDeityCard(a, DEITY_AARTIS, 'आरती'))
          : DEITY_AARTIS;
      const nextMantras =
        Array.isArray(data.mantras) && data.mantras.length > 0
          ? data.mantras.filter((m) => m && m.id && m.title && m.url).map(mapRemoteMantra)
          : DEFAULT_MANTRAS;
      const nextStutis =
        Array.isArray(data.stutis) && data.stutis.length > 0
          ? data.stutis
              .filter((s) => s && s.id && s.title && s.url)
              .map((s) => mapRemoteDeityCard(s, DEFAULT_STUTIS, 'स्तुति'))
          : DEFAULT_STUTIS;

      set({
        aartis: nextAartis,
        mantras: nextMantras,
        stutis: nextStutis,
        source: 'remote',
        isLoading: false,
        error: null,
        lastSyncedAt: Date.now(),
      });
    } catch (err) {
      set({
        isLoading: false,
        error: err instanceof Error ? err.message : 'Unable to load remote catalog',
      });
    } finally {
      clearTimeout(timer);
    }
  },
}));
