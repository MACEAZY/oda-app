import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Platform, ScrollView } from 'react-native';
import Animated, { useSharedValue, withTiming, withSpring, useAnimatedReaction, SlideInDown, SlideOutUp, SlideInUp, SlideOutDown, FadeInDown, FadeOutUp, FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { PRODUCTS, RUNWAY, RUNWAY_CATS, catLabel } from '../../src/data';
import { Procession } from '../../src/components/Procession';
import { C, T, F, money, EASE_IN_OUT, PHONE_W, EASE_OUT } from '../../src/theme';
import { Press, haptic } from '../../src/components/ui';
import { Icon } from '../../src/components/Icon';
import { actions, useStore } from '../../src/store';
import { wasWelcomed } from '../welcome';
import { BagStepper } from '../../src/components/BagStepper';
import { slotGeom } from '../../src/components/Procession';

/**
 * The runway: pieces queue up a diagonal. Swipe DOWN (or tap ↓) to sweep the
 * front piece away — the next one behind it steps forward. Swipe up / ↑ brings
 * the last piece back. The card always describes the piece at the front.
 */
export default function Runway() {
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const [cat, setCat] = React.useState(0);
  const [filters, setFilters] = React.useState(false);
  const items = React.useMemo(() => {
    const m = RUNWAY_CATS[cat].match;
    return m.length ? RUNWAY.filter((r) => m.includes(PRODUCTS[r.id].category)) : RUNWAY;
  }, [cat]);
  const N = items.length;
  const pos = useSharedValue(0);
  const [idx, setIdx] = React.useState(0);
  const [dir, setDir] = React.useState(1);
  const saved = useStore((s) => s.saved);

  const top = insets.top + 8;
  const cardH = 137;
  const tabH = Math.max(insets.bottom, 10) + 64;
  const cardBottom = tabH + 14;
  const ctrlH = 68;
  const areaTop = top + 100;
  const A = height - areaTop - cardBottom - cardH - ctrlH - 8;

  useAnimatedReaction(
    () => Math.round(pos.get()),
    (v, p) => {
      if (p !== null && v !== p) {
        scheduleOnRN(setDir, v > p ? 1 : -1);
        scheduleOnRN(setIdx, Math.max(0, Math.min(N - 1, v)));
      }
    },
    [N]
  );

  const go = (to: number) => {
    const t = Math.max(0, Math.min(N - 1, to));
    if (t === idx && Math.abs(pos.get() - t) < 0.01) return;
    haptic.light();
    pos.set(withTiming(t, { duration: 680, easing: EASE_IN_OUT }));
  };

  React.useEffect(() => { pos.set(0); setIdx(0); }, [cat]);
  React.useEffect(() => { if (!wasWelcomed()) setTimeout(() => router.push('/welcome'), 0); }, []);

  const start = useSharedValue(0);
  const span = Math.max(A * 0.55, 220);
  const pan = Gesture.Pan()
    .activeOffsetY([-10, 10])
    .failOffsetX([-30, 30])
    .onBegin(() => start.set(pos.get()))
    .onUpdate((e) => {
      // finger down = sweep the front piece away = advance
      let v = start.get() + e.translationY / span;
      if (v < 0) v = v * 0.25;
      if (v > N - 1) v = N - 1 + (v - (N - 1)) * 0.25;
      pos.set(v);
    })
    .onEnd((e) => {
      const proj = pos.get() + e.velocityY / (span * 3.2);
      let t = Math.round(proj);
      const s0 = Math.round(start.get());
      t = Math.max(s0 - 1, Math.min(s0 + 1, t)); // one piece per swipe
      t = Math.max(0, Math.min(N - 1, t));
      pos.set(withSpring(t, { duration: 520, dampingRatio: 0.92, velocity: e.velocityY / span }));
    });

  const openFront = (i: number) => { const it = items[i]; if (it) { haptic.light(); router.push(`/product/${it.id}`); } };
  // tap the piece at the front of the line (its footprint around the slot-0 anchor) → product page
  const tap = Gesture.Tap().maxDuration(300).onEnd((e, ok) => {
    if (!ok) return;
    const i = Math.round(pos.get());
    const g = slotGeom(0, W, A);
    const sc = items[i]?.scale ?? 1;
    const bw = W * 0.5 * sc, bh = A * 0.5;
    const x = e.x, y = e.y - 40; // detector box starts 40px above the procession
    if (Math.abs(x - g.x) < bw * 0.55 && y > g.y - bh - 10 && y < g.y + 30) scheduleOnRN(openFront, i);
  });
  const gesture = Gesture.Exclusive(pan, tap);

  const item = items[Math.min(idx, N - 1)];
  const p = PRODUCTS[item.id];
  const isSaved = saved.includes(p.id);
  const f0 = p.finishes[0];
  const line = { key: p.id + f0.name, productId: p.id, name: p.name, variant: f0.name, price: p.price, img: p.img };

  return (
    <View style={{ flex: 1, backgroundColor: '#E4D9CB' }}>
      {/* warm studio sweep */}
      <LinearGradient colors={['#F2ECE3', '#E9DFD2', '#DACBB9']} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,250,242,0.75)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0.1 }} end={{ x: 1, y: 0.9 }} style={[StyleSheet.absoluteFill, { opacity: 0.8 }]} />

      <GestureDetector gesture={gesture}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: areaTop - 40, height: A + 80 }}>
          <View style={{ position: 'absolute', top: 40 }}>
            <Procession looks={items} pos={pos} W={W} A={A} />
          </View>
        </View>
      </GestureDetector>

      {/* header */}
      <View style={{ position: 'absolute', top, left: 20, right: 16, height: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={styles.loc}>
          <Image source={require('../../assets/img/avatar.webp')} style={styles.avatar} contentFit="cover" />
          <Text style={[T.smallMedium, { color: '#1E1E21' }]}>Welcome, Israel</Text>
        </View>
        <Press onPress={() => router.navigate({ pathname: '/explore', params: { q: '1' } })} accessibilityLabel="Search" style={styles.search}>
          <Icon name="search" size={18} />
        </Press>
      </View>

      {/* category filter: collapsed pill ↔ chip rail */}
      <View style={{ position: 'absolute', top: top + 54, left: 0, right: 0, height: 40 }}>
        {filters ? (
          <Animated.View key="rail" entering={FadeIn.duration(220)} exiting={FadeOut.duration(140)} style={StyleSheet.absoluteFill}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 16, alignItems: 'center' }}>
              <Press onPress={() => { haptic.select(); setFilters(false); }} style={styles.hide}>
                <Text style={[T.smallMedium]}>Hide</Text>
                <Text style={[T.smallSemi, { marginTop: -6 }]}>···</Text>
              </Press>
              {RUNWAY_CATS.map((c, i) => (
                <Press key={c.label} onPress={() => {
                  haptic.select();
                  if (c.label === 'Wall art') return router.push('/frames');
                  setCat(i);
                }} style={[styles.chip, i === cat && { backgroundColor: C.ink, borderColor: C.ink }]}>
                  <Text style={[T.smallMedium, { color: i === cat ? C.paper : C.ink }]}>{c.label}</Text>
                </Press>
              ))}
            </ScrollView>
          </Animated.View>
        ) : (
          <Animated.View key="pill" entering={FadeIn.duration(220)} exiting={FadeOut.duration(140)} style={{ position: 'absolute', right: 0, top: 2 }}>
            <Press onPress={() => { haptic.select(); setFilters(true); }} style={styles.catPill} accessibilityLabel="Filter categories">
              <Text style={[T.xsMedium, { color: C.paper }]}>{cat === 0 ? 'All Category' : RUNWAY_CATS[cat].label}</Text>
              <Icon name="sliders" size={16} color={C.paper} />
            </Press>
          </Animated.View>
        )}
      </View>

      {/* counter + progress + up/down */}
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: cardBottom + cardH + 16, height: ctrlH - 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
            <View style={{ height: 54, overflow: 'hidden' }}>
              <Animated.Text key={idx} entering={(dir > 0 ? SlideInDown : SlideInUp).duration(460).easing(EASE_OUT)} exiting={(dir > 0 ? SlideOutUp : SlideOutDown).duration(380).easing(EASE_OUT)} style={styles.count}>
                {String(idx + 1).padStart(2, '0')}
              </Animated.Text>
            </View>
            <Text style={[T.xsMedium, { color: C.muted, marginLeft: 4, marginBottom: 10 }]}>/ {String(N).padStart(2, '0')}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 4, marginTop: 6 }}>
            {items.map((r, i) => (
              <Animated.View key={r.id} layout={LinearTransition.duration(240)} style={{ width: i === idx ? 18 : 6, height: 3, borderRadius: 2, backgroundColor: C.ink, opacity: i === idx ? 1 : 0.18 }} />
            ))}
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Press onPress={() => go(idx - 1)} disabled={idx === 0} accessibilityLabel="Bring back previous piece" style={[styles.nav, { backgroundColor: C.white, opacity: idx === 0 ? 0.5 : 1 }]}>
            <Icon name="up" size={20} />
          </Press>
          <Press onPress={() => go(idx + 1)} disabled={idx === N - 1} accessibilityLabel="Next piece" style={[styles.nav, { backgroundColor: C.ink, opacity: idx === N - 1 ? 0.5 : 1 }]}>
            <Icon name="down" size={20} color={C.white} />
          </Press>
        </View>
      </View>

      {/* active piece card */}
      <View style={[styles.card, { bottom: cardBottom, height: cardH }]}>
        <View style={{ height: 48, overflow: 'hidden' }}>
          <Animated.View key={p.id} entering={FadeInDown.duration(380).easing(EASE_OUT)} exiting={FadeOutUp.duration(160)}>
           <Press onPress={() => router.push(`/product/${p.id}`)} scaleTo={0.98} accessibilityLabel={`Open ${p.name}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.photo}>
              <Image source={p.img} contentFit="contain" style={{ flex: 1 }} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[T.xxsMedium, { color: C.muted }]}>{catLabel(p.category)}</Text>
              <Text style={[styles.name]} numberOfLines={1}>{p.name}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[T.xxsMedium, { color: C.muted }]}>PRICE</Text>
              <Text style={styles.name}>{money(p.price)}.00</Text>
            </View>
           </Press>
          </Animated.View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 21 }}>
          <Press onPress={() => { haptic.light(); actions.toggleSave(p.id); }} accessibilityLabel={isSaved ? 'Remove from saved' : 'Save'} style={styles.soft44}>
            <Icon name="heart" size={20} color={isSaved ? C.clay : C.ink} fill={isSaved ? C.clay : undefined} />
          </Press>
          <Press onPress={() => router.push(`/view360/${p.id}`)} style={[styles.soft44, { width: 104, flexDirection: 'row', gap: 6 }]}>
            <Text style={T.xsMedium}>View 360</Text>
            <Icon name="cube" size={18} />
          </Press>
          <BagStepper key={line.key} line={line} height={44} />
        </View>
      </View>
    </View>
  );
}

const shadow = Platform.OS === 'web' ? ({ boxShadow: '0 10px 30px rgba(26,23,18,0.08)' } as any) : { shadowColor: '#1a1712', shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } };
const styles = StyleSheet.create({
  loc: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 39, paddingLeft: 4, paddingRight: 12, borderRadius: 22, backgroundColor: '#ECDECD' },
  avatar: { width: 31, height: 31, borderRadius: 16 },
  search: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#ECDECD', alignItems: 'center', justifyContent: 'center' },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.ink, height: 36, paddingLeft: 14, paddingRight: 16, borderTopLeftRadius: 18, borderBottomLeftRadius: 18 },
  hide: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.white, height: 36, paddingLeft: 16, paddingRight: 14, borderTopRightRadius: 18, borderBottomRightRadius: 18 },
  chip: { height: 36, paddingHorizontal: 16, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.55)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)', ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(12px)' } as any) : {}) },
  count: { fontFamily: F.bold, fontSize: 48, lineHeight: 54, color: C.ink, letterSpacing: -1 },
  nav: { width: 44, height: 44, borderRadius: 18, alignItems: 'center', justifyContent: 'center', ...shadow },
  card: { position: 'absolute', left: 16, right: 16, borderRadius: 21, padding: 12, backgroundColor: 'rgba(251,250,247,0.94)', ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(16px)', boxShadow: '0 10px 30px rgba(26,23,18,0.08)' } as any) : {}) },
  photo: { width: 46, height: 48, borderRadius: 12, backgroundColor: C.studio, padding: 4, overflow: 'hidden' },
  name: { fontFamily: F.bold, fontSize: 18, lineHeight: 26, color: C.ink, letterSpacing: -0.18 },
  soft44: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#EDEBE9', alignItems: 'center', justifyContent: 'center' },
});
