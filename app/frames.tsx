import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Pressable, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDecay, withSpring, withRepeat, cancelAnimation, interpolate, Extrapolation, useAnimatedReaction, Easing, SharedValue, FadeIn } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ART, FRAME_FINISH, PRINT_SIZES } from '../src/data';
import { C, T, money, PHONE_W, EASE_OUT, EASE_IN_OUT } from '../src/theme';
import { Chip, IconButton, Overline, Press, haptic } from '../src/components/ui';
import { Icon } from '../src/components/Icon';
import { FrameThumb } from '../src/components/FrameThumb';
import { actions } from '../src/store';

const PER = 6; // frames per tier
const TIERS = 3;
const SLOTS = Array.from({ length: PER * TIERS }, (_, k) => ({ tier: Math.floor(k / PER), j: k % PER, art: (k * 5) % ART.length, finish: (k * 7) % FRAME_FINISH.length }));

const KY = 0.22; // how much the tier floors tilt toward the camera (ellipse ry / rx)
const rackGeom = (W: number, A: number) => {
  const R = W * 0.3, fw = W * 0.25, fh = fw * 1.36;
  return { R, fw, fh, floor: (t: number) => A * (0.1 + t * 0.29) + fh };
};

/**
 * A print standing in a tier of the spinner rack. It faces outward, its foot sits on the tier
 * floor (front pieces lower, back pieces higher), and it is depth-sorted against the pole and
 * the tray rims. Seen from behind you get the kraft backing board, not a mirrored print.
 */
function RackFrame({ slot, rot, W, A, onPick }: { slot: (typeof SLOTS)[number]; rot: SharedValue<number>; W: number; A: number; onPick: (s: typeof slot) => void }) {
  const { R, fw, fh, floor } = rackGeom(W, A);
  const base = slot.j * (360 / PER) + (slot.tier % 2 ? 30 : 0);
  const c = floor(slot.tier);
  const st = useAnimatedStyle(() => {
    const a = ((base + rot.get()) % 360 + 360) % 360;
    const r = (a * Math.PI) / 180;
    const x = R * Math.sin(r);
    const z = R * Math.cos(r);
    const s = 700 / (700 - z);
    const footY = c + KY * z;
    return {
      zIndex: 1000 + Math.round(z) + (z >= 0 ? 2 : 0),
      transform: [{ translateX: W / 2 - fw / 2 + x * s }, { translateY: footY - (fh / 2) * (1 + s) }, { perspective: 800 }, { rotateY: `${a > 180 ? a - 360 : a}deg` }, { scale: s }],
    };
  });
  // light comes from the front-left; faces turning away darken, the backing shows past 90°
  const shade = useAnimatedStyle(() => {
    const a = (((base + rot.get()) % 360) + 360) % 360;
    const cs = Math.cos((a * Math.PI) / 180);
    return { opacity: interpolate(Math.abs(cs), [0, 1], [0.5, 0], Extrapolation.CLAMP) * (cs < 0 ? 1.3 : 1) };
  });
  const frontFace = useAnimatedStyle(() => {
    const a = (((base + rot.get()) % 360) + 360) % 360;
    return { opacity: Math.cos((a * Math.PI) / 180) >= 0 ? 1 : 0 };
  });
  const backFace = useAnimatedStyle(() => {
    const a = (((base + rot.get()) % 360) + 360) % 360;
    return { opacity: Math.cos((a * Math.PI) / 180) < 0 ? 1 : 0 };
  });
  const fin = FRAME_FINISH[slot.finish].color;
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: fw, height: fh }, st]}>
      <Pressable style={{ flex: 1 }} onPress={() => onPick(slot)} accessibilityLabel={`Frame ${ART[slot.art].title}`}>
        <Animated.View style={[StyleSheet.absoluteFill, frontFace]}>
          <FrameThumb art={ART[slot.art].img} color={fin} />
          {/* glazing: a soft diagonal sheen across the acrylic */}
          <LinearGradient pointerEvents="none" colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.18)', 'rgba(255,255,255,0)']} locations={[0.25, 0.42, 0.6]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { margin: '9%' } as any]} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, backFace]}>
          <View style={[styles.backing, { borderColor: fin }]}>
            <View style={styles.hanger} />
            <View style={styles.label}><Text style={styles.labelT}>ODA · No. {String(slot.art + 1).padStart(2, '0')}</Text></View>
          </View>
        </Animated.View>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#1E120A' }, shade]} />
      </Pressable>
    </Animated.View>
  );
}

