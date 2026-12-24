import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  Image,
  Dimensions,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Asset } from 'expo-asset';
import { useFlowerStore } from '@/store/useFlowerStore';
import { useAppTheme } from '@/store/useThemeStore';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// 1. Authentic Indian Sacred Flower Assets
const FLOWER_ASSETS = {
  marigold: require('@/assets/images/flowers/marigold.png'),
  rose: require('@/assets/images/flowers/rose.png'),
  lotus: require('@/assets/images/flowers/lotus.png'),
};

type FlowerType = 'marigold' | 'rose' | 'lotus';

let flowerAssetsPreloaded = false;

/**
 * Preload bundled flower textures into memory at app startup so
 * the first tap on Flower Offering renders instantaneously.
 */
export function preloadFlowerAssets(): void {
  if (flowerAssetsPreloaded) return;
  flowerAssetsPreloaded = true;
  try {
    void Asset.loadAsync([
      FLOWER_ASSETS.marigold,
      FLOWER_ASSETS.rose,
      FLOWER_ASSETS.lotus,
    ]);
  } catch {
    // Safe fallback
  }
}

interface FlowerParticleData {
  id: number;
  type: FlowerType;
  startX: number;
  endX: number;
  size: number;
  rotation: number;
  tumbleRotation: number;
  duration: number;
  delay: number;
}

// 2. Individual Falling Flower / Petal Particle
const FallingFlowerParticle: React.FC<{ particle: FlowerParticleData }> = ({ particle }) => {
  const translateY = useSharedValue(-52);
  const translateX = useSharedValue(particle.startX);
  const rotateZ = useSharedValue(particle.rotation);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(0.85);

  useEffect(() => {
    const fallDistance = SCREEN_HEIGHT + 70;
    const holdDuration = Math.max(0, particle.duration - 220);

    // Visible immediately on frame 0; fade out smoothly off-screen at the bottom
    opacity.value = withSequence(
      withTiming(1, { duration: holdDuration }),
      withTiming(0, { duration: 220, easing: Easing.in(Easing.ease) })
    );

    scale.value = withTiming(1, {
      duration: 200,
      easing: Easing.out(Easing.back(1.4)),
    });

    // Realistic falling flutter
    translateY.value = withTiming(fallDistance, {
      duration: particle.duration,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });

    translateX.value = withTiming(particle.endX, {
      duration: particle.duration,
      easing: Easing.inOut(Easing.sin),
    });

    rotateZ.value = withTiming(particle.rotation + particle.tumbleRotation, {
      duration: particle.duration,
      easing: Easing.linear,
    });
  }, [particle, opacity, rotateZ, scale, translateX, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotateZ: `${rotateZ.value}deg` },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  const source = FLOWER_ASSETS[particle.type];

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: 0,
          left: 0,
          width: particle.size,
          height: particle.size,
          zIndex: 999,
        },
        animatedStyle,
      ]}
    >
      <Image
        source={source}
        fadeDuration={0}
        style={{ width: '100%', height: '100%' }}
        resizeMode="contain"
      />
    </Animated.View>
  );
};

// 3. Global / Screen-level Flower Shower Overlay
export const FlowerShowerOverlay: React.FC = () => {
  const [activeParticles, setActiveParticles] = useState<FlowerParticleData[]>([]);
  const nextId = useRef<number>(1);
  const cleanupTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const spawnShower = useCallback(() => {
    const types: FlowerType[] = ['marigold', 'rose', 'lotus', 'rose', 'marigold'];
    const count = 16; // Generous celestial shower that stacks cleanly on rapid taps
    const newItems: FlowerParticleData[] = [];
    let maxDuration = 0;

    for (let i = 0; i < count; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      // Size: Full marigold/lotus is 40-52px, rose petals are 32-42px
      const baseSize = type === 'rose' ? 34 : 46;
      const size = baseSize + Math.random() * 12;
      const startX = Math.random() * (SCREEN_WIDTH - 60) + 10;
      const drift = (Math.random() - 0.5) * 120;
      const endX = Math.max(10, Math.min(SCREEN_WIDTH - 60, startX + drift));
      const duration = 1700 + Math.random() * 550;
      if (duration > maxDuration) {
        maxDuration = duration;
      }

      newItems.push({
        id: nextId.current++,
        type,
        startX,
        endX,
        size,
        rotation: Math.random() * 360,
        tumbleRotation: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 240),
        duration,
        delay: Math.random() * 300,
      });
    }

    // Keep all currently falling waves intact (only cap extreme bursts at 110 particles)
    setActiveParticles((prev) => [...prev.slice(-110), ...newItems]);

    const newIds = new Set(newItems.map((ni) => ni.id));
    const timer = setTimeout(() => {
      setActiveParticles((prev) => prev.filter((p) => !newIds.has(p.id)));
      cleanupTimersRef.current = cleanupTimersRef.current.filter((t) => t !== timer);
    }, maxDuration + 150);
    cleanupTimersRef.current.push(timer);
  }, []);

  useEffect(() => {
    return () => {
      cleanupTimersRef.current.forEach((t) => clearTimeout(t));
      cleanupTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    const unsub = useFlowerStore.subscribe((state, prevState) => {
      if (state.showerTriggerId !== prevState?.showerTriggerId && state.showerTriggerId > 0) {
        spawnShower();
      }
    });
    return unsub;
  }, [spawnShower]);

  if (activeParticles.length === 0) return null;

  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          zIndex: 9999,
          elevation: 9999,
        },
      ]}
    >
      {activeParticles.map((particle) => (
        <FallingFlowerParticle key={particle.id} particle={particle} />
      ))}
    </View>
  );
};

