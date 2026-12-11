import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withRepeat, Easing, useAnimatedReaction, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, Ellipse } from 'react-native-svg';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMG, ADDRESS } from '../src/data';
import { C, T, PHONE_W } from '../src/theme';
import { IconButton, Press, haptic } from '../src/components/ui';
import { Icon } from '../src/components/Icon';
import { useStore, actions } from '../src/store';

// road centre-line, measured on the road render (394 × 700), bottom → top
const ROAD = [[242, 650], [200, 572], [162, 500], [168, 440], [188, 392], [242, 333], [279, 275], [262, 236], [242, 208], [205, 180], [179, 158], [205, 132], [242, 117], [292, 83], [268, 62], [250, 50], [262, 34], [275, 21]];
const LEN = (() => { const l = [0]; for (let i = 1; i < ROAD.length; i++) l.push(l[i - 1] + Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1])); return l.map((v) => v / l[l.length - 1]); })();
const at = (t: number) => {
  'worklet';
  let i = 1;
  while (i < LEN.length - 1 && LEN[i] < t) i++;
  const k = (t - LEN[i - 1]) / Math.max(1e-6, LEN[i] - LEN[i - 1]);
  const a = ROAD[i - 1], b = ROAD[i];
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
};
const STOPS = [
  { t: LEN[2], label: 'Order placed', sub: '9:12 AM', state: 'done', side: 'L' },
  { t: LEN[6], label: 'Packed & dispatched', sub: '11:40 AM', state: 'done', side: 'L' },
  { t: LEN[10], label: 'Almost there', sub: '~ 2:55 PM', state: 'next', side: 'L' },
  { t: LEN[15], label: 'Your home', sub: ADDRESS.area, state: 'todo', side: 'R' },
] as const;

