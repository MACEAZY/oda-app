import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, interpolate, Extrapolation, Easing, FadeInDown, useReducedMotion, useAnimatedReaction } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { actions, useStore, cartCount, cartTotal } from '../store';
import { C, T, money, PHONE_W } from '../theme';
import { IconButton, Overline, Qty, PrimaryButton, Hair, haptic, Press } from './ui';
import { Icon } from './Icon';
import { DELIVERY_FEE } from '../data';
import { FrameThumb } from './FrameThumb';

const TOTAL = 560;
const easeSheet = Easing.bezierFn(0.32, 0.72, 0, 1);

/** Bag: the sheet rises from the tab bar on the iOS sheet curve; drag down to dismiss. */
export function BagSheet() {
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const open = useStore((s) => s.bagOpen);
  const nonce = useStore((s) => s.bagNonce);
  const cart = useStore((s) => s.cart);
  const count = useStore(cartCount);
  const subtotal = useStore(cartTotal);
  const reduced = useReducedMotion();

  const TOP = insets.top + 40;
  const SH = height - TOP;
  const PEEK = height - 96;
  const t = useSharedValue(0);
  const close = useSharedValue(1);
  const drag = useSharedValue(0);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setMounted(true);
      drag.set(0);
      close.set(0);
      t.set(reduced ? TOTAL : 0);
      if (!reduced) {
        t.set(withTiming(TOTAL, { duration: TOTAL, easing: Easing.linear }));
        setTimeout(() => haptic.light(), 380);
      }
    } else if (mounted) {
      close.set(withTiming(1, { duration: 280, easing: Easing.bezier(0.32, 0.72, 0, 1) }, (f) => f && scheduleOnRN(setMounted, false)));
    }
  }, [open, nonce]);

  const sheetTop = () => {
    'worklet';
    const k = easeSheet(Math.min(1, t.get() / TOTAL));
    return height + 10 + (TOP - height - 10) * k + drag.get() + close.get() * (SH + 80);
  };

  const sheetStyle = useAnimatedStyle(() => {
    t.get(); drag.get(); close.get(); // explicit deps (web tracks direct reads only)
    return { transform: [{ translateY: sheetTop() }] };
  });
  const scrimStyle = useAnimatedStyle(() => ({ opacity: interpolate(t.get(), [0, TOTAL * 0.7], [0, 1], Extrapolation.CLAMP) * (1 - close.get()) * interpolate(drag.get(), [0, SH], [1, 0], Extrapolation.CLAMP) }));
  const pan = Gesture.Pan()
    .activeOffsetY(6)
    .onUpdate((e) => drag.set(Math.max(-20, e.translationY)))
    .onEnd((e) => {
      if (e.translationY > 160 || e.velocityY > 900) scheduleOnRN(actions.closeBag);
      else drag.set(withSpring(0, { duration: 300, dampingRatio: 0.8, velocity: e.velocityY }));
    });

  if (!mounted) return null;
  const total = subtotal + (count ? DELIVERY_FEE : 0);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={actions.closeBag} accessibilityLabel="Close bag" />
      </Animated.View>
      <Animated.View style={[styles.sheet, { height: SH + 60 }, sheetStyle]}>
        <GestureDetector gesture={pan}>
          <View style={{ paddingHorizontal: 20, paddingTop: 10 }}>
            <View style={styles.grab} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
              <View>
                <Overline>Your bag · {count} {count === 1 ? 'item' : 'items'}</Overline>
                <Text style={[T.h3Semi, { marginTop: 2 }]}>Bag</Text>
              </View>
              <IconButton name="close" size={36} onPress={actions.closeBag} label="Close bag" />
            </View>
          </View>
        </GestureDetector>
        {cart.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 70, paddingHorizontal: 40 }}>
            <Icon name="bag" size={40} color={C.muted} />
            <Text style={[T.h7Semi, { marginTop: 14 }]}>Your bag is empty</Text>
            <Text style={[T.small, { color: C.muted, textAlign: 'center', marginTop: 4 }]}>Walk the runway and add a whole look, or a single piece.</Text>
            <PrimaryButton label="Browse the runway" style={{ marginTop: 22, alignSelf: 'stretch' }} onPress={() => { actions.closeBag(); router.navigate('/'); }} />
          </View>
        ) : (
          <>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}>
              {cart.map((l, i) => (
                <Animated.View key={l.key + nonce} entering={reduced ? undefined : FadeInDown.delay(220 + i * 60).duration(380)}>
                  <View style={{ flexDirection: 'row', gap: 14, paddingVertical: 12 }}>
                    <View style={styles.thumb}>
                      {l.frame ? <FrameThumb art={l.frame.art} color={l.frame.color} /> : <Image source={l.img} contentFit="contain" style={{ flex: 1 }} />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={T.h7Semi} numberOfLines={1}>{l.name}</Text>
                      <Text style={[T.xs, { color: C.muted }]}>{l.variant}</Text>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                        <Qty small value={l.qty} onChange={(d) => actions.qty(l.key, d)} />
                        <Text style={T.smallSemi}>{money(l.price * l.qty)}</Text>
                      </View>
                    </View>
                  </View>
                  {i < cart.length - 1 ? <Hair /> : null}
                </Animated.View>
              ))}
              <View style={styles.promo}>
                <Icon name="tag" size={16} color={C.muted} />
                <Text style={[T.small, { color: C.muted }]}>Gift card or promo code</Text>
              </View>
              <View style={{ gap: 8, marginTop: 18 }}>
                <Row l="Subtotal" r={money(subtotal)} />
                <Row l="White-glove delivery · Doha" r={money(DELIVERY_FEE)} />
                <Row l="Assembly" r="Free" />
                <Hair style={{ marginVertical: 6 }} />
                <Row l="Total" r={money(total)} bold />
              </View>
            </ScrollView>
            <View style={{ paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 14) + 60 }}>
              <PrimaryButton label="Pack & checkout" value={money(total)} onPress={() => { haptic.medium(); actions.closeBag(); router.push('/checkout'); }} />
            </View>
          </>
        )}
      </Animated.View>
    </View>
  );
}

const Row = ({ l, r, bold }: { l: string; r: string; bold?: boolean }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
    <Text style={[bold ? T.mediumSemi : T.small, { color: bold ? C.ink : '#4A463F' }]}>{l}</Text>
    <Text style={[bold ? T.mediumSemi : T.small, { color: bold ? C.ink : '#4A463F' }]}>{r}</Text>
  </View>
);

const styles = StyleSheet.create({
  scrim: { backgroundColor: 'rgba(27,26,23,0.3)' },
  sheet: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: C.paper, borderTopLeftRadius: 32, borderTopRightRadius: 32, ...(Platform.OS === 'web' ? ({ boxShadow: '0 -10px 40px rgba(0,0,0,0.12)' } as any) : {}) },
  grab: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(27,26,23,0.2)' },
  fold: { position: 'absolute', left: '50%', marginLeft: -60, top: -2, width: 120, height: 22, borderRadius: 60, backgroundColor: 'rgba(27,26,23,0.10)' },
  thumb: { width: 84, height: 96, borderRadius: 16, backgroundColor: C.studio, padding: 8, overflow: 'hidden' },
  promo: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, borderRadius: 14, backgroundColor: C.ivory, paddingHorizontal: 16, marginTop: 14 },
});
