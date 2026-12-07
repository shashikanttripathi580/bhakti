import React, { useRef, useState, useEffect } from 'react';
import { View, Image, LayoutChangeEvent, GestureResponderEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '@/store/useThemeStore';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';

export interface OmSeekBarProps {
  value: number;
  maximumValue: number;
  isPlaying?: boolean;
  onValueChange?: (val: number) => void;
  onSlidingComplete?: (val: number) => void;
}

const RATH_WIDTH = 66;
const RATH_HEIGHT = 41;
const TRACK_HEIGHT = 5;
const CONTAINER_HEIGHT = 56;
const TRACK_BOTTOM_OFFSET = 8;
const SURYA_RATH_IMAGE = require('../../assets/images/surya-rath.png');

/**
 * Interactive devotional audio progress bar where Surya Dev's golden Rath
 * glides at 60fps along a luminous solar light trail as playback progresses.
 */
export const OmSeekBar: React.FC<OmSeekBarProps> = ({
  value,
  maximumValue,
  isPlaying = false,
  onValueChange,
  onSlidingComplete,
}) => {
  const theme = useAppTheme();
  const [trackWidth, setTrackWidth] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const trackWidthRef = useRef<number>(0);
  const grantLocationXRef = useRef<number>(0);
  const grantPageXRef = useRef<number>(0);
  const lastValueRef = useRef<number>(value);

  const safeMax = maximumValue > 0 ? maximumValue : 1;
  const clampedValue = Math.max(0, Math.min(safeMax, value));
  const progressRatio = clampedValue / safeMax;

  const progressSv = useSharedValue(progressRatio);
  const trackWidthSv = useSharedValue(0);
  const floatY = useSharedValue(0);
  const scale = useSharedValue(1);
  const trailPulse = useSharedValue(0.82);

  // Smoothly interpolate horizontal progress on UI thread at 60fps
  useEffect(() => {
    if (isDragging) {
      cancelAnimation(progressSv);
      progressSv.value = progressRatio;
      return;
    }

    const delta = Math.abs(progressRatio - progressSv.value);
    if (delta > 0.08) {
      // Track change or manual seek jump -> quick smooth settle
      progressSv.value = withTiming(progressRatio, {
        duration: 140,
        easing: Easing.out(Easing.cubic),
      });
    } else if (isPlaying) {
      // Continuous linear glide between 250ms audio progress ticks
      progressSv.value = withTiming(progressRatio, {
        duration: 260,
        easing: Easing.linear,
      });
    } else {
      progressSv.value = withTiming(progressRatio, {
        duration: 120,
        easing: Easing.out(Easing.quad),
      });
    }
  }, [progressRatio, isPlaying, isDragging, progressSv]);

  // Smooth chariot hover & glowing light pulse while playing
  useEffect(() => {
    if (isPlaying && !isDragging) {
      scale.value = withTiming(1, { duration: 180 });
      floatY.value = withRepeat(
        withSequence(
          withTiming(-1.8, { duration: 420, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.4, { duration: 420, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      trailPulse.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 650, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.7, { duration: 650, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
    } else {
      cancelAnimation(floatY);
      cancelAnimation(trailPulse);
      floatY.value = withTiming(0, { duration: 150 });
      scale.value = withTiming(isDragging ? 1.12 : 1, { duration: 150 });
      trailPulse.value = withTiming(isDragging ? 1 : 0.65, { duration: 150 });
    }

    return () => {
      cancelAnimation(floatY);
      cancelAnimation(scale);
      cancelAnimation(trailPulse);
    };
  }, [isPlaying, isDragging, floatY, scale, trailPulse]);

  // Outer glowing beam behind the Rath
  const beamGlowStyle = useAnimatedStyle(() => {
    const w = trackWidthSv.value;
    const fillPx = Math.max(0, Math.min(w, progressSv.value * w));
    return {
      width: fillPx,
      opacity: trailPulse.value,
    };
  });

  // Core luminous sun-beam track fill
  const beamCoreStyle = useAnimatedStyle(() => {
    const w = trackWidthSv.value;
    const fillPx = Math.max(0, Math.min(w, progressSv.value * w));
    return {
      width: fillPx,
    };
  });

  // Radiant trailing light flare + sparks immediately behind the Rath wheel
  const tailFlareStyle = useAnimatedStyle(() => {
    const w = trackWidthSv.value;
    const fillPx = Math.max(0, Math.min(w, progressSv.value * w));
    const rathX = Math.max(
      0,
      Math.min(Math.max(0, w - RATH_WIDTH), fillPx - RATH_WIDTH * 0.36)
    );
    const show = progressSv.value > 0.01 ? trailPulse.value : 0;
    return {
      opacity: show,
      transform: [{ translateX: Math.max(0, rathX - 18) }],
    };
  });

  // 60fps UI-thread transform for the Surya Dev Rath
  const rathAnimatedStyle = useAnimatedStyle(() => {
    const w = trackWidthSv.value;
    const fillPx = Math.max(0, Math.min(w, progressSv.value * w));
    const rathX = Math.max(
      0,
      Math.min(Math.max(0, w - RATH_WIDTH), fillPx - RATH_WIDTH * 0.36)
    );
    return {
      transform: [
        { translateX: rathX },
        { translateY: floatY.value },
        { scale: scale.value },
      ],
    };
  });

  const clampValueFromX = (locationX: number): number => {
    const w = trackWidthRef.current;
    const max = maximumValue > 0 ? maximumValue : 1;
    if (w <= 0) return 0;
    const ratio = Math.max(0, Math.min(1, locationX / w));
    return ratio * max;
  };

  const handleGrant = (evt: GestureResponderEvent) => {
    setIsDragging(true);
    try {
      Haptics.selectionAsync();
    } catch {}
    grantLocationXRef.current = evt.nativeEvent.locationX;
    grantPageXRef.current = evt.nativeEvent.pageX;
    const nextVal = clampValueFromX(grantLocationXRef.current);
    lastValueRef.current = nextVal;
    onValueChange?.(nextVal);
  };

  const handleMove = (evt: GestureResponderEvent) => {
    const dx = evt.nativeEvent.pageX - grantPageXRef.current;
    const nextVal = clampValueFromX(grantLocationXRef.current + dx);
    lastValueRef.current = nextVal;
    onValueChange?.(nextVal);
  };

  const handleRelease = (evt: GestureResponderEvent) => {
    const dx = evt.nativeEvent.pageX - grantPageXRef.current;
    const nextVal = clampValueFromX(grantLocationXRef.current + dx);
    setIsDragging(false);
    onSlidingComplete?.(nextVal);
  };

  const handleTerminate = () => {
    setIsDragging(false);
    onSlidingComplete?.(lastValueRef.current);
  };

  const handleLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    trackWidthRef.current = width;
    trackWidthSv.value = width;
    setTrackWidth(width);
  };

  return (
    <View
      onLayout={handleLayout}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={handleGrant}
      onResponderMove={handleMove}
      onResponderRelease={handleRelease}
      onResponderTerminate={handleTerminate}
      accessibilityRole="adjustable"
      accessibilityLabel="Audio playback progress with Surya Dev Rath"
      style={{
        width: '100%',
        height: CONTAINER_HEIGHT,
        justifyContent: 'flex-end',
        paddingBottom: TRACK_BOTTOM_OFFSET,
      }}
    >
      {/* Wide Soft Golden Aura Beam Behind the Rath */}
      {trackWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            beamGlowStyle,
            {
              position: 'absolute',
              left: 0,
              bottom: TRACK_BOTTOM_OFFSET - 6,
              height: TRACK_HEIGHT + 12,
              borderRadius: 10,
              backgroundColor: 'rgba(255, 190, 40, 0.24)',
              shadowColor: '#FFD700',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.9,
              shadowRadius: 10,
            },
          ]}
        />
      )}

      {/* Background Sun-Path Track */}
      <View
        pointerEvents="none"
        style={{
          height: TRACK_HEIGHT,
          width: '100%',
          backgroundColor: theme.seekTrackBg,
          borderRadius: TRACK_HEIGHT / 2,
          overflow: 'hidden',
        }}
      >
        {/* Active Luminous Saffron-Gold Light Beam */}
        {trackWidth > 0 && (
          <Animated.View
            style={[
              beamCoreStyle,
              {
                height: '100%',
                backgroundColor: '#FF8C2B',
                borderRadius: TRACK_HEIGHT / 2,
                justifyContent: 'center',
              },
            ]}
          >
            {/* Bright White-Gold Solar Filament Inside the Beam */}
            <View
              style={{
                height: 2,
                width: '100%',
                backgroundColor: '#FFE885',
                opacity: 0.9,
                borderRadius: 1,
              }}
            />
          </Animated.View>
        )}
      </View>

      {/* Comet Light Flare & Glowing Sparks Trailing Right Behind the Rath */}
      {trackWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            tailFlareStyle,
            {
              position: 'absolute',
              left: 0,
              bottom: TRACK_BOTTOM_OFFSET - 7,
              width: 36,
              height: 20,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'flex-end',
            },
          ]}
        >
          <View
            style={{
              width: 3,
              height: 3,
              borderRadius: 1.5,
              backgroundColor: 'rgba(255, 215, 0, 0.45)',
              marginRight: 4,
            }}
          />
          <View
            style={{
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: 'rgba(255, 232, 133, 0.75)',
              marginRight: 4,
            }}
          />
          <View
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: 'rgba(255, 215, 0, 0.42)',
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#FFE885',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 1,
              shadowRadius: 8,
            }}
          >
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: '#FFF5B8',
              }}
            />
          </View>
        </Animated.View>
      )}

      {/* Surya Dev Chariot (Rath) Gliding Smoothly at 60fps */}
      {trackWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            rathAnimatedStyle,
            {
              position: 'absolute',
              left: 0,
              bottom: TRACK_BOTTOM_OFFSET + 1,
              width: RATH_WIDTH,
              height: RATH_HEIGHT,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#FFD700',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: isPlaying || isDragging ? 0.85 : 0.45,
              shadowRadius: 10,
            },
          ]}
        >
          <Image
            source={SURYA_RATH_IMAGE}
            style={{ width: RATH_WIDTH, height: RATH_HEIGHT }}
            resizeMode="contain"
          />
        </Animated.View>
      )}
    </View>
  );
};
