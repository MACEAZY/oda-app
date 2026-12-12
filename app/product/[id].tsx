import React from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions, Platform } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeIn, useSharedValue, useAnimatedStyle, withTiming, LinearTransition } from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRODUCTS, Product } from '../../src/data';
type Category = Product['category'];
import { SPINS, SPIN_BG } from '../../src/spins';
import { C, T, F, money, PHONE_W, EASE_OUT } from '../../src/theme';
import { IconButton, Press, Studio, haptic } from '../../src/components/ui';
import { Icon } from '../../src/components/Icon';
import { SpinViewer } from '../../src/components/SpinViewer';
import { BagStepper } from '../../src/components/BagStepper';
import { actions, useStore } from '../../src/store';

const YELLOW = '#F0DC46';
const RING = '#C9A27A';

/** Size options per category: three steps around the catalogue width; M is the listed piece. */
const sizeOptions = (cat: Category, w: number, h: number) => {
  if (cat === 'Lighting') return { label: 'Shade size', opts: [`S · ${Math.round(h * 0.42)}cm`, `M · ${Math.round(h * 0.55)}cm`, `L · ${Math.round(h * 0.72)}cm`] };
  if (cat === 'Seating' || cat === 'Sofas' || cat === 'Tables' || cat === 'Mirrors') return { label: 'Size', opts: [`S · ${Math.round(w * 0.86)}cm`, `M · ${w}cm`, `L · ${Math.round(w * 1.18)}cm`] };
  return null;
};
const SIZE_PRICE = [-0.12, 0, 0.16];

