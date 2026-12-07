import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';

export interface OmSpinnerProps {
  size?: number;
}

/**
 * Compact rotating golden ring + Hindi "ॐ" spinner for inline loading states.
 */
export const OmSpinner: React.FC<OmSpinnerProps> = ({ size = 22 }) => {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 1600, easing: Easing.linear }),
      -1,
      false
    );
    return () => {
      cancelAnimation(rotation);
    };
  }, [rotation]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.View
        style={[
          ringStyle,
          {
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 2,
            borderColor: 'rgba(255, 215, 0, 0.25)',
            borderTopColor: '#FFD700',
            borderRightColor: '#FF7F50',
          },
        ]}
      />
      <Text
        style={{
          color: '#FFD700',
          fontSize: Math.max(10, Math.round(size * 0.54)),
          fontWeight: '700',
          includeFontPadding: false,
        }}
      >
        ॐ
      </Text>
    </View>
  );
};

export interface OmLaunchLoaderProps {
  durationMs?: number;
}

/**
 * Full-screen devotional launch loader featuring a glowing Hindi "ॐ" with
 * dual counter-rotating sacred rings that smoothly fades out after startup.
 */
export const OmLaunchLoader: React.FC<OmLaunchLoaderProps> = ({ durationMs = 1400 }) => {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  const outerSpin = useSharedValue(0);
  const innerSpin = useSharedValue(0);
  const omPulse = useSharedValue(0.94);
  const glowOpacity = useSharedValue(0.35);
  const overlayOpacity = useSharedValue(1);

  useEffect(() => {
    outerSpin.value = withRepeat(
      withTiming(360, { duration: 4200, easing: Easing.linear }),
      -1,
      false
    );
    innerSpin.value = withRepeat(
      withTiming(-360, { duration: 3000, easing: Easing.linear }),
      -1,
      false
    );
    omPulse.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.95, { duration: 700, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.65, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.28, { duration: 700, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    const fadeTimer = setTimeout(() => {
      setFading(true);
      overlayOpacity.value = withTiming(0, {
        duration: 380,
        easing: Easing.out(Easing.ease),
      });
    }, durationMs);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, durationMs + 420);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
      cancelAnimation(outerSpin);
      cancelAnimation(innerSpin);
      cancelAnimation(omPulse);
      cancelAnimation(glowOpacity);
      cancelAnimation(overlayOpacity);
    };
  }, [durationMs, outerSpin, innerSpin, omPulse, glowOpacity, overlayOpacity]);

  const outerRingStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${outerSpin.value}deg` }],
  }));

  const innerRingStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${innerSpin.value}deg` }],
  }));

  const omScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: omPulse.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const containerStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents={fading ? 'none' : 'auto'}
      style={[StyleSheet.absoluteFill, styles.container, containerStyle]}
    >
      <View style={styles.emblemWrapper}>
        {/* Soft golden aura behind Om */}
        <Animated.View style={[styles.glowAura, glowStyle]} />

        {/* Outer rotating saffron/gold ring */}
        <Animated.View style={[styles.outerRing, outerRingStyle]} />

        {/* Inner counter-rotating dashed sacred ring */}
        <Animated.View style={[styles.innerRing, innerRingStyle]} />

        {/* Center Hindi Om */}
        <Animated.View style={[styles.omCircle, omScaleStyle]}>
          <Text style={styles.omText}>ॐ</Text>
        </Animated.View>
      </View>

      <Text style={styles.brandTitle}>Nirakaar</Text>
      <Text style={styles.brandSubtitle}>Bhaktimay</Text>
      <Text style={styles.loadingText}>पावन भक्ति पथ लोड हो रहा है...</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    elevation: 9999,
  },
  emblemWrapper: {
    width: 152,
    height: 152,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  glowAura: {
    position: 'absolute',
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: 'rgba(255, 165, 0, 0.22)',
  },
  outerRing: {
    position: 'absolute',
    width: 136,
    height: 136,
    borderRadius: 68,
    borderWidth: 3,
    borderColor: 'rgba(255, 215, 0, 0.16)',
    borderTopColor: '#FFD700',
    borderRightColor: '#FF7F50',
  },
  innerRing: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 127, 80, 0.55)',
    borderBottomColor: '#FFD700',
  },
  omCircle: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#1E1410',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 215, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  omText: {
    color: '#FFD700',
    fontSize: 44,
    fontWeight: '700',
    includeFontPadding: false,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  brandSubtitle: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  loadingText: {
    color: '#D4D4D4',
    fontSize: 13,
    letterSpacing: 0.4,
  },
});
