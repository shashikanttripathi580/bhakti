import { Platform } from 'react-native';

const LOCAL_BELL_ASSET = require('@/assets/audio/temple_bell.mp3');
const POOL_SIZE = 3;
const BELL_DURATION_MS = 4350;

let ExpoAudioModule: typeof import('expo-audio') | null = null;
try {
  ExpoAudioModule = require('expo-audio');
} catch {
  ExpoAudioModule = null;
}

let ExpoAVAudio: typeof import('expo-av').Audio | null = null;
try {
  const av = require('expo-av');
  if (av?.Audio) {
    ExpoAVAudio = av.Audio;
  }
} catch {
  ExpoAVAudio = null;
}

interface AudioPlayerLike {
  play?: () => void;
  pause?: () => void;
  seekTo?: (seconds: number) => Promise<void> | void;
  remove?: () => void;
  currentTime?: number;
}

const expoPlayers: AudioPlayerLike[] = [];
let expoPlayerIdx = 0;
let expoPoolInitialized = false;

let avSound: { setPositionAsync: (ms: number) => Promise<unknown>; playAsync: () => Promise<unknown> } | null = null;
let avInitStarted = false;

const webAudioPool: HTMLAudioElement[] = [];
let webAudioIdx = 0;
let webPoolInitialized = false;

function playWebSynthFallback() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const modes: { freq: number; gain: number; tau: number; type: OscillatorType }[] = [
      { freq: 293.66, gain: 0.24, tau: 3.1, type: 'sine' },
      { freq: 587.33, gain: 0.38, tau: 2.5, type: 'sine' },
      { freq: 589.4, gain: 0.22, tau: 2.4, type: 'sine' },
      { freq: 704.8, gain: 0.2, tau: 1.9, type: 'sine' },
      { freq: 881.0, gain: 0.16, tau: 1.6, type: 'sine' },
      { freq: 1174.66, gain: 0.18, tau: 1.3, type: 'triangle' },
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
  } catch {
    // Safe fallback
  }
}

/**
 * Preload local Ashtadhatu temple bell audio once at app startup so ringing
 * fires instantaneously on tap without waiting for asset loading or seeking.
 */
export function preloadTempleBellAudio(): void {
  if (Platform.OS === 'web') {
    if (webPoolInitialized || typeof window === 'undefined' || typeof Audio === 'undefined') {
      return;
    }
    webPoolInitialized = true;
    try {
      let src = '';
      try {
        const { Asset } = require('expo-asset') as typeof import('expo-asset');
        const resolved = Asset.fromModule(LOCAL_BELL_ASSET);
        if (resolved?.uri) {
          src = resolved.uri;
        }
      } catch {
        // Fallback below
      }
      if (!src) return;

      for (let i = 0; i < POOL_SIZE; i += 1) {
        const audio = new Audio(src);
        audio.preload = 'auto';
        webAudioPool.push(audio);
      }
    } catch {
      // Safe fallback
    }
    return;
  }

  if (!expoPoolInitialized && ExpoAudioModule?.createAudioPlayer) {
    expoPoolInitialized = true;
    try {
      if (typeof ExpoAudioModule.setAudioModeAsync === 'function') {
        void ExpoAudioModule.setAudioModeAsync({
          playsInSilentMode: true,
          interruptionMode: 'mixWithOthers',
          shouldPlayInBackground: true,
        });
      }
      for (let i = 0; i < POOL_SIZE; i += 1) {
        const player = ExpoAudioModule.createAudioPlayer(LOCAL_BELL_ASSET, {
          keepAudioSessionActive: true,
        }) as AudioPlayerLike;
        expoPlayers.push(player);
      }
    } catch {
      // Safe fallback
    }
  }

  if (expoPlayers.length === 0 && !avInitStarted && ExpoAVAudio) {
    avInitStarted = true;
    void ExpoAVAudio.Sound.createAsync(LOCAL_BELL_ASSET, { shouldPlay: false })
      .then(({ sound }) => {
        avSound = sound;
      })
      .catch(() => {
        // Safe fallback
      });
  }
}

/**
 * Play the local Hindu Mandir ghanta immediately from the pre-rewound player pool,
 * then reset that player to 0 after it finishes ringing so the next tap has zero delay.
 */
export function playTempleBellSound(): void {
  preloadTempleBellAudio();

  if (Platform.OS === 'web') {
    if (webAudioPool.length > 0) {
      const audio = webAudioPool[webAudioIdx];
      webAudioIdx = (webAudioIdx + 1) % webAudioPool.length;
      try {
        audio.currentTime = 0;
        void audio.play().catch(() => {
          playWebSynthFallback();
        });
        return;
      } catch {
        // Fallback below
      }
    }
    playWebSynthFallback();
    return;
  }

  if (expoPlayers.length > 0) {
    const player = expoPlayers[expoPlayerIdx];
    expoPlayerIdx = (expoPlayerIdx + 1) % expoPlayers.length;
    if (player && typeof player.play === 'function') {
      try {
        // Only seek if rapid burst reused a player that hasn't finished rewinding yet
        if (typeof player.currentTime === 'number' && player.currentTime > 0.05 && typeof player.seekTo === 'function') {
          void Promise.resolve(player.seekTo(0)).catch(() => {});
        }
        player.play();
        setTimeout(() => {
          try {
            if (typeof player.pause === 'function') {
              player.pause();
            }
            if (typeof player.seekTo === 'function') {
              void Promise.resolve(player.seekTo(0)).catch(() => {});
            }
          } catch {
            // Safe fallback
          }
        }, BELL_DURATION_MS);
        return;
      } catch {
        // Fallback below
      }
    }
  }

  if (avSound) {
    void avSound
      .setPositionAsync(0)
      .then(() => avSound?.playAsync())
      .catch(() => {});
  }
}
