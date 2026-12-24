import React, { useEffect, useCallback } from 'react';
import {
  Pressable,
  StyleProp,
  ViewStyle,
  View,
  Text,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme } from '@/store/useThemeStore';
import { playTempleBellSound, preloadTempleBellAudio } from '@/utils/bellAudio';

export interface TempleBellProps {
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  asCard?: boolean;
  asAartiBar?: boolean;
  showLabel?: boolean;
  onRung?: () => void;
}

export const TempleBell: React.FC<TempleBellProps> = ({
  size = 40,
  color,
  style,
  asCard = false,
  asAartiBar = false,
  showLabel = false,
  onRung,
}) => {
  const theme = useAppTheme();
  const bellColor = color ?? theme.goldBright;
  const [ringCount, setRingCount] = React.useState<number>(0);

  // 1. Animation Logic: Rotation for pendulum swing
  const rotation = useSharedValue<number>(0);

  // 2. Sound ripple wave effect
  const rippleScale = useSharedValue<number>(0.8);
  const rippleOpacity = useSharedValue<number>(0);

  // 3. Ensure global local bell audio pool is preloaded
  useEffect(() => {
    preloadTempleBellAudio();
  }, []);

  // 4. Instant Pendulum Swing & Ring Trigger (sound fires first with 0ms delay)
  const ringBell = useCallback(() => {
    playTempleBellSound();

    setRingCount((prev) => prev + 1);

    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {
      // Safe fallback on unsupported platforms
    }

    rippleScale.value = 0.8;
    rippleOpacity.value = 0.7;
    rippleScale.value = withTiming(2.2, { duration: 650, easing: Easing.out(Easing.quad) });
    rippleOpacity.value = withTiming(0, { duration: 650, easing: Easing.out(Easing.quad) });

    rotation.value = withSequence(
      withTiming(22, { duration: 110, easing: Easing.linear }),
      withTiming(-20, { duration: 140, easing: Easing.linear }),
      withTiming(16, { duration: 140, easing: Easing.linear }),
      withTiming(-12, { duration: 140, easing: Easing.linear }),
      withTiming(6, { duration: 120, easing: Easing.linear }),
      withTiming(0, { duration: 150, easing: Easing.linear })
    );

    onRung?.();
  }, [rotation, rippleScale, rippleOpacity, onRung]);

  // Transform with universal top-pivot
  const animatedBellStyle = useAnimatedStyle(() => {
    const effectiveSize = asCard ? 46 : asAartiBar ? 32 : size;
    return {
      transform: [
        { translateY: -effectiveSize / 2 },
        { rotate: `${rotation.value}deg` },
        { translateY: effectiveSize / 2 },
      ],
    };
  });

  const animatedRippleStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: rippleScale.value }],
      opacity: rippleOpacity.value,
    };
  });

  // AARTI BAR MODE: Dedicated interactive bar for Aarti and Song screens
  if (asAartiBar) {
    return (
      <Pressable
        onPress={(e) => {
          e?.stopPropagation?.();
          ringBell();
        }}
        accessibilityRole="button"
        accessibilityLabel="Ring Aarti Temple Bell with chant"
        style={[
          {
            elevation: 4,
            borderColor: ringCount > 0 ? theme.goldBright : theme.goldBorder,
            borderWidth: 1.5,
            backgroundColor: theme.surface,
          },
          style,
        ]}
        className="w-full rounded-2xl p-3 flex-row items-center justify-between"
      >
        <View className="flex-row items-center flex-1 mr-3">
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: theme.goldBright,
              marginRight: 10,
              elevation: 2,
            }}
          />
          <View className="flex-1">
            <View className="flex-row items-center">
              <Text style={{ color: theme.textPrimary }} className="font-bold text-sm tracking-wide">
                आरती घंटी (Aarti Temple Bell)
              </Text>
              {ringCount > 0 && (
                <View
                  style={{
                    backgroundColor: theme.goldSoft,
                    borderColor: theme.goldBorder,
                    borderWidth: 1,
                  }}
                  className="ml-2 px-2 py-0.5 rounded-full"
                >
                  <Text style={{ color: theme.gold }} className="text-[10px] font-bold">
                    {ringCount} बार बजी 🔔
                  </Text>
                </View>
              )}
            </View>
            <Text style={{ color: theme.gold }} className="text-[11px] font-medium mt-0.5">
              गाना / आरती के साथ घंटी बजाएं (Ring along with chant)
            </Text>
          </View>
        </View>

        <View
          style={{
            backgroundColor: theme.goldSoft,
            borderColor: theme.goldBorder,
            borderWidth: 1,
          }}
          className="px-3.5 py-2 rounded-xl flex-row items-center"
        >
          {/* Acoustic Resonance Ring */}
          <Animated.View
            pointerEvents="none"
            style={[
              animatedRippleStyle,
              {
                position: 'absolute',
                left: 12,
                width: 32,
                height: 32,
                borderRadius: 16,
                borderWidth: 1.5,
                borderColor: bellColor,
              },
            ]}
          />
          <Animated.View style={animatedBellStyle}>
            <MaterialCommunityIcons name="bell" size={30} color={bellColor} />
          </Animated.View>
          <Text style={{ color: theme.gold }} className="font-bold text-xs ml-2">बजाएं</Text>
        </View>
      </Pressable>
    );
  }

  // CARD MODE: Complete devotional altar card matching DiyaLamp
  if (asCard) {
    return (
      <Pressable
        onPress={(e) => {
          e?.stopPropagation?.();
          ringBell();
        }}
        accessibilityRole="button"
        accessibilityLabel="Ring Sacred Temple Bell"
        className="items-center justify-center p-4 rounded-2xl flex-1"
        style={[
          {
            elevation: 3,
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
          },
          style,
        ]}
      >
        {/* Bell Canvas (Height: 96px) */}
        <View className="items-center justify-end h-24 w-full relative">
          {/* Acoustic Golden Resonance Wave */}
          <Animated.View
            pointerEvents="none"
            style={[
              animatedRippleStyle,
              {
                position: 'absolute',
                top: 24,
                width: 58,
                height: 58,
                borderRadius: 29,
                borderWidth: 2,
                borderColor: bellColor,
                backgroundColor: theme.goldSoft,
              },
            ]}
          />

          {/* Hanging Brass Chain */}
          <View style={{ alignItems: 'center', marginBottom: 2, zIndex: 5 }}>
            <View style={{ width: 3, height: 16, backgroundColor: '#D97706', borderRadius: 1.5 }} />
            <View style={{ width: 12, height: 3, backgroundColor: '#B45309', borderRadius: 1, marginTop: -1 }} />
          </View>

          {/* Golden Temple Bell with Swing */}
          <Animated.View style={[animatedBellStyle, { zIndex: 10 }]}>
            <MaterialCommunityIcons name="bell" size={46} color={bellColor} />
          </Animated.View>
        </View>

        {/* Devotional Status Label & Sacred Sound Blessing */}
        <View className="items-center mt-3">
          <View className="flex-row items-center">
            <View
              style={{
                width: 7,
                height: 7,
                borderRadius: 3.5,
                backgroundColor: theme.goldBright,
                marginRight: 6,
                elevation: 2,
              }}
            />
            <Text style={{ color: theme.textPrimary }} className="text-xs font-bold tracking-wide">
              घंटी बजाएं (Ring)
            </Text>
          </View>
          <Text style={{ color: theme.textMuted }} className="text-[10px] mt-0.5 font-serif italic">
            दिव्य नाद (Sacred Sound)
          </Text>
        </View>
      </Pressable>
    );
  }

  // ICON MODE: Standalone Bell Icon (e.g. Header / Modal)
  return (
    <Pressable
      onPress={(e) => {
        e?.stopPropagation?.();
        ringBell();
      }}
      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      accessibilityRole="button"
      accessibilityLabel="Ring Sacred Temple Bell"
      style={[{ alignItems: 'center', justifyContent: 'center' }, style]}
    >
      {showLabel && (
        <View style={{ alignItems: 'center', marginBottom: 2 }}>
          {/* Hanging Bell Brass Chain */}
          <View style={{ width: 3, height: 12, backgroundColor: '#D97706', borderRadius: 1.5 }} />
          <View style={{ width: 10, height: 3, backgroundColor: '#B45309', borderRadius: 1, marginTop: -1 }} />
        </View>
      )}

      {/* Acoustic Resonance Ring */}
      <Animated.View
        pointerEvents="none"
        style={[
          animatedRippleStyle,
          {
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 1.5,
            borderColor: bellColor,
          },
        ]}
      />

      <Animated.View style={animatedBellStyle}>
        <MaterialCommunityIcons name="bell" size={size} color={bellColor} />
      </Animated.View>

      {showLabel && (
        <View className="items-center mt-3">
          <Text style={{ color: theme.textPrimary }} className="text-xs font-bold tracking-wide">
            घंटी बजाएं (Ring)
          </Text>
          <Text style={{ color: theme.textMuted }} className="text-[10px] mt-0.5 font-serif italic">
            दिव्य नाद (Sacred Sound)
          </Text>
        </View>
      )}
    </Pressable>
  );
};
