import React from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, interpolate } from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRODUCTS } from '../../src/data';
import { C, T, money, PHONE_W, EASE_OUT } from '../../src/theme';
import { IconButton, Overline, Press, PrimaryButton, Studio, Swatches, haptic } from '../../src/components/ui';
import { Icon } from '../../src/components/Icon';
import { actions, getState, useStore } from '../../src/store';

export default function ProductPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = PRODUCTS[id ?? 'chair_boucle'] ?? PRODUCTS.chair_boucle;
  const { width } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const HERO = 450;
  const saved = useStore((s) => s.saved);
  const [fi, setFi] = React.useState(0);
  const [size, setSize] = React.useState(0);
  const [page, setPage] = React.useState(0);
  const slides = p.photo ? 2 : 1;

  // shared-element style expand from the tapped grid card
  const from = React.useRef(getState().heroRect).current;
  const k = useSharedValue(from ? 0 : 1);
  React.useEffect(() => {
    actions.setHeroRect(null);
    k.set(withTiming(1, { duration: 520, easing: EASE_OUT }));
  }, []);
  const hero = useAnimatedStyle(() => {
    const v = k.get();
    if (!from) return { opacity: v, transform: [{ scale: 0.96 + 0.04 * v }] };
    return {
      left: interpolate(v, [0, 1], [from.x, 0]),
      top: interpolate(v, [0, 1], [from.y, 0]),
      width: interpolate(v, [0, 1], [from.w, W]),
      height: interpolate(v, [0, 1], [from.h, HERO + 40]),
      borderRadius: interpolate(v, [0, 1], [18, 0]),
    };
  });
  const panel = useAnimatedStyle(() => ({ opacity: interpolate(k.get(), [0.35, 1], [0, 1]), transform: [{ translateY: interpolate(k.get(), [0, 1], [80, 0]) }] }));
  const chrome = useAnimatedStyle(() => ({ opacity: interpolate(k.get(), [0.6, 1], [0, 1]) }));

  const sizes = p.category === 'Sofas' || p.category === 'Seating' ? [`Single · ${p.dims.w} cm`, `Wide · ${Math.round(p.dims.w * 1.17)} cm`] : null;
  const price = p.price + (sizes && size ? Math.round(p.price * 0.18) : 0);
  const f = p.finishes[fi];

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <ScrollView bounces={false} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: HERO }} />
        <Animated.View style={[styles.panel, panel]}>
          <Overline>{p.category} · {p.desc.split(',')[0]}</Overline>
          <Text style={[T.h4Semi, { marginTop: 2 }]}>{p.name}</Text>
          <Text style={[T.largeSemi, { marginTop: 4 }]}>{money(price)}</Text>
          <Text style={[T.xs, { color: C.muted }]}>or 4 interest-free payments of {money(price / 4)}</Text>

          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 16 }}>
            <Overline>Finish</Overline><Text style={T.xsMedium}>{f.name}</Text>
          </View>
          <View style={{ marginTop: 8 }}><Swatches colors={p.finishes.map((x) => x.color)} value={fi} onChange={setFi} /></View>

          {sizes ? (
            <>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
                <Overline>Size</Overline>
                <Text style={[T.xsMedium, { textDecorationLine: 'underline' }]}>Size guide</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                {sizes.map((s, i) => (
                  <Press key={s} onPress={() => { haptic.select(); setSize(i); }} style={[styles.size, i === size && { backgroundColor: C.ink, borderColor: C.ink }]}>
                    <Text style={[T.smallMedium, { color: i === size ? C.paper : C.ink }]}>{s}</Text>
                  </Press>
                ))}
              </View>
            </>
          ) : null}
          <Text style={[T.xs, { color: C.clay, marginTop: 12 }]}>
            {p.stock ? `Only ${p.stock} left in ${f.name} · ` : ''}W {p.dims.w} · D {p.dims.d} · H {p.dims.h} cm
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Press onPress={() => router.push(`/ar/${p.id}`)} style={[styles.ar, { flex: 1.3 }]}>
              <Icon name="ar" size={18} />
              <Text style={T.smallMedium}>View in your room</Text>
            </Press>
            <Press onPress={() => router.push(`/view360/${p.id}`)} style={[styles.ar, { flex: 1 }]}>
              <Icon name="cube" size={18} />
              <Text style={T.smallMedium}>View 360</Text>
            </Press>
          </View>
          <PrimaryButton
            style={{ marginTop: 10 }}
            label="Add to bag"
            value={money(price)}
            onPress={() => {
              haptic.success();
              actions.add({ key: p.id + f.name + size, productId: p.id, name: p.name, variant: [f.name, sizes?.[size]].filter(Boolean).join(' · '), price, img: p.img });
            }}
          />
          <View style={{ marginTop: 22, gap: 10 }}>
            {[['Materials', p.desc], ['Delivery', 'White-glove across Doha in 3–5 days. Assembly included.'], ['Returns', '30 days, collected from your door.']].map(([a, b]) => (
              <View key={a} style={{ borderTopWidth: 1, borderColor: C.hair, paddingTop: 10 }}>
                <Text style={T.smallSemi}>{a}</Text>
                <Text style={[T.xs, { color: C.muted }]}>{b}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>

      <Animated.View style={[{ position: 'absolute', overflow: 'hidden', zIndex: 2 }, from ? null : { left: 0, top: 0, width: W, height: HERO + 40 }, hero]}>
        {/* gallery: studio cut-out (live finish tint) → lifestyle photo */}
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={32}
          onScroll={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / W))} style={{ flex: 1 }}>
          <View style={{ width: W, height: '100%' }}>
            <Studio img={p.img} tint={f.tint} pad={0.12} radius={0} style={{ flex: 1 }} />
          </View>
          {p.photo ? (
            <View style={{ width: W, height: '100%', backgroundColor: C.stone }}>
              <Image source={p.photo} contentFit="cover" transition={200} style={{ flex: 1 }} />
            </View>
          ) : null}
        </ScrollView>
        {slides > 1 ? (
          <Animated.View style={[styles.pager, chrome]} pointerEvents="none">
            <Text style={[T.xxsSemi]}>{page + 1} / {slides}</Text>
          </Animated.View>
        ) : null}
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', zIndex: 3, top: insets.top + 10, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' }, chrome]}>
        <IconButton name="close" border={false} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} label="Close" />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <IconButton name="share" border={false} onPress={() => actions.toast('Link copied')} label="Share" />
          <IconButton name="heart" border={false} color={saved.includes(p.id) ? C.clay : C.ink} onPress={() => { haptic.light(); actions.toggleSave(p.id); }} label="Save" />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { marginTop: -10, zIndex: 4, backgroundColor: C.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 22 },
  size: { flex: 1, height: 46, borderRadius: 14, borderWidth: 1, borderColor: C.hair, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  pager: { position: 'absolute', bottom: 22, alignSelf: 'center', height: 24, paddingHorizontal: 10, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.88)', justifyContent: 'center' },
  ar: { marginTop: 16, height: 52, borderRadius: 26, borderWidth: 1, borderColor: C.ink, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' },
});
