import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Dimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useAudioStore } from '@/store/useAudioStore';
import * as Haptics from 'expo-haptics';
import { TempleBell } from '@/components/interactive/TempleBell';
import { FlowerShowerOverlay, FlowerOfferingButton } from '@/components/interactive/FlowerDrop';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PlayerModalScreen() {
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
    <SafeAreaView className="flex-1 bg-[#121212]" edges={['top', 'bottom']}>
      {/* Real-time Falling Flowers & Sacred Petals Shower Overlay */}
      <FlowerShowerOverlay />

      {/* Top Header with Dismiss Button, Title, and Interactive Aarti Actions */}
      <View className="flex-row items-center justify-between px-6 pt-2 pb-3">
        <TouchableOpacity
          onPress={handleClose}
          className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 items-center justify-center active:bg-neutral-800"
          accessibilityLabel="Close Player"
        >
          <Ionicons name="chevron-down" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <View className="items-center">
          <Text className="text-neutral-400 text-[11px] font-bold uppercase tracking-widest">
            NOW PLAYING
          </Text>
          <Text className="text-[#FFD700] text-xs font-medium mt-0.5">
            सनातन संकीर्तन
          </Text>
        </View>

        {/* Top Right: Interactive Flower Offering & Temple Bell */}
        <View className="flex-row items-center">
          <View className="mr-2">
            <FlowerOfferingButton size={20} />
          </View>
          <View className="w-10 h-10 items-center justify-center">
            <TempleBell size={28} color="#FFD700" />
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
            className="rounded-3xl overflow-hidden border border-neutral-800 bg-neutral-900 relative"
            style={{
              width: SCREEN_WIDTH * 0.65,
              height: SCREEN_WIDTH * 0.65,
              maxWidth: 250,
              maxHeight: 250,
              elevation: 8,
              shadowColor: '#FF7F50',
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
                    'https://images.unsplash.com/photo-1545239351-ef35f43d514b?w=600&auto=format&fit=crop&q=80',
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
                backgroundColor: 'rgba(18, 18, 18, 0.75)',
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
            <View className="flex-row items-center mb-1 bg-amber-500/10 px-3 py-0.5 rounded-full border border-amber-400/30">
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: '#FFD700',
                  marginRight: 6,
                }}
              />
              <Text className="text-[#FFD700] font-bold text-xs uppercase tracking-widest">
                {currentTrack.deityName}
              </Text>
            </View>
          )}
          <Text
            numberOfLines={2}
            className="text-white font-extrabold text-2xl text-center tracking-tight leading-tight"
          >
            {currentTrack?.title ?? 'Sacred Mantra'}
          </Text>
          <View className="flex-row items-center mt-1.5">
            <View
              style={{
                backgroundColor: 'rgba(255, 127, 80, 0.15)',
                borderColor: 'rgba(255, 127, 80, 0.3)',
              }}
              className="px-3 py-0.5 rounded-full border"
            >
              <Text className="text-[#FF7F50] font-semibold text-xs uppercase tracking-wider">
                {currentTrack?.type ?? 'Bhajan / Mantra'}
              </Text>
            </View>
          </View>
        </View>

        {/* Progress Bar (Slider) & Timestamps */}
        <View className="w-full">
          <Slider
            style={{ width: '100%', height: 40 }}
            minimumValue={0}
            maximumValue={safeDuration}
            value={Math.min(currentDisplayPosition, safeDuration)}
            minimumTrackTintColor="#FF7F50"
            maximumTrackTintColor="#333333"
            thumbTintColor="#FF7F50"
            onValueChange={(val) => {
              setIsSeeking(true);
              setSeekValue(val);
            }}
            onSlidingComplete={(val) => {
              setIsSeeking(false);
              seekTo(val);
            }}
          />

          <View className="flex-row justify-between px-1 -mt-1">
            <Text className="text-neutral-400 text-xs font-mono">
              {formatTime(currentDisplayPosition)}
            </Text>
            <Text className="text-neutral-400 text-xs font-mono">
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
              color={isLooping ? '#FF7F50' : '#888888'}
            />
            {isLooping && (
              <View
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: '#FF7F50',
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
            <Ionicons name="play-skip-back" size={28} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Play/Pause (Grand Saffron Glowing Button) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleTogglePlay}
            style={{
              elevation: 8,
              borderWidth: 2,
              borderColor: 'rgba(255, 127, 80, 0.5)',
              shadowColor: '#FF7F50',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.45,
              shadowRadius: 12,
            }}
            className="w-20 h-20 rounded-full bg-[#FF7F50] items-center justify-center"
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
            <Ionicons name="play-skip-forward" size={28} color="#FFFFFF" />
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
              color={isFavorite ? '#FF7F50' : '#888888'}
            />
            {isFavorite && (
              <View
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: '#FF7F50',
                  marginTop: 3,
                }}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* Aarti Lyrics Card (Sing Along & Read) */}
        {currentTrack?.lyrics && currentTrack.lyrics.length > 0 && (
          <View className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-2xl p-4 my-2">
            <View className="flex-row items-center justify-between pb-2 border-b border-neutral-800">
              <View className="flex-row items-center flex-1 mr-2">
                <Text className="text-base mr-2">📜</Text>
                <View>
                  <Text className="text-[#FFD700] text-xs font-bold uppercase tracking-wider">
                    आरती के पावन बोल (Sing Along)
                  </Text>
                  <Text className="text-neutral-400 text-[10px]">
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
                    backgroundColor: 'rgba(255, 215, 0, 0.12)',
                    borderColor: 'rgba(255, 215, 0, 0.4)',
                    borderWidth: 1,
                  }}
                  className="px-2.5 py-1 rounded-lg mr-2 flex-row items-center"
                >
                  <Ionicons name="expand-outline" size={12} color="#FFD700" style={{ marginRight: 3 }} />
                  <Text className="text-[#FFD700] text-[11px] font-bold">पूरा पढ़ें</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setShowLyrics(!showLyrics)}
                  className="p-1"
                >
                  <Text className="text-neutral-400 text-xs font-bold">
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
                      className="text-neutral-100 text-sm text-center py-1.5 leading-relaxed font-serif"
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
                <Text numberOfLines={1} className="text-neutral-400 text-xs text-center italic font-serif">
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
          <Text className="text-neutral-500 text-[11px] font-serif italic text-center">
            ॐ शान्तिः शान्तिः शान्तिः • May this divine chant bring peace
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
