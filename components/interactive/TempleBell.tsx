import React, { useEffect, useRef, useCallback } from 'react';
import {
  Pressable,
  Platform,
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

// 1. Safe dynamic loading of modern expo-audio (official in Expo SDK 57)
let ExpoAudioModule: typeof import('expo-audio') | null = null;
try {
  ExpoAudioModule = require('expo-audio');
} catch {}

// 2. Safe dynamic loading of legacy expo-av (if linked)
let ExpoAVAudio: typeof import('expo-av').Audio | null = null;
try {
  const av = require('expo-av');
  if (av && av.Audio) {
    ExpoAVAudio = av.Audio;
  }
} catch {}

// Local bundled bell audio asset (Authentic resonant temple bell recording)
const LOCAL_BELL_ASSET = require('@/assets/audio/temple_bell.mp3');

// Authentic resonant temple bell MP3 URL for web streaming fallback
const BELL_AUDIO_URL = 'https://raw.githubusercontent.com/lijingmt/guowubushi-fasting/main/assets/sounds/temple_bell.mp3';

// 3. Universal Web Audio API Ashtadhatu Temple Bell Synthesizer (Emergency offline fallback only)
function playSacredBellSynth() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Authentic Ashtadhatu Temple Ghanti Modal Resonance (784Hz Sacred G5 Prime + harmonics)
      const now = ctx.currentTime;
      const modes = [
        { freq: 392, gain: 0.28, tau: 2.8, type: 'sine' as OscillatorType },   // Hum Tone (Deep peace)
        { freq: 784, gain: 0.40, tau: 2.4, type: 'sine' as OscillatorType },   // Fundamental Prime
        { freq: 933, gain: 0.22, tau: 1.8, type: 'sine' as OscillatorType },   // Tierce (Minor 3rd)
        { freq: 1176, gain: 0.18, tau: 1.5, type: 'sine' as OscillatorType },  // Quint (Fifth)
        { freq: 1568, gain: 0.15, tau: 1.2, type: 'triangle' as OscillatorType }, // Nominal (Octave)
        { freq: 2352, gain: 0.08, tau: 0.9, type: 'triangle' as OscillatorType }, // Decime
        { freq: 3260, gain: 0.05, tau: 0.5, type: 'triangle' as OscillatorType }, // Brass shimmer
      ];

      modes.forEach(({ freq, gain, tau, type }) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        g.gain.setValueAtTime(gain, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + tau);

        osc.connect(g);
        g.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + tau);
      });

      // Clapper impact transient (crisp brass clapper strike)
      const strikeOsc = ctx.createOscillator();
      const strikeGain = ctx.createGain();
      strikeOsc.type = 'triangle';
      strikeOsc.frequency.setValueAtTime(4200, now);
      strikeGain.gain.setValueAtTime(0.35, now);
      strikeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
      strikeOsc.connect(strikeGain);
      strikeGain.connect(ctx.destination);
      strikeOsc.start(now);
      strikeOsc.stop(now + 0.03);
    } catch {}
  }
}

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
  const playersRef = useRef<any[]>([]);
  const playerIndexRef = useRef<number>(0);
  const soundRef = useRef<any>(null);
  const webAudioPoolRef = useRef<any[]>([]);
  const webAudioIndexRef = useRef<number>(0);
  const [ringCount, setRingCount] = React.useState<number>(0);

  // 1. Animation Logic: Rotation for pendulum swing
  const rotation = useSharedValue<number>(0);

  // 2. Sound ripple wave effect
  const rippleScale = useSharedValue<number>(0.8);
  const rippleOpacity = useSharedValue<number>(0);

  // 3. Audio Preloading on mount across all engines
  useEffect(() => {
    let isMounted = true;

    // Configure Audio Mode to mix with others (prevents ducking or stopping playing song)
    if (ExpoAudioModule && typeof ExpoAudioModule.setAudioModeAsync === 'function') {
      try {
        ExpoAudioModule.setAudioModeAsync({
          playsInSilentMode: true,
          interruptionMode: 'mixWithOthers',
          shouldPlayInBackground: true,
        });
      } catch {}
    }

    // Engine A: expo-audio dual players for instantaneous rapid ringing
    if (ExpoAudioModule && ExpoAudioModule.createAudioPlayer) {
      try {
        const p1 = ExpoAudioModule.createAudioPlayer(LOCAL_BELL_ASSET, {
          keepAudioSessionActive: true,
        });
        const p2 = ExpoAudioModule.createAudioPlayer(LOCAL_BELL_ASSET, {
          keepAudioSessionActive: true,
        });
        if (isMounted) {
          playersRef.current = [p1, p2];
        }
      } catch {}
    }

    // Engine B: HTML5 Audio for Web (dual-player pool for continuous reverberant ringing)
    if (Platform.OS === 'web' && typeof window !== 'undefined' && (window as any).Audio) {
      try {
        let soundSrc = BELL_AUDIO_URL;
        try {
          const { Asset } = require('expo-asset');
          const resolved = Asset.fromModule(LOCAL_BELL_ASSET);
          if (resolved?.uri) {
            soundSrc = resolved.uri;
          }
        } catch {}

        const a1 = new (window as any).Audio(soundSrc);
        const a2 = new (window as any).Audio(soundSrc);
        a1.preload = 'auto';
        a2.preload = 'auto';
        if (isMounted) {
          webAudioPoolRef.current = [a1, a2];
        }
      } catch {}
    }

    // Engine C: expo-av Sound (Only if modern expo-audio is missing)
    if (!ExpoAudioModule && ExpoAVAudio) {
      (async () => {
        try {
          const { sound } = await ExpoAVAudio.Sound.createAsync(
            LOCAL_BELL_ASSET,
            { shouldPlay: false }
          );
          if (isMounted) {
            soundRef.current = sound;
          } else {
            await sound.unloadAsync();
          }
        } catch {}
      })();
    }

    return () => {
      isMounted = false;
      playersRef.current.forEach((p) => {
        try {
          if (p && typeof p.remove === 'function') {
            p.remove();
          }
        } catch {}
      });
      playersRef.current = [];
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => {});
        soundRef.current = null;
      }
      webAudioPoolRef.current.forEach((a) => {
        try {
          a.pause();
          a.src = '';
        } catch {}
      });
      webAudioPoolRef.current = [];
    };
  }, []);

  // 4. Play sound across available audio engines
  const playSound = useCallback(async () => {
    let hasPlayed = false;

    // 1. Modern expo-audio (SDK 57) - Alternating dual players
    if (playersRef.current.length > 0) {
      try {
        const player = playersRef.current[playerIndexRef.current];
        playerIndexRef.current = (playerIndexRef.current + 1) % playersRef.current.length;
        if (player) {
          if (typeof player.seekTo === 'function') {
            player.seekTo(0).catch?.(() => {});
          }
          if (typeof player.play === 'function') {
            player.play();
            hasPlayed = true;
          }
        }
      } catch {
        // Fallback: create fresh player
        try {
          if (ExpoAudioModule && typeof ExpoAudioModule.createAudioPlayer === 'function') {
            const p = ExpoAudioModule.createAudioPlayer(LOCAL_BELL_ASSET, {
              keepAudioSessionActive: true,
            });
            p.play();
            hasPlayed = true;
          }
        } catch {}
      }
    } else if (ExpoAudioModule && typeof ExpoAudioModule.createAudioPlayer === 'function') {
      try {
        const p = ExpoAudioModule.createAudioPlayer(LOCAL_BELL_ASSET, {
          keepAudioSessionActive: true,
        });
        p.play();
        hasPlayed = true;
      } catch {}
    }

    // 2. Legacy expo-av Sound (only if expo-audio is absent)
    if (!hasPlayed && !ExpoAudioModule && soundRef.current) {
      try {
        await soundRef.current.setPositionAsync(0);
        await soundRef.current.playAsync();
        hasPlayed = true;
      } catch {}
    }

    // 3. Web HTML5 Audio (Alternating dual-player pool for natural reverberant sustain)
    if (Platform.OS === 'web' && webAudioPoolRef.current.length > 0) {
      try {
        const audio = webAudioPoolRef.current[webAudioIndexRef.current];
        webAudioIndexRef.current = (webAudioIndexRef.current + 1) % webAudioPoolRef.current.length;
        if (audio) {
          audio.currentTime = 0;
          const playPromise = audio.play();
          if (playPromise !== undefined) {
            playPromise.then(() => {
              hasPlayed = true;
            }).catch(() => {});
          }
          hasPlayed = true;
        }
      } catch {}
    }

    // 4. Emergency Web Audio API Physical Synthesis Fallback (ONLY if HTML5 audio did not play)
    if (!hasPlayed && Platform.OS === 'web') {
      playSacredBellSynth();
    }
  }, []);

  // 5. Pendulum Swing & Ring Trigger
  const ringBell = useCallback(async () => {
    setRingCount((prev) => prev + 1);

    // A. Heavy Haptic Vibration
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {
      // Safe fallback on unsupported platforms
    }

    // B. Trigger acoustic sound ripple wave
    rippleScale.value = 0.8;
    rippleOpacity.value = 0.7;
    rippleScale.value = withTiming(2.2, { duration: 650, easing: Easing.out(Easing.quad) });
    rippleOpacity.value = withTiming(0, { duration: 650, easing: Easing.out(Easing.quad) });

    // C. Play Audio Sound concurrently with playing song/aarti
    playSound();

    // D. Pendulum Swing Animation with withSequence
    rotation.value = withSequence(
      withTiming(22, { duration: 110, easing: Easing.linear }),
      withTiming(-20, { duration: 140, easing: Easing.linear }),
      withTiming(16, { duration: 140, easing: Easing.linear }),
      withTiming(-12, { duration: 140, easing: Easing.linear }),
      withTiming(6, { duration: 120, easing: Easing.linear }),
      withTiming(0, { duration: 150, easing: Easing.linear })
    );

    onRung?.();
  }, [rotation, rippleScale, rippleOpacity, playSound, onRung]);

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