export default function ProductPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = PRODUCTS[id ?? 'chair_boucle'] ?? PRODUCTS.chair_boucle;
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const HERO = Math.round(Math.min(height * 0.53, W * 1.2));
  const saved = useStore((s) => s.saved).includes(p.id);
  const [fi, setFi] = React.useState(0);
  const sz = sizeOptions(p.category, p.dims.w, p.dims.h);
  const [size, setSize] = React.useState(1);
  const [page, setPage] = React.useState(0);
  const [mode, setMode] = React.useState<'photo' | '360'>('photo');
  const frames = SPINS[p.id];

  const f = p.finishes[fi];
  const price = Math.round(p.price * (1 + (sz ? SIZE_PRICE[size] : 0)));
  const slides = p.photo ? 2 : 1;
  const sizeLabel = sz && size !== 1 ? sz.opts[size] : '';
  const line = { key: p.id + f.name + sizeLabel, productId: p.id, name: p.name, variant: [f.name, sz ? sz.opts[size] : ''].filter(Boolean).join(' · '), price, img: p.img };
  const kind = p.name.split(' ').slice(-2).join(' ');

  const k = useSharedValue(0);
  React.useEffect(() => { k.set(withTiming(1, { duration: 460, easing: EASE_OUT })); }, []);
  const panelIn = useAnimatedStyle(() => ({ opacity: k.get(), transform: [{ translateY: (1 - k.get()) * 40 }] }));

  const tab = (m: 'photo' | '360' | 'ar') => {
    haptic.select();
    if (m === 'ar') return router.push(`/ar/${p.id}`);
    if (m === '360' && !frames) return router.push(`/view360/${p.id}`);
    setMode(m);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      {/* hero */}
      <View style={{ position: 'absolute', top: 0, left: 0, width: W, height: HERO + 28, backgroundColor: mode === '360' ? SPIN_BG.top : C.stone }}>
        {mode === 'photo' ? (
          <Animated.View key="photo" entering={FadeIn.duration(220)} style={StyleSheet.absoluteFill}>
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={32}
              onScroll={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / W))} style={{ flex: 1 }}>
              {p.photo ? (
                <View style={{ width: W, height: '100%' }}>
                  <Image source={p.photo} contentFit="cover" transition={200} style={{ flex: 1 }} />
                </View>
              ) : null}
              <View style={{ width: W, height: '100%', paddingTop: insets.top + 40 }}>
                <Studio img={p.img} tint={f.tint} pad={0.14} radius={0} style={{ flex: 1 }} />
              </View>
            </ScrollView>
          </Animated.View>
        ) : (
          <Animated.View key="spin" entering={FadeIn.duration(220)} style={[StyleSheet.absoluteFill, { justifyContent: 'center', backgroundColor: SPIN_BG.top }]}>
            <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: (HERO + 28) / 2, backgroundColor: SPIN_BG.bottom }} />
            <View style={{ marginTop: insets.top + 10 }}>
              <SpinViewer frames={frames!} size={Math.min(W, HERO - insets.top - 40)} edge={SPIN_BG} />
            </View>
          </Animated.View>
        )}

        {/* view switch + pager */}
        <View style={{ position: 'absolute', left: 20, right: 20, bottom: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={styles.seg}>
            {(['photo', '360', 'ar'] as const).map((m) => {
              const on = m === mode;
              return (
                <Press key={m} onPress={() => tab(m)} scaleTo={0.94} accessibilityLabel={m === 'photo' ? 'Photos' : m === '360' ? '360 view' : 'View in your room'}
                  style={[styles.segItem, on && styles.segOn]}>
                  {m === 'ar' ? <Icon name="ar" size={14} color={on ? C.ink : C.white} /> : null}
                  <Text style={[T.xsSemi, { color: on ? C.ink : C.white }]}>{m === 'photo' ? 'Photo' : m === '360' ? '360°' : 'AR'}</Text>
                </Press>
              );
            })}
          </View>
          {mode === 'photo' && slides > 1 ? (
            <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
              {Array.from({ length: slides }).map((_, i) => (
                <Animated.View key={i} layout={LinearTransition.duration(220)} style={{ width: i === page ? 18 : 5, height: 5, borderRadius: 3, backgroundColor: i === page ? YELLOW : 'rgba(255,255,255,0.7)' }} />
              ))}
            </View>
          ) : null}
        </View>
      </View>

      {/* chrome */}
      <View style={{ position: 'absolute', zIndex: 3, top: insets.top + 10, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
        <IconButton name="close" border={false} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label="Back" />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <IconButton name="share" border={false} onPress={() => actions.toast('Link copied')} label="Share" />
          <IconButton name="heart" border={false} color={saved ? C.clay : C.ink} onPress={() => { haptic.light(); actions.toggleSave(p.id); }} label={saved ? 'Remove from saved' : 'Save'} />
        </View>
      </View>

      {/* details panel */}
      <Animated.View style={[styles.panel, { top: HERO, paddingBottom: Math.max(insets.bottom, 14) + 82 }, panelIn]}>
        <ScrollView showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 22, paddingBottom: 8 }}>
          <Text style={[T.xxsMedium, { color: C.muted, letterSpacing: 0.4 }]}>{p.category.toUpperCase()} · {kind.toUpperCase()}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginTop: 4 }}>
            <Text style={styles.name} numberOfLines={2}>{p.name}</Text>
            <Text style={styles.price}>{money(price)}</Text>
          </View>

          <Text style={[T.xs, { color: C.muted, marginTop: 20 }]}>Finish · {f.name}</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            {p.finishes.map((x, i) => (
              <Press key={x.name} onPress={() => { haptic.select(); setFi(i); }} scaleTo={0.9} accessibilityLabel={x.name}
                style={[styles.swatchRing, { borderColor: i === fi ? RING : 'transparent' }]}>
                <View style={[styles.swatch, { backgroundColor: x.color }]} />
              </Press>
            ))}
          </View>

          {sz ? (
            <>
              <Text style={[T.xs, { color: C.muted, marginTop: 18 }]}>{sz.label}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                {sz.opts.map((o, i) => (
                  <Press key={o} onPress={() => { haptic.select(); setSize(i); }} scaleTo={0.95} style={[styles.chip, i === size && styles.chipOn]}>
                    <Text style={[T.smallMedium, { color: i === size ? C.white : C.ink }]}>{o}</Text>
                  </Press>
                ))}
              </View>
            </>
          ) : null}

          <Text style={[T.xs, { color: C.muted, marginTop: 18, lineHeight: 18 }]}>
            {p.desc}. W {p.dims.w} · D {p.dims.d} · H {p.dims.h} cm.{p.stock ? ` Only ${p.stock} left in ${f.name}.` : ''} White-glove delivery across Doha in 3–5 days.
          </Text>
        </ScrollView>
      </Animated.View>

      {/* action bar */}
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Press onPress={() => router.push(`/ar/${p.id}`)} style={styles.arBtn} accessibilityLabel="View in your room">
          <Icon name="ar" size={20} />
        </Press>
        <BagStepper key={line.key} line={line} height={56} price={price} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  seg: { flexDirection: 'row', padding: 4, gap: 2, borderRadius: 22, backgroundColor: 'rgba(40,36,30,0.28)', ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(14px)' } as any) : {}) },
  segItem: { height: 34, paddingHorizontal: 14, borderRadius: 17, flexDirection: 'row', alignItems: 'center', gap: 6 },
  segOn: { backgroundColor: C.paper },
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  name: { flex: 1, fontFamily: F.bold, fontSize: 24, lineHeight: 30, color: C.ink, letterSpacing: -0.4 },
  price: { fontFamily: F.monoMedium, fontSize: 24, lineHeight: 30, color: C.ink, letterSpacing: -1.6 },
  swatchRing: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: 'rgba(0,0,0,0.08)' },
  chip: { height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#F0EEEA', alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: '#8F8B85' },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 10, flexDirection: 'row', gap: 10, backgroundColor: C.paper },
  arBtn: { width: 56, height: 56, borderRadius: 18, backgroundColor: '#EDEBE7', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.hair },
});
