import React from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Keyboard,
  useWindowDimensions,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAudioStore, Track } from '@/store/useAudioStore';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useUserStore } from '@/store/useUserStore';
import { useAppTheme, useThemeStore } from '@/store/useThemeStore';
import { useViewsStore } from '@/store/useViewsStore';
import { useYoutubeStore } from '@/store/useYoutubeStore';
import { formatShortDate, formatViewCount } from '@/constants/viewsConfig';
import { DeityCardItem } from '@/constants/deitiesData';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { DailyGitaCard } from '@/components/home/DailyGitaCard';
import { FlowerShowerOverlay } from '@/components/interactive/FlowerDrop';
import { openSocialUrl, SocialLinksRow } from '@/components/common/SocialLinksRow';
import {
  filterCatalogItems,
  getAvailableCategories,
  HomeCategoryId,
} from '@/utils/catalogFilter';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

const DAILY_DEITY_BY_WEEKDAY: Record<
  number,
  { label: string; deityId: string; deityTitle: string; imageUrl: string }
> = {
  0: {
    label: 'शुभ रविवार',
    deityId: 'deity_rama',
    deityTitle: 'भगवान सूर्य देव',
    imageUrl: 'https://bhakti-media-ekq.pages.dev/images/deities/surya.jpg',
  },
  1: {
    label: 'शुभ सोमवार',
    deityId: 'deity_shiva',
    deityTitle: 'देवाधिदेव महादेव',
    imageUrl: 'https://bhakti-media-ekq.pages.dev/images/deities/shiva.jpg',
  },
  2: {
    label: 'शुभ मंगलवार',
    deityId: 'deity_hanuman',
    deityTitle: 'संकटमोचन हनुमान जी',
    imageUrl: 'https://bhakti-media-ekq.pages.dev/images/deities/hanuman.jpg',
  },
  3: {
    label: 'शुभ बुधवार',
    deityId: 'deity_ganesha',
    deityTitle: 'भगवान श्री गणेश',
    imageUrl: 'https://bhakti-media-ekq.pages.dev/images/deities/ganesha.jpg',
  },
  4: {
    label: 'शुभ गुरुवार',
    deityId: 'deity_krishna',
    deityTitle: 'भगवान श्री हरि विष्णु',
    imageUrl: 'https://bhakti-media-ekq.pages.dev/images/deities/vishnu.jpg',
  },
  5: {
    label: 'शुभ शुक्रवार',
    deityId: 'deity_durga',
    deityTitle: 'माँ दुर्गा',
    imageUrl: 'https://bhakti-media-ekq.pages.dev/images/deities/durga.jpg',
  },
  6: {
    label: 'शुभ शनिवार',
    deityId: 'deity_hanuman',
    deityTitle: 'भगवान शनि देव',
    imageUrl: 'https://bhakti-media-ekq.pages.dev/images/deities/shani.jpg',
  },
};

function getTodayDeityConfig() {
  return DAILY_DEITY_BY_WEEKDAY[new Date().getDay()] ?? DAILY_DEITY_BY_WEEKDAY[1];
}

function formatHonorificName(rawName: string): string {
  const clean = rawName.trim();
  if (!clean) return 'भक्त जी';
  return /(?:\s+ji|जी)$/i.test(clean) ? clean : `${clean} जी`;
}

