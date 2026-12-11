import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Pressable, Platform } from 'react-native';
import Animated, { useSharedValue, withTiming, withSpring, useAnimatedReaction, SlideInDown, SlideOutUp, FadeIn, FadeOut, FadeInDown, FadeOutUp, LinearTransition } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { LOOKS, PRODUCTS, lookFrom } from '../../src/data';
import { Procession } from '../../src/components/Procession';
import { C, T, money, EASE_IN_OUT, PHONE_W, EASE_OUT } from '../../src/theme';
import { IconButton, Overline, Press, haptic } from '../../src/components/ui';
import { Icon } from '../../src/components/Icon';
import { actions, useStore } from '../../src/store';

const N = LOOKS.length;
const CATS = ['All categories', 'Seating', 'Sofas', 'Lighting', 'Plants & Flowers', 'Tables', 'Wall art'];

export default function Runway() {
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const pos = useSharedValue(0);
  const [idx, setIdx] = React.useState(0);
  const [menu, setMenu] = React.useState(false);
  const [cat, setCat] = React.useState(0);
  const saved = useStore((s) => s.saved);

  const top = insets.top + 8;
  const cardH = 206;
  const tabH = Math.max(insets.bottom, 10) + 64;
  const areaTop = top + 96;
  const A = height - areaTop - cardH - tabH - 30;

  useAnimatedReaction(
    () => Math.round(pos.get()),
    (v, p) => {
      if (v !== p) scheduleOnRN(setIdx, Math.max(0, Math.min(N - 1, v)));
    }
  );

  const go = (to: number) => {
    const t = Math.max(0, Math.min(N - 1, to));
    if (t === idx && Math.abs(pos.get() - t) < 0.01) return;
    haptic.light();
    pos.set(withTiming(t, { duration: 720, easing: EASE_IN_OUT }));
  };

  const start = useSharedValue(0);
  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .onBegin(() => start.set(pos.get()))
    .onUpdate((e) => {
      let v = start.get() - e.translationX / (W * 0.55);
      if (v < 0) v = v * 0.25;
      if (v > N - 1) v = N - 1 + (v - (N - 1)) * 0.25;
      pos.set(v);
    })
    .onEnd((e) => {
      const proj = pos.get() - e.velocityX / (W * 2.2);
      const t = Math.max(0, Math.min(N - 1, Math.round(proj)));
      pos.set(withSpring(t, { duration: 520, dampingRatio: 0.92, velocity: -e.velocityX / (W * 0.55) }));
    });

  const look = LOOKS[idx];
  const hero = PRODUCTS[look.hero];

  return (
    <View style={{ flex: 1, backgroundColor: '#EEEAE3' }}>
      {/* studio sweep */}
      <LinearGradient colors={['#F6F3EE', '#EFEBE5', '#E6E1D9']} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.65)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }} style={[StyleSheet.absoluteFill, { opacity: 0.7 }]} />

      <GestureDetector gesture={pan}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: areaTop - 20, height: A + 40 }}>
          <View style={{ position: 'absolute', top: 20 }}>
            <Procession looks={LOOKS} pos={pos} W={W} A={A} />
          </View>
        </View>
      </GestureDetector>

      {/* header */}
      <View style={{ position: 'absolute', top, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={[T.smallMedium, { color: '#4A463F' }]}>Interior  ·  {CATS[cat]}</Text>
        <IconButton name="search" size={36} border={false} bg="rgba(255,255,255,0.7)" onPress={() => router.navigate('/edits')} label="Search" />
      </View>
      <View style={{ position: 'absolute', top: top + 44, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flexDirection: 'row' }}>
          <View style={{ height: 76, overflow: 'hidden' }}>
            <Animated.Text key={idx} entering={SlideInDown.duration(520).easing(EASE_OUT)} exiting={SlideOutUp.duration(420).easing(EASE_OUT)} style={T.display1Light}>
              {String(idx + 1).padStart(2, '0')}
            </Animated.Text>
          </View>
          <Text style={[T.xxs, { color: C.muted, marginTop: 14, marginLeft: 4 }]}>/ {String(N).padStart(2, '0')}</Text>
        </View>
        <Press onPress={() => setMenu(!menu)} style={styles.catPill}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.live }} />
          <Text style={[T.xxsSemi, { color: C.white }]}>{cat === 0 ? 'All Categories' : CATS[cat]}</Text>
          <Icon name="down" size={14} color={C.white} />
        </Press>
      </View>

      {menu ? (
        <>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenu(false)} />
          <Animated.View entering={FadeInDown.duration(200)} exiting={FadeOut.duration(150)} style={[styles.menu, { top: top + 84 }]}>
            {CATS.map((c, i) => (
              <Press key={c} onPress={() => {
                setMenu(false); haptic.select();
                if (c === 'Wall art') return router.push('/frames');
                setCat(i);
                const t = i === 0 ? 0 : LOOKS.findIndex((l) => l.pieces.some((p) => PRODUCTS[p].category === c));
                if (t >= 0) go(t);
              }} style={styles.menuRow}>
                <Text style={[T.xsMedium, { color: i === cat ? C.ink : '#4A463F' }]}>{c}</Text>
                {i === cat ? <Icon name="check" size={14} /> : c === 'Wall art' ? <Text style={[T.xxs, { color: C.muted }]}>Frame rack →</Text> : null}
              </Press>
            ))}
          </Animated.View>
        </>
      ) : null}

      {/* progress */}
      <View style={{ position: 'absolute', left: 20, bottom: tabH + cardH + 22, flexDirection: 'row', gap: 4 }}>
        {LOOKS.map((l, i) => (
          <Animated.View key={l.id} layout={LinearTransition.duration(260)} style={{ width: i === idx ? 18 : 6, height: 3, borderRadius: 2, backgroundColor: C.ink, opacity: i === idx ? 1 : 0.18 }} />
        ))}
      </View>

      {/* look card */}
      <View style={[styles.card, { bottom: tabH + 12, height: cardH }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ height: 62, overflow: 'hidden', flex: 1 }}>
            <Animated.View key={look.id} entering={FadeInDown.delay(160).duration(380).easing(EASE_OUT)} exiting={FadeOutUp.duration(160)}>
              <Overline>Look {String(idx + 1).padStart(2, '0')}</Overline>
              <Text style={[T.h4Semi, { marginTop: 2 }]}>{look.title}</Text>
            </Animated.View>
          </View>
          <IconButton name="heart" size={36} color={saved.includes(look.hero) ? C.clay : C.ink} onPress={() => { haptic.light(); actions.toggleSave(look.hero); }} label="Save look" />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 8 }}>
          <Animated.View key={look.id + 'p'} entering={FadeIn.duration(320)} style={{ flexDirection: 'row', gap: 8 }}>
            {look.pieces.map((id) => (
              <Press key={id} onPress={() => router.push(`/product/${id}`)} scaleTo={0.94}>
                <View style={styles.thumb}>
                  <Image source={PRODUCTS[id].img} contentFit="contain" style={{ flex: 1 }} />
                </View>
                <View style={styles.plus}><Icon name="plus" size={10} color={C.white} stroke={2.4} /></View>
              </Press>
            ))}
          </Animated.View>
          <View style={{ alignItems: 'flex-end' }}>
            <Overline>{look.pieces.length} pieces</Overline>
            <Text style={T.smallSemi}>from {money(lookFrom(look))}</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
          <Press onPress={() => { haptic.light(); actions.openLook(look.id); }} style={styles.shop}>
            <Text style={[T.smallMedium, { color: C.paper }]}>Shop the look</Text>
            <View style={styles.shopChip}><Text style={[T.xxsMedium, { color: C.paper }]}>{look.pieces.length} pieces</Text></View>
          </Press>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <IconButton name="left" size={44} onPress={() => go(idx - 1)} label="Previous look" />
            <IconButton name="right" size={44} bg={C.ink} color={C.white} border={false} onPress={() => go(idx + 1)} label="Next look" />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.ink, height: 32, paddingHorizontal: 12, borderRadius: 16, marginTop: 10 },
  menu: { position: 'absolute', right: 16, width: 200, backgroundColor: C.paper, borderRadius: 18, paddingVertical: 6, borderWidth: 1, borderColor: C.hair, ...(Platform.OS === 'web' ? ({ boxShadow: '0 16px 40px rgba(0,0,0,0.12)' } as any) : {}) },
  menuRow: { height: 40, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card: { position: 'absolute', left: 16, right: 16, borderRadius: 26, padding: 20, paddingTop: 18, backgroundColor: 'rgba(251,250,247,0.94)', ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(16px)', boxShadow: '0 10px 30px rgba(26,23,18,0.07)' } as any) : {}) },
  thumb: { width: 54, height: 54, borderRadius: 14, backgroundColor: C.studio, padding: 6 },
  plus: { position: 'absolute', right: -3, bottom: -3, width: 18, height: 18, borderRadius: 9, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: C.paper },
  shop: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.ink, height: 44, paddingLeft: 20, paddingRight: 6, borderRadius: 22 },
  shopChip: { backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 12, height: 32, borderRadius: 16, justifyContent: 'center' },
});
