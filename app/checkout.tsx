import React from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions, ActivityIndicator } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, withSequence, interpolate, Extrapolation, FadeIn, FadeInDown, Easing } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ADDRESS, DELIVERY_FEE } from '../src/data';
import { C, T, money, PHONE_W, EASE_OUT, EASE_IN_OUT } from '../src/theme';
import { Chip, IconButton, Overline, Press, PrimaryButton, haptic } from '../src/components/ui';
import { Icon, IconName } from '../src/components/Icon';
import { actions, useStore, cartTotal, cartCount } from '../src/store';
import { PackBox } from '../src/components/PackBox';
import { FrameThumb } from '../src/components/FrameThumb';
import { play } from '../src/sound';

const WINDOWS = ['Today · 2–4 PM', 'Tomorrow · AM', 'Sat 13'];
const PAY: [IconName, string, string][] = [['card', 'Visa •••• 4417', 'Default'], ['bank', 'Bank transfer', 'Instant'], ['cash', 'Pay on delivery', '+ $5']];

function Flyer({ line, i, n, S, drop }: { line: any; i: number; n: number; S: number; drop: any }) {
  const st = useAnimatedStyle(() => {
    const k = interpolate(drop.get(), [i * 0.22, i * 0.22 + 0.5], [0, 1], Extrapolation.CLAMP);
    const e = Easing.bezierFn(0.5, 0, 0.75, 0)(k); // gravity
    const sx = (i - (n - 1) / 2) * 90;
    const ex = (i - (n - 1) / 2) * (S * 0.22);
    return {
      opacity: k > 0 ? 1 : 0,
      transform: [{ translateX: sx + (ex - sx) * k }, { translateY: -S * 0.95 + (S * 0.95 + (i % 2 ? 10 : -10)) * e }, { rotate: `${(i % 2 ? 8 : -8) * (1 - k) + (i % 2 ? 4 : -5)}deg` }, { scale: 1.15 - 0.55 * k }],
    };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: S / 2 - 60 - 10, top: S / 2 - 70 - 10, width: 120, height: 140 }, st]}>
      {line.frame ? <FrameThumb art={line.frame.art} color={line.frame.color} /> : <Image source={line.img} contentFit="contain" style={{ flex: 1 }} />}
    </Animated.View>
  );
}

