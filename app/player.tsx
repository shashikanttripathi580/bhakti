import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Dimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAudioStore } from '@/store/useAudioStore';
import { useAppTheme } from '@/store/useThemeStore';
import { useViewsStore } from '@/store/useViewsStore';
import { formatViewCount } from '@/constants/viewsConfig';
import * as Haptics from 'expo-haptics';
import { TempleBell } from '@/components/interactive/TempleBell';
import { FlowerShowerOverlay, FlowerOfferingButton } from '@/components/interactive/FlowerDrop';
import { OmSeekBar } from '@/components/player/OmSeekBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PlayerModalScreen() {
  const theme = useAppTheme();
  const viewCounts = useViewsStore((state) => state.counts);
  const {
    currentTrack,
    isPlaying,
    position,
    duration,
    isLooping,
    setIsPlaying,
    setIsLooping,
    seekTo,
    playNextTrack,
    playPreviousTrack,
  } = useAudioStore();

  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [isSeeking, setIsSeeking] = useState<boolean>(false);
  const [seekValue, setSeekValue] = useState<number>(0);
  const [showLyrics, setShowLyrics] = useState<boolean>(true);

  // Helper function to format milliseconds to MM:SS
  const formatTime = (millis: number) => {
    if (!millis || isNaN(millis) || millis < 0) return '00:00';
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const padMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
    const padSeconds = seconds < 10 ? `0${seconds}` : `${seconds}`;
    return `${padMinutes}:${padSeconds}`;
  };

  const handleClose = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // safe fallback
    }
    router.back();
  };

  const handleTogglePlay = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // safe fallback
    }
    setIsPlaying();
  };

  const handleToggleLoop = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // safe fallback
    }
    setIsLooping();
  };

  const handleToggleFavorite = () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // safe fallback
    }
    setIsFavorite(!isFavorite);
  };

  const handlePrevious = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // safe fallback
    }
    playPreviousTrack();
  };

  const handleNext = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // safe fallback
    }
    playNextTrack();
  };

  const currentDisplayPosition = isSeeking ? seekValue : position;
  const safeDuration = duration > 0 ? duration : 180000;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top', 'bottom']}>
      {/* Real-time Falling Flowers & Sacred Petals Shower Overlay */}
      <FlowerShowerOverlay />

      {/* Top Header with Dismiss Button, Title, and Interactive Aarti Actions */}
      <View className="flex-row items-center justify-between px-6 pt-2 pb-3">
        <TouchableOpacity
          onPress={handleClose}
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
          }}
          className="w-10 h-10 rounded-full items-center justify-center"
          accessibilityLabel="Close Player"
        >
          <Ionicons name="chevron-down" size={24} color={theme.textPrimary} />
        </TouchableOpacity>

        <View className="items-center">
          <Text style={{ color: theme.textMuted }} className="text-[11px] font-bold uppercase tracking-widest">
            NOW PLAYING
          </Text>
          <Text style={{ color: theme.gold }} className="text-xs font-medium mt-0.5">
            सनातन संकीर्तन
          </Text>
        </View>

        {/* Top Right: Interactive Flower Offering & Temple Bell */}
        <View className="flex-row items-center">
          <View className="mr-2">
            <FlowerOfferingButton size={20} />
          </View>
          <View className="w-10 h-10 items-center justify-center">
            <TempleBell size={28} color={theme.goldBright} />
          </View>
        </View>
      </View>

      {/* Main Content Area */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 28, paddingVertical: 8, alignItems: 'center' }}
      >
        {/* Album Art with Devotional Glow */}
        <View className="items-center my-2">
          <View
            className="rounded-3xl overflow-hidden relative"
            style={{
              width: SCREEN_WIDTH * 0.65,
              height: SCREEN_WIDTH * 0.65,
              maxWidth: 250,
              maxHeight: 250,
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
              elevation: 8,
              shadowColor: theme.primary,
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: isPlaying ? 0.45 : 0.2,
              shadowRadius: 16,
            }}
          >
            <Image
              source={
                currentTrack?.imageSource || {
                  uri:
                    currentTrack?.thumbnailUrl ||
                    'https://bhakti-media-ekq.pages.dev/images/deities/ganesha.jpg',
                }
              }
              className="w-full h-full"
              resizeMode="cover"
            />

            {/* Sacred Om Watermark Badge */}
            <View
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                backgroundColor: theme.mediaBadgeBg,
                borderColor: 'rgba(255, 215, 0, 0.4)',
                borderWidth: 1,
              }}
              className="w-8 h-8 rounded-full items-center justify-center"
            >
              <Text className="text-[#FFD700] font-bold text-sm leading-none">ॐ</Text>
            </View>
          </View>
        </View>

        {/* Bhagwan Name, Aarti Title & Devotional Type */}
        <View className="items-center px-4 my-2">
          {currentTrack?.deityName && (
            <View
              style={{
                backgroundColor: theme.goldSoft,
                borderColor: theme.goldBorder,
                borderWidth: 1,
              }}
              className="flex-row items-center mb-1 px-3 py-0.5 rounded-full"
            >
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: theme.goldBright,
                  marginRight: 6,
                }}
              />
              <Text style={{ color: theme.gold }} className="font-bold text-xs uppercase tracking-widest">
                {currentTrack.deityName}
              </Text>
            </View>
          )}
          <Text
            numberOfLines={2}
            style={{ color: theme.textPrimary }}
            className="font-extrabold text-2xl text-center tracking-tight leading-tight"
          >
            {currentTrack?.title ?? 'Sacred Mantra'}
          </Text>
          <View className="flex-row items-center mt-1.5" style={{ gap: 8 }}>
            <View
              style={{
                backgroundColor: theme.primarySoft,
                borderColor: theme.primaryBorder,
              }}
              className="px-3 py-0.5 rounded-full border"
            >
              <Text style={{ color: theme.primary }} className="font-semibold text-xs uppercase tracking-wider">
                {currentTrack?.type ?? 'Bhajan / Mantra'}
              </Text>
            </View>

            {currentTrack?.id ? (
              <View
                style={{
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                }}
                className="px-2.5 py-0.5 rounded-full border flex-row items-center"
              >
                <Ionicons name="eye-outline" size={12} color={theme.gold} style={{ marginRight: 4 }} />
                <Text style={{ color: theme.textSecondary }} className="text-[11px] font-semibold font-mono">
                  {`${formatViewCount(viewCounts[currentTrack.id])} views`}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Progress Bar (Surya Dev Rath Seek Bar) & Timestamps */}
        <View className="w-full">
          <OmSeekBar
            value={Math.min(currentDisplayPosition, safeDuration)}
            maximumValue={safeDuration}
            isPlaying={isPlaying}
            onValueChange={(val) => {
              setIsSeeking(true);
              setSeekValue(val);
            }}
            onSlidingComplete={(val) => {
              setIsSeeking(false);
              seekTo(val);
            }}
          />

          <View className="flex-row justify-between px-1 mt-0.5">
            <Text style={{ color: theme.textMuted }} className="text-xs font-mono">
              {formatTime(currentDisplayPosition)}
            </Text>
            <Text style={{ color: theme.textMuted }} className="text-xs font-mono">
              {formatTime(duration || safeDuration)}
            </Text>
          </View>
        </View>

        {/* Main Controls Layout (flex-row, evenly spaced, items-center) */}
        <View className="flex-row items-center justify-evenly w-full px-2 mb-2">
          {/* Loop / 108x Japa Button */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleToggleLoop}
            className="p-3 items-center justify-center"
            accessibilityLabel="Toggle Repeat"
          >
            <Ionicons
              name={isLooping ? 'repeat' : 'repeat-outline'}
              size={24}
              color={isLooping ? theme.primary : theme.tabBarInactive}
            />
            {isLooping && (
              <View
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: theme.primary,
                  marginTop: 3,
                }}
              />
            )}
          </TouchableOpacity>

          {/* Previous Track */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handlePrevious}
            className="p-3"
            accessibilityLabel="Previous Track"
          >
            <Ionicons name="play-skip-back" size={28} color={theme.textPrimary} />
          </TouchableOpacity>

          {/* Play/Pause (Grand Saffron Glowing Button) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleTogglePlay}
            style={{
              elevation: 8,
              backgroundColor: theme.primary,
              borderWidth: 2,
              borderColor: theme.primaryBorder,
              shadowColor: theme.primary,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.45,
              shadowRadius: 12,
            }}
            className="w-20 h-20 rounded-full items-center justify-center"
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={36}
              color="#FFFFFF"
              style={{ marginLeft: isPlaying ? 0 : 4 }}
            />
          </TouchableOpacity>

          {/* Next Track */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleNext}
            className="p-3"
            accessibilityLabel="Next Track"
          >
            <Ionicons name="play-skip-forward" size={28} color={theme.textPrimary} />
          </TouchableOpacity>

          {/* Favorite / Blessing Heart Button */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleToggleFavorite}
            className="p-3 items-center justify-center"
            accessibilityLabel="Save to Favorites"
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={25}
              color={isFavorite ? theme.primary : theme.tabBarInactive}
            />
            {isFavorite && (
              <View
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: theme.primary,
                  marginTop: 3,
                }}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* Aarti Lyrics Card (Sing Along & Read) */}
        {currentTrack?.lyrics && currentTrack.lyrics.length > 0 && (
          <View
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="w-full rounded-2xl p-4 my-2"
          >
            <View
              style={{ borderBottomColor: theme.borderSubtle, borderBottomWidth: 1 }}
              className="flex-row items-center justify-between pb-2"
            >
              <View className="flex-row items-center flex-1 mr-2">
                <Text className="text-base mr-2">📜</Text>
                <View>
                  <Text style={{ color: theme.gold }} className="text-xs font-bold uppercase tracking-wider">
                    आरती के पावन बोल (Sing Along)
                  </Text>
                  <Text style={{ color: theme.textMuted }} className="text-[10px]">
                    साथ में गाएं और पाठ करें
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center">
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    try {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    } catch {}
                    router.push({ pathname: '/aarti-reader', params: { id: currentTrack.id } });
                  }}
                  style={{
                    backgroundColor: theme.goldSoft,
                    borderColor: theme.goldBorder,
                    borderWidth: 1,
                  }}
                  className="px-2.5 py-1 rounded-lg mr-2 flex-row items-center"
                >
                  <Ionicons name="expand-outline" size={12} color={theme.gold} style={{ marginRight: 3 }} />
                  <Text style={{ color: theme.gold }} className="text-[11px] font-bold">पूरा पढ़ें</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setShowLyrics(!showLyrics)}
                  className="p-1"
                >
                  <Text style={{ color: theme.textMuted }} className="text-xs font-bold">
                    {showLyrics ? '▲' : '▼'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {showLyrics ? (
              <View className="mt-3">
                {currentTrack.lyrics.map((line, idx) => {
                  const isBlank = line.trim() === '';
                  if (isBlank) return <View key={idx} className="h-2.5" />;
                  return (
                    <Text
                      key={idx}
                      style={{ color: theme.textSecondary }}
                      className="text-sm text-center py-1.5 leading-relaxed font-serif"
                    >
                      {line}
                    </Text>
                  );
                })}
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => setShowLyrics(true)}
                className="pt-2"
              >
                <Text
                  numberOfLines={1}
                  style={{ color: theme.textMuted }}
                  className="text-xs text-center italic font-serif"
                >
                  {`"${currentTrack.lyrics[0]}" • साथ गाने हेतु टैप करें`}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Interactive Aarti & Puja Devotion: Ring Bell & Offer Flowers with Music */}
        <View className="w-full my-1.5" style={{ gap: 8 }}>
          <TempleBell asAartiBar />
          <FlowerOfferingButton asBar />
        </View>

        {/* Devotional Footer Mantra */}
        <View className="items-center mt-2 mb-4">
          <Text style={{ color: theme.textSubtle }} className="text-[11px] font-serif italic text-center">
            ॐ शान्तिः शान्तिः शान्तिः • May this divine chant bring peace
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
