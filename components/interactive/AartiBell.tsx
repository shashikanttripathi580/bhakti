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

export const AartiBell: React.FC = () => {
  const rotation = useSharedValue(0);

  const ringBell = () => {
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
      className="items-center justify-center p-3 rounded-2xl bg-surface-dark border border-neutral-800"
    >
      <View className="items-center h-16 justify-center">
        <Animated.View style={animatedBellStyle} className="items-center">
          <Text className="text-3xl">🔔</Text>
        </Animated.View>
      </View>

      <Text className="text-[11px] font-medium text-neutral-300 mt-2">
        घंटी बजाएं (Ring Bell)
      </Text>
    </TouchableOpacity>
  );
};
