import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '@/store/useThemeStore';
import { playTempleBellSound, preloadTempleBellAudio } from '@/utils/bellAudio';

export const AartiBell: React.FC = () => {
  const theme = useAppTheme();
  const rotation = useSharedValue(0);

  React.useEffect(() => {
    preloadTempleBellAudio();
  }, []);

  const ringBell = () => {
    playTempleBellSound();
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // safe fallback
    }

    rotation.value = withSequence(
      withTiming(-20, { duration: 70 }),
      withTiming(20, { duration: 120 }),
      withTiming(-15, { duration: 100 }),
      withTiming(15, { duration: 90 }),
      withTiming(-8, { duration: 80 }),
      withTiming(8, { duration: 70 }),
      withSpring(0)
    );
  };

  const animatedBellStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={ringBell}
      style={{
        backgroundColor: theme.surface,
        borderColor: theme.border,
        borderWidth: 1,
      }}
      className="items-center justify-center p-3 rounded-2xl"
    >
      <View className="items-center h-16 justify-center">
        <Animated.View style={animatedBellStyle} className="items-center">
          <Text className="text-3xl">🔔</Text>
        </Animated.View>
      </View>

      <Text style={{ color: theme.textSecondary }} className="text-[11px] font-medium mt-2">
        घंटी बजाएं (Ring Bell)
      </Text>
    </TouchableOpacity>
  );
};
