import React from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  Image,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAudioStore, Track } from '@/store/useAudioStore';
import { DEITY_AARTIS, DeityCardItem } from '@/constants/deitiesData';
import { MiniPlayer } from '@/components/player/MiniPlayer';
import { FlowerShowerOverlay } from '@/components/interactive/FlowerDrop';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

// Local constant array with dummy track objects, high-definition audio, and authentic Hindi lyrics
const DUMMY_MANTRAS: Track[] = [
  {
    id: '1',
    title: 'Gayatri Mantra',
    type: 'Vedic Chanting',
    url: 'https://ia800301.us.archive.org/15/items/GayatriMantra_201602/GayatriMantra.mp3',
    imageSource: require('@/assets/images/mantras/gayatri.jpg'),
    audioSource: require('@/assets/audio/gayatri_mantra.wav'),
    thumbnailUrl: 'https://images.unsplash.com/photo-1545239351-ef35f43d514b?w=600&auto=format&fit=crop&q=80',
    lyrics: [
      'ॐ भूर्भुवः स्वः।',
      'तत्सवितुर्वरेण्यं।',
      'भर्गो देवस्य धीमहि।',
      'धियो यो नः प्रचोदयात्॥',
      '',
      '【भावार्थ】:',
      'उस प्राणस्वरूप, दुःखनाशक, सुखस्वरूप, श्रेष्ठ, तेजस्वी परमात्मा को हम अपनी अन्तरात्मा में धारण करें, वह परमात्मा हमारी बुद्धि को सन्मार्ग में प्रेरित करे।',
    ],
  },
  {
    id: '2',
    title: 'Maha Mrityunjaya',
    type: 'Shiva Mantra',
    url: 'https://ia801402.us.archive.org/3/items/MahaMrityunjayaMantra108Times/Maha%20Mrityunjaya%20Mantra%20108%20times.mp3',
    imageSource: require('@/assets/images/mantras/shiva.jpg'),
    audioSource: require('@/assets/audio/maha_mrityunjaya.wav'),
    thumbnailUrl: 'https://images.unsplash.com/photo-1609743522653-52354461eb27?w=600&auto=format&fit=crop&q=80',
    lyrics: [
      'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।',
      'उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात्॥',
      '',
      '【भावार्थ】:',
      'हम त्रिनेत्रधारी भगवान शिव की आराधना करते हैं, जो सुगंधित और संपूर्ण सृष्टि का पोषण करने वाले हैं। जैसे पका हुआ फल बेल के बंधन से मुक्त हो जाता है, वैसे ही हम मृत्यु व संसार के बंधनों से मुक्त होकर मोक्ष को प्राप्त हों।',
    ],
  },
  {
    id: '3',
    title: 'Hanuman Chalisa',
    type: 'Bhakti Stuti',
    url: 'https://ia800605.us.archive.org/32/items/HanumanChalisa_201602/HanumanChalisa.mp3',
    imageSource: require('@/assets/images/mantras/hanuman.jpg'),
    audioSource: require('@/assets/audio/hanuman_chalisa.wav'),
    thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    lyrics: [
      '॥ दोहा ॥',
      'श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि।',
      'बरनऊँ रघुबर बिमल जसु, जो दायकु फल चारि॥',
      'बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार।',
      'बल बुद्धि बिद्या देहु मोहिं, हरहु कलेस बिकार॥',
      '',
      '॥ चौपाई ॥',
      'जय हनुमान ज्ञान गुन सागर। जय कपीस तिहुँ लोक उजागर॥',
      'रामदूत अतुलित बल धामा। अंजनि-पुत्र पवनसुत नामा॥',
      'महाबीर बिक्रम बजरंगी। कुमति निवार सुमति के संगी॥',
      'कंचन बरन बिराज सुबेसा। कानन कुंडल कुंचित केसा॥',
    ],
  },
];

