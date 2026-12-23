import React from 'react';
import { View, Text, TouchableOpacity, Pressable, Image } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAudioStore } from '@/store/useAudioStore';
import { useAppTheme } from '@/store/useThemeStore';
import * as Haptics from 'expo-haptics';
import { TempleBell } from '@/components/interactive/TempleBell';
import { FlowerOfferingButton } from '@/components/interactive/FlowerDrop';

export const MiniPlayer: React.FC = () => {
  const { currentTrack, isPlaying, position, duration, setIsPlaying } = useAudioStore();
  const theme = useAppTheme();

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
        shadowColor: theme.shadowColor,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: theme.isDark ? 0.5 : 0.16,
        shadowRadius: 10,
        backgroundColor: theme.surface,
        borderColor: theme.border,
        borderWidth: 1,
      }}
      className="mx-3.5 mb-2 rounded-2xl overflow-hidden relative"
      accessibilityRole="button"
      accessibilityLabel={`Now playing ${currentTrack.title}. Tap to open player.`}
    >
      {/* Real-time Playback Progress Hairline Bar */}
      <View style={{ backgroundColor: theme.seekTrackBg }} className="w-full h-1">
        <View
          style={{
            width: `${progressPercent}%`,
            backgroundColor: theme.primary,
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
              style={{
                backgroundColor: theme.surfaceSubtle,
                borderColor: theme.border,
                borderWidth: 1,
              }}
              className="w-12 h-12 rounded-xl"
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
                  backgroundColor: theme.primary,
                  borderWidth: 2,
                  borderColor: theme.surface,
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
              style={{ color: theme.textPrimary }}
              className="font-bold text-sm tracking-tight"
            >
              {currentTrack.title}
            </Text>
            <View className="flex-row items-center mt-0.5">
              <Text
                numberOfLines={1}
                style={{ color: isPlaying ? theme.primary : theme.textMuted, flexShrink: 1 }}
                className="text-xs font-medium"
              >
                {isPlaying ? 'Playing divine chant...' : 'Paused'}
              </Text>
              {currentTrack.type && (
                <Text
                  numberOfLines={1}
                  style={{ color: theme.textSubtle, flexShrink: 1 }}
                  className="text-[11px] ml-1.5 font-mono"
                >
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
              backgroundColor: theme.goldSoft,
              borderColor: theme.goldBorder,
              borderWidth: 1,
            }}
            className="w-10 h-10 rounded-full items-center justify-center mr-2"
          >
            <TempleBell size={22} color={theme.goldBright} />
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
              backgroundColor: theme.primary,
              borderWidth: 1,
              borderColor: theme.primaryBorder,
            }}
            className="w-11 h-11 rounded-full items-center justify-center"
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
