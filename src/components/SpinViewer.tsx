import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedReaction, withRepeat, withTiming, withDecay, cancelAnimation, Easing, useReducedMotion } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Image } from 'expo-image';
import { Asset } from 'expo-asset';
import { LinearGradient } from 'expo-linear-gradient';
import { C, T } from '../theme';

const STEP = 5; // degrees per frame

/**
 * Photo-real 360: a pre-rendered frame sequence (one frame every 5°).
 * The angle lives on the UI thread; React only re-renders when the visible frame changes.
 * Idles with a slow turn, drag scrubs 1:1 (one width = one full turn), a flick coasts to a stop.
 */
export function SpinViewer({ frames, size, edge }: { frames: any[]; size: number; edge?: { top: string; bottom: string } }) {
  const n = frames.length;
  const reduced = useReducedMotion();
  const [idx, setIdx] = React.useState(0);
  const deg = useSharedValue(0);
  const start = useSharedValue(0);

  // Decode every frame up front so scrubbing never waits on a load.
  React.useEffect(() => {
    const uris = frames.map((f) => { try { return Asset.fromModule(f).uri; } catch { return ''; } }).filter(Boolean);
    Image.prefetch(uris, 'memory-disk').catch(() => {});
  }, [frames]);

  const idle = React.useCallback(() => {
    'worklet';
    const from = deg.get();
    deg.set(withRepeat(withTiming(from + 360, { duration: 7000, easing: Easing.linear }), -1, false));
  }, []);
  React.useEffect(() => { if (!reduced) idle(); return () => cancelAnimation(deg); }, [reduced]);

  useAnimatedReaction(
    () => ((Math.round(deg.get() / STEP) % n) + n) % n,
    (i, prev) => { if (i !== prev) scheduleOnRN(setIdx, i); },
  );

  // Memoised: the frame index re-renders this component while spinning, and a fresh gesture
  // object on every render would reset the handler mid-drag.
  const pan = React.useMemo(() => Gesture.Pan()
    .activeOffsetX([-6, 6])
    .failOffsetY([-14, 14])
    .onBegin(() => { cancelAnimation(deg); start.set(deg.get()); })
    .onUpdate((e) => { deg.set(start.get() + (e.translationX * 360) / size); })
    .onEnd((e) => { deg.set(withDecay({ velocity: (e.velocityX * 360) / size, deceleration: 0.996 })); }), [size]);

  return (
    <GestureDetector gesture={pan}>
      <View style={{ width: size, height: size }} accessible accessibilityRole="adjustable" accessibilityLabel={`360 degree view, ${idx * STEP} degrees`}>
        {/* pointerEvents none: on web the <img> would otherwise start a native image drag and swallow the pan */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Image source={frames[idx]} style={{ width: size, height: size }} contentFit="cover" transition={0} cachePolicy="memory-disk" allowDownscaling={false} />
        </View>
        {edge ? (
          <>
            <LinearGradient pointerEvents="none" colors={[edge.top, edge.top + '00']} style={[styles.feather, { top: 0 }]} />
            <LinearGradient pointerEvents="none" colors={[edge.bottom + '00', edge.bottom]} style={[styles.feather, { bottom: 0 }]} />
          </>
        ) : null}
        <Animated.View pointerEvents="none" style={styles.angle}>
          <Text style={[T.xxsMedium, { color: C.ink, fontVariant: ['tabular-nums'] }]}>{idx * STEP}°</Text>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  feather: { position: 'absolute', left: 0, right: 0, height: 56 },
  angle: { position: 'absolute', right: 16, bottom: 16, height: 28, minWidth: 48, paddingHorizontal: 10, borderRadius: 14, backgroundColor: 'rgba(250,248,243,0.88)', alignItems: 'center', justifyContent: 'center' },
});