export default function HomeScreen() {
  const { currentTrack, isPlaying, setCurrentTrack, setIsPlaying, setPlaylist } =
    useAudioStore();
  const { width: windowWidth } = useWindowDimensions();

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
    setPlaylist([...DEITY_AARTIS, ...DUMMY_MANTRAS]);
  }, [setPlaylist]);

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

  const renderDeityCard = ({ item }: { item: DeityCardItem }) => {
    const isSelected = currentTrack?.id === item.id;

    return (
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => handleDeityPress(item)}
        style={{
          width: cardWidth,
          borderWidth: 1.5,
          borderColor: isSelected ? '#FFD700' : '#2A2A2A',
          elevation: isSelected ? 6 : 2,
          shadowColor: isSelected ? '#FFD700' : '#000000',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: isSelected ? 0.35 : 0.15,
          shadowRadius: 6,
          marginRight: 10,
        }}
        className="p-2.5 rounded-2xl bg-[#1E1E1E]"
        accessibilityLabel={`Darshan and Aarti for ${item.deityName}`}
      >
        {/* Sacred Deity Portrait */}
        <View className="relative w-full h-36 rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800">
          <Image
            source={item.imageSource}
            className="w-full h-full"
            resizeMode="cover"
          />

          {/* Playing Status Overlay Badge */}
          {isSelected ? (
            <View
              style={{
                elevation: 4,
                backgroundColor: isPlaying ? '#FF7F50' : 'rgba(30, 30, 30, 0.9)',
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
              backgroundColor: 'rgba(18, 18, 18, 0.75)',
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
          <Text numberOfLines={1} className="text-white font-extrabold text-sm tracking-tight">
            {item.deityName}
          </Text>
          <Text numberOfLines={1} className="text-[#FFD700] text-xs font-semibold mt-0.5">
            🎵 {item.aartiTitle}
          </Text>

          {/* Written Lyrics Snippet Box for Singing Along */}
          {item.lyrics && item.lyrics.length > 0 && (
            <View
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.45)',
                borderColor: isSelected ? 'rgba(255, 215, 0, 0.3)' : 'rgba(255, 255, 255, 0.08)',
                borderWidth: 1,
              }}
              className="px-2 py-1.5 rounded-lg my-1.5"
            >
              <Text numberOfLines={1} className="text-[#FFD700] text-[10px] font-serif leading-tight italic">
                {`❝ ${item.lyrics[0]} ❞`}
              </Text>
            </View>
          )}

          <Text numberOfLines={1} className="text-neutral-400 text-[10px] mb-2">
            {item.tagline}
          </Text>

          {/* Quick Action Buttons: Read Aarti Text & Listen Audio */}
          <View className="flex-row items-center justify-between pt-1.5 border-t border-neutral-800/80" style={{ gap: 4 }}>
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
                backgroundColor: 'rgba(255, 215, 0, 0.12)',
                borderColor: 'rgba(255, 215, 0, 0.4)',
                borderWidth: 1,
              }}
              className="flex-1 py-1.5 rounded-lg flex-row items-center justify-center"
            >
              <Ionicons name="book-outline" size={11} color="#FFD700" style={{ marginRight: 3 }} />
              <Text className="text-[#FFD700] text-[11px] font-bold">बोल पढ़ें</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={(e) => {
                e.stopPropagation();
                handleDeityPress(item);
              }}
              style={{
                backgroundColor: isSelected && isPlaying ? '#FF7F50' : '#2A2A2A',
                borderWidth: 1,
                borderColor: isSelected && isPlaying ? '#FF9A76' : '#3A3A3A',
              }}
              className="px-2.5 py-1.5 rounded-lg flex-row items-center justify-center"
            >
              <Ionicons
                name={isSelected && isPlaying ? 'pause' : 'play'}
                size={11}
                color="#FFFFFF"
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
          borderWidth: 1.5,
          borderColor: isSelected ? '#FF7F50' : '#262626',
          elevation: isSelected ? 5 : 1,
          marginRight: 10,
        }}
        className="p-2.5 rounded-2xl bg-[#1E1E1E]"
      >
        {/* Track Image on top */}
        <View className="relative w-full h-28 rounded-xl overflow-hidden bg-neutral-900">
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
                backgroundColor: isPlaying ? '#FF7F50' : 'rgba(30, 30, 30, 0.9)',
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
          <Text numberOfLines={1} className="text-white font-bold text-sm tracking-tight">
            {item.title}
          </Text>
          <View className="flex-row items-center justify-between mt-1">
            <Text numberOfLines={1} className="text-[#FF7F50] text-[10px] font-semibold uppercase tracking-wide flex-1 mr-1">
              {item.type}
            </Text>
            <Text className="text-neutral-500 text-[10px] font-mono">
              जाप
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#121212]" edges={['top']}>
      {/* Real-time Falling Flowers & Sacred Petals Shower Overlay */}
      <FlowerShowerOverlay />

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1 px-4 py-5"
        contentContainerStyle={{ paddingBottom: currentTrack ? 100 : 36 }}
      >
        {/* Hero Header */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-1.5">
            <View className="flex-row items-center">
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: '#FFD700',
                  marginRight: 6,
                }}
              />
              <Text className="text-[#FFD700] text-xs font-bold uppercase tracking-widest">
                {"ॐ Today's Darshan"}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: 'rgba(255, 127, 80, 0.15)',
                borderColor: 'rgba(255, 127, 80, 0.3)',
              }}
              className="px-2.5 py-0.5 rounded-full border"
            >
              <Text className="text-[#FF7F50] text-[10px] font-bold">सनातन भक्ति</Text>
            </View>
          </View>
          <Text className="text-3xl font-extrabold text-white tracking-tight">
            Jai Shri Ram <Text className="text-[#FF7F50]">🚩</Text>
          </Text>
          <Text className="text-neutral-400 text-xs mt-1 leading-relaxed">
            Begin your day with sacred vibrations, divine mantras, and auspicious peace. Tap any mantra to play.
          </Text>
        </View>

        {/* Sacred Aarti Sangrah & Deity Darshan Slider Section */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-1.5">
            <View className="flex-row items-center">
              <Text className="text-xl mr-2">🛕</Text>
              <Text className="text-xl font-bold text-white tracking-wide">
                सम्पूर्ण आरती संग्रह व बोल
              </Text>
            </View>
            <View
              style={{
                backgroundColor: 'rgba(255, 127, 80, 0.15)',
                borderColor: 'rgba(255, 127, 80, 0.3)',
              }}
              className="px-2.5 py-0.5 rounded-full border"
            >
              <Text className="text-[#FF7F50] text-[10px] font-bold">READ & SING</Text>
            </View>
          </View>
          <View className="flex-row items-center justify-between mb-3.5">
            <Text className="text-neutral-400 text-xs flex-1 mr-2 leading-relaxed">
              आरती के पावन बोल पढ़ें, स्वयं गाएं या ऑडियो सुनें
            </Text>
            <Text className="text-neutral-400 text-xs font-medium">
              Swipe to explore →
            </Text>
          </View>

          <FlatList
            data={DEITY_AARTIS}
            renderItem={renderDeityCard}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 16 }}
          />
        </View>

        {/* Daily Mantras Horizontal FlatList Section */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <Text className="text-xl mr-2">🎵</Text>
              <Text className="text-xl font-bold text-white tracking-wide">
                Daily Mantras
              </Text>
            </View>
            <Text className="text-neutral-400 text-xs font-medium">
              Swipe to explore →
            </Text>
          </View>

          <FlatList
            data={DUMMY_MANTRAS}
            renderItem={renderMantraCard}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 16 }}
          />
        </View>

        {/* Today's Sacred Inspiration Card */}
        <View
          style={{ elevation: 2 }}
          className="rounded-2xl bg-[#1E1E1E] border border-neutral-800 p-5 mb-6"
        >
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center">
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: '#FFD700',
                  marginRight: 6,
                }}
              />
              <Text className="text-[#FFD700] font-bold text-xs uppercase tracking-wider">
                Sacred Thought of the Day
              </Text>
            </View>
            <View
              style={{
                backgroundColor: 'rgba(255, 127, 80, 0.15)',
                borderColor: 'rgba(255, 127, 80, 0.3)',
              }}
              className="px-2.5 py-0.5 rounded-full border"
            >
              <Text className="text-[#FF7F50] text-[10px] font-bold">GITA 2.47</Text>
            </View>
          </View>

          <Text className="text-white text-base font-serif italic text-center my-3 leading-relaxed">
            {`"कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥"`}
          </Text>
          <Text className="text-neutral-400 text-xs text-center leading-relaxed">
            Focus on selfless devotion and righteous duty without attachment to the fruits of action.
          </Text>
        </View>
      </ScrollView>

      {/* Persistent MiniPlayer above the bottom tab bar */}
      <MiniPlayer />
    </SafeAreaView>
  );
}
