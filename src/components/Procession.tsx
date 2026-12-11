import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Animated, { SharedValue, useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { PRODUCTS } from '../data';
export type RunItem = { id: string; scale: number };

/**
 * The runway: every look's hero piece stands on its own plinth, queued on a diagonal
 * that recedes up-left. `pos` is the (float) index of the piece at the front.
 * Swiping down sweeps the front piece out (down-right) and the one behind it steps forward.
 */
const K = 0.74; // depth falloff per slot
export const slotGeom = (s: number, W: number, A: number) => {
  'worklet';
  if (s >= 0) {
    const d = (1 - Math.pow(K, s)) / (1 - K);
    return { x: W * (0.6 - 0.2 * d), y: A * (0.93 - 0.235 * d), sc: Math.pow(K, s), op: interpolate(s, [5.4, 6.6], [1, 0], Extrapolation.CLAMP) };
  }
  const e = -s; // 0..1 exiting
  return { x: W * (0.6 + 0.3 * e), y: A * (0.93 + 0.55 * e), sc: 1 + 0.22 * e, op: 1 - e * e };
};

function Piece({ look, i, pos, W, A }: { look: RunItem; i: number; pos: SharedValue<number>; W: number; A: number }) {
  const bw = W * 0.5 * look.scale;
  const bh = A * 0.5 * (look.scale > 1.1 ? 0.72 : 1);
  const pw = Math.min(bw * 0.92, W * 0.46);
  const ph = pw * 0.36; // plinth: top ellipse 0.4ph tall + drum
  const H = bh + ph * 0.85;
  const st = useAnimatedStyle(() => {
    const s = i - pos.get();
    if (s < -1.05 || s > 6.8) return { opacity: 0, transform: [{ translateX: -9999 }] };
    const g = slotGeom(s, W, A);
    const frac = pos.get() - Math.floor(pos.get());
    const bob = Math.sin(frac * Math.PI) * 8 * g.sc; // a step mid-walk
    return { opacity: g.op, transform: [{ translateX: g.x - bw / 2 }, { translateY: g.y - bh - bob }, { scale: g.sc }] };
  });
  const p = PRODUCTS[look.id];
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: bw, height: H, zIndex: 100 - i, transformOrigin: ['50%', `${(bh / H) * 100}%`, 0] } as any, st]}>
      {/* plinth: drum + top ellipse centred on the base line (y = bh) */}
      <View style={{ position: 'absolute', left: (bw - pw) / 2, top: bh - ph * 0.2, width: pw, height: ph * 1.05 }}>
        <View style={[styles.shadow, { width: pw * 1.3, left: -pw * 0.15, top: ph * 0.62, height: ph * 0.5 }]} />
        <LinearGradient colors={['#FFFFFF', '#F1EEE9', '#DFD9D0']} locations={[0, 0.55, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', top: ph * 0.2, width: pw, height: ph * 0.58, borderBottomLeftRadius: pw / 2, borderBottomRightRadius: pw / 2 }} />
        <LinearGradient colors={['#FFFFFF', '#F4F1EC']} style={{ position: 'absolute', top: 0, width: pw, height: ph * 0.4, borderRadius: pw, borderWidth: 1, borderColor: 'rgba(0,0,0,0.035)' }} />
        <View style={[styles.contact, { left: pw * 0.2, right: pw * 0.2, top: ph * 0.12, height: ph * 0.14 }]} />
      </View>
      {/* piece, feet on the base line */}
      <View style={{ position: 'absolute', left: 0, top: 0, width: bw, height: bh }}>
        <Image source={p.img} contentFit="contain" contentPosition="bottom" style={{ flex: 1 }} />
      </View>
    </Animated.View>
  );
}

export function Procession({ looks, pos, W, A }: { looks: RunItem[]; pos: SharedValue<number>; W: number; A: number }) {
  return (
    <View pointerEvents="none" style={{ width: W, height: A }}>
      {looks.map((l, i) => (
        <Piece key={l.id + i} look={l} i={i} pos={pos} W={W} A={A} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(60,45,30,0.13)', ...(Platform.OS === 'web' ? ({ filter: 'blur(8px)' } as any) : {}) },
  contact: { position: 'absolute', height: 10, borderRadius: 999, backgroundColor: 'rgba(40,30,20,0.18)', ...(Platform.OS === 'web' ? ({ filter: 'blur(5px)' } as any) : {}) },
});
