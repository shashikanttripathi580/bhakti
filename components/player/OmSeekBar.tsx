import React, { useRef, useState, useEffect } from 'react';
import { View, Image, LayoutChangeEvent, GestureResponderEvent } from 'react-native';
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

const RATH_WIDTH = 64;
const RATH_HEIGHT = 40;
const TRACK_HEIGHT = 5;
const CONTAINER_HEIGHT = 52;
const SURYA_RATH_IMAGE = require('../../assets/images/surya-rath.png');

/**
 * Interactive devotional audio progress bar where Surya Dev's golden Rath
 * (chariot) rides along the saffron sun-path as playback progresses.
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

  const gallopY = useSharedValue(0);
  const tiltDeg = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (isPlaying && !isDragging) {
      scale.value = withTiming(1, { duration: 150 });
      gallopY.value = withRepeat(
        withSequence(
          withTiming(-2.2, { duration: 280, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.6, { duration: 280, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      tiltDeg.value = withRepeat(
        withSequence(
          withTiming(-1.8, { duration: 420, easing: Easing.inOut(Easing.ease) }),
          withTiming(1.6, { duration: 420, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      cancelAnimation(gallopY);
      cancelAnimation(tiltDeg);
      gallopY.value = withTiming(0, { duration: 140 });
      tiltDeg.value = withTiming(0, { duration: 140 });
      scale.value = withTiming(isDragging ? 1.14 : 1, { duration: 140 });
    }

    return () => {
      cancelAnimation(gallopY);
      cancelAnimation(tiltDeg);
      cancelAnimation(scale);
    };
  }, [isPlaying, isDragging, gallopY, tiltDeg, scale]);

  const rathAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: gallopY.value },
      { rotate: `${tiltDeg.value}deg` },
      { scale: scale.value },
    ],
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
  const rathLeft = Math.max(
    0,
    Math.min(trackWidth - RATH_WIDTH, fillWidth - RATH_WIDTH * 0.36)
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
      accessibilityLabel="Audio playback progress with Surya Dev Rath"
      style={{
        width: '100%',
        height: CONTAINER_HEIGHT,
        justifyContent: 'flex-end',
        paddingBottom: 6,
      }}
    >
      {/* Background Sun-Path Track */}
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
        {/* Active Golden-Saffron Progress Trail */}
        <View
          style={{
            height: '100%',
            width: `${progressRatio * 100}%`,
            backgroundColor: '#FF7F50',
            borderRadius: TRACK_HEIGHT / 2,
          }}
        />
      </View>

      {/* Surya Dev Chariot (Rath) Riding Above the Progress Track */}
      {trackWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            rathAnimatedStyle,
            {
              position: 'absolute',
              left: rathLeft,
              bottom: 7,
              width: RATH_WIDTH,
              height: RATH_HEIGHT,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#FFD700',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: isPlaying || isDragging ? 0.75 : 0.4,
              shadowRadius: 8,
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
