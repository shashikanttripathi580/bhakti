import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAudioStore } from '@/store/useAudioStore';
import { useCatalogStore } from '@/store/useCatalogStore';
import { TempleBell } from '@/components/interactive/TempleBell';
import { FlowerShowerOverlay, FlowerOfferingButton } from '@/components/interactive/FlowerDrop';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AartiReaderScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { currentTrack, isPlaying, setCurrentTrack, setIsPlaying } = useAudioStore();
  const { aartis, stutis } = useCatalogStore();

  // Find target Aarti/Stuti from id or fallback to currentTrack or first deity
  const aartiData = useMemo(() => {
    const readableItems = [...aartis, ...stutis];
    if (id) {
      const found = readableItems.find((item) => item.id === id);
      if (found) return found;
    }
    if (currentTrack) {
      const found = readableItems.find((item) => item.id === currentTrack.id);
      if (found) return found;
      // If it's a mantra with lyrics
      if (currentTrack.lyrics && currentTrack.lyrics.length > 0) {
        return {
          id: currentTrack.id,
          title: currentTrack.title,
          deityName: currentTrack.deityName || currentTrack.title,
          aartiTitle: currentTrack.aartiTitle || `${currentTrack.title} पाठ`,
          tagline: currentTrack.type || 'पावन स्तुति व पाठ',
          type: currentTrack.type || 'मंत्र / आरती',
          url: currentTrack.url,
          imageSource: currentTrack.imageSource,
          audioSource: currentTrack.audioSource,
          thumbnailUrl: currentTrack.thumbnailUrl,
          mantraPreview: currentTrack.mantraPreview || 'ॐ शान्तिः शान्तिः शान्तिः',
          blessing: 'सर्व सुख, शांति एवं आध्यात्मिक उन्नति',
          lyrics: currentTrack.lyrics,
        };
      }
    }
    return aartis[0];
  }, [id, currentTrack, aartis, stutis]);

  // Reader Font Size State: 'sm' (16px), 'md' (19px), 'lg' (22px), 'xl' (26px)
  const [fontSizeLevel, setFontSizeLevel] = useState<'md' | 'lg' | 'xl'>('md');
  const [singAlongCount, setSingAlongCount] = useState<number>(1);

  const getFontSize = () => {
    switch (fontSizeLevel) {
      case 'xl':
        return { verse: 24, leading: 40, refrain: 22 };
      case 'lg':
        return { verse: 20, leading: 35, refrain: 19 };
      case 'md':
      default:
        return { verse: 17, leading: 30, refrain: 16 };
    }
  };

  const fontConfig = getFontSize();

  const isCurrentAudioPlaying = currentTrack?.id === aartiData.id && isPlaying;

  const handleToggleAudio = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    if (currentTrack?.id === aartiData.id) {
      setIsPlaying();
    } else {
      setCurrentTrack(aartiData);
      setIsPlaying(true);
    }
  };

  const handleIncrementRecite = () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
    setSingAlongCount((prev) => prev + 1);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#121212]" edges={['top', 'bottom']}>
      {/* Real-time Falling Flowers & Sacred Petals Shower Overlay */}
      <FlowerShowerOverlay />

      {/* Top Navigation Bar with Back Button, Title, and Font Resizers */}
      <View className="flex-row items-center justify-between px-4 py-2.5 border-b border-neutral-900 bg-[#141414]">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 items-center justify-center active:bg-neutral-800"
          accessibilityLabel="Go Back"
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View className="items-center flex-1 mx-2">
          <Text numberOfLines={1} className="text-white font-bold text-sm tracking-wide">
            {aartiData.aartiTitle}
          </Text>
          <Text className="text-[#FFD700] text-[10px] font-medium">
            सम्पूर्ण पाठ व आरती बोल
          </Text>
        </View>

        {/* Text Size Selectors (A- / A / A+) */}
        <View className="flex-row items-center bg-neutral-900 rounded-full border border-neutral-800 p-0.5">
          <TouchableOpacity
            onPress={() => setFontSizeLevel('md')}
            className={`px-2 py-1 rounded-full ${fontSizeLevel === 'md' ? 'bg-[#FF7F50]' : ''}`}
          >
            <Text className={`text-xs font-bold ${fontSizeLevel === 'md' ? 'text-white' : 'text-neutral-400'}`}>
              अ
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFontSizeLevel('lg')}
            className={`px-2 py-1 rounded-full ${fontSizeLevel === 'lg' ? 'bg-[#FF7F50]' : ''}`}
          >
            <Text className={`text-sm font-bold ${fontSizeLevel === 'lg' ? 'text-white' : 'text-neutral-400'}`}>
              अ+
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFontSizeLevel('xl')}
            className={`px-2 py-1 rounded-full ${fontSizeLevel === 'xl' ? 'bg-[#FF7F50]' : ''}`}
          >
            <Text className={`text-base font-bold ${fontSizeLevel === 'xl' ? 'text-white' : 'text-neutral-400'}`}>
              अ++
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 120 }}
      >
        {/* Deity Sacred Header Banner */}
        <View className="items-center mb-5">
          <View
            style={{
              width: SCREEN_WIDTH * 0.42,
              height: SCREEN_WIDTH * 0.42,
              maxWidth: 170,
              maxHeight: 170,
              elevation: 8,
              shadowColor: '#FFD700',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.35,
              shadowRadius: 12,
            }}
            className="rounded-3xl overflow-hidden border-2 border-[#FFD700]/50 bg-neutral-900 relative mb-3"
          >
            <Image
              source={aartiData.imageSource || { uri: aartiData.thumbnailUrl }}
              className="w-full h-full"
              resizeMode="cover"
            />
            <View
              style={{
                position: 'absolute',
                top: 8,
                left: 8,
                backgroundColor: 'rgba(18, 18, 18, 0.8)',
                borderColor: 'rgba(255, 215, 0, 0.4)',
                borderWidth: 1,
              }}
              className="w-7 h-7 rounded-full items-center justify-center"
            >
              <Text className="text-[#FFD700] font-bold text-xs">ॐ</Text>
            </View>
          </View>

          <Text className="text-white font-extrabold text-2xl text-center tracking-tight">
            {aartiData.deityName}
          </Text>
          <Text className="text-[#FFD700] text-sm font-semibold mt-0.5 text-center">
            {aartiData.title}
          </Text>

          {/* Sacred Mantra Preview Pill */}
          <View className="mt-2.5 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30">
            <Text className="text-[#FFD700] text-xs font-serif italic text-center">
              ॥ {aartiData.mantraPreview} ॥
            </Text>
          </View>
        </View>

        {/* Listen Along with Sung Audio Quick Bar */}
        <View
          style={{ elevation: 4 }}
          className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-2xl p-3.5 mb-6 flex-row items-center justify-between"
        >
          <View className="flex-row items-center flex-1 mr-2">
            <TouchableOpacity
              onPress={handleToggleAudio}
              style={{ elevation: 3 }}
              className={`w-11 h-11 rounded-full items-center justify-center mr-3 ${
                isCurrentAudioPlaying ? 'bg-[#FF7F50]' : 'bg-neutral-800 border border-neutral-700'
              }`}
            >
              <Ionicons
                name={isCurrentAudioPlaying ? 'pause' : 'play'}
                size={20}
                color="#FFFFFF"
                style={{ marginLeft: isCurrentAudioPlaying ? 0 : 2 }}
              />
            </TouchableOpacity>

            <View className="flex-1">
              <Text className="text-white font-bold text-xs">
                {isCurrentAudioPlaying ? 'पावन धुन बज रही है 🎵' : 'आरती धुन बजाएं (Play Music)'}
              </Text>
              <Text className="text-neutral-400 text-[11px] mt-0.5">
                {isCurrentAudioPlaying ? 'धुन सुनते हुए साथ में पाठ करें' : 'संगीत के साथ गाने हेतु टैप करें'}
              </Text>
            </View>
          </View>

          {/* Sing Along Repetition Counter */}
          <TouchableOpacity
            onPress={handleIncrementRecite}
            className="bg-neutral-900 border border-neutral-700 px-3 py-1.5 rounded-xl items-center"
          >
            <Text className="text-neutral-400 text-[10px] font-medium">पाठ गिनती</Text>
            <Text className="text-[#FF7F50] text-xs font-bold">{singAlongCount} बार</Text>
          </TouchableOpacity>
        </View>

        {/* Written Aarti Lyrics Content (User reads & sings) */}
        <View
          style={{ elevation: 2 }}
          className="w-full bg-[#1A1A1A] border border-neutral-800/80 rounded-3xl p-5 mb-5"
        >
          <View className="items-center mb-4 pb-3 border-b border-neutral-800/60">
            <Text className="text-[#FF7F50] text-xs font-bold uppercase tracking-widest">
              📜 सम्पूर्ण आरती के पावन बोल
            </Text>
            <Text className="text-neutral-400 text-[11px] mt-0.5">
              भक्तिभाव से पाठ करें अथवा लयबद्ध होकर गाएं
            </Text>
          </View>

          {/* Verses Rendered Line by Line with Elegant Vedic Devnagari Typography */}
          <View className="items-center">
            {(aartiData.lyrics || []).map((verse, index) => {
              const isRefrain =
                verse.includes('जय गणेश') ||
                verse.includes('जय शिव ओंकारा') ||
                verse.includes('आरती कीजै') ||
                verse.includes('कुंजबिहारी की') ||
                verse.includes('जय अम्बे गौरी') ||
                verse.includes('श्री रामचंद्र कृपालु');

              const isBlank = verse.trim() === '';

              if (isBlank) {
                return <View key={index} className="h-4" />;
              }

              return (
                <View
                  key={index}
                  className={`w-full py-1.5 px-2 my-0.5 rounded-xl items-center ${
                    isRefrain ? 'bg-[#241A14]/70 border border-[#FF7F50]/20' : ''
                  }`}
                >
                  <Text
                    style={{
                      fontSize: isRefrain ? fontConfig.refrain : fontConfig.verse,
                      lineHeight: fontConfig.leading,
                      textAlign: 'center',
                    }}
                    className={`font-serif tracking-wide ${
                      isRefrain
                        ? 'text-[#FFD700] font-bold'
                        : 'text-neutral-100 font-medium'
                    }`}
                  >
                    {verse}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Shanti Blessing & Aarti Concluding Stanza */}
          <View className="mt-6 pt-4 border-t border-neutral-800/80 items-center">
            <Text className="text-[#FFD700] text-xs font-serif text-center font-bold">
              ॥ इति {aartiData.aartiTitle} सम्पूर्णम् ॥
            </Text>
            <Text className="text-neutral-400 text-[11px] mt-1 text-center font-serif italic">
              {aartiData.blessing}
            </Text>
          </View>
        </View>

        {/* Interactive Puja Offering: Bell & Flowers during Aarti Reading */}
        <View className="w-full my-2" style={{ gap: 10 }}>
          <TempleBell asAartiBar />
          <FlowerOfferingButton asBar />
        </View>

        {/* Concluding Mangalam Mantra */}
        <View className="items-center my-4">
          <Text className="text-[#FF7F50] text-xs font-serif text-center">
            कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम्।
          </Text>
          <Text className="text-[#FF7F50] text-xs font-serif text-center mt-0.5">
            सदा वसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि॥
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
