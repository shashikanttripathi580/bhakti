import { DeityCardItem } from '@/constants/deitiesData';
import { Track } from '@/store/useAudioStore';

export type HomeCategoryId = 'all' | 'aarti' | 'mantra' | 'chalisa' | 'bhajan';

export interface CategoryOption {
  id: HomeCategoryId;
  label: string;
}

const BILINGUAL_ALIASES: Record<string, string[]> = {
  ganesh: ['गणेश', 'ganesha', 'vighnaharta'],
  ganesha: ['गणेश', 'ganesh'],
  shiv: ['शिव', 'shiva', 'mahadev', 'bholenath', 'महादेव', 'भोलेनाथ', 'ओंकारा', 'शिवाय'],
  shiva: ['शिव', 'shiv', 'mahadev', 'महादेव', 'शिवाय'],
  shivaya: ['शिवाय', 'शिव', 'shiva', 'नमः'],
  namah: ['नमः', 'शिवाय', 'ॐ'],
  om: ['ॐ', 'ओम'],
  mahadev: ['महादेव', 'शिव', 'shiva'],
  hanuman: ['हनुमान', 'bajrang', 'अंजनि', 'पवनसुत', 'maruti'],
  ram: ['राम', 'rama', 'raghunath', 'रामचंद्र'],
  rama: ['राम', 'ram', 'रामचंद्र'],
  krishna: ['कृष्ण', 'kunjbihari', 'मुरारी', 'कान्हा', 'कुंजबिहारी'],
  durga: ['दुर्गा', 'ambe', 'अम्बे', 'गौरी', 'माता', 'mata'],
  ambe: ['अम्बे', 'दुर्गा', 'durga'],
  gayatri: ['गायत्री', 'vedic', 'भूर्भुवः'],
  mrityunjaya: ['मृत्युंजय', 'त्र्यम्बकं', 'shiva', 'शिव'],
  chalisa: ['चालीसा', 'stuti', 'स्तुति', 'दोहा', 'चौपाई', 'श्लोक', 'वंदना', 'shloka', 'vandana'],
  stuti: ['स्तुति', 'श्लोक', 'वंदना', 'stuti', 'shloka', 'vandana', 'रामाय', 'रामभद्राय'],
  shloka: ['श्लोक', 'स्तुति', 'वंदना', 'shloka', 'stuti', 'रामाय'],
  vandana: ['वंदना', 'स्तुति', 'vandana', 'stuti', 'रामाय'],
  aarti: ['आरती', 'arti'],
  arti: ['आरती', 'aarti'],
  mantra: ['मंत्र', 'chanting', 'जाप'],
  bhajan: ['भजन'],
};

function getSearchableText(item: Track | DeityCardItem): string {
  const parts: string[] = [
    item.id,
    item.title,
    item.deityName ?? '',
    item.aartiTitle ?? '',
    item.type ?? '',
    item.mantraPreview ?? '',
  ];

  if ('tagline' in item && item.tagline) {
    parts.push(item.tagline);
  }
  if ('blessing' in item && item.blessing) {
    parts.push(item.blessing);
  }
  if (Array.isArray(item.lyrics) && item.lyrics.length > 0) {
    parts.push(item.lyrics.join(' '));
  }

  return parts.join(' ').toLowerCase();
}

export function matchesSearchQuery(item: Track | DeityCardItem, query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;

  const haystack = getSearchableText(item);
  if (haystack.includes(trimmed)) return true;

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  return tokens.every((token) => {
    const candidates = [token, ...(BILINGUAL_ALIASES[token] ?? [])];
    return candidates.some((candidate) => haystack.includes(candidate.toLowerCase()));
  });
}

function classifyTrackCategories(
  item: Track | DeityCardItem,
  defaultKind: 'aarti' | 'mantra' | 'stuti'
): Set<HomeCategoryId> {
  const categories = new Set<HomeCategoryId>(['all']);
  const metaText = `${item.title} ${item.aartiTitle ?? ''} ${item.type ?? ''}`.toLowerCase();

  if (metaText.includes('आरती') || metaText.includes('aarti') || defaultKind === 'aarti') {
    categories.add('aarti');
  }
  if (
    metaText.includes('मंत्र') ||
    metaText.includes('mantra') ||
    metaText.includes('chanting')
  ) {
    categories.add('mantra');
  }
  if (
    defaultKind === 'stuti' ||
    metaText.includes('चालीसा') ||
    metaText.includes('chalisa') ||
    metaText.includes('स्तुति') ||
    metaText.includes('stuti') ||
    metaText.includes('stotra') ||
    metaText.includes('स्तोत्र') ||
    metaText.includes('श्लोक') ||
    metaText.includes('shloka') ||
    metaText.includes('वंदना') ||
    metaText.includes('vandana')
  ) {
    categories.add('chalisa');
  }
  if (metaText.includes('भजन') || metaText.includes('bhajan')) {
    categories.add('bhajan');
  }

  if (categories.size === 1) {
    categories.add(defaultKind === 'stuti' ? 'chalisa' : defaultKind);
  }

  return categories;
}

export function getAvailableCategories(
  aartis: DeityCardItem[],
  mantras: Track[],
  stutis: DeityCardItem[] = []
): CategoryOption[] {
  const base: CategoryOption[] = [
    { id: 'all', label: 'सभी' },
    { id: 'aarti', label: 'आरती' },
    { id: 'mantra', label: 'मंत्र' },
    { id: 'chalisa', label: 'चालीसा व स्तुति' },
  ];

  const hasBhajan =
    aartis.some((item) => classifyTrackCategories(item, 'aarti').has('bhajan')) ||
    mantras.some((item) => classifyTrackCategories(item, 'mantra').has('bhajan')) ||
    stutis.some((item) => classifyTrackCategories(item, 'stuti').has('bhajan'));

  if (hasBhajan) {
    base.push({ id: 'bhajan', label: 'भजन' });
  }

  return base;
}

export function filterCatalogItems<T extends Track | DeityCardItem>(
  items: T[],
  defaultKind: 'aarti' | 'mantra' | 'stuti',
  category: HomeCategoryId,
  query: string
): T[] {
  return items.filter((item) => {
    if (category !== 'all' && !classifyTrackCategories(item, defaultKind).has(category)) {
      return false;
    }
    return matchesSearchQuery(item, query);
  });
}
