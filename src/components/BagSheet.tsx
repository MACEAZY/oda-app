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
import { IMG, DELIVERY_FEE } from '../data';
import { FrameThumb } from './FrameThumb';

const HAND_W = 150;
const HAND_H = HAND_W * (563 / 211);
const PINCH = { x: HAND_W * 0.42, y: HAND_H * 0.985 };
const easeIO = Easing.bezierFn(0.77, 0, 0.175, 1);
const easeOut = Easing.bezierFn(0.23, 1, 0.32, 1);
const TOTAL = 1650;

/**
 * Open bag: a realistic hand (with a steel wristwatch) comes down, pinches the
 * peeking sheet's grabber and pulls it up, then lets go. One timeline value `t`
 * (ms) drives the hand and the sheet so they can never drift apart.
 */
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
        setTimeout(() => haptic.light(), 470);
        setTimeout(() => haptic.medium(), 1260);
      }
    } else if (mounted) {
      close.set(withTiming(1, { duration: 280, easing: Easing.bezier(0.32, 0.72, 0, 1) }, (f) => f && scheduleOnRN(setMounted, false)));
    }
  }, [open, nonce]);

  const sheetTop = () => {
    'worklet';
    const v = t.get();
    let y: number;
    if (v < 450) y = interpolate(v, [0, 180], [height + 10, PEEK], Extrapolation.CLAMP);
    else if (v < 700) y = PEEK - 8 * easeOut((v - 450) / 250);
    else if (v < 1250) y = PEEK - 8 + (TOP - 14 - (PEEK - 8)) * easeIO((v - 700) / 550);
    else y = TOP - 14 + 14 * easeOut(Math.min(1, (v - 1250) / 400));
    return y + drag.get() + close.get() * (SH + 80);
  };

  const sheetStyle = useAnimatedStyle(() => {
    t.get(); drag.get(); close.get(); // explicit deps (web tracks direct reads only)
    return { transform: [{ translateY: sheetTop() }] };
  });
  const scrimStyle = useAnimatedStyle(() => ({ opacity: interpolate(t.get(), [0, 450], [0, 1], Extrapolation.CLAMP) * (1 - close.get()) * interpolate(drag.get(), [0, SH], [1, 0], Extrapolation.CLAMP) }));
  const handStyle = useAnimatedStyle(() => {
    drag.get();
    const v = t.get();
    let y: number, op = 1, sc = 1;
    if (v < 450) y = -HAND_H + (PEEK - PINCH.y + 4 + HAND_H) * easeOut(v / 450);
    else if (v < 1250) { y = sheetTop() - PINCH.y + 4; sc = v < 700 ? 1 - 0.035 * easeOut((v - 450) / 250) : 0.965; }
    else { const k = easeOut(Math.min(1, (v - 1250) / 400)); y = TOP - 14 - PINCH.y + 4 - 170 * k; op = 1 - k; sc = 0.965 + 0.035 * k; }
    return { opacity: close.get() > 0 ? 0 : op, transform: [{ translateY: y }, { scale: sc }] };
  });
  const foldStyle = useAnimatedStyle(() => {
    const v = t.get();
    return { opacity: v > 450 && v < 1300 ? interpolate(v, [450, 560, 1150, 1300], [0, 1, 1, 0]) : 0 };
  });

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
            <Animated.View pointerEvents="none" style={[styles.fold, foldStyle]} />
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
                <Animated.View key={l.key + nonce} entering={reduced ? undefined : FadeInDown.delay(820 + i * 70).duration(380)}>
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
      {!reduced ? (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: W / 2 - PINCH.x + (width - W) / 2, width: HAND_W, height: HAND_H, transformOrigin: [`${(PINCH.x / HAND_W) * 100}%`, '98%', 0] } as any, handStyle]}>
          <Image source={IMG.hand} contentFit="contain" style={{ flex: 1 }} />
        </Animated.View>
      ) : null}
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
