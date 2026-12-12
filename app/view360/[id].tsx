import React from 'react';
import { View, Text, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, cancelAnimation, withDecay, FadeIn } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Ellipse } from 'react-native-svg';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRODUCTS, catLabel } from '../../src/data';
import { C, T, F, money, PHONE_W } from '../../src/theme';
import { Press, Swatches, TintedImage, haptic, uriOf } from '../../src/components/ui';
import { Icon } from '../../src/components/Icon';
import { actions, useStore } from '../../src/store';
import { SPINS, SPIN_BG } from '../../src/spins';
import { SpinViewer } from '../../src/components/SpinViewer';

/**
 * View 360: pieces with a 3D model spin in <model-viewer> (drag to orbit).
 * Others sit on a turntable you can drag; it idles with a slow auto-spin.
 */
export default function View360() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = PRODUCTS[id ?? 'chair_boucle'] ?? PRODUCTS.chair_boucle;
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const saved = useStore((s) => s.saved).includes(p.id);
  const [fin, setFin] = React.useState(0);
  const frames = SPINS[p.id];
  const has3D = !frames && Platform.OS === 'web' && !!p.model;
  React.useEffect(() => { if (has3D) import('@google/model-viewer').catch(() => {}); }, [has3D]);

  const ang = useSharedValue(0);
  React.useEffect(() => {
    if (!has3D && !frames) ang.set(withRepeat(withTiming(360, { duration: 9000, easing: Easing.linear }), -1, false));
  }, []);
  const startA = useSharedValue(0);
  const pan = Gesture.Pan()
    .onBegin(() => { cancelAnimation(ang); startA.set(ang.get()); })
    .onUpdate((e) => ang.set(startA.get() + e.translationX * 0.7))
    .onEnd((e) => ang.set(withDecay({ velocity: e.velocityX * 0.7, deceleration: 0.994 })));

  const stageH = height * 0.5;
  const spin = useAnimatedStyle(() => {
    // turntable read: the piece narrows side-on (never paper-thin) and mirrors as its back comes round
    const c = Math.cos((ang.get() * Math.PI) / 180);
    const sxv = (c >= 0 ? 1 : -1) * (0.64 + 0.36 * Math.abs(c));
    return { transform: [{ scaleX: sxv }, { translateY: Math.abs(Math.sin((ang.get() * Math.PI) / 180)) * 2 }] };
  });
  const dot = useAnimatedStyle(() => {
    const r = (ang.get() * Math.PI) / 180;
    return { transform: [{ translateX: Math.sin(r) * (W * 0.34) }, { translateY: Math.cos(r) * 14 }], opacity: 0.5 + 0.5 * Math.cos(r) };
  });
  const deg = useAnimatedStyle(() => ({ opacity: 1 }));

  const f = p.finishes[fin];
  const add = () => { haptic.medium(); actions.add({ key: p.id + f.name, productId: p.id, name: p.name, variant: f.name, price: p.price, img: p.img }); };

  // Studio spin: the frames sit full-bleed and the screen continues their backdrop above and below.
  const PANEL_H = p.finishes.length > 1 ? 250 : 210;
  const stageTop = insets.top + 60;
  const spinTop = stageTop + Math.max(0, (height - PANEL_H - stageTop - W) / 2);

  return (
    <View style={{ flex: 1, backgroundColor: frames ? SPIN_BG.bottom : '#EFE9E1' }}>
      {frames ? (
        <>
          <View style={[StyleSheet.absoluteFill, { bottom: undefined, height: spinTop + 1, backgroundColor: SPIN_BG.top }]} />
          <View style={{ position: 'absolute', top: spinTop, left: 0 }}>
            <SpinViewer frames={frames} size={W} edge={SPIN_BG} />
            <View style={[styles.hint, { bottom: 22, left: 16, alignSelf: 'auto' }]} pointerEvents="none">
              <Icon name="rotate" size={14} color={C.ink} />
              <Text style={[T.xxsMedium, { color: C.ink }]}>Drag to spin</Text>
            </View>
          </View>
        </>
      ) : (
        <View style={[StyleSheet.absoluteFill, { top: '46%', backgroundColor: '#F6F2EC' }]} />
      )}
      <View style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', zIndex: 5 }}>
        <Press onPress={() => router.back()} style={styles.round} accessibilityLabel="Close"><Icon name="close" size={18} /></Press>
        <View style={styles.badge}><Icon name="cube" size={14} /><Text style={T.xsMedium}>{frames ? '360° studio spin' : '360° view'}</Text></View>
        <Press onPress={() => { haptic.light(); actions.toggleSave(p.id); }} style={styles.round} accessibilityLabel="Save">
          <Icon name="heart" size={18} color={saved ? C.clay : C.ink} fill={saved ? C.clay : undefined} />
        </Press>
      </View>

      {frames ? null : <View style={{ position: 'absolute', top: insets.top + 70, left: 0, width: W, height: stageH }}>
        {has3D ? (
          React.createElement('model-viewer' as any, {
            src: p.model, alt: p.name, 'camera-controls': true, 'auto-rotate': true, 'auto-rotate-delay': 0, 'rotation-per-second': '24deg',
            'interaction-prompt': 'none', 'shadow-intensity': 1, 'shadow-softness': 0.9, exposure: 1.05, 'environment-image': 'neutral', 'camera-orbit': '30deg 75deg auto',
            style: { width: '100%', height: '100%', background: 'transparent', '--poster-color': 'transparent' },
          })
        ) : (
          <GestureDetector gesture={pan}>
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 40 }}>
              {/* turntable */}
              <Svg width={W * 0.8} height={70} style={{ position: 'absolute', bottom: 8 }}>
                <Ellipse cx={W * 0.4} cy={40} rx={W * 0.38} ry={24} fill="#E6DED3" />
                <Ellipse cx={W * 0.4} cy={34} rx={W * 0.38} ry={24} fill="#FBF8F3" stroke="rgba(0,0,0,0.05)" />
              </Svg>
              <Animated.View pointerEvents="none" style={[{ position: 'absolute', bottom: 34, width: 10, height: 10, borderRadius: 5, backgroundColor: C.clay }, dot]} />
              <View style={styles.contact} />
              <Animated.View style={[{ width: W * 0.7, height: stageH * 0.78 }, spin]}>
                <TintedImage img={p.img} tint={f.tint} pos="bottom" />
              </Animated.View>
            </View>
          </GestureDetector>
        )}
        <Animated.View entering={FadeIn.delay(400)} style={[styles.hint, deg]} pointerEvents="none">
          <Icon name="rotate" size={14} color={C.muted} />
          <Text style={[T.xxsMedium, { color: C.muted }]}>Drag to spin</Text>
        </Animated.View>
      </View>}

      <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <Text style={[T.xxsMedium, { color: C.muted, letterSpacing: 0.6 }]}>{catLabel(p.category).toUpperCase()} · {p.dims.w} × {p.dims.d} × {p.dims.h} CM</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <Text style={[T.h6Semi, { flex: 1 }]} numberOfLines={1}>{p.name}</Text>
          <Text style={{ fontFamily: F.bold, fontSize: 20, color: C.ink }}>{money(p.price)}</Text>
        </View>
        {p.finishes.length > 1 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
            <Swatches colors={p.finishes.map((x) => x.color)} value={fin} onChange={setFin} size={26} />
            <Text style={[T.xsMedium, { color: C.muted }]}>{frames && fin > 0 ? `${f.name} · spin shown in ${p.finishes[0].name}` : f.name}</Text>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          <Press onPress={() => router.push(`/ar/${p.id}`)} style={styles.ghost}>
            <Icon name="ar" size={18} />
            <Text style={T.smallMedium}>View in room</Text>
          </Press>
          <Press onPress={add} style={styles.dark}>
            <Text style={[T.smallMedium, { color: C.paper }]}>Add to bag</Text>
            <Icon name="bag" size={18} color={C.paper} />
          </Press>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.7)' },
  hint: { position: 'absolute', bottom: -10, alignSelf: 'center', flexDirection: 'row', gap: 6, alignItems: 'center' },
  contact: { position: 'absolute', bottom: 38, width: '40%', height: 14, borderRadius: 999, backgroundColor: 'rgba(40,30,20,0.18)', ...(Platform.OS === 'web' ? ({ filter: 'blur(6px)' } as any) : {}) },
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 20 },
  ghost: { flex: 1, height: 52, borderRadius: 26, borderWidth: 1, borderColor: C.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  dark: { flex: 1.2, height: 52, borderRadius: 26, backgroundColor: C.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