export default function Checkout() {
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const cart = useStore((s) => s.cart);
  const subtotal = useStore(cartTotal);
  const count = useStore(cartCount);
  const S = W * 0.62;
  const drop = useSharedValue(0);
  const close = useSharedValue(0);
  const tape = useSharedValue(0);
  const done = useSharedValue(0);
  const [stage, setStage] = React.useState<'pack' | 'seal' | 'ready'>('pack');
  const [win, setWin] = React.useState(0);
  const [pay, setPay] = React.useState(0);
  const [paying, setPaying] = React.useState(false);
  const [landed, setLanded] = React.useState(false);
  const one = useSharedValue(1);
  const lines = React.useMemo(() => cart.slice(0, 4), []);

  React.useEffect(() => {
    if (!cart.length) { router.replace('/'); return; }
    const n = lines.length;
    drop.set(withTiming(1, { duration: 900 + n * 200, easing: Easing.linear }, (f) => {
      if (f) close.set(withTiming(1, { duration: 900, easing: EASE_IN_OUT }, (g) => g && scheduleOnRN(setStage, 'seal')));
    }));
  }, []);
  React.useEffect(() => {
    if (stage !== 'seal') return;
    const t = setTimeout(() => seal(), 3200); // auto-seal if the user doesn't slide
    return () => clearTimeout(t);
  }, [stage]);

  const finish = () => {
    haptic.medium();
    done.set(withDelay(250, withTiming(1, { duration: 650, easing: EASE_OUT })));
    setTimeout(() => setStage('ready'), 250);
    setTimeout(() => setLanded(true), 950);
  };
  const taped = React.useRef(false);
  const tapeSound = () => { if (taped.current) return; taped.current = true; play('tape'); };
  const seal = () => {
    if (stage !== 'seal') return;
    tapeSound();
    tape.set(withTiming(1, { duration: 520, easing: EASE_OUT }, (f) => f && scheduleOnRN(finish)));
  };
  const startY = useSharedValue(0);
  const slide = Gesture.Pan()
    .onBegin(() => { startY.set(tape.get()); scheduleOnRN(tapeSound); })
    .onUpdate((e) => tape.set(Math.max(0, Math.min(1, startY.get() + e.translationY / S))))
    .onEnd((e) => {
      if (tape.get() > 0.55 || e.velocityY > 700) tape.set(withTiming(1, { duration: 220 }, (f) => f && scheduleOnRN(finish)));
      else tape.set(withTiming(0, { duration: 260 }));
    });

  const boxWrap = useAnimatedStyle(() => {
    const k = done.get();
    const targetX = -W / 2 + 20 + 65 + S * 0; // card thumb centre
    return {
      transform: [
        { translateX: interpolate(k, [0, 1], [0, -(W / 2) + 20 + 18 + 62]) },
        { translateY: interpolate(k, [0, 1], [0, -(height * 0.42) + insets.top + 112 + 62]) },
        { scale: interpolate(k, [0, 1], [1, 112 / S]) },
        { rotate: `${interpolate(k, [0, 1], [0, -4])}deg` },
      ],
    };
  });
  const introTxt = useAnimatedStyle(() => ({ opacity: 1 - done.get() }));
  const tab = useAnimatedStyle(() => ({ transform: [{ translateY: tape.get() * (S + 6) }] }));

  const total = subtotal + DELIVERY_FEE + (pay === 2 ? 5 : 0);
  const placeOrder = () => {
    if (paying) return;
    haptic.medium();
    setPaying(true);
    setTimeout(() => {
      actions.placeOrder(WINDOWS[win], PAY[pay][1]);
      haptic.success();
      router.replace('/receipt');
    }, 1400);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      {stage === 'ready' ? (
        <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 180 }} showsVerticalScrollIndicator={false}>
          <View style={{ height: 44, justifyContent: 'center', alignItems: 'center' }}>
            <View style={{ position: 'absolute', left: 0 }}><IconButton name="left" onPress={() => router.back()} label="Back" /></View>
            <Text style={T.h7Semi}>Checkout</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16 }}>
            {['Bag', 'Packed', 'Pay', 'Receipt'].map((s, i) => (
              <React.Fragment key={s}>
                <View style={[styles.step, { backgroundColor: i < 2 ? C.ink : i === 2 ? C.clay : C.ivory }]}>
                  <Text style={[T.xxsSemi, { color: i < 3 ? C.white : C.muted }]}>{i < 2 ? '✓ ' : ''}{s}</Text>
                </View>
                {i < 3 ? <View style={{ flex: 1, height: 1.5, backgroundColor: i < 2 ? C.ink : C.hair }} /> : null}
              </React.Fragment>
            ))}
          </View>
          <Animated.View entering={FadeIn.duration(300)} style={styles.packed}>
            <View style={{ width: 120, height: 124, alignItems: 'center', justifyContent: 'center' }}>
              {landed ? <View style={{ transform: [{ rotate: '-4deg' }] }}><PackBox S={112} close={one} tape={one} /></View> : null}
            </View>
            <View style={{ flex: 1 }}>
              <Overline color={C.success}>Packed</Overline>
              <Text style={T.largeSemi}>{count} {count === 1 ? 'piece' : 'pieces'}, wrapped & sealed</Text>
              <Text style={[T.xs, { color: C.muted, marginTop: 4 }]}>White-glove crate · assembly included</Text>
            </View>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(120).duration(380)}>
            <Overline style={{ marginTop: 22, marginBottom: 8 }}>Deliver to</Overline>
            <View style={styles.row}>
              <View style={styles.ic}><Icon name="pin" size={18} /></View>
              <View style={{ flex: 1 }}>
                <Text style={T.smallMedium}>{ADDRESS.line1}</Text>
                <Text style={[T.xs, { color: C.muted }]}>{ADDRESS.line2}</Text>
              </View>
              <Icon name="right" size={18} color={C.muted} />
            </View>
            <Overline style={{ marginTop: 20, marginBottom: 8 }}>Delivery window</Overline>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {WINDOWS.map((w, i) => <Chip key={w} label={w} on={i === win} onPress={() => { haptic.select(); setWin(i); }} />)}
            </View>
            <Overline style={{ marginTop: 20, marginBottom: 8 }}>Pay with</Overline>
            <View style={{ gap: 8 }}>
              {PAY.map(([ic, l, r], i) => (
                <Press key={l} onPress={() => { haptic.select(); setPay(i); }} style={[styles.row, { height: 54 }, i === pay && { borderColor: C.ink, borderWidth: 1.5 }]}>
                  <Icon name={ic} size={20} />
                  <Text style={[T.smallMedium, { flex: 1 }]}>{l}</Text>
                  <Text style={[T.xs, { color: C.muted }]}>{r}</Text>
                  <View style={[styles.radio, i === pay && { borderColor: C.ink, borderWidth: 6 }]} />
                </Press>
              ))}
            </View>
            <View style={{ gap: 6, marginTop: 20 }}>
              <Row l="Subtotal" r={money(subtotal)} />
              <Row l="White-glove delivery · Doha" r={money(DELIVERY_FEE)} />
              {pay === 2 ? <Row l="Cash handling" r="$5" /> : null}
            </View>
          </Animated.View>
        </ScrollView>
      ) : (
        <Animated.View style={[{ position: 'absolute', top: insets.top + 70, left: 0, right: 0, alignItems: 'center' }, introTxt]}>
          <Overline>{stage === 'pack' ? `Packing · ${count} pieces` : 'Sealing'}</Overline>
          <Text style={[T.h4Semi, { marginTop: 4 }]}>{stage === 'pack' ? 'Wrapping your pieces' : 'Slide down to seal'}</Text>
        </Animated.View>
      )}

      {/* the box — stays on screen and lands in the "Packed" card */}
      {!landed ? <Animated.View pointerEvents={stage === 'seal' ? 'auto' : 'none'} style={[{ position: 'absolute', left: (W - S) / 2, top: height * 0.42 - S / 2 }, boxWrap]}>
        <PackBox S={S} close={close} tape={tape}>
          {lines.map((l, i) => <Flyer key={l.key} line={l} i={i} n={lines.length} S={S} drop={drop} />)}
        </PackBox>
        {stage === 'seal' ? (
          <GestureDetector gesture={slide}>
            <Animated.View style={[styles.tab, { left: S / 2 - 34, top: -42 }, tab]}>
              <View style={styles.roll} />
              <Icon name="down" size={16} color={C.white} />
            </Animated.View>
          </GestureDetector>
        ) : null}
      </Animated.View> : null}
      {stage === 'seal' ? (
        <Animated.View entering={FadeIn.delay(200)} style={{ position: 'absolute', bottom: Math.max(insets.bottom, 20) + 30, alignSelf: 'center' }}>
          <Press onPress={seal} style={styles.hint}><Text style={[T.xsMedium, { color: C.white }]}>Drag the tape down · or tap to seal</Text></Press>
        </Animated.View>
      ) : null}

      {stage === 'ready' ? (
        <Animated.View entering={FadeInDown.delay(200).duration(380)} style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Row l="Total" r={money(total)} bold />
          <PrimaryButton style={{ marginTop: 12 }} label={paying ? 'Authorising…' : 'Pay securely'} value={paying ? undefined : money(total)} icon={paying ? undefined : 'card'} onPress={placeOrder} />
          {paying ? <ActivityIndicator color={C.paper} style={{ position: 'absolute', right: 40, bottom: Math.max(insets.bottom, 16) + 18 }} /> : null}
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
  step: { paddingHorizontal: 10, height: 24, borderRadius: 12, justifyContent: 'center' },
  packed: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 18, padding: 14, borderRadius: 22, backgroundColor: '#EFEBE4' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, borderRadius: 16, borderWidth: 1, borderColor: C.hair, paddingHorizontal: 14 },
  ic: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.ivory, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: '#C9C2B6' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 14, backgroundColor: 'rgba(251,250,247,0.96)', borderTopWidth: 1, borderColor: C.hair },
  tab: { position: 'absolute', width: 68, height: 36, borderRadius: 18, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  roll: { position: 'absolute', top: -14, width: 30, height: 14, borderTopLeftRadius: 15, borderTopRightRadius: 15, backgroundColor: '#A27A4C' },
  hint: { backgroundColor: 'rgba(27,26,23,0.82)', paddingHorizontal: 16, height: 38, borderRadius: 19, justifyContent: 'center' },
});