// 4. Interactive Flower Offering Button (for Player screen, Aarti bar, or MiniPlayer)
export interface FlowerOfferingButtonProps {
  asBar?: boolean;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export const FlowerOfferingButton: React.FC<FlowerOfferingButtonProps> = ({
  asBar = false,
  size = 24,
  style,
}) => {
  const { offerCount, triggerFlowerShower } = useFlowerStore();
  const theme = useAppTheme();
  const buttonScale = useSharedValue<number>(1);
  const flowerRotate = useSharedValue<number>(0);

  const handleOffer = (e?: any) => {
    e?.stopPropagation?.();
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    // Bounce and spin button animation
    buttonScale.value = withSequence(
      withTiming(0.88, { duration: 90 }),
      withTiming(1.08, { duration: 130 }),
      withTiming(1, { duration: 120 })
    );
    flowerRotate.value = withSequence(
      withTiming(25, { duration: 100 }),
      withTiming(-20, { duration: 120 }),
      withTiming(0, { duration: 120 })
    );

    triggerFlowerShower();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${flowerRotate.value}deg` }],
  }));

  // AARTI BAR MODE: Full-width offering bar matching the Aarti Temple Bell
  if (asBar) {
    return (
      <Pressable
        onPress={handleOffer}
        accessibilityRole="button"
        accessibilityLabel="Offer Sacred Flowers at Deity's Feet"
        style={[
          {
            elevation: 4,
            borderColor: offerCount > 0 ? '#E11D48' : 'rgba(244, 63, 94, 0.35)',
            borderWidth: 1.5,
            backgroundColor: theme.surface,
          },
          style,
        ]}
        className="w-full rounded-2xl p-3 flex-row items-center justify-between"
      >
        <View className="flex-row items-center flex-1 mr-3">
          {/* Flower Visual Thumbnail */}
          <Animated.View style={animatedIconStyle} className="mr-3">
            <Image
              source={FLOWER_ASSETS.marigold}
              style={{ width: 34, height: 34 }}
              resizeMode="contain"
            />
          </Animated.View>

          <View className="flex-1">
            <View className="flex-row items-center">
              <Text style={{ color: theme.textPrimary }} className="font-bold text-sm tracking-wide">
                पुष्पांजलि (Flower Offering)
              </Text>
              {offerCount > 0 && (
                <View className="ml-2 px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40">
                  <Text className="text-[#F43F5E] text-[10px] font-bold">
                    {offerCount} बार अर्पित 🌸
                  </Text>
                </View>
              )}
            </View>
            <Text className="text-[#F43F5E] text-[11px] font-medium mt-0.5">
              प्रभु चरणों में पुष्प वर्षा करें (Offer flowers with chant)
            </Text>
          </View>
        </View>

        <Animated.View
          style={[
            animatedStyle,
            {
              backgroundColor: 'rgba(225, 29, 72, 0.18)',
              borderColor: 'rgba(244, 63, 94, 0.5)',
              borderWidth: 1.2,
            },
          ]}
          className="px-3.5 py-2 rounded-xl flex-row items-center"
        >
          <Image
            source={FLOWER_ASSETS.rose}
            style={{ width: 22, height: 22, marginRight: 6 }}
            resizeMode="contain"
          />
          <Text className="text-[#F43F5E] font-bold text-xs">अर्पित करें</Text>
        </Animated.View>
      </Pressable>
    );
  }

  // ICON / COMPACT MODE: For MiniPlayer and header
  return (
    <Pressable
      onPress={handleOffer}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      accessibilityRole="button"
      accessibilityLabel="Offer Flowers"
      style={style}
    >
      <Animated.View
        style={[
          animatedStyle,
          {
            width: size + 16,
            height: size + 16,
            borderRadius: (size + 16) / 2,
            backgroundColor: 'rgba(225, 29, 72, 0.14)',
            borderColor: 'rgba(244, 63, 94, 0.35)',
            borderWidth: 1,
            alignItems: 'center',
            justifyContent: 'center',
          },
        ]}
      >
        <Animated.View style={animatedIconStyle}>
          <Image
            source={FLOWER_ASSETS.marigold}
            style={{ width: size, height: size }}
            resizeMode="contain"
          />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

// 5. Altar Card for Home Screen
export const FlowerDrop: React.FC = () => {
  const { offerCount, triggerFlowerShower } = useFlowerStore();
  const theme = useAppTheme();
  const buttonScale = useSharedValue<number>(1);
  const marigoldRotate = useSharedValue<number>(0);

  const handleOffer = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    buttonScale.value = withSequence(
      withTiming(0.92, { duration: 90 }),
      withTiming(1.05, { duration: 120 }),
      withTiming(1, { duration: 110 })
    );

    marigoldRotate.value = withSequence(
      withTiming(20, { duration: 100 }),
      withTiming(-20, { duration: 120 }),
      withTiming(0, { duration: 100 })
    );

    triggerFlowerShower();
  };

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const animatedFlowerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${marigoldRotate.value}deg` }],
  }));

  return (
    <View className="relative w-full items-center my-1">
      {/* Devotional Altar Offering Card */}
      <View
        style={{
          elevation: 3,
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: 1,
        }}
        className="w-full rounded-2xl p-4 items-center"
      >
        <View className="flex-row items-center justify-between w-full mb-3">
          <View className="flex-row items-center">
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: '#F43F5E',
                marginRight: 8,
                elevation: 2,
              }}
            />
            <Text style={{ color: theme.gold }} className="font-bold text-xs tracking-wider uppercase">
              पुष्पांजलि सेवा (Floral Offering)
            </Text>
          </View>
          <View
            style={{
              backgroundColor: theme.surfaceSubtle,
              borderColor: theme.border,
              borderWidth: 1,
            }}
            className="px-3 py-1 rounded-full"
          >
            <Text style={{ color: theme.textSecondary }} className="text-xs font-mono">
              अर्पित:{' '}
              <Text className="text-[#F43F5E] font-bold">
                {offerCount} बार 🌸
              </Text>
            </Text>
          </View>
        </View>

        {/* Realistic Sacred Flowers Showcase */}
        <View style={{ gap: 24 }} className="flex-row items-center justify-center my-2">
          {/* Marigold Blossom */}
          <Animated.View style={animatedFlowerStyle} className="items-center">
            <Image
              source={FLOWER_ASSETS.marigold}
              style={{ width: 56, height: 56 }}
              resizeMode="contain"
            />
            <Text style={{ color: theme.textMuted }} className="text-[11px] font-medium mt-1">गेंदा</Text>
          </Animated.View>

          {/* Lotus Blossom */}
          <View className="items-center">
            <Image
              source={FLOWER_ASSETS.lotus}
              style={{ width: 60, height: 60 }}
              resizeMode="contain"
            />
            <Text style={{ color: theme.textMuted }} className="text-[11px] font-medium mt-1">कमल</Text>
          </View>

          {/* Rose Petal */}
          <View className="items-center">
            <Image
              source={FLOWER_ASSETS.rose}
              style={{ width: 52, height: 52 }}
              resizeMode="contain"
            />
            <Text style={{ color: theme.textMuted }} className="text-[11px] font-medium mt-1">गुलाब</Text>
          </View>
        </View>

        <Text style={{ color: theme.textMuted }} className="text-xs text-center my-3 leading-relaxed">
          भगवन के चरणों में ताज़े गेंदा, कमल एवं गुलाब के पुष्प अर्पित कर पुण्य लाभ प्राप्त करें।
        </Text>

        <Pressable
          onPress={handleOffer}
          accessibilityRole="button"
          accessibilityLabel="Offer Sacred Flowers at Altar"
        >
          <Animated.View
            style={[
              animatedButtonStyle,
              {
                elevation: 5,
                borderColor: 'rgba(244, 63, 94, 0.45)',
                borderWidth: 1.5,
                backgroundColor: '#E11D48',
                shadowColor: '#E11D48',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.35,
                shadowRadius: 8,
              },
            ]}
            className="flex-row items-center px-6 py-3 rounded-xl"
          >
            <Image
              source={FLOWER_ASSETS.marigold}
              style={{ width: 22, height: 22, marginRight: 8 }}
              resizeMode="contain"
            />
            <Text className="text-white font-bold text-sm tracking-wide">
              पुष्प अर्पित करें (Offer Flowers)
            </Text>
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
};