export default function HomeScreen() {
  const { currentTrack, isPlaying, setCurrentTrack, setIsPlaying, setPlaylist } =
    useAudioStore();
  const { aartis, mantras, stutis, error, fetchCatalog } = useCatalogStore();
  const user = useUserStore((state) => state.user);
  const viewCounts = useViewsStore((state) => state.counts);
  const fetchViews = useViewsStore((state) => state.fetchViews);
  const latestYoutube = useYoutubeStore((state) => state.latest);
  const youtubeChannelUrl = useYoutubeStore((state) => state.channelUrl);
  const fetchLatestYoutube = useYoutubeStore((state) => state.fetchLatestYoutube);
  const theme = useAppTheme();
  const toggleLightDark = useThemeStore((state) => state.toggleLightDark);
  const systemScheme = useColorScheme();
  const { width: windowWidth } = useWindowDimensions();
  const todayDeityConfig = React.useMemo(() => getTodayDeityConfig(), []);
  const todayDeityItem = React.useMemo(
    () => aartis.find((item) => item.id === todayDeityConfig.deityId),
    [aartis, todayDeityConfig.deityId]
  );
  const todayHindiGreeting = todayDeityConfig.label;

  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<HomeCategoryId>('all');
  const [isSearchFocused, setIsSearchFocused] = React.useState(false);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Responsive card width guaranteeing at least 2 cards are properly visible side-by-side on any phone screen
  const cardWidth = React.useMemo(() => {
    if (windowWidth >= 768) {
      return 220; // Tablets & desktop
    }
    // Mobile: exactly 2 full cards properly visible with smooth peek of 3rd
    // (windowWidth - 32px screen padding - 10px card gap) / 2.12
    return Math.floor((windowWidth - 42) / 2.12);
  }, [windowWidth]);

  React.useEffect(() => {
    setPlaylist([...aartis, ...mantras, ...stutis]);
  }, [aartis, mantras, stutis, setPlaylist]);

  const categories = React.useMemo(
    () => getAvailableCategories(aartis, mantras, stutis),
    [aartis, mantras, stutis]
  );

  const filteredAartis = React.useMemo(
    () => filterCatalogItems(aartis, 'aarti', selectedCategory, searchQuery),
    [aartis, selectedCategory, searchQuery]
  );

  const filteredMantras = React.useMemo(
    () => filterCatalogItems(mantras, 'mantra', selectedCategory, searchQuery),
    [mantras, selectedCategory, searchQuery]
  );

  const { dailyMantras, navgrahMantras, jyotirlingaMantras, navdurgaMantras } = React.useMemo(() => {
    const daily: Track[] = [];
    const navgrah: Track[] = [];
    const jyotirlinga: Track[] = [];
    const navdurga: Track[] = [];

    for (const item of filteredMantras) {
      const idLower = item.id.toLowerCase();
      const typeLower = (item.type ?? '').toLowerCase();
      if (idLower.startsWith('navgrah_') || typeLower.includes('नवग्रह') || typeLower.includes('navgrah')) {
        navgrah.push(item);
      } else if (
        idLower.startsWith('jyotirlinga_') ||
        typeLower.includes('ज्योतिर्लिंग') ||
        typeLower.includes('jyotirlinga')
      ) {
        jyotirlinga.push(item);
      } else if (
        idLower.startsWith('navdurga_') ||
        typeLower.includes('नवदुर्गा') ||
        typeLower.includes('navdurga')
      ) {
        navdurga.push(item);
      } else {
        daily.push(item);
      }
    }

    return {
      dailyMantras: daily,
      navgrahMantras: navgrah,
      jyotirlingaMantras: jyotirlinga,
      navdurgaMantras: navdurga,
    };
  }, [filteredMantras]);

  const filteredStutis = React.useMemo(
    () => filterCatalogItems(stutis, 'stuti', selectedCategory, searchQuery),
    [stutis, selectedCategory, searchQuery]
  );

  const hasActiveFilter = selectedCategory !== 'all' || searchQuery.trim().length > 0;
  const totalMatches = filteredAartis.length + filteredMantras.length + filteredStutis.length;

  const handleRefresh = React.useCallback(async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setIsRefreshing(true);
    try {
      await Promise.all([
        fetchCatalog(true),
        fetchViews(true),
        fetchLatestYoutube(true),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchCatalog, fetchViews, fetchLatestYoutube]);

  const handleSelectCategory = (categoryId: HomeCategoryId) => {
    try {
      Haptics.selectionAsync();
    } catch {}
    setSelectedCategory(categoryId);
  };

  const handleClearFilters = () => {
    try {
      Haptics.selectionAsync();
    } catch {}
    setSearchQuery('');
    setSelectedCategory('all');
    Keyboard.dismiss();
  };

  const handleDeityPress = (item: DeityCardItem) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    setCurrentTrack(item);
    setIsPlaying(true);
    router.push('/player');
  };

  const handleTrackPress = (track: Track) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // safe fallback on unsupported devices/web
    }

    if (currentTrack?.id === track.id) {
      // Toggle play/pause if already selected
      setIsPlaying();
    } else {
      // Dispatch new track to Zustand store; useAudioController handles loading and autoplay
      setCurrentTrack(track);
    }
  };

  const handleQuickToggleTheme = () => {
    try {
      Haptics.selectionAsync();
    } catch {}
    toggleLightDark(systemScheme);
  };

  const renderDeityCard = ({ item }: { item: DeityCardItem }) => {
    const isSelected = currentTrack?.id === item.id;

    return (
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => handleDeityPress(item)}
        style={{
          width: cardWidth,
          backgroundColor: theme.surface,
          borderWidth: 1.5,
          borderColor: isSelected ? theme.goldBright : theme.border,
          elevation: isSelected ? 6 : 2,
          shadowColor: isSelected ? theme.goldBright : theme.shadowColor,
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: isSelected ? 0.35 : theme.isDark ? 0.15 : 0.1,
          shadowRadius: 6,
          marginRight: 10,
        }}
        className="p-2.5 rounded-2xl"
        accessibilityLabel={`Darshan and Aarti for ${item.deityName}`}
      >
        {/* Sacred Deity Portrait */}
        <View
          style={{
            backgroundColor: theme.surfaceSubtle,
            borderColor: theme.border,
            borderWidth: 1,
          }}
          className="relative w-full h-36 rounded-xl overflow-hidden"
        >
          <Image
            source={item.imageSource || (item.thumbnailUrl ? { uri: item.thumbnailUrl } : undefined)}
            className="w-full h-full"
            resizeMode="cover"
          />

          {/* Playing Status Overlay Badge */}
          {isSelected ? (
            <View
              style={{
                elevation: 4,
                backgroundColor: isPlaying ? theme.primary : 'rgba(30, 30, 30, 0.9)',
                borderColor: '#FFD700',
                borderWidth: 1,
              }}
              className="absolute top-2 right-2 px-2 py-0.5 rounded-full flex-row items-center"
            >
              <Ionicons
                name={isPlaying ? 'volume-high' : 'pause'}
                size={10}
                color="#FFFFFF"
                style={{ marginRight: 3 }}
              />
              <Text className="text-white text-[9px] font-bold tracking-wider">
                {isPlaying ? 'आरती' : 'PAUSED'}
              </Text>
            </View>
          ) : (
            <View
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.72)',
                borderColor: 'rgba(255, 215, 0, 0.4)',
                borderWidth: 0.8,
              }}
              className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full flex-row items-center"
            >
              <Ionicons name="play" size={9} color="#FFD700" style={{ marginRight: 2 }} />
              <Text className="text-[#FFD700] text-[9px] font-bold">सुनें</Text>
            </View>
          )}

          {/* Sacred Golden Om Tag */}
          <View
            style={{
              position: 'absolute',
              top: 6,
              left: 6,
              backgroundColor: theme.mediaBadgeBg,
              borderColor: 'rgba(255, 215, 0, 0.4)',
              borderWidth: 1,
            }}
            className="w-6 h-6 rounded-full items-center justify-center"
          >
            <Text className="text-[#FFD700] font-bold text-[10px] leading-none">ॐ</Text>
          </View>
        </View>

        {/* Deity Information & Aarti Name */}
        <View className="mt-2.5">
          <Text
            numberOfLines={1}
            style={{ color: theme.textPrimary }}
            className="font-extrabold text-sm tracking-tight"
          >
            {item.deityName}
          </Text>
          <Text numberOfLines={1} style={{ color: theme.gold }} className="text-xs font-semibold mt-0.5">
            🎵 {item.aartiTitle}
          </Text>

          {/* Written Lyrics Snippet Box for Singing Along */}
          {item.lyrics && item.lyrics.length > 0 && (
            <View
              style={{
                backgroundColor: theme.lyricBoxBg,
                borderColor: isSelected ? theme.goldBorder : theme.lyricBoxBorder,
                borderWidth: 1,
              }}
              className="px-2 py-1.5 rounded-lg my-1.5"
            >
              <Text
                numberOfLines={1}
                style={{ color: theme.gold }}
                className="text-[10px] font-serif leading-tight italic"
              >
                {`❝ ${item.lyrics[0]} ❞`}
              </Text>
            </View>
          )}

          <View className="flex-row items-center justify-between mb-2" style={{ gap: 6 }}>
            <Text numberOfLines={1} style={{ color: theme.textMuted }} className="text-[10px] flex-1">
              {item.tagline}
            </Text>
            <View className="flex-row items-center">
              <Ionicons name="eye-outline" size={11} color={theme.textMuted} style={{ marginRight: 3 }} />
              <Text style={{ color: theme.textMuted }} className="text-[10px] font-semibold font-mono">
                {formatViewCount(viewCounts[item.id])}
              </Text>
            </View>
          </View>

          {/* Quick Action Buttons: Read Aarti Text & Listen Audio */}
          <View
            style={{ borderTopColor: theme.borderSubtle, borderTopWidth: 1, gap: 4 }}
            className="flex-row items-center justify-between pt-1.5"
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={(e) => {
                e.stopPropagation();
                try {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                } catch {}
                router.push({ pathname: '/aarti-reader', params: { id: item.id } });
              }}
              style={{
                backgroundColor: theme.goldSoft,
                borderColor: theme.goldBorder,
                borderWidth: 1,
              }}
              className="flex-1 py-1.5 rounded-lg flex-row items-center justify-center"
            >
              <Ionicons name="book-outline" size={11} color={theme.gold} style={{ marginRight: 3 }} />
              <Text style={{ color: theme.gold }} className="text-[11px] font-bold">बोल पढ़ें</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={(e) => {
                e.stopPropagation();
                handleDeityPress(item);
              }}
              style={{
                backgroundColor: isSelected && isPlaying ? theme.primary : theme.surfaceSubtle,
                borderWidth: 1,
                borderColor: isSelected && isPlaying ? theme.primaryBorder : theme.border,
              }}
              className="px-2.5 py-1.5 rounded-lg flex-row items-center justify-center"
            >
              <Ionicons
                name={isSelected && isPlaying ? 'pause' : 'play'}
                size={11}
                color={isSelected && isPlaying ? '#FFFFFF' : theme.textPrimary}
              />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderMantraCard = ({ item }: { item: Track }) => {
    const isSelected = currentTrack?.id === item.id;

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => handleTrackPress(item)}
        style={{
          width: cardWidth,
          backgroundColor: theme.surface,
          borderWidth: 1.5,
          borderColor: isSelected ? theme.primary : theme.border,
          elevation: isSelected ? 5 : 1,
          shadowColor: theme.shadowColor,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: theme.isDark ? 0.2 : 0.08,
          shadowRadius: 5,
          marginRight: 10,
        }}
        className="p-2.5 rounded-2xl"
      >
        {/* Track Image on top */}
        <View style={{ backgroundColor: theme.surfaceSubtle }} className="relative w-full h-28 rounded-xl overflow-hidden">
          <Image
            source={item.imageSource || { uri: item.thumbnailUrl }}
            className="w-full h-full"
            resizeMode="cover"
          />

          {/* Playing / Paused Status Overlay Badge */}
          {isSelected ? (
            <View
              style={{
                elevation: 3,
                backgroundColor: isPlaying ? theme.primary : 'rgba(30, 30, 30, 0.9)',
                borderColor: isPlaying ? '#FFA500' : '#555555',
                borderWidth: 1,
              }}
              className="absolute top-2 right-2 px-2 py-0.5 rounded-full flex-row items-center"
            >
              <Ionicons
                name={isPlaying ? 'volume-high' : 'pause'}
                size={10}
                color="#FFFFFF"
                style={{ marginRight: 2 }}
              />
              <Text className="text-white text-[9px] font-bold tracking-wider">
                {isPlaying ? 'PLAY' : 'PAUSE'}
              </Text>
            </View>
          ) : (
            <View
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.65)',
              }}
              className="absolute bottom-2 right-2 w-7 h-7 rounded-full items-center justify-center border border-white/20"
            >
              <Ionicons name="play" size={11} color="#FF7F50" style={{ marginLeft: 1 }} />
            </View>
          )}
        </View>

        {/* Title and Type below */}
        <View className="mt-2.5">
          <Text numberOfLines={1} style={{ color: theme.textPrimary }} className="font-bold text-sm tracking-tight">
            {item.title}
          </Text>
          <View className="flex-row items-center justify-between mt-1">
            <Text
              numberOfLines={1}
              style={{ color: theme.primary }}
              className="text-[10px] font-semibold uppercase tracking-wide flex-1 mr-1"
            >
              {item.type}
            </Text>
            <View className="flex-row items-center">
              <Ionicons name="eye-outline" size={10} color={theme.textSubtle} style={{ marginRight: 2 }} />
              <Text style={{ color: theme.textSubtle }} className="text-[10px] font-mono">
                {formatViewCount(viewCounts[item.id])}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      {/* Real-time Falling Flowers & Sacred Petals Shower Overlay */}
      <FlowerShowerOverlay />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.gold}
            colors={[theme.goldBright, theme.primary]}
            progressBackgroundColor={theme.surface}
          />
        }
        className="flex-1 px-4 pt-3 pb-5"
        contentContainerStyle={{ paddingBottom: currentTrack ? 100 : 36 }}
      >
        {/* Hero Header */}
        <View className="mb-4 relative">
          {/* Center: Daily Deity / Devi Circular Portrait */}
          <TouchableOpacity
            activeOpacity={0.85}
            disabled={!todayDeityItem}
            onPress={() => {
              if (todayDeityItem) {
                handleDeityPress(todayDeityItem);
              }
            }}
            style={{
              position: 'absolute',
              left: '50%',
              marginLeft: -22,
              top: 8,
              zIndex: 10,
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: theme.omBadgeBg,
              borderColor: theme.goldBright,
              borderWidth: 2,
              elevation: 4,
              shadowColor: theme.goldBright,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.35,
              shadowRadius: 5,
            }}
            className="items-center justify-center overflow-hidden"
            accessibilityRole={todayDeityItem ? 'button' : 'image'}
            accessibilityLabel={`Today's Darshan: ${todayDeityConfig.deityTitle}`}
          >
            <Image
              source={{ uri: todayDeityConfig.imageUrl }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            />
          </TouchableOpacity>

          <View className="flex-row items-center justify-between mb-2">
            {/* Left: Dynamic Hindi Auspicious Day */}
            <View className="flex-1 flex-row items-center pr-8">
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: theme.goldBright,
                  marginRight: 5,
                }}
              />
              <Text
                numberOfLines={1}
                style={{ color: theme.gold }}
                className="text-xs font-bold tracking-wide"
              >
                {todayHindiGreeting}
              </Text>
            </View>

            {/* Right: Light/Dark Quick Toggle + Sanatan Bhakti Badge */}
            <View className="flex-row items-center justify-end pl-8" style={{ gap: 5 }}>
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={handleQuickToggleTheme}
                style={{
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  borderWidth: 1,
                }}
                className="px-2 py-0.5 rounded-full flex-row items-center"
                accessibilityRole="button"
                accessibilityLabel={theme.isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                <Ionicons
                  name={theme.isDark ? 'sunny-outline' : 'moon-outline'}
                  size={11}
                  color={theme.gold}
                  style={{ marginRight: 3 }}
                />
                <Text style={{ color: theme.textSecondary }} className="text-[10px] font-semibold">
                  {theme.isDark ? 'Light' : 'Dark'}
                </Text>
              </TouchableOpacity>

              <View
                style={{
                  backgroundColor: theme.primarySoft,
                  borderColor: theme.primaryBorder,
                }}
                className="px-2 py-0.5 rounded-full border"
              >
                <Text numberOfLines={1} style={{ color: theme.primary }} className="text-[10px] font-bold">
                  सनातन भक्ति
                </Text>
              </View>
            </View>
          </View>

          <View className="flex-row items-start justify-between pt-0.5">
            <View className="flex-1 mr-3">
              <Text style={{ color: theme.textPrimary }} className="text-3xl font-extrabold tracking-tight leading-tight">
                Nirakaar
              </Text>
              <Text style={{ color: theme.gold }} className="text-2xl font-extrabold tracking-wide leading-tight">
                Bhaktimay <Text style={{ color: theme.primary }}>🚩</Text>
              </Text>
            </View>

            <View className="items-end">
              <SocialLinksRow variant="compact" />
              {user ? (
                <View className="flex-row items-center justify-end mt-1.5" style={{ maxWidth: 185 }}>
                  {user.photoUrl ? (
                    <Image
                      source={{ uri: user.photoUrl }}
                      style={{ borderColor: theme.goldBright, borderWidth: 1 }}
                      className="w-4 h-4 rounded-full mr-1.5"
                    />
                  ) : null}
                  <Text
                    numberOfLines={1}
                    style={{ color: theme.gold }}
                    className="text-xs font-semibold text-right"
                  >
                    {`🙏 नमस्ते, ${formatHonorificName(user.name)}`}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        {/* Search Bar & Category Filter Chips */}
        <View className="mb-5">
          <View
            style={{
              backgroundColor: theme.surface,
              borderColor:
                isSearchFocused || searchQuery.trim().length > 0 ? theme.goldBright : theme.border,
              borderWidth: 1.2,
            }}
            className="flex-row items-center rounded-2xl px-3.5 py-2.5 mb-3"
          >
            <Ionicons
              name="search"
              size={18}
              color={isSearchFocused || searchQuery.trim().length > 0 ? theme.gold : theme.textSubtle}
            />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder="आरती, मंत्र, चालीसा या देवता खोजें..."
              placeholderTextColor={theme.textSubtle}
              returnKeyType="search"
              autoCorrect={false}
              autoCapitalize="none"
              style={{ color: theme.textPrimary }}
              className="flex-1 text-sm ml-2.5 py-0.5"
              accessibilityLabel="Search aartis, mantras, and deities"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel="Clear search"
              >
                <Ionicons name="close-circle" size={18} color={theme.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 8, paddingRight: 8 }}
          >
            {categories.map((category) => {
              const isActive = selectedCategory === category.id;
              return (
                <TouchableOpacity
                  key={category.id}
                  activeOpacity={0.85}
                  onPress={() => handleSelectCategory(category.id)}
                  style={{
                    backgroundColor: isActive ? theme.chipActiveBg : theme.chipBg,
                    borderColor: isActive ? theme.primary : theme.border,
                    borderWidth: 1,
                  }}
                  className="px-3.5 py-1.5 rounded-full flex-row items-center"
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                >
                  <Text
                    style={{
                      color: isActive ? theme.gold : theme.textSecondary,
                      fontWeight: isActive ? '700' : '500',
                    }}
                    className="text-xs"
                  >
                    {category.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {error ? (
            <View
              style={{
                backgroundColor: theme.warningBg,
                borderColor: theme.warningBorder,
                borderWidth: 1,
              }}
              className="mt-3 flex-row items-center justify-between px-3 py-2 rounded-xl"
            >
              <Text style={{ color: theme.warningText }} className="text-[11px] flex-1 mr-2" numberOfLines={1}>
                ऑनलाइन अपडेट नहीं हो सका — ऑफलाइन सूची दिख रही है
              </Text>
              <TouchableOpacity onPress={handleRefresh}>
                <Text style={{ color: theme.gold }} className="text-[11px] font-bold">पुनः प्रयास</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {hasActiveFilter && totalMatches > 0 ? (
            <View className="mt-3 flex-row items-center justify-between">
              <Text style={{ color: theme.textMuted }} className="text-xs">
                {`${totalMatches} परिणाम मिले`}
              </Text>
              <TouchableOpacity onPress={handleClearFilters}>
                <Text style={{ color: theme.primary }} className="text-xs font-semibold">फ़िल्टर हटाएँ</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        {/* Automatic Latest Update on YouTube (@NirakaarTmmBhakti) */}
        {!hasActiveFilter && latestYoutube ? (
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex-row items-center">
                <Ionicons name="logo-youtube" size={18} color="#FF3B30" style={{ marginRight: 6 }} />
                <Text style={{ color: theme.textPrimary }} className="text-base font-bold tracking-wide">
                  Latest on YouTube
                </Text>
                <View
                  style={{ backgroundColor: '#FF3B30' }}
                  className="ml-2 px-1.5 py-0.5 rounded"
                >
                  <Text className="text-white text-[9px] font-extrabold tracking-wider">NEW</Text>
                </View>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => void openSocialUrl(youtubeChannelUrl)}
              >
                <Text style={{ color: theme.primary }} className="text-xs font-semibold">
                  चैनल देखें →
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              activeOpacity={0.86}
              onPress={() => void openSocialUrl(latestYoutube.url)}
              style={{
                backgroundColor: theme.surface,
                borderColor: 'rgba(255, 59, 48, 0.4)',
                borderWidth: 1.2,
                elevation: 3,
                shadowColor: theme.shadowColor,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: theme.isDark ? 0.25 : 0.08,
                shadowRadius: 6,
              }}
              className="rounded-2xl p-3 flex-row items-center"
              accessibilityRole="link"
              accessibilityLabel={`Watch latest YouTube video: ${latestYoutube.title}`}
            >
              <View
                style={{
                  width: 122,
                  height: 70,
                  backgroundColor: theme.surfaceSubtle,
                }}
                className="rounded-xl overflow-hidden relative items-center justify-center"
              >
                <Image
                  source={{ uri: latestYoutube.thumbnailUrl }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
                <View
                  style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)' }}
                  className="absolute w-8 h-8 rounded-full items-center justify-center"
                >
                  <Ionicons name="play" size={15} color="#FFFFFF" style={{ marginLeft: 2 }} />
                </View>
              </View>

              <View className="flex-1 ml-3">
                <Text
                  numberOfLines={2}
                  style={{ color: theme.textPrimary }}
                  className="text-xs font-bold leading-snug"
                >
                  {latestYoutube.title}
                </Text>
                {latestYoutube.publishedAt ? (
                  <Text style={{ color: theme.textMuted }} className="text-[10px] mt-1">
                    {formatShortDate(latestYoutube.publishedAt)}
                  </Text>
                ) : null}
                <View className="flex-row items-center mt-1.5">
                  <Text style={{ color: '#FF3B30' }} className="text-[11px] font-bold">
                    YouTube पर देखें
                  </Text>
                  <Ionicons name="open-outline" size={11} color="#FF3B30" style={{ marginLeft: 4 }} />
                </View>
              </View>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Sacred Aarti Sangrah & Deity Darshan Slider Section */}
        {filteredAartis.length > 0 && (
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-1.5">
              <View className="flex-row items-center flex-1 mr-2">
                <Text className="text-lg mr-2">🛕</Text>
                <Text
                  numberOfLines={1}
                  style={{ color: theme.textPrimary }}
                  className="text-lg font-bold tracking-wide flex-1"
                >
                  सम्पूर्ण आरती संग्रह व बोल
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: theme.primarySoft,
                  borderColor: theme.primaryBorder,
                }}
                className="px-2.5 py-0.5 rounded-full border"
              >
                <Text style={{ color: theme.primary }} className="text-[10px] font-bold">READ & SING</Text>
              </View>
            </View>
            <View className="flex-row items-center justify-between mb-3.5">
              <Text style={{ color: theme.textMuted }} className="text-xs flex-1 mr-2 leading-relaxed">
                आरती के पावन बोल पढ़ें, स्वयं गाएं या ऑडियो सुनें
              </Text>
              <Text style={{ color: theme.textMuted }} className="text-xs font-medium">
                Swipe to explore →
              </Text>
            </View>

            <FlatList
              data={filteredAartis}
              renderItem={renderDeityCard}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 16 }}
            />
          </View>
        )}

        {/* Pawan Stuti & Shloka Vandana Section */}
        {filteredStutis.length > 0 && (
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-1.5">
              <View className="flex-row items-center flex-1 mr-2">
                <Text className="text-lg mr-2">🪷</Text>
                <Text
                  numberOfLines={1}
                  style={{ color: theme.textPrimary }}
                  className="text-lg font-bold tracking-wide flex-1"
                >
                  पावन स्तुति व श्लोक
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: theme.goldSoft,
                  borderColor: theme.goldBorder,
                }}
                className="px-2.5 py-0.5 rounded-full border"
              >
                <Text style={{ color: theme.gold }} className="text-[10px] font-bold">SHLOKA & STUTI</Text>
              </View>
            </View>
            <View className="flex-row items-center justify-between mb-3.5">
              <Text style={{ color: theme.textMuted }} className="text-xs flex-1 mr-2 leading-relaxed">
                दिव्य वंदना, ध्यान श्लोक एवं अर्थ सहित स्तुति पाठ
              </Text>
              <Text style={{ color: theme.textMuted }} className="text-xs font-medium">
                Swipe to explore →
              </Text>
            </View>

            <FlatList
              data={filteredStutis}
              renderItem={renderDeityCard}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 16 }}
            />
          </View>
        )}

        {/* Categorized Mantra Sliders (Daily Mantras, 9 Grah, 12 Jyotirlinga, NavDurga) */}
        {[
          { key: 'daily', emoji: '🎵', title: 'Daily Mantras', data: dailyMantras },
          { key: 'navgrah', emoji: '🪐', title: 'नवग्रह मंत्र (9 Grah)', data: navgrahMantras },
          { key: 'jyotirlinga', emoji: '🔱', title: '12 ज्योतिर्लिंग मंत्र', data: jyotirlingaMantras },
          { key: 'navdurga', emoji: '🌺', title: 'नवदुर्गा मंत्र (9 Devi)', data: navdurgaMantras },
        ].map(
          (section) =>
            section.data.length > 0 && (
              <View key={section.key} className="mb-6">
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-row items-center flex-1 mr-2">
                    <Text className="text-lg mr-2">{section.emoji}</Text>
                    <Text
                      numberOfLines={1}
                      style={{ color: theme.textPrimary }}
                      className="text-lg font-bold tracking-wide flex-1"
                    >
                      {section.title}
                    </Text>
                  </View>
                  <Text style={{ color: theme.textMuted }} className="text-xs font-medium">
                    Swipe to explore →
                  </Text>
                </View>

                <FlatList
                  data={section.data}
                  renderItem={renderMantraCard}
                  keyExtractor={(item) => item.id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 16 }}
                />
              </View>
            )
        )}

        {/* Empty State when Search / Category returns no results */}
        {totalMatches === 0 && (
          <View
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="rounded-2xl p-6 mb-6 items-center"
          >
            <Text style={{ color: theme.gold }} className="text-2xl mb-2">ॐ</Text>
            <Text style={{ color: theme.textPrimary }} className="font-bold text-base text-center">
              कोई आरती या मंत्र नहीं मिला
            </Text>
            <Text style={{ color: theme.textMuted }} className="text-xs text-center mt-1 mb-4">
              कृपया दूसरा नाम खोजें या सभी श्रेणी चुनें
            </Text>
            <TouchableOpacity
              onPress={handleClearFilters}
              style={{
                backgroundColor: theme.goldSoft,
                borderColor: theme.goldBorder,
                borderWidth: 1,
              }}
              className="px-4 py-2 rounded-full"
            >
              <Text style={{ color: theme.gold }} className="text-xs font-bold">सभी देखें</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Daily Rotating Bhagavad Gita Shlok & Share Card */}
        <DailyGitaCard />
      </ScrollView>

      {/* Persistent MiniPlayer above the bottom tab bar */}
      <MiniPlayer />
    </SafeAreaView>
  );
}
