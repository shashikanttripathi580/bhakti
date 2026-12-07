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
import { useAppTheme } from '@/store/useThemeStore';
import { useViewsStore } from '@/store/useViewsStore';
import { formatViewCount } from '@/constants/viewsConfig';
import { TempleBell } from '@/components/interactive/TempleBell';
import { FlowerShowerOverlay, FlowerOfferingButton } from '@/components/interactive/FlowerDrop';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AartiReaderScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { currentTrack, isPlaying, setCurrentTrack, setIsPlaying } = useAudioStore();
  const { aartis, stutis } = useCatalogStore();
  const theme = useAppTheme();
  const viewCounts = useViewsStore((state) => state.counts);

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
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top', 'bottom']}>
      {/* Real-time Falling Flowers & Sacred Petals Shower Overlay */}
      <FlowerShowerOverlay />

      {/* Top Navigation Bar with Back Button, Title, and Font Resizers */}
      <View
        style={{
          backgroundColor: theme.backgroundElevated,
          borderBottomColor: theme.borderSubtle,
          borderBottomWidth: 1,
        }}
        className="flex-row items-center justify-between px-4 py-2.5"
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
          }}
          className="w-10 h-10 rounded-full items-center justify-center"
          accessibilityLabel="Go Back"
        >
          <Ionicons name="arrow-back" size={22} color={theme.textPrimary} />
        </TouchableOpacity>

        <View className="items-center flex-1 mx-2">
          <Text numberOfLines={1} style={{ color: theme.textPrimary }} className="font-bold text-sm tracking-wide">
            {aartiData.aartiTitle}
          </Text>
          <Text style={{ color: theme.gold }} className="text-[10px] font-medium">
            सम्पूर्ण पाठ व आरती बोल
          </Text>
        </View>

        {/* Text Size Selectors (A- / A / A+) */}
        <View
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
          }}
          className="flex-row items-center rounded-full p-0.5"
        >
          <TouchableOpacity
            onPress={() => setFontSizeLevel('md')}
            style={fontSizeLevel === 'md' ? { backgroundColor: theme.primary } : undefined}
            className="px-2 py-1 rounded-full"
          >
            <Text
              style={{ color: fontSizeLevel === 'md' ? '#FFFFFF' : theme.textMuted }}
              className="text-xs font-bold"
            >
              अ
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFontSizeLevel('lg')}
            style={fontSizeLevel === 'lg' ? { backgroundColor: theme.primary } : undefined}
            className="px-2 py-1 rounded-full"
          >
            <Text
              style={{ color: fontSizeLevel === 'lg' ? '#FFFFFF' : theme.textMuted }}
              className="text-sm font-bold"
            >
              अ+
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFontSizeLevel('xl')}
            style={fontSizeLevel === 'xl' ? { backgroundColor: theme.primary } : undefined}
            className="px-2 py-1 rounded-full"
          >
            <Text
              style={{ color: fontSizeLevel === 'xl' ? '#FFFFFF' : theme.textMuted }}
              className="text-base font-bold"
            >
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
              backgroundColor: theme.surface,
              borderColor: theme.goldBorder,
              borderWidth: 2,
              elevation: 8,
              shadowColor: theme.goldBright,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.35,
              shadowRadius: 12,
            }}
            className="rounded-3xl overflow-hidden relative mb-3"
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
                backgroundColor: theme.mediaBadgeBg,
                borderColor: 'rgba(255, 215, 0, 0.4)',
                borderWidth: 1,
              }}
              className="w-7 h-7 rounded-full items-center justify-center"
            >
              <Text className="text-[#FFD700] font-bold text-xs">ॐ</Text>
            </View>
          </View>

          <Text style={{ color: theme.textPrimary }} className="font-extrabold text-2xl text-center tracking-tight">
            {aartiData.deityName}
          </Text>
          <Text style={{ color: theme.gold }} className="text-sm font-semibold mt-0.5 text-center">
            {aartiData.title}
          </Text>

          {/* Sacred Mantra Preview Pill */}
          <View
            style={{
              backgroundColor: theme.goldSoft,
              borderColor: theme.goldBorder,
              borderWidth: 1,
            }}
            className="mt-2.5 px-3.5 py-1.5 rounded-full"
          >
            <Text style={{ color: theme.gold }} className="text-xs font-serif italic text-center">
              ॥ {aartiData.mantraPreview} ॥
            </Text>
          </View>

          {/* Global Play Views Pill */}
          <View
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="mt-2 px-3 py-1 rounded-full flex-row items-center"
          >
            <Ionicons name="eye-outline" size={12} color={theme.gold} style={{ marginRight: 5 }} />
            <Text style={{ color: theme.textSecondary }} className="text-[11px] font-semibold font-mono">
              {`${formatViewCount(viewCounts[aartiData.id])} बार सुना गया (Global)`}
            </Text>
          </View>
        </View>

        {/* Listen Along with Sung Audio Quick Bar */}
        <View
          style={{
            elevation: 4,
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
          }}
          className="w-full rounded-2xl p-3.5 mb-6 flex-row items-center justify-between"
        >
          <View className="flex-row items-center flex-1 mr-2">
            <TouchableOpacity
              onPress={handleToggleAudio}
              style={{
                elevation: 3,
                backgroundColor: isCurrentAudioPlaying ? theme.primary : theme.surfaceSubtle,
                borderColor: isCurrentAudioPlaying ? theme.primaryBorder : theme.border,
                borderWidth: 1,
              }}
              className="w-11 h-11 rounded-full items-center justify-center mr-3"
            >
              <Ionicons
                name={isCurrentAudioPlaying ? 'pause' : 'play'}
                size={20}
                color={isCurrentAudioPlaying ? '#FFFFFF' : theme.textPrimary}
                style={{ marginLeft: isCurrentAudioPlaying ? 0 : 2 }}
              />
            </TouchableOpacity>

            <View className="flex-1">
              <Text style={{ color: theme.textPrimary }} className="font-bold text-xs">
                {isCurrentAudioPlaying ? 'पावन धुन बज रही है 🎵' : 'आरती धुन बजाएं (Play Music)'}
              </Text>
              <Text style={{ color: theme.textMuted }} className="text-[11px] mt-0.5">
                {isCurrentAudioPlaying ? 'धुन सुनते हुए साथ में पाठ करें' : 'संगीत के साथ गाने हेतु टैप करें'}
              </Text>
            </View>
          </View>

          {/* Sing Along Repetition Counter */}
          <TouchableOpacity
            onPress={handleIncrementRecite}
            style={{
              backgroundColor: theme.surfaceSubtle,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="px-3 py-1.5 rounded-xl items-center"
          >
            <Text style={{ color: theme.textMuted }} className="text-[10px] font-medium">पाठ गिनती</Text>
            <Text style={{ color: theme.primary }} className="text-xs font-bold">{singAlongCount} बार</Text>
          </TouchableOpacity>
        </View>

        {/* Written Aarti Lyrics Content (User reads & sings) */}
        <View
          style={{
            elevation: 2,
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
          }}
          className="w-full rounded-3xl p-5 mb-5"
        >
          <View
            style={{ borderBottomColor: theme.borderSubtle, borderBottomWidth: 1 }}
            className="items-center mb-4 pb-3"
          >
            <Text style={{ color: theme.primary }} className="text-xs font-bold uppercase tracking-widest">
              📜 सम्पूर्ण आरती के पावन बोल
            </Text>
            <Text style={{ color: theme.textMuted }} className="text-[11px] mt-0.5">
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
                  style={
                    isRefrain
                      ? {
                          backgroundColor: theme.refrainBg,
                          borderColor: theme.primaryBorder,
                          borderWidth: 1,
                        }
                      : undefined
                  }
                  className="w-full py-1.5 px-2 my-0.5 rounded-xl items-center"
                >
                  <Text
                    style={{
                      fontSize: isRefrain ? fontConfig.refrain : fontConfig.verse,
                      lineHeight: fontConfig.leading,
                      textAlign: 'center',
                      color: isRefrain ? theme.gold : theme.textPrimary,
                      fontWeight: isRefrain ? '700' : '500',
                    }}
                    className="font-serif tracking-wide"
                  >
                    {verse}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Shanti Blessing & Aarti Concluding Stanza */}
          <View
            style={{ borderTopColor: theme.borderSubtle, borderTopWidth: 1 }}
            className="mt-6 pt-4 items-center"
          >
            <Text style={{ color: theme.gold }} className="text-xs font-serif text-center font-bold">
              ॥ इति {aartiData.aartiTitle} सम्पूर्णम् ॥
            </Text>
            <Text style={{ color: theme.textMuted }} className="text-[11px] mt-1 text-center font-serif italic">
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
          <Text style={{ color: theme.primary }} className="text-xs font-serif text-center">
            कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम्।
          </Text>
          <Text style={{ color: theme.primary }} className="text-xs font-serif text-center mt-0.5">
            सदा वसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि॥
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
