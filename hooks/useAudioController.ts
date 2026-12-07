import { useEffect, useRef, useCallback } from 'react';
import { Platform } from 'react-native';
import { useAudioStore, Track } from '@/store/useAudioStore';
import { useViewsStore } from '@/store/useViewsStore';

// 1. Modern expo-audio (SDK 57)
let ExpoAudioModule: typeof import('expo-audio') | null = null;
try {
  ExpoAudioModule = require('expo-audio');
} catch {}

// 2. Legacy expo-av
let ExpoAVAudio: typeof import('expo-av').Audio | null = null;
let isNativeAVAvailable = false;
try {
  const av = require('expo-av');
  if (av && av.Audio) {
    ExpoAVAudio = av.Audio;
    isNativeAVAvailable = true;
  }
} catch {
  isNativeAVAvailable = false;
}

export function useAudioController() {
  const expoPlayerRef = useRef<any>(null);
  const soundRef = useRef<any>(null);
  const webAudioRef = useRef<any>(null);
  const currentTrackRef = useRef<Track | null>(null);
  const loadSequenceRef = useRef<number>(0);
  const simulationTimerRef = useRef<any>(null);
  const positionRef = useRef<number>(0);

  const { currentTrack, isPlaying, setIsPlaying, updateProgress } = useAudioStore();

  // 1. Initialize audio mode safely if native module exists
  useEffect(() => {
    async function configureAudio() {
      if (ExpoAudioModule && typeof ExpoAudioModule.setIsAudioActiveAsync === 'function') {
        try {
          await ExpoAudioModule.setIsAudioActiveAsync(true);
        } catch {}
      }
      if (ExpoAudioModule && typeof ExpoAudioModule.setAudioModeAsync === 'function') {
        try {
          await ExpoAudioModule.setAudioModeAsync({
            playsInSilentMode: true,
            interruptionMode: 'mixWithOthers',
            shouldPlayInBackground: true,
          });
        } catch {}
      }

      // Only attempt expo-av if expo-audio is absent (avoids ExponentAV warning on Expo Go)
      if (!ExpoAudioModule && isNativeAVAvailable && ExpoAVAudio) {
        try {
          await ExpoAVAudio.setAudioModeAsync({
            staysActiveInBackground: true,
            playsInSilentModeIOS: true,
            shouldDuckAndroid: false,
            playThroughEarpieceAndroid: false,
          });
        } catch {
          isNativeAVAvailable = false;
        }
      }
    }
    configureAudio();
  }, []);

  // 2. Cleanup function
  const unloadCurrentSound = useCallback(async () => {
    if (simulationTimerRef.current) {
      clearInterval(simulationTimerRef.current);
      simulationTimerRef.current = null;
    }

    if (expoPlayerRef.current) {
      try {
        if (typeof expoPlayerRef.current.pause === 'function') {
          expoPlayerRef.current.pause();
        }
        if (typeof expoPlayerRef.current.remove === 'function') {
          expoPlayerRef.current.remove();
        }
      } catch {}
      expoPlayerRef.current = null;
    }

    if (webAudioRef.current) {
      try {
        webAudioRef.current.pause();
        webAudioRef.current.src = '';
      } catch {}
      webAudioRef.current = null;
    }

    if (soundRef.current) {
      const sound = soundRef.current;
      soundRef.current = null;
      try {
        await sound.stopAsync();
      } catch {}
      try {
        await sound.unloadAsync();
      } catch {}
    }
  }, []);

  // 3. Fallback playback simulation (if audio streams are blocked or offline)
  const startSimulation = useCallback(
    (trackDurationMillis: number = 240000) => {
      if (simulationTimerRef.current) {
        clearInterval(simulationTimerRef.current);
      }

      positionRef.current = 0;
      updateProgress(0, trackDurationMillis);

      simulationTimerRef.current = setInterval(() => {
        const state = useAudioStore.getState();
        if (!state.isPlaying) return;

        positionRef.current += 250;
        if (positionRef.current >= trackDurationMillis) {
          positionRef.current = 0;
          updateProgress(0, trackDurationMillis);
          const store = useAudioStore.getState();
          if (store.isLooping) {
            if (store.currentTrack?.id) {
              void useViewsStore.getState().recordTrackPlay(store.currentTrack.id);
            }
          } else if (store.playlist.length > 1) {
            store.playNextTrack();
          } else {
            setIsPlaying(false);
          }
        } else {
          updateProgress(positionRef.current, trackDurationMillis);
        }
      }, 250);
    },
    [setIsPlaying, updateProgress]
  );

  // 4. Handle Track Changes
  useEffect(() => {
    const seq = ++loadSequenceRef.current;

    async function loadAndPlay(track: Track) {
      await unloadCurrentSound();
      if (seq !== loadSequenceRef.current) return;

      void useViewsStore.getState().recordTrackPlay(track.id);

      // Method A: Modern expo-audio (SDK 57)
      if (ExpoAudioModule && typeof ExpoAudioModule.createAudioPlayer === 'function') {
        try {
          const source = track.audioSource || track.url;
          const player = ExpoAudioModule.createAudioPlayer(source, {
            keepAudioSessionActive: true,
          });
          expoPlayerRef.current = player;
          currentTrackRef.current = track;
          setIsPlaying(true);

          if (typeof player.play === 'function') {
            player.play();
          }

          // Real-time progress poller & loop handling
          if (simulationTimerRef.current) {
            clearInterval(simulationTimerRef.current);
          }
          simulationTimerRef.current = setInterval(() => {
            const p = expoPlayerRef.current;
            if (p) {
              const dur = typeof p.duration === 'number' && p.duration > 0 ? p.duration * 1000 : 32000;
              const cur = typeof p.currentTime === 'number' ? p.currentTime * 1000 : 0;
              updateProgress(Math.floor(cur), Math.floor(dur));
              if (cur >= dur - 250 && dur > 0) {
                const store = useAudioStore.getState();
                if (store.isLooping) {
                  if (typeof p.seekTo === 'function') {
                    p.seekTo(0);
                    p.play();
                  }
                  void useViewsStore.getState().recordTrackPlay(track.id);
                } else if (store.playlist.length > 1) {
                  store.playNextTrack();
                } else if (typeof p.seekTo === 'function') {
                  p.seekTo(0);
                  p.play();
                  void useViewsStore.getState().recordTrackPlay(track.id);
                }
              }
            }
          }, 250);

          return;
        } catch {
          // Fallback to Method B or C
        }
      }

      // Method B: HTML5 Audio on Web
      if (Platform.OS === 'web' && typeof window !== 'undefined' && (window as any).Audio) {
        try {
          const audio = new (window as any).Audio(track.url);
          webAudioRef.current = audio;

          audio.onloadedmetadata = () => {
            const dur = Math.floor(audio.duration * 1000) || 180000;
            updateProgress(0, dur);
          };

          audio.ontimeupdate = () => {
            const pos = Math.floor(audio.currentTime * 1000);
            const dur = Math.floor(audio.duration * 1000) || 180000;
            updateProgress(pos, dur);
          };

          audio.onended = () => {
            const store = useAudioStore.getState();
            if (store.isLooping) {
              audio.currentTime = 0;
              audio.play();
              void useViewsStore.getState().recordTrackPlay(track.id);
            } else if (store.playlist.length > 1) {
              store.playNextTrack();
            } else {
              setIsPlaying(false);
            }
          };

          await audio.play();
          soundRef.current = audio;
          currentTrackRef.current = track;
          setIsPlaying(true);
          return;
        } catch {}
      }

      // Method C: Native expo-av (if ExponentAV is linked)
      if (isNativeAVAvailable && ExpoAVAudio) {
        try {
          let lastUpdate = 0;
          const { sound } = await ExpoAVAudio.Sound.createAsync(
            { uri: track.url },
            { shouldPlay: true, progressUpdateIntervalMillis: 500 },
            (status) => {
              if (!status.isLoaded) return;
              const now = Date.now();
              if (now - lastUpdate >= 500 || status.didJustFinish) {
                lastUpdate = now;
                updateProgress(status.positionMillis, status.durationMillis ?? 180000);
              }
              if (status.didJustFinish) {
                const store = useAudioStore.getState();
                if (store.isLooping) {
                  sound.replayAsync?.();
                  void useViewsStore.getState().recordTrackPlay(track.id);
                } else if (store.playlist.length > 1) {
                  store.playNextTrack();
                } else {
                  setIsPlaying(false);
                }
              }
            }
          );

          if (seq !== loadSequenceRef.current) {
            await sound.unloadAsync();
            return;
          }

          soundRef.current = sound;
          currentTrackRef.current = track;
          setIsPlaying(true);
          return;
        } catch {
          isNativeAVAvailable = false;
        }
      }

      // Method D: Safe Simulation Fallback
      currentTrackRef.current = track;
      setIsPlaying(true);
      startSimulation(180000);
    }

    if (currentTrack) {
      if (currentTrack.id !== currentTrackRef.current?.id || (!expoPlayerRef.current && !soundRef.current)) {
        loadAndPlay(currentTrack);
      }
    } else {
      currentTrackRef.current = null;
      unloadCurrentSound();
    }
  }, [currentTrack, unloadCurrentSound, setIsPlaying, updateProgress, startSimulation]);

  // 5. Handle Play/Pause toggle from store
  useEffect(() => {
    async function syncPlayState() {
      // Sync expo-audio
      if (expoPlayerRef.current) {
        try {
          if (isPlaying && typeof expoPlayerRef.current.play === 'function') {
            expoPlayerRef.current.play();
          } else if (!isPlaying && typeof expoPlayerRef.current.pause === 'function') {
            expoPlayerRef.current.pause();
          }
        } catch {}
        return;
      }

      // Sync Web Audio
      if (webAudioRef.current) {
        try {
          if (isPlaying && webAudioRef.current.paused) {
            await webAudioRef.current.play();
          } else if (!isPlaying && !webAudioRef.current.paused) {
            webAudioRef.current.pause();
          }
        } catch {}
        return;
      }

      // Sync Native expo-av
      if (isNativeAVAvailable && soundRef.current && soundRef.current.getStatusAsync) {
        try {
          const status = await soundRef.current.getStatusAsync();
          if (status.isLoaded) {
            if (isPlaying && !status.isPlaying) {
              await soundRef.current.playAsync();
            } else if (!isPlaying && status.isPlaying) {
              await soundRef.current.pauseAsync();
            }
          }
        } catch {}
      }
    }

    syncPlayState();
  }, [isPlaying]);

  // 6. Handle Seeking from store
  useEffect(() => {
    const unsub = useAudioStore.subscribe((state, prevState) => {
      if (
        state.seekTarget !== null &&
        state.seekTarget !== undefined &&
        state.seekTarget !== prevState?.seekTarget
      ) {
        const targetMs = state.seekTarget;
        const targetSec = targetMs / 1000;

        // A. expo-audio
        if (expoPlayerRef.current && typeof expoPlayerRef.current.seekTo === 'function') {
          try {
            expoPlayerRef.current.seekTo(targetSec);
          } catch {}
        }

        // B. Web HTML5 audio
        if (webAudioRef.current) {
          try {
            webAudioRef.current.currentTime = targetSec;
          } catch {}
        }

        // C. expo-av
        if (soundRef.current && typeof soundRef.current.setPositionAsync === 'function') {
          try {
            soundRef.current.setPositionAsync(targetMs);
          } catch {}
        }

        // D. Simulation
        positionRef.current = targetMs;

        // Clear seekTarget
        useAudioStore.getState().clearSeekTarget();
      }
    });

    return unsub;
  }, []);

  // 7. Cleanup on unmount
  useEffect(() => {
    return () => {
      unloadCurrentSound();
    };
  }, [unloadCurrentSound]);

  return {
    isNativeAVAvailable,
  };
}
