import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useAudioStore } from '@/store/useAudioStore';
import * as Haptics from 'expo-haptics';

export const AudioPlayer: React.FC = () => {
  const { currentTrack, isPlaying, duration, position, setIsPlaying, seekTo } =
    useAudioStore();

  const formatTime = (seconds: number) => {
    const totalSeconds = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progressPercentage =
    duration > 0 ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0;

  const handleSeek = (percentage: number) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // safe fallback
    }
    const targetSeconds = (percentage / 100) * duration;
    seekTo(targetSeconds);
  };

  const togglePlayback = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // safe fallback
    }
    setIsPlaying();
  };

  if (!currentTrack) {
    return null;
  }

  return (
    <View
      style={{ elevation: 6 }}
      className="w-full bg-[#1E1E1E] rounded-3xl p-6 border border-neutral-800"
    >
      {/* Header Tag */}
      <View className="flex-row items-center justify-between mb-4">
        <View
          style={{ backgroundColor: 'rgba(255, 127, 80, 0.1)', borderColor: 'rgba(255, 127, 80, 0.2)' }}
          className="flex-row items-center px-3 py-1 rounded-full border"
        >
          <Text className="text-[#FF7F50] text-xs font-semibold uppercase tracking-wider">
            {currentTrack.type ?? 'Sacred Mantra'} • Devotional Player
          </Text>
        </View>

        <View className="px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800">
          <Text className="text-xs font-semibold text-[#FFD700]">
            {isPlaying ? '▶ Playing' : '⏸ Paused'}
          </Text>
        </View>
      </View>

      {/* Track Info with Thumbnail */}
      <View className="items-center my-3">
        {currentTrack.thumbnailUrl ? (
          <Image
            source={{ uri: currentTrack.thumbnailUrl }}
            className="w-24 h-24 rounded-2xl mb-3 border border-neutral-700 bg-neutral-900"
            resizeMode="cover"
          />
        ) : null}
        <Text className="text-white text-xl font-bold text-center tracking-wide">
          {currentTrack.title}
        </Text>
        <Text className="text-neutral-400 text-xs mt-1">
          Nirakaar Bhaktimay • Divine Chanting
        </Text>
      </View>

      {/* Scrubber / Progress Bar */}
      <View className="my-3">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={(e) => {
            const touchX = e.nativeEvent.locationX;
            const estimatedWidth = 300;
            const pct = Math.min(100, Math.max(0, (touchX / estimatedWidth) * 100));
            handleSeek(pct);
          }}
          className="h-6 justify-center"
        >
          <View className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden">
            <View
              className="h-full bg-[#FF7F50] rounded-full"
              style={{ width: `${progressPercentage}%` }}
            />
          </View>
        </TouchableOpacity>

        <View className="flex-row justify-between mt-1">
          <Text className="text-neutral-400 text-[11px] font-mono">
            {formatTime(position)}
          </Text>
          <Text className="text-neutral-400 text-[11px] font-mono">
            {formatTime(duration)}
          </Text>
        </View>
      </View>

      {/* Control Buttons */}
      <View className="flex-row items-center justify-center space-x-6 mt-2">
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={togglePlayback}
          style={{
            elevation: 6,
            borderWidth: 2,
            borderColor: 'rgba(255, 127, 80, 0.4)',
          }}
          className="w-16 h-16 rounded-full bg-[#FF7F50] items-center justify-center"
        >
          <Text className="text-white text-2xl font-bold">
            {isPlaying ? '⏸' : '▶'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
