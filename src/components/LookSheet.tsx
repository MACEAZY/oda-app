import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, interpolate, Extrapolation } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { router } from 'expo-router';
import { Look, PRODUCTS, lookTotal } from '../data';
import { C, T, money, EASE_OUT, PHONE_W } from '../theme';
import { IconButton, Overline, Press, Qty, Studio, Swatches, PrimaryButton, haptic } from './ui';
import { Icon } from './Icon';
import { actions } from '../store';

const CARD = 250;

export function LookSheet({ look, open, onClose }: { look: Look; open: boolean; onClose: () => void }) {
  const { height, width } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const SH = Math.min(660, height - 150);
  const y = useSharedValue(SH);
  const [mounted, setMounted] = React.useState(open);
  const [active, setActive] = React.useState(0);
  const [finish, setFinish] = React.useState<Record<string, number>>({});
  const [qty, setQty] = React.useState(1);

  React.useEffect(() => {
    if (open) {
      setMounted(true);
      setActive(0);
      setQty(1);
      y.set(SH);
      requestAnimationFrame(() => y.set(withSpring(0, { duration: 420, dampingRatio: 0.86 })));
    } else if (mounted) {
      y.set(withTiming(SH, { duration: 260, easing: EASE_OUT }, (f) => f && scheduleOnRN(setMounted, false)));
    }
  }, [open]);

  const pan = Gesture.Pan()
    .activeOffsetY(8)
    .onUpdate((e) => y.set(e.translationY > 0 ? e.translationY : e.translationY * 0.2))
    .onEnd((e) => {
      if (e.translationY > SH * 0.28 || e.velocityY > 900) scheduleOnRN(onClose);
      else y.set(withSpring(0, { duration: 300, dampingRatio: 0.8, velocity: e.velocityY }));
    });

  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const scrim = useAnimatedStyle(() => ({ opacity: interpolate(y.get(), [0, SH], [1, 0], Extrapolation.CLAMP) }));
  if (!mounted) return null;
  const pid = look.pieces[active];
  const p = PRODUCTS[pid];
  const fi = finish[pid] ?? 0;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, scrim]}>
        <Pressable onPress={onClose} style={[StyleSheet.absoluteFill, styles.scrim]} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View style={[styles.sheet, { height: SH + 40 }, sheet]}>
        <GestureDetector gesture={pan}>
          <View style={{ paddingTop: 10, paddingHorizontal: 20 }}>
            <View style={styles.grab} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
              <View>
                <Overline>Interior · {p.category === 'Sofas' || p.category === 'Seating' || p.category === 'Tables' ? 'Furnitures' : p.category}</Overline>
                <Text style={[T.h5Semi, { marginTop: 2 }]}>{look.title}</Text>
              </View>
              <IconButton name="close" size={36} onPress={onClose} label="Close" />
            </View>
          </View>
        </GestureDetector>
        <ScrollView
          style={{ flexGrow: 0 }}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={CARD + 12}
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingTop: 16 }}
          onScroll={(e) => setActive(Math.max(0, Math.min(look.pieces.length - 1, Math.round(e.nativeEvent.contentOffset.x / (CARD + 12)))))}
          scrollEventThrottle={32}
        >
          {look.pieces.map((id, i) => {
            const q = PRODUCTS[id];
            return (
              <View key={id} style={{ width: CARD }}>
                <Press onPress={() => { onClose(); router.push(`/product/${id}`); }} scaleTo={0.985}>
                  <Studio img={q.img} tint={q.finishes[finish[id] ?? 0]?.tint} style={{ width: CARD, height: 252, borderRadius: 22 }} />
                </Press>
                <View style={[styles.tag, { left: 12, top: 12 }]}><Text style={T.xxsMedium}>{String(i + 1).padStart(2, '0')} / {String(look.pieces.length).padStart(2, '0')}</Text></View>
                <View style={{ position: 'absolute', left: 12, top: 208 }}>
                  <Press onPress={() => { onClose(); router.push(`/ar/${id}`); }} style={styles.ar}>
                    <Icon name="ar" size={15} color={C.white} />
                    <Text style={[T.xxsSemi, { color: C.white }]}>View in room</Text>
                  </Press>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 10 }}>
                  <Text style={[T.mediumSemi, { flex: 1 }]} numberOfLines={1}>{q.name}</Text>
                  <Text style={[T.smallSemi, { marginLeft: 8 }]}>{money(q.price)}</Text>
                </View>
                <Text style={[T.xs, { color: C.muted }]}>{q.desc}</Text>
              </View>
            );
          })}
        </ScrollView>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 14 }}>
          {look.pieces.map((_, i) => <View key={i} style={{ width: i === active ? 16 : 5, height: 5, borderRadius: 3, backgroundColor: C.ink, opacity: i === active ? 1 : 0.2 }} />)}
        </View>
        <View style={{ paddingHorizontal: 20, marginTop: 14 }}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Overline>Finish</Overline>
            <Text style={T.xsMedium}>{p.finishes[fi].name}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
            <Swatches colors={p.finishes.map((f) => f.color)} value={fi} onChange={(v) => setFinish({ ...finish, [pid]: v })} />
            <Qty value={qty} onChange={(d) => setQty(Math.max(1, qty + d))} />
          </View>
          <PrimaryButton
            style={{ marginTop: 18 }}
            label="Add whole look"
            value={money(lookTotal(look) * qty)}
            onPress={() => {
              haptic.success();
              look.pieces.forEach((id) => {
                const q = PRODUCTS[id]; const f = q.finishes[finish[id] ?? 0];
                actions.add({ key: id + f.name, productId: id, name: q.name, variant: f.name, price: q.price, img: q.img }, qty);
              });
              actions.toast(`${look.title} · ${look.pieces.length * qty} pieces added`);
              onClose();
            }}
          />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { backgroundColor: 'rgba(27,26,23,0.28)', ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(6px)' } as any) : {}) },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: -40, backgroundColor: C.paper, borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  grab: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(27,26,23,0.18)' },
  tag: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  ar: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(27,26,23,0.82)', paddingLeft: 10, paddingRight: 12, height: 30, borderRadius: 15 },
});
