import React, { useState, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme } from '@/store/useThemeStore';

export interface DiyaLampProps {
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  onToggle?: (isLit: boolean) => void;
}

export const DiyaLamp: React.FC<DiyaLampProps> = ({
  size = 'md',
  showLabel = true,
  onToggle,
}) => {
  const theme = useAppTheme();
  const [isLit, setIsLit] = useState<boolean>(true);

  // Animation values for realistic organic flame flicker
  const flameScaleY = useSharedValue(1);
  const flameScaleX = useSharedValue(1);
  const flameOpacity = useSharedValue(1);
  const flameWobble = useSharedValue(0);
  const glowScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.45);

  useEffect(() => {
    if (isLit) {
      // 1. Vertical stretching flicker
      flameScaleY.value = withRepeat(
        withSequence(
          withTiming(1.14, { duration: 220, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.94, { duration: 180, easing: Easing.inOut(Easing.ease) }),
          withTiming(1.08, { duration: 200, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.98, { duration: 160, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );

      // 2. Horizontal breathing flicker
      flameScaleX.value = withRepeat(
        withSequence(
          withTiming(0.93, { duration: 210, easing: Easing.inOut(Easing.ease) }),
          withTiming(1.07, { duration: 250, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.97, { duration: 190, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );

      // 3. Subtle organic wind wobble
      flameWobble.value = withRepeat(
        withSequence(
          withTiming(2.2, { duration: 290, easing: Easing.inOut(Easing.sin) }),
          withTiming(-2.2, { duration: 310, easing: Easing.inOut(Easing.sin) }),
          withTiming(1.0, { duration: 260, easing: Easing.inOut(Easing.sin) }),
          withTiming(-0.8, { duration: 220, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );

      // 4. Luminous aura pulsing
      glowScale.value = withRepeat(
        withSequence(
          withTiming(1.22, { duration: 380, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.92, { duration: 340, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.65, { duration: 280 }),
          withTiming(0.35, { duration: 380 })
        ),
        -1,
        true
      );
      flameOpacity.value = withTiming(1, { duration: 200 });
    } else {
      // Extinguished
      cancelAnimation(flameScaleY);
      cancelAnimation(flameScaleX);
      cancelAnimation(flameWobble);
      cancelAnimation(glowScale);
      cancelAnimation(glowOpacity);
      flameScaleY.value = withTiming(0, { duration: 180 });
      flameScaleX.value = withTiming(0, { duration: 180 });
      flameOpacity.value = withTiming(0, { duration: 140 });
      glowScale.value = withTiming(0.4, { duration: 180 });
      glowOpacity.value = withTiming(0, { duration: 140 });
    }

    return () => {
      cancelAnimation(flameScaleY);
      cancelAnimation(flameScaleX);
      cancelAnimation(flameWobble);
      cancelAnimation(glowScale);
      cancelAnimation(glowOpacity);
      cancelAnimation(flameOpacity);
    };
  }, [isLit, flameScaleY, flameScaleX, flameWobble, glowScale, glowOpacity, flameOpacity]);

  const toggleDiya = () => {
    try {
      if (!isLit) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch {
      // Safe fallback
    }
    const nextState = !isLit;
    setIsLit(nextState);
    onToggle?.(nextState);
  };

  const scale = size === 'sm' ? 0.85 : size === 'lg' ? 1.15 : 1.0;

  const animatedFlameStyle = useAnimatedStyle(() => ({
    transform: [
      { scaleY: flameScaleY.value },
      { scaleX: flameScaleX.value },
      { rotate: `${flameWobble.value}deg` },
    ],
    opacity: flameOpacity.value,
  }));

  const animatedGlowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
    opacity: glowOpacity.value,
  }));

  return (
    <Pressable
      onPress={toggleDiya}
      accessibilityRole="button"
      accessibilityLabel={isLit ? 'Deepam is lit. Tap to extinguish.' : 'Deepam is unlit. Tap to light.'}
      className="items-center justify-center p-4 rounded-2xl"
      style={{
        elevation: 3,
        backgroundColor: theme.surface,
        borderColor: theme.border,
        borderWidth: 1,
      }}
    >
      {/* Diya Visual Canvas */}
      <View
        className="items-center justify-end h-24 w-full relative"
        style={{ transform: [{ scale }] }}
      >
        {/* 1. Warm Golden Aura Halo Glow (Only when lit) */}
        {isLit && (
          <Animated.View
            style={[
              animatedGlowStyle,
              {
                position: 'absolute',
                top: 6,
                width: 72,
                height: 72,
                borderRadius: 36,
                backgroundColor: 'rgba(255, 170, 0, 0.28)',
              },
            ]}
          />
        )}

        {/* 2. Layered Sacred Flame */}
        {isLit ? (
          <Animated.View
            style={[
              animatedFlameStyle,
              {
                alignItems: 'center',
                justifyContent: 'flex-end',
                height: 52,
                width: 52,
                marginBottom: -6,
                zIndex: 10,
              },
            ]}
          >
            {/* Layer A: Outer Saffron/Crimson Fire */}
            <View style={{ position: 'absolute', bottom: 0, alignItems: 'center' }}>
              <MaterialCommunityIcons name="fire" size={50} color="#FF4500" />
            </View>

            {/* Layer B: Brilliant Amber/Orange Glow */}
            <View style={{ position: 'absolute', bottom: 1, alignItems: 'center' }}>
              <MaterialCommunityIcons name="fire" size={40} color="#FFA500" />
            </View>

            {/* Layer C: Radiant Sacred Gold Core */}
            <View style={{ position: 'absolute', bottom: 2, alignItems: 'center' }}>
              <MaterialCommunityIcons name="fire" size={28} color="#FFD700" />
            </View>

            {/* Layer D: Intense White Nucleus Light */}
            <View style={{ position: 'absolute', bottom: 4, alignItems: 'center' }}>
              <MaterialCommunityIcons name="fire" size={16} color="#FFFFFF" />
            </View>
          </Animated.View>
        ) : (
          /* Smoldering Extinguished Wick */
          <View className="items-center mb-1 z-10" style={{ height: 46, justifyContent: 'flex-end' }}>
            <View
              style={{
                width: 3,
                height: 8,
                backgroundColor: '#555555',
                borderTopLeftRadius: 2,
                borderTopRightRadius: 2,
              }}
            />
          </View>
        )}

        {/* 3. Cotton Wick (बाती) */}
        <View
          style={{
            width: 4,
            height: 5,
            backgroundColor: '#3E2723',
            borderTopLeftRadius: 2,
            borderTopRightRadius: 2,
            zIndex: 12,
            marginBottom: -2,
          }}
        />

        {/* 4. Traditional Terracotta / Brass Diya Oil Bowl */}
        <View className="items-center" style={{ zIndex: 15 }}>
          {/* Diya Rim with Gold/Clay Trim */}
          <View
            style={{
              width: 56,
              height: 7,
              backgroundColor: '#D97706',
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
              borderWidth: 1,
              borderColor: '#F59E0B',
            }}
          />

          {/* Curved Diya Oil Reservoir */}
          <View
            style={{
              width: 62,
              height: 18,
              backgroundColor: '#B45309',
              borderBottomLeftRadius: 31,
              borderBottomRightRadius: 31,
              borderWidth: 1.5,
              borderColor: '#D97706',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Traditional Indian Engraved Pattern Line */}
            <View
              style={{
                width: 40,
                height: 2,
                backgroundColor: '#F59E0B',
                borderRadius: 1,
              }}
            />
          </View>

          {/* Diya Pedestal Base (दीपक का आधार) */}
          <View
            style={{
              width: 28,
              height: 5,
              backgroundColor: '#78350F',
              borderBottomLeftRadius: 3,
              borderBottomRightRadius: 3,
              marginTop: -1,
            }}
          />
        </View>
      </View>

      {/* Devotional Status Label & Sanskrit Blessing */}
      {showLabel && (
        <View className="items-center mt-3">
          <View className="flex-row items-center">
            <View
              style={{
                width: 7,
                height: 7,
                borderRadius: 3.5,
                backgroundColor: isLit ? '#FFD700' : '#666666',
                marginRight: 6,
                elevation: isLit ? 2 : 0,
              }}
            />
            <Text style={{ color: theme.textPrimary }} className="text-xs font-bold tracking-wide">
              {isLit ? 'दीप प्रज्वलित' : 'दीप जलाएं'}
            </Text>
          </View>
          <Text style={{ color: theme.textMuted }} className="text-[10px] mt-0.5 font-serif italic">
            {isLit ? 'तमसो मा ज्योतिर्गमय' : 'Tap to light the sacred flame'}
          </Text>
        </View>
      )}
    </Pressable>
  );
};
