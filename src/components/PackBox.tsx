import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { SharedValue, useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const KRAFT = ['#D2AE80', '#C49C6C', '#B88E5E'] as const;
const INNER = ['#E3C9A3', '#D8BB92'] as const;

/**
 * A top-down kraft box drawn in code so it can really fold.
 * `close` 0→1: short top/bottom flaps fold in (0→0.5), long side flaps meet at the seam (0.5→1).
 * `tape` 0→1: tape runs down the centre seam.
 */
export function PackBox({ S, close, tape, children }: { S: number; close: SharedValue<number>; tape: SharedValue<number>; children?: React.ReactNode }) {
  const short = S * 0.3;
  const half = S / 2;
  const flap = (axis: 'x' | 'y', sign: 1 | -1, from: number, to: number) =>
    useAnimatedStyle(() => {
      const k = interpolate(close.get(), [from, to], [0, 1], Extrapolation.CLAMP);
      const deg = (1 - k) * 178 * sign;
      return { transform: [{ perspective: 900 }, axis === 'x' ? { rotateX: `${deg}deg` } : { rotateY: `${deg}deg` }] };
    });
  const top = flap('x', 1, 0, 0.45);
  const bottom = flap('x', -1, 0.05, 0.5);
  const left = flap('y', -1, 0.5, 0.92);
  const right = flap('y', 1, 0.58, 1);
  const tapeStyle = useAnimatedStyle(() => ({ height: Math.max(0, tape.get()) * (S + 24) }));

  const Face = ({ w, h }: { w: number; h: number }) => (
    <>
      <LinearGradient colors={KRAFT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { backfaceVisibility: 'hidden' }]} />
      <View style={[StyleSheet.absoluteFill, { backfaceVisibility: 'hidden', transform: [{ rotateY: '180deg' }] }]}>
        <LinearGradient colors={INNER} style={StyleSheet.absoluteFill} />
      </View>
      <View style={[StyleSheet.absoluteFill, { borderWidth: 1, borderColor: 'rgba(90,60,30,0.25)' }]} />
    </>
  );

  return (
    <View style={{ width: S, height: S }}>
      {/* shadow + walls */}
      <View style={[StyleSheet.absoluteFill, { borderRadius: 4, backgroundColor: '#8C6845', boxShadow: '0 24px 40px rgba(60,40,20,0.28)' } as any]} />
      <View style={{ position: 'absolute', left: 10, top: 10, right: 10, bottom: 10, backgroundColor: '#6F5236', overflow: 'hidden' }}>
        <LinearGradient colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0)']} style={{ height: 40 }} />
        {/* tissue */}
        {[[-8, 0.1, 0.2], [12, 0.45, 0.05], [-14, 0.2, 0.55], [6, 0.55, 0.5]].map(([r, l, t], i) => (
          <View key={i} style={{ position: 'absolute', left: `${l * 100}%`, top: `${t * 100}%`, width: '55%', height: '50%', backgroundColor: 'rgba(250,248,243,0.92)', borderRadius: 6, transform: [{ rotate: `${r}deg` }] } as any} />
        ))}
        <View style={StyleSheet.absoluteFill}>{children}</View>
      </View>
      {/* flaps, hinged on the box edges */}
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: S, height: short, transformOrigin: ['50%', '0%', 0], zIndex: 2 } as any, top]}><Face w={S} h={short} /></Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, bottom: 0, width: S, height: short, transformOrigin: ['50%', '100%', 0], zIndex: 2 } as any, bottom]}><Face w={S} h={short} /></Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: half, height: S, transformOrigin: ['0%', '50%', 0], zIndex: 3 } as any, left]}><Face w={half} h={S} /></Animated.View>
      <Animated.View style={[{ position: 'absolute', right: 0, top: 0, width: half, height: S, transformOrigin: ['100%', '50%', 0], zIndex: 3 } as any, right]}><Face w={half} h={S} /></Animated.View>
      {/* tape */}
      <Animated.View style={[{ position: 'absolute', left: S / 2 - S * 0.085, top: -12, width: S * 0.17, zIndex: 5, overflow: 'hidden' }, tapeStyle]}>
        <LinearGradient colors={['#A27A4C', '#8F6A40', '#A27A4C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, opacity: 0.92 }} />
      </Animated.View>
    </View>
  );
}