function Pin({ state, s = 1 }: { state: string; s?: number }) {
  const red = state === 'todo' ? '#C9C2B6' : C.pin;
  return (
    <Svg width={48 * s} height={62 * s} viewBox="0 0 48 62">
      <Ellipse cx={24} cy={58} rx={9} ry={3} fill="#000" fillOpacity={0.18} />
      <Path d="M24 2C12.4 2 3 11.2 3 22.6 3 37.5 24 57 24 57s21-19.5 21-34.4C45 11.2 35.6 2 24 2Z" fill={red} />
      <Path d="M24 2C12.4 2 3 11.2 3 22.6c0 3 .9 6.2 2.3 9.3C9 18 20 10 34 8.5 31 4.5 27.7 2 24 2Z" fill="#fff" fillOpacity={0.2} />
      <Circle cx={24} cy={22} r={10} fill="#fff" fillOpacity={state === 'todo' ? 0.75 : 1} />
      {state === 'done' ? <Path d="m19 22 4 4 7-8" stroke={C.pin} strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {state === 'next' ? <Circle cx={24} cy={22} r={4.5} fill={C.pin} /> : null}
    </Svg>
  );
}

export default function Track() {
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const order = useStore((s) => s.order);
  const sx = W / 394;
  const RH = 700 * sx;
  const top = insets.top + 120;
  const T0 = LEN[6] + 0.01, T1 = LEN[10] - 0.015;
  const prog = useSharedValue(T0);
  const pulse = useSharedValue(0);
  const [eta, setEta] = React.useState(18);

  React.useEffect(() => {
    prog.set(withTiming(T1, { duration: 42000, easing: Easing.linear }));
    pulse.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }), -1, false));
  }, []);
  useAnimatedReaction(() => Math.round(18 - ((prog.get() - T0) / (T1 - T0)) * 11), (v, p) => { if (v !== p) scheduleOnRN(setEta, v); });

  const truck = useAnimatedStyle(() => {
    const p = at(prog.get());
    const ahead = at(Math.min(1, prog.get() + 0.01));
    const ang = Math.atan2(ahead.y - p.y, ahead.x - p.x); // heading up the road
    const depth = 0.5 + 0.62 * (p.y / 700);
    const tilt = Math.max(-16, Math.min(16, (Math.cos(ang) * 28)));
    return { transform: [{ translateX: p.x * sx - 37 }, { translateY: p.y * sx - 58 }, { rotate: `${tilt}deg` }, { scale: depth }] };
  });
  const pulseStyle = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - pulse.get()), transform: [{ scale: 0.6 + pulse.get() * 1.2 }] }));
  const progressW = 0.42 + ((18 - eta) / 11) * 0.38;

  return (
    <View style={{ flex: 1, backgroundColor: '#DCD9D4' }}>
      <View style={{ position: 'absolute', top: top - 30, left: 0, width: W, height: RH }}>
        <Image source={IMG.road} contentFit="cover" style={{ width: W, height: RH }} />
        {STOPS.map((s, i) => {
          const p = at(s.t);
          const sc = 0.55 + 0.6 * (p.y / 700);
          return (
            <React.Fragment key={s.label}>
              {s.state === 'next' ? <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: p.x * sx - 32, top: p.y * sx - 32, width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(216,57,43,0.35)' }, pulseStyle]} /> : null}
              <Animated.View entering={ZoomIn.delay(250 + i * 160).springify()} style={{ position: 'absolute', left: p.x * sx - 24 * sc, top: p.y * sx - 60 * sc, zIndex: 3 }}>
                <Pin state={s.state} s={sc} />
              </Animated.View>
              <Animated.View entering={FadeInDown.delay(400 + i * 160)} style={[styles.label, { top: p.y * sx - 52 * sc }, s.side === 'R' ? { left: p.x * sx + 26 * sc } : { right: W - p.x * sx + 26 * sc, alignItems: 'flex-end' }]}>
                <Text style={[T.smallSemi, { lineHeight: 18 }]}>{s.label}</Text>
                <Text style={[T.xxs, { color: '#5E5950' }]}>{s.sub}</Text>
              </Animated.View>
            </React.Fragment>
          );
        })}
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: 74, height: 60, zIndex: 4 }, truck]}>
          <View style={{ position: 'absolute', left: 8, right: 8, bottom: 2, height: 10, borderRadius: 999, backgroundColor: 'rgba(0,0,0,0.35)', ...(Platform.OS === 'web' ? ({ filter: 'blur(4px)' } as any) : {}) }} />
          <Image source={IMG.truck} contentFit="contain" style={{ flex: 1 }} />
        </Animated.View>
      </View>
      <LinearGradient pointerEvents="none" colors={['#DCD9D4', 'rgba(220,217,212,0.9)', 'rgba(220,217,212,0)']} locations={[0, 0.6, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 110 }} />

      <View style={{ position: 'absolute', top: insets.top + 8, left: 20, right: 20, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', left: 0 }}><IconButton name="left" onPress={() => router.replace('/')} label="Back" /></View>
        <Text style={T.smallSemi}>ORDER {order?.id ?? 'ODA-2612-0471'}</Text>
      </View>
      <View style={[styles.eta, { top: insets.top + 62 }]}>
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.live }} />
        <Text style={[T.xsMedium, { color: C.paper }]}>Arrival in {eta} min</Text>
      </View>

      <Animated.View entering={FadeInDown.delay(300).duration(420)} style={[styles.card, { bottom: Math.max(insets.bottom, 14) }]}>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: C.hair, overflow: 'hidden' }}>
          <View style={{ width: `${progressW * 100}%`, height: 6, borderRadius: 3, backgroundColor: C.pin }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
          {['PLACED', 'PACKED', 'ON THE WAY', 'HOME'].map((s, i) => <Text key={s} style={[T.xxsMedium, { color: i < 3 ? C.ink : '#9A948A', letterSpacing: 0.6 }]}>{s}</Text>)}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 }}>
          <View style={styles.avatar}><Text style={[T.smallSemi, { color: C.paper }]}>YK</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={T.smallSemi}>Yousef K.</Text>
            <Text style={[T.xs, { color: C.muted }]}>White-glove · ★ 4.9</Text>
          </View>
          <IconButton name="chat" size={44} onPress={() => actions.toast('Message sent to Yousef')} label="Message courier" />
          <IconButton name="phone" size={44} bg={C.ink} color={C.white} border={false} onPress={() => { haptic.light(); actions.toast('Calling Yousef…'); }} label="Call courier" />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 }}>
          <Icon name="info" size={16} color={C.muted} />
          <Text style={[T.xs, { color: '#4A463F', flex: 1 }]}>2 installers will assemble and place every piece.</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10, zIndex: 3 },
  eta: { position: 'absolute', left: 0, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.ink, paddingLeft: 20, paddingRight: 16, height: 34, borderTopRightRadius: 17, borderBottomRightRadius: 17 },
  card: { position: 'absolute', left: 16, right: 16, borderRadius: 28, padding: 18, backgroundColor: C.paper, ...(Platform.OS === 'web' ? ({ boxShadow: '0 10px 30px rgba(26,23,18,0.12)' } as any) : {}) },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.olive, alignItems: 'center', justifyContent: 'center' },
});