/** Half-ellipse paths for the tray floor and rim bands. */
const halfFill = (cx: number, cy: number, rx: number, ry: number, top: boolean) =>
  `M${cx - rx} ${cy} A${rx} ${ry} 0 0 ${top ? 1 : 0} ${cx + rx} ${cy} Z`;
const halfBand = (cx: number, cyT: number, cyB: number, rx: number, ry: number, top: boolean) =>
  `M${cx - rx} ${cyT} A${rx} ${ry} 0 0 ${top ? 1 : 0} ${cx + rx} ${cyT} L${cx + rx} ${cyB} A${rx} ${ry} 0 0 ${top ? 0 : 1} ${cx - rx} ${cyB} Z`;

/** One tier of the spinner: floor + rim, split into a back half (behind everything) and a front half (in front). */
function Tier({ t, W, A, half }: { t: number; W: number; A: number; half: 'back' | 'front' }) {
  const { R, floor } = rackGeom(W, A);
  const c = floor(t);
  const rx = R + 12, ry = rx * KY;
  const top = c - ry - 18, H = ry * 2 + 40;
  const y = (v: number) => v - top;
  const back = half === 'back';
  return (
    <Svg pointerEvents="none" width={W} height={H} style={{ position: 'absolute', left: 0, top, zIndex: back ? 800 : 1000 }}>
      <Defs>
        <SvgGrad id={`fl${t}${half}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#2B2622" />
          <Stop offset="1" stopColor="#4A423A" />
        </SvgGrad>
        <SvgGrad id={`rim${t}${half}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#141210" />
          <Stop offset="0.3" stopColor="#3D3732" />
          <Stop offset="0.45" stopColor="#6E665D" />
          <Stop offset="0.6" stopColor="#2E2925" />
          <Stop offset="1" stopColor="#100E0C" />
        </SvgGrad>
      </Defs>
      {back ? (
        <>
          <Path d={halfFill(W / 2, y(c), rx, ry, true)} fill={`url(#fl${t}${half})`} />
          <Path d={halfBand(W / 2, y(c - 12), y(c + 1), rx, ry, true)} fill="#1C1916" />
        </>
      ) : (
        <>
          <Path d={halfFill(W / 2, y(c), rx, ry, false)} fill={`url(#fl${t}${half})`} />
        </>
      )}
    </Svg>
  );
}
function TierLip({ t, W, A }: { t: number; W: number; A: number }) {
  const { R, floor } = rackGeom(W, A);
  const c = floor(t);
  const rx = R + 12, ry = rx * KY;
  const top = c - 20, H = ry + 40;
  const y = (v: number) => v - top;
  return (
    <Svg pointerEvents="none" width={W} height={H} style={{ position: 'absolute', left: 0, top, zIndex: 1300 }}>
      <Defs>
        <SvgGrad id={`lip${t}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#0E0C0A" />
          <Stop offset="0.28" stopColor="#3A342F" />
          <Stop offset="0.42" stopColor="#8A8076" />
          <Stop offset="0.56" stopColor="#3A342F" />
          <Stop offset="1" stopColor="#0E0C0A" />
        </SvgGrad>
      </Defs>
      {/* contact shadow the frames leave on the floor just behind the lip */}
      <Path d={halfBand(W / 2, y(c - 14), y(c - 9), rx - 4, (rx - 4) * KY, false)} fill="rgba(0,0,0,0.25)" />
      <Path d={halfBand(W / 2, y(c - 11), y(c + 3), rx, ry, false)} fill={`url(#lip${t})`} />
      <Path d={`M${W / 2 - rx} ${y(c - 11)} A${rx} ${ry} 0 0 0 ${W / 2 + rx} ${y(c - 11)}`} stroke="rgba(255,240,220,0.35)" strokeWidth={1} fill="none" />
    </Svg>
  );
}

export default function Frames() {
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const A = height - insets.top - 220;
  const rot = useSharedValue(0);
  const [side, setSide] = React.useState(1);
  const [picked, setPicked] = React.useState<(typeof SLOTS)[number] | null>(null);
  const [frame, setFrame] = React.useState(0);
  const [size, setSize] = React.useState(1);
  const pk = useSharedValue(0);
  const flip = useSharedValue(0);
  const [flipped, setFlipped] = React.useState(false);

  const idle = () => {
    'worklet';
    rot.set(withRepeat(withTiming(rot.get() - 360, { duration: 60000, easing: Easing.linear }), -1, false));
  };
  React.useEffect(() => { idle(); }, []);
  useAnimatedReaction(() => Math.floor((((-rot.get() % 360) + 360) % 360) / 90) + 1, (v, p) => { if (v !== p) scheduleOnRN(setSide, v); });

  const start = useSharedValue(0);
  const pan = Gesture.Pan()
    .activeOffsetX([-8, 8])
    .onBegin(() => { cancelAnimation(rot); start.set(rot.get()); })
    .onUpdate((e) => rot.set(start.get() + e.translationX * 0.45))
    .onEnd((e) => {
      rot.set(withDecay({ velocity: e.velocityX * 0.45, deceleration: 0.994 }, (f) => {
        if (f) { const snap = Math.round(rot.get() / 30) * 30; rot.set(withSpring(snap, { duration: 400, dampingRatio: 0.9 }, () => idle())); }
      }));
    });

  const pick = (s: (typeof SLOTS)[number]) => {
    haptic.light();
    cancelAnimation(rot);
    setPicked(s);
    setFrame(s.finish);
    setSize(1);
    setFlipped(false);
    flip.set(0);
    pk.set(0);
    pk.set(withTiming(1, { duration: 520, easing: EASE_OUT }));
  };
  const putBack = () => {
    haptic.light();
    flip.set(withTiming(0, { duration: 200 }));
    pk.set(withTiming(0, { duration: 380, easing: EASE_OUT }, (f) => { if (f) { scheduleOnRN(setPicked, null); idle(); } }));
  };
  const doFlip = () => {
    haptic.light();
    const to = flipped ? 0 : 1;
    setFlipped(!flipped);
    flip.set(withTiming(to, { duration: 560, easing: EASE_IN_OUT }));
  };

  const backdrop = useAnimatedStyle(() => ({ opacity: pk.get() }));
  const cardW = W * 0.62;
  const cardWrap = useAnimatedStyle(() => ({ opacity: interpolate(pk.get(), [0, 0.25, 1], [0, 1, 1]), transform: [{ translateY: interpolate(pk.get(), [0, 1], [120, 0]) }, { scale: interpolate(pk.get(), [0, 1], [0.42, 1]) }, { rotate: `${interpolate(pk.get(), [0, 1], [0, -2])}deg` }] }));
  const front = useAnimatedStyle(() => ({ transform: [{ perspective: 1100 }, { rotateY: `${flip.get() * 180}deg` }], opacity: flip.get() < 0.5 ? 1 : 0 }));
  const back = useAnimatedStyle(() => ({ transform: [{ perspective: 1100 }, { rotateY: `${flip.get() * 180 - 180}deg` }], opacity: flip.get() >= 0.5 ? 1 : 0 }));
  const ui = useAnimatedStyle(() => ({ opacity: interpolate(pk.get(), [0.5, 1], [0, 1], Extrapolation.CLAMP), transform: [{ translateY: interpolate(pk.get(), [0, 1], [30, 0]) }] }));

  const art = picked ? ART[picked.art] : ART[0];
  const ps = PRINT_SIZES[size];
  const fin = FRAME_FINISH[frame];
  const dark = !!picked;

  return (
    <View style={{ flex: 1, backgroundColor: '#E9C9A4' }}>
      <LinearGradient colors={['#F3D9BA', '#E8C29A', '#D9AD82']} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(255,240,215,0)', 'rgba(255,240,215,0.55)', 'rgba(255,240,215,0)']} start={{ x: 0, y: 0.1 }} end={{ x: 1, y: 0.6 }} style={StyleSheet.absoluteFill} />
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 180, backgroundColor: 'rgba(150,95,55,0.18)' }} />

      <GestureDetector gesture={pan}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: insets.top + 150, height: A }}>
          {/* floor shadow + weighted base */}
          <View style={{ position: 'absolute', left: W / 2 - W * 0.36, top: A + 2, width: W * 0.72, height: 30, borderRadius: 999, backgroundColor: 'rgba(70,40,18,0.28)', zIndex: 1, ...(Platform.OS === 'web' ? ({ filter: 'blur(10px)' } as any) : {}) }} />
          <LinearGradient colors={['#141210', '#4A433C', '#141210']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', left: W / 2 - 56, top: A - 4, width: 112, height: 20, borderRadius: 999, zIndex: 2 }} />
          {[0, 1, 2].map((t) => <Tier key={'b' + t} t={t} W={W} A={A} half="back" />)}
          {/* centre pole: behind the front pieces, in front of the back ones */}
          <LinearGradient colors={['#0F0D0B', '#5A524A', '#2A2622', '#0F0D0B']} locations={[0, 0.35, 0.6, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', left: W / 2 - 5, top: -46, width: 10, height: A + 50, borderRadius: 5, zIndex: 999 }} />
          <View style={{ position: 'absolute', left: W / 2 - 9, top: -54, width: 18, height: 12, borderRadius: 6, backgroundColor: '#1A1714', zIndex: 999 }} />
          {[0, 1, 2].map((t) => <Tier key={'f' + t} t={t} W={W} A={A} half="front" />)}
          {SLOTS.map((s, k) => <RackFrame key={k} slot={s} rot={rot} W={W} A={A} onPick={pick} />)}
          {[0, 1, 2].map((t) => <TierLip key={'l' + t} t={t} W={W} A={A} />)}
        </View>
      </GestureDetector>

      {/* picked state */}
      {picked ? (
        <Animated.View style={[StyleSheet.absoluteFill, backdrop]}>
          <Pressable style={[StyleSheet.absoluteFill, styles.blur]} onPress={putBack} accessibilityLabel="Put back" />
        </Animated.View>
      ) : null}

      <View style={{ position: 'absolute', top: insets.top + 12, left: 20, right: 20, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <IconButton name="left" border={false} bg={dark ? 'rgba(255,255,255,0.92)' : C.white} onPress={() => (picked ? putBack() : router.back())} label="Back" />
        <View>
          <Overline color={dark ? 'rgba(255,255,255,0.75)' : '#6B4E3A'}>Wall art / frames</Overline>
          <Text style={[T.h5Semi, { color: dark ? C.white : '#2A1E16' }]}>The Frame Rack</Text>
        </View>
      </View>
      {!picked ? (
        <>
          <View style={[styles.count, { top: insets.top + 72 }]}><Text style={T.xsMedium}>{ART.length} prints  ·  side {side} of 4</Text></View>
          <Animated.View entering={FadeIn.delay(400)} style={[styles.hint, { bottom: 40 }]}>
            <Icon name="rotate" size={16} color={C.white} />
            <Text style={[T.xsMedium, { color: C.white }]}>Swipe to spin  ·  tap a frame</Text>
          </Animated.View>
        </>
      ) : (
        <>
          <Animated.View pointerEvents="box-none" style={[{ position: 'absolute', top: insets.top + 78, left: (W - cardW) / 2, width: cardW, height: cardW * 1.37 }, cardWrap]}>
            <Animated.View style={[StyleSheet.absoluteFill, { backfaceVisibility: 'hidden' }, front]}>
              <FrameThumb art={art.img} color={fin.color} style={{ boxShadow: '0 30px 50px rgba(20,10,0,0.45)' }} />
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, styles.back, { backfaceVisibility: 'hidden' }, back]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={[T.mediumSemi, { color: '#2A1E16' }]}>No. {String(picked.art + 1).padStart(2, '0')} · {art.title}</Text>
                <View style={styles.stamp}><View style={{ flex: 1, backgroundColor: fin.color, padding: 3 }}><FrameThumb art={art.img} color={fin.color} border={0} mat={0.05} /></View></View>
              </View>
              {[['Print', 'Giclée, 310gsm cotton rag'], ['Frame', `${fin.name} · 20 mm`], ['Glaze', 'Museum acrylic, UV'], ['Size', `${ps.name} cm, mat 6 cm`], ['Hang', 'Ready to hang · fixings incl.']].map(([k, v]) => (
                <View key={k} style={{ borderBottomWidth: 1, borderColor: '#D9CBB5', paddingBottom: 3, marginTop: 7 }}>
                  <Text style={[T.xxsMedium, { color: '#8A6E55', letterSpacing: 0.8, textTransform: 'uppercase' }]}>{k}</Text>
                  <Text style={[T.xs, { color: '#2A1E16' }]}>{v}</Text>
                </View>
              ))}
              <Text style={[T.xs, { color: '#6B4E3A', marginTop: 10, fontStyle: 'italic' }]}>“By {art.artist} — printed and framed by hand in Doha.”</Text>
            </Animated.View>
          </Animated.View>

          <Animated.View style={[{ position: 'absolute', left: 20, right: 20, bottom: Math.max(insets.bottom, 16) }, ui]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <Text style={[T.h5Semi, { color: C.white }]}>{art.title}</Text>
              <Text style={[T.mediumSemi, { color: C.white, marginBottom: 6 }]}>{money(ps.price)}</Text>
            </View>
            <Text style={[T.xs, { color: 'rgba(255,255,255,0.75)' }]}>Giclée on cotton rag  ·  by {art.artist}</Text>
            <Overline color="rgba(255,255,255,0.75)" style={{ marginTop: 16, marginBottom: 8 }}>Frame</Overline>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {FRAME_FINISH.map((f, i) => <Chip key={f.name} glass check label={f.name} on={i === frame} onPress={() => { haptic.select(); setFrame(i); }} />)}
            </View>
            <Overline color="rgba(255,255,255,0.75)" style={{ marginTop: 14, marginBottom: 8 }}>Size</Overline>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {PRINT_SIZES.map((s, i) => <Chip key={s.name} glass check label={s.name} on={i === size} onPress={() => { haptic.select(); setSize(i); }} />)}
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
              <Press onPress={doFlip} style={styles.flip}>
                <Icon name="flip" size={16} color={C.ink} />
                <Text style={T.smallMedium}>{flipped ? 'Flip Back' : 'Flip'}</Text>
              </Press>
              <Press
                onPress={() => {
                  haptic.success();
                  actions.add({ key: `art-${art.id}-${fin.name}-${ps.name}`, name: art.title + ', framed', variant: `${fin.name} · ${ps.name}`, price: ps.price, img: art.img, frame: { art: art.img, color: fin.color } });
                  putBack();
                }}
                style={styles.add}
              >
                <Icon name="bag" size={17} color={C.white} />
                <Text style={[T.smallMedium, { color: C.white }]}>Add to bag</Text>
                <View style={{ width: 1, height: 16, backgroundColor: 'rgba(255,255,255,0.3)' }} />
                <Text style={[T.smallSemi, { color: C.white }]}>{money(ps.price)}</Text>
              </Press>
            </View>
          </Animated.View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  blur: { backgroundColor: 'rgba(28,18,10,0.55)', ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(14px)' } as any) : {}) },
  count: { position: 'absolute', left: 72, backgroundColor: 'rgba(255,255,255,0.85)', paddingHorizontal: 12, height: 30, borderRadius: 15, justifyContent: 'center' },
  hint: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: 'rgba(27,26,23,0.82)', paddingHorizontal: 16, height: 40, borderRadius: 20 },
  back: { backgroundColor: '#F6EFE3', borderRadius: 4, padding: 16, borderWidth: 1, borderColor: '#D9CBB5', boxShadow: '0 30px 50px rgba(20,10,0,0.45)' } as any,
  backing: { flex: 1, aspectRatio: 0.73, alignSelf: 'center', backgroundColor: '#B48A5E', borderWidth: 5, borderRadius: 2, alignItems: 'center', justifyContent: 'center' },
  hanger: { position: 'absolute', top: '22%', left: '18%', right: '18%', height: 10, borderTopWidth: 1.2, borderLeftWidth: 1.2, borderRightWidth: 1.2, borderColor: '#5A5550', borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  label: { backgroundColor: '#F4EDE0', paddingHorizontal: 4, paddingVertical: 2, borderRadius: 1 },
  labelT: { fontSize: 6, color: '#5A4630', letterSpacing: 0.4 },
  stamp: { width: 46, height: 56, borderWidth: 2, borderStyle: 'dashed', borderColor: '#B89773', padding: 2 },
  flip: { height: 54, paddingHorizontal: 22, borderRadius: 27, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.85)', ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(10px)' } as any) : {}) },
  add: { flex: 1, height: 54, borderRadius: 27, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: C.ink },
});
