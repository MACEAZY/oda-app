import { Platform } from 'react-native';
import { Asset } from 'expo-asset';

/**
 * Tiny SFX player. Web: preloaded HTMLAudio elements (unlocked on first touch).
 * Native: expo-audio players created lazily.
 */
const SRC = {
  tape: require('../assets/sfx/tape.mp3'),
  print: require('../assets/sfx/print.mp3'),
  tear: require('../assets/sfx/tear.mp3'),
};
export type Sfx = keyof typeof SRC;

const web: Partial<Record<Sfx, HTMLAudioElement>> = {};
const native: Partial<Record<Sfx, any>> = {};

function uri(k: Sfx) {
  try { return Asset.fromModule(SRC[k]).uri; } catch { return ''; }
}

export function preloadSfx() {
  if (Platform.OS !== 'web' || typeof Audio === 'undefined') return;
  (Object.keys(SRC) as Sfx[]).forEach((k) => {
    if (web[k]) return;
    const a = new Audio(uri(k));
    a.preload = 'auto';
    web[k] = a;
  });
  // iOS Safari only lets audio play after a gesture: prime every element on the first touch.
  const unlock = () => {
    (Object.values(web) as HTMLAudioElement[]).forEach((a) => {
      const v = a.volume; a.volume = 0;
      a.play().then(() => { a.pause(); a.currentTime = 0; a.volume = v; }).catch(() => { a.volume = v; });
    });
    window.removeEventListener('pointerdown', unlock);
  };
  if (typeof window !== 'undefined') window.addEventListener('pointerdown', unlock, { once: true });
}

export function play(k: Sfx, volume = 1) {
  try {
    if (Platform.OS === 'web') {
      preloadSfx();
      const a = web[k];
      if (!a) return;
      a.pause();
      a.currentTime = 0;
      a.volume = volume;
      a.play().catch(() => {});
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { createAudioPlayer } = require('expo-audio');
    if (!native[k]) native[k] = createAudioPlayer(SRC[k]);
    const p = native[k];
    p.volume = volume;
    p.seekTo(0);
    p.play();
  } catch {}
}

export function stop(k: Sfx) {
  try {
    if (Platform.OS === 'web') { web[k]?.pause(); return; }
    native[k]?.pause();
  } catch {}
}
