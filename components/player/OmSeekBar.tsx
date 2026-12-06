import React, { useRef, useState, useEffect } from 'react';
import { View, Text, LayoutChangeEvent, GestureResponderEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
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

const THUMB_SIZE = 30;
const TRACK_HEIGHT = 6;

/**
 * Interactive devotional audio progress bar with a glowing golden Hindi "ॐ"
 * orb thumb supporting tap and drag seeking.
 */
export const OmSeekBar: React.FC<OmSeekBarProps> = ({
  value,
  maximumValue,
  isPlaying = false,
  onValueChange,
  onSlidingComplete,
}) => {
  const [trackWidth, setTrackWidth] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const trackWidthRef = useRef<number>(0);
  const grantLocationXRef = useRef<number>(0);
  const grantPageXRef = useRef<number>(0);
  const lastValueRef = useRef<number>(value);

  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isPlaying && !isDragging) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: 750, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.96, { duration: 750, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      cancelAnimation(pulse);
      pulse.value = withTiming(isDragging ? 1.18 : 1, { duration: 140 });
    }
    return () => {
      cancelAnimation(pulse);
    };
  }, [isPlaying, isDragging, pulse]);

  const thumbScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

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
    setTrackWidth(width);
  };

  const safeMax = maximumValue > 0 ? maximumValue : 1;
  const clampedValue = Math.max(0, Math.min(safeMax, value));
  const progressRatio = clampedValue / safeMax;
  const fillWidth = trackWidth * progressRatio;
  const thumbLeft = Math.max(
    0,
    Math.min(trackWidth - THUMB_SIZE, fillWidth - THUMB_SIZE / 2)
  );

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
      accessibilityLabel="Audio playback progress"
      style={{
        width: '100%',
        height: 40,
        justifyContent: 'center',
      }}
    >
      {/* Background Track */}
      <View
        pointerEvents="none"
        style={{
          height: TRACK_HEIGHT,
          width: '100%',
          backgroundColor: '#2E2E2E',
          borderRadius: TRACK_HEIGHT / 2,
          overflow: 'hidden',
        }}
      >
        {/* Active Saffron Progress Fill */}
        <View
          style={{
            height: '100%',
            width: `${progressRatio * 100}%`,
            backgroundColor: '#FF7F50',
            borderRadius: TRACK_HEIGHT / 2,
          }}
        />
      </View>

      {/* Glowing Golden Om Orb Thumb */}
      {trackWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            thumbScaleStyle,
            {
              position: 'absolute',
              left: thumbLeft,
              width: THUMB_SIZE,
              height: THUMB_SIZE,
              borderRadius: THUMB_SIZE / 2,
              backgroundColor: '#1E1410',
              borderWidth: 2,
              borderColor: '#FFD700',
              alignItems: 'center',
              justifyContent: 'center',
              elevation: 6,
              shadowColor: '#FFD700',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: isPlaying || isDragging ? 0.8 : 0.45,
              shadowRadius: 8,
            },
          ]}
        >
          <Text
            style={{
              color: '#FFD700',
              fontSize: 15,
              fontWeight: '700',
              includeFontPadding: false,
            }}
          >
            ॐ
          </Text>
        </Animated.View>
      )}
    </View>
  );
};
