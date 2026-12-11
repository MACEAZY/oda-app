import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedScrollHandler, useAnimatedStyle, interpolate, Extrapolation, FadeIn, FadeInDown } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EDIT_ITEMS, IMG, PRODUCTS, ART } from '../../src/data';
import { C, T, money, PHONE_W, EASE_OUT } from '../../src/theme';
import { Chip, IconButton, Overline, Press, Studio, haptic } from '../../src/components/ui';
import { Icon } from '../../src/components/Icon';
import { actions, useStore } from '../../src/store';
import { FrameThumb } from '../../src/components/FrameThumb';

const FILTERS = ['All', 'Seating', 'Sofas', 'Lighting', 'Plants & Flowers', 'Ceramics', 'Wall art'];

export default function Edits() {
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const y = useSharedValue(0);
  const [f, setF] = React.useState(0);
  const saved = useStore((s) => s.saved);
  const HERO = height - 96;
  const onScroll = useAnimatedScrollHandler((e) => y.set(e.contentOffset.y));
  const heroImg = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() * 0.45 }, { scale: interpolate(y.get(), [-200, 0], [1.25, 1], Extrapolation.CLAMP) }] }));
  const heroTxt = useAnimatedStyle(() => ({ opacity: interpolate(y.get(), [0, HERO * 0.4], [1, 0], Extrapolation.CLAMP), transform: [{ translateY: y.get() * 0.2 }] }));
  const bar = useAnimatedStyle(() => ({ opacity: interpolate(y.get(), [HERO - 140, HERO - 60], [0, 1], Extrapolation.CLAMP) }));

  const items = EDIT_ITEMS.filter((id) => f === 0 || PRODUCTS[id].category === FILTERS[f]);
  const colW = (W - 40 - 13) / 2;
  const refs = React.useRef<Record<string, any>>({});

  const open = (id: string) => {
    const r = refs.current[id];
    if (r && r.measureInWindow) {
      r.measureInWindow((x: number, yy: number, w: number, h: number) => {
        actions.setHeroRect({ x: x - (Platform.OS === 'web' ? Math.max(0, (width - W) / 2) : 0), y: yy, w, h });
        router.push(`/product/${id}`);
      });
    } else router.push(`/product/${id}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: HERO, overflow: 'hidden', backgroundColor: '#8E3E22' }}>
          <Animated.View style={[StyleSheet.absoluteFill, heroImg]}>
            <Image source={IMG.hero} contentFit="cover" style={{ flex: 1 }} transition={300} />
          </Animated.View>
          <LinearGradient colors={['rgba(30,15,8,0.55)', 'rgba(30,15,8,0)', 'rgba(30,15,8,0.45)']} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
          <Animated.View style={[{ position: 'absolute', left: 20, top: insets.top + 24 }, heroTxt]}>
            <Animated.Text entering={FadeIn.duration(500)} style={[T.xxsMedium, { color: '#F7EDE4', letterSpacing: 1.2 }]}>ODA  ·  EDIT 04</Animated.Text>
            <Animated.Text entering={FadeInDown.delay(120).duration(600).easing(EASE_OUT)} style={[T.display2Light, { color: '#FFF8F1', marginTop: 6 }]}>The Clay{'\n'}Edit</Animated.Text>
          </Animated.View>
          <Text style={[T.xxsMedium, { position: 'absolute', left: 20, bottom: 104, color: '#F7EDE4', letterSpacing: 1.2 }]}>12 PIECES  ·  WARM MINIMAL</Text>
          <View style={styles.panel}>
            <Overline>The lookbook</Overline>
            <Text style={T.h2Semi}>Edits</Text>
          </View>
        </View>

        <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
          <Overline>Edit 04 · {items.length} pieces</Overline>
          <Text style={T.h4Semi}>The Clay Edit</Text>
        </View>
        <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingVertical: 14 }}>
          {FILTERS.map((x, i) => (
            <Chip key={x} label={x} on={i === f} onPress={() => { haptic.select(); if (x === 'Wall art') return router.push('/frames'); setF(i); }} />
          ))}
        </Animated.ScrollView>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 13, paddingHorizontal: 20 }}>
          {items.map((id, i) => {
            const p = PRODUCTS[id];
            const card = (
              <Animated.View key={id} entering={FadeInDown.delay(40 * (i % 6)).duration(360)} style={{ width: colW }}>
                <Press onPress={() => open(id)} scaleTo={0.98}>
                  <View ref={(r) => { refs.current[id] = r; }} collapsable={false}>
                    <Studio img={p.img} style={{ width: colW, height: colW * 1.29 }} />
                  </View>
                </Press>
                <View style={{ position: 'absolute', right: 8, top: 8 }}>
                  <IconButton name="heart" size={30} border={false} color={saved.includes(id) ? C.clay : C.ink} iconSize={15} onPress={() => { haptic.light(); actions.toggleSave(id); }} label={`Save ${p.name}`} />
                </View>
                <Press onPress={() => open(id)} scaleTo={1}>
                  <Text style={[T.xxsMedium, { color: C.muted, marginTop: 10, letterSpacing: 0.6 }]}>NO. {String(i + 1).padStart(2, '0')} · {p.category.toUpperCase()}</Text>
                  <Text style={T.mediumSemi} numberOfLines={1}>{p.name}</Text>
                  <Text style={[T.xsMedium]}>{money(p.price)}</Text>
                </Press>
              </Animated.View>
            );
            if (i === 3 && f === 0)
              return (
                <React.Fragment key={id}>
                  {card}
                  <Press onPress={() => router.push('/frames')} scaleTo={0.985} style={styles.rack}>
                    <LinearGradient colors={['#F0D2AE', '#E2B88E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
                    <View style={{ flex: 1, padding: 18, justifyContent: 'space-between' }}>
                      <View>
                        <Overline color="#6B4E3A">Wall art · new</Overline>
                        <Text style={[T.h7Semi, { color: '#2A1E16' }]}>The Frame Rack</Text>
                        <Text style={[T.xs, { color: '#6B4E3A', width: 150 }]}>Spin the rack, pull a print, flip it over.</Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={[T.xsSemi, { color: '#2A1E16' }]}>Browse 8 prints</Text>
                        <Icon name="right" size={14} color="#2A1E16" />
                      </View>
                    </View>
                    <View style={{ position: 'absolute', right: 14, top: 22, bottom: 22, width: 118, flexDirection: 'row', gap: 8, transform: [{ rotate: '-4deg' }] }}>
                      <View style={{ flex: 1, paddingTop: 18 }}><FrameThumb art={ART[0].img} /></View>
                      <View style={{ flex: 1 }}><FrameThumb art={ART[2].img} color="#222020" /></View>
                    </View>
                  </Press>
                </React.Fragment>
              );
            return card;
          })}
        </View>
      </Animated.ScrollView>
      <Animated.View pointerEvents="none" style={[styles.bar, { paddingTop: insets.top + 6 }, bar]}>
        <Text style={T.smallSemi}>The Clay Edit</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, backgroundColor: C.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 18 },
  rack: { width: '100%', height: 170, borderRadius: 22, overflow: 'hidden' },
  bar: { position: 'absolute', top: 0, left: 0, right: 0, paddingBottom: 12, alignItems: 'center', backgroundColor: 'rgba(251,250,247,0.94)', borderBottomWidth: 1, borderColor: C.hair },
});
