import React from 'react';
import { View, Text, TouchableOpacity, Pressable, Image } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAudioStore } from '@/store/useAudioStore';
import * as Haptics from 'expo-haptics';
import { TempleBell } from '@/components/interactive/TempleBell';
import { FlowerOfferingButton } from '@/components/interactive/FlowerDrop';

export const MiniPlayer: React.FC = () => {
  const { currentTrack, isPlaying, position, duration, setIsPlaying } = useAudioStore();

  // If no track is loaded, don't render anything
  if (!currentTrack) {
    return null;
  }

  const handleOpenFullPlayer = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // safe fallback
    }
    router.push('/player');
  };

  const handleTogglePlay = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // safe fallback
    }
    setIsPlaying();
  };

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0;

  return (
    <Pressable
      onPress={handleOpenFullPlayer}
      style={{
        elevation: 8,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
      }}
      className="mx-3.5 mb-2 rounded-2xl bg-[#1E1E1E] border border-neutral-800 overflow-hidden relative"
      accessibilityRole="button"
      accessibilityLabel={`Now playing ${currentTrack.title}. Tap to open player.`}
    >
      {/* Real-time Playback Progress Hairline Bar */}
      <View className="w-full h-1 bg-neutral-800">
        <View
          style={{
            width: `${progressPercent}%`,
            backgroundColor: '#FF7F50',
            height: '100%',
          }}
        />
      </View>

      <View className="p-3 flex-row items-center justify-between">
        {/* Left: Square Devotional Thumbnail & Track Info */}
        <View className="flex-row items-center flex-1 mr-3">
          <View className="relative">
            <Image
              source={currentTrack.imageSource || { uri: currentTrack.thumbnailUrl }}
              className="w-12 h-12 rounded-xl bg-neutral-900 border border-neutral-700"
              resizeMode="cover"
            />
            {isPlaying && (
              <View
                style={{
                  position: 'absolute',
                  bottom: -2,
                  right: -2,
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  backgroundColor: '#FF7F50',
                  borderWidth: 2,
                  borderColor: '#1E1E1E',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: '#FFFFFF',
                  }}
                />
              </View>
            )}
          </View>

          {/* Middle: Title & Devotional Subtitle */}
          <View className="ml-3 flex-1">
            <Text
              numberOfLines={1}
              className="text-white font-bold text-sm tracking-tight"
            >
              {currentTrack.title}
            </Text>
            <View className="flex-row items-center mt-0.5">
              <Text
                numberOfLines={1}
                className={`text-xs font-medium ${
                  isPlaying ? 'text-[#FF7F50]' : 'text-neutral-400'
                }`}
              >
                {isPlaying ? 'Playing divine chant...' : 'Paused'}
              </Text>
              {currentTrack.type && (
                <Text className="text-neutral-500 text-[11px] ml-1.5 font-mono">
                  • {currentTrack.type}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Right Controls: Flower Offering + Quick Aarti Bell + Play/Pause Button */}
        <View className="flex-row items-center">
          {/* Flower Offering (Showers fresh petals across screen while listening) */}
          <View className="mr-2">
            <FlowerOfferingButton size={20} />
          </View>

          {/* Quick Aarti Temple Bell (Rings over playing song without opening full player) */}
          <View
            style={{
              backgroundColor: 'rgba(255, 215, 0, 0.12)',
              borderColor: 'rgba(255, 215, 0, 0.35)',
              borderWidth: 1,
            }}
            className="w-10 h-10 rounded-full items-center justify-center mr-2"
          >
            <TempleBell size={22} color="#FFD700" />
          </View>

          {/* Play/Pause Toggle Button (isolated from modal open) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={(e) => {
              e.stopPropagation?.();
              handleTogglePlay();
            }}
            style={{
              elevation: 4,
              borderWidth: 1,
              borderColor: 'rgba(255, 127, 80, 0.4)',
            }}
            className="w-11 h-11 rounded-full bg-[#FF7F50] items-center justify-center"
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={22}
              color="#FFFFFF"
              style={{ marginLeft: isPlaying ? 0 : 2 }}
            />
          </TouchableOpacity>
        </View>
      </View>
    </Pressable>
  );
};
