import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withRepeat, Easing, useAnimatedReaction, FadeInDown, ZoomIn, useFrameCallback } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMG, ADDRESS } from '../src/data';
import { F, PHONE_W } from '../src/theme';
import { Press, haptic } from '../src/components/ui';
import { Icon } from '../src/components/Icon';
import { useStore, actions } from '../src/store';
import { DeliveryVehicle, VEHICLE } from '../src/components/DeliveryVehicles';

// V2 · Noir palette
const N = { void: '#0B0B0C', carbon: '#141416', graphite: '#1E1E21', steel: '#2C2C30', bone: '#F3F0EA', mist: '#8E8C88', primary: '#F0DC46', ember: '#FF5B37', oak: '#C9A27A' };

// avenue centre-line (the double yellow) of the Doha city render (394 × 700), bottom → top — traced from the image
const ROAD = [[182,704],[182,677],[180,652],[178,629],[175,604],[172,581],[170,555],[171,532],[175,507],[181,484],[191,459],[202,434],[211,411],[218,386],[220,363],[220,337],[216,314],[208,289],[197,266],[182,241],[169,216],[160,193],[157,168],[159,145],[168,119],[180,96],[195,71],[207,48],[219,23],[226,-4]];
const LANE = 17; // the truck keeps to the right-hand lane

/** Catmull-Rom through the measured points, resampled by arc length so speed is honest. */
const PATH = (() => {
  const pts: number[][] = [];
  const P = (i: number) => ROAD[Math.max(0, Math.min(ROAD.length - 1, i))];
  for (let i = 0; i < ROAD.length - 1; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let s = 0; s < 24; s++) {
      const t = s / 24, t2 = t * t, t3 = t2 * t;
      pts.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  pts.push(ROAD[ROAD.length - 1]);
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = L[L.length - 1];
  const M = 400;
  const xs: number[] = [], ys: number[] = [];
  let j = 1;
  for (let m = 0; m <= M; m++) {
    const d = (m / M) * total;
    while (j < L.length - 1 && L[j] < d) j++;
    const k = (d - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1]);
    xs.push(pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * k);
    ys.push(pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * k);
  }
  // curvature per sample → the van slows into bends
  const curv: number[] = xs.map((_, i) => {
    const a = Math.max(0, i - 6), b = Math.min(M, i + 6);
    const h1 = Math.atan2(ys[i] - ys[a], xs[i] - xs[a]);
    const h2 = Math.atan2(ys[b] - ys[i], xs[b] - xs[i]);
    let dh = Math.abs(h2 - h1); if (dh > Math.PI) dh = 2 * Math.PI - dh;
    return dh;
  });
  return { xs, ys, curv, M, total };
})();
const sample = (t: number) => {
  'worklet';
  const f = Math.max(0, Math.min(1, t)) * PATH.M;
  const i = Math.floor(f), k = f - i, i2 = Math.min(PATH.M, i + 1);
  return { x: PATH.xs[i] + (PATH.xs[i2] - PATH.xs[i]) * k, y: PATH.ys[i] + (PATH.ys[i2] - PATH.ys[i]) * k, c: PATH.curv[i] };
};
const pathD = (from: number, to: number) => {
  const a = Math.round(from * PATH.M), b = Math.round(to * PATH.M);
  let d = '';
  for (let i = a; i <= b; i += 2) d += (i === a ? 'M' : 'L') + PATH.xs[i].toFixed(1) + ' ' + PATH.ys[i].toFixed(1);
  return d;
};

const T_PLACED = 0.08, T_PACKED = 0.3, T_ALMOST = 0.62, T_HOME = 0.93;
const STOPS = [
  { t: T_PLACED, label: 'Order placed', sub: '9:12 AM', state: 'done' },
  { t: T_PACKED, label: 'Packed & dispatched', sub: '11:40 AM', state: 'done' },
  { t: T_ALMOST, label: 'Almost there', sub: '~ 2:55 PM', state: 'next' },
] as const;

export default function Track() {
  const { width } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const order = useStore((s) => s.order);
  const { m } = useLocalSearchParams<{ m?: string }>(); // ?m=car|rider|truck previews a vehicle
  const method = (m === 'car' || m === 'rider' || m === 'truck' ? m : order?.method) ?? 'truck';
  const V = VEHICLE[method];
  const sx = W / 394;
  const RH = 700 * sx;
  const mapTop = insets.top + 40;

  const T0 = T_PACKED + 0.01;
  const prog = useSharedValue(T0);
  const speed = useSharedValue(0);
  const heading = useSharedValue(-Math.PI / 2);
  const brake = useSharedValue(0);
  const pulse = useSharedValue(0);
  const [eta, setEta] = React.useState(V.eta);
  const [done, setDone] = React.useState(T0);
  const [arrived, setArrived] = React.useState(false);

  React.useEffect(() => { pulse.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }), -1, false)); }, []);

  // drive: accelerate to a cruise speed that drops in bends; gentle stop at the door
  const CRUISE = (T_HOME - T0) / (52 * V.eta / 18); // ≈ 52 s door to door for the truck; car and bike are quicker
  useFrameCallback((f) => {
    const dt = Math.min(0.05, (f.timeSincePreviousFrame ?? 16) / 1000);
    const t = prog.get();
    if (t >= T_HOME) { speed.set(0); return; }
    const ahead = sample(t + 0.02);
    const bend = Math.min(1, ahead.c / 0.9);
    const remain = T_HOME - t;
    let target = CRUISE * (1 - 0.55 * bend);
    target = Math.min(target, Math.max(CRUISE * 0.08, remain * 1.6)); // ease into the stop
    const v = speed.get();
    const acc = target > v ? 0.9 : 2.4; // brakes bite harder than the engine pulls
    const nv = v + (target - v) * Math.min(1, acc * dt * 2);
    brake.set(brake.get() + ((nv < v - CRUISE * 0.002 ? 1 : 0) - brake.get()) * Math.min(1, dt * 6));
    speed.set(nv);
    const nt = Math.min(T_HOME, t + nv * dt);
    prog.set(nt);
    // heading from a short look-ahead, smoothed so the van doesn't twitch
    const p = sample(nt), q = sample(nt + 0.012);
    const want = Math.atan2(q.y - p.y, q.x - p.x);
    let dh = want - heading.get();
    while (dh > Math.PI) dh -= 2 * Math.PI;
    while (dh < -Math.PI) dh += 2 * Math.PI;
    heading.set(heading.get() + dh * Math.min(1, dt * 7));
  });

  useAnimatedReaction(() => Math.round(prog.get() * 200), (v, p) => {
    if (v === p) return;
    const t = v / 200;
    scheduleOnRN(setDone, t);
    scheduleOnRN(setEta, Math.max(0, Math.round(V.eta * (T_HOME - t) / (T_HOME - T0))));
    if (t >= T_HOME - 0.002) scheduleOnRN(setArrived, true);
  });
  React.useEffect(() => { if (arrived) { haptic.success(); actions.toast('Yousef has arrived at your door'); } }, [arrived]);

  const van = useAnimatedStyle(() => {
    const p = sample(prog.get());
    const h = heading.get();
    // shift from the centre line into the right-hand lane (right of the direction of travel)
    const lane = method === 'rider' ? LANE * 0.8 : LANE;
    const x = p.x - Math.sin(h) * lane, y = p.y + Math.cos(h) * lane;
    const sway = Math.sin(prog.get() * 900) * 0.15 * (speed.get() / CRUISE);
    return {
      transform: [
        { translateX: x * sx - 32 + sway },
        { translateY: y * sx - 92 },
        { scale: sx * V.scale },
        { rotate: `${(h * 180) / Math.PI + 90}deg` },
      ],
    };
  });
  const pulseStyle = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - pulse.get()), transform: [{ scale: 0.6 + pulse.get() * 1.2 }] }));

  const home = sample(T_HOME);
  const phase = done < T_ALMOST ? 2 : done < T_HOME - 0.002 ? 2.5 : 4;
  const statuses = [['Packed', 2], ['Picked up', 2], ['On the road', phase >= 4 ? 2 : 1], ['Delivered', phase >= 4 ? 2 : 0]] as const;
  const etaClock = (() => { const d = new Date(); d.setMinutes(d.getMinutes() + eta); return d.toTimeString().slice(0, 5); })();

  return (
    <View style={{ flex: 1, backgroundColor: N.void }}>
      <View style={{ position: 'absolute', top: mapTop, left: 0, width: W, height: RH }}>
        <Image source={IMG.city} contentFit="cover" style={{ width: W, height: RH }} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(11,11,12,0.32)' }]} />
        <Svg width={W} height={RH} viewBox="0 0 394 700" style={StyleSheet.absoluteFill}>
          <Path d={pathD(T_PLACED, T_HOME)} stroke={N.primary} strokeOpacity={0.22} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Path d={pathD(T_PLACED, Math.max(T_PLACED + 0.01, done))} stroke={N.primary} strokeOpacity={0.55} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Path d={pathD(Math.min(T_HOME - 0.005, done), T_HOME)} stroke={N.primary} strokeWidth={4.5} strokeDasharray="1 9" fill="none" strokeLinecap="round" />
        </Svg>
        {STOPS.map((s, i) => {
          const p = sample(s.t);
          const isNext = s.state === 'next' && done < s.t;
          const passed = done >= s.t;
          return (
            <React.Fragment key={s.label}>
              {isNext ? <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: p.x * sx - 26, top: p.y * sx - 26, width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,91,55,0.35)' }, pulseStyle]} /> : null}
              <Animated.View entering={ZoomIn.delay(250 + i * 160).springify()} style={[styles.stop, { left: p.x * sx - 11, top: p.y * sx - 11, backgroundColor: passed || s.state === 'done' ? N.primary : N.ember }]}>
                {passed || s.state === 'done' ? <Icon name="check" size={11} color={N.void} stroke={3} /> : <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: N.void }} />}
              </Animated.View>
              <Animated.View entering={FadeInDown.delay(400 + i * 160)} style={[styles.label, { top: p.y * sx - 12 }, p.x * sx > W * 0.55 ? { right: W - p.x * sx + 18 } : { left: p.x * sx + 18 }]}>
                <Text style={styles.labelT}>{s.label}</Text>
                <Text style={styles.labelS}>{s.sub}</Text>
              </Animated.View>
            </React.Fragment>
          );
        })}
        <View style={[styles.home, { left: home.x * sx - 20, top: home.y * sx - 20 }]}>
          <Icon name="pin" size={18} color={N.void} />
        </View>
        <View style={[styles.label, { top: home.y * sx - 14, right: W - home.x * sx + 26 }]}>
          <Text style={styles.labelT}>Your home</Text>
          <Text style={styles.labelS}>{ADDRESS.area}</Text>
        </View>
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: 64, height: 150, transformOrigin: ['50%', '61.3%', 0] } as any, van]}>
          <DeliveryVehicle method={method} brake={brake} />
        </Animated.View>
      </View>
      <LinearGradient pointerEvents="none" colors={[N.void, 'rgba(11,11,12,0.85)', 'rgba(11,11,12,0)']} locations={[0, 0.55, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 100 }} />

      {/* header */}
      <View style={{ position: 'absolute', top: insets.top + 8, left: 24, right: 24, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Press onPress={() => router.replace('/')} style={styles.glassBtn} accessibilityLabel="Back"><Icon name="left" size={20} color={N.bone} /></Press>
        <View style={styles.orderPill}><Text style={{ fontFamily: F.monoMedium, fontSize: 14, color: N.bone }}>{order?.id ?? 'ODA-2612-0471'}</Text></View>
        <Press onPress={() => actions.toast('Tracking link copied')} style={styles.glassBtn} accessibilityLabel="Share"><Icon name="share" size={18} color={N.bone} /></Press>
      </View>

      {/* ETA sheet */}
      <Animated.View entering={FadeInDown.delay(300).duration(420)} style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 14) + 8 }]}>
        <View style={styles.grab} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <View>
            <Text style={{ fontFamily: F.medium, fontSize: 14, color: N.mist }}>{arrived ? 'Delivered' : 'Arriving in'}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 56, lineHeight: 62, color: N.bone, letterSpacing: -2 }}>{arrived ? 'Here' : eta}</Text>
              {!arrived ? <Text style={{ fontFamily: F.semibold, fontSize: 24, color: N.primary }}>min</Text> : null}
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', marginBottom: 10 }}>
            <Text style={{ fontFamily: F.monoMedium, fontSize: 14, color: N.bone }}>ETA {etaClock}</Text>
            <Text style={{ fontFamily: F.medium, fontSize: 12, color: N.mist }}>Villa 14, Al Waab</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 14 }}>
          {statuses.map(([n, s]) => (
            <View key={n} style={{ flex: 1, gap: 6 }}>
              <View style={{ height: 4, borderRadius: 2, backgroundColor: s === 2 ? N.primary : s === 1 ? 'rgba(240,220,70,0.5)' : 'rgba(243,240,234,0.15)' }} />
              <Text style={{ fontFamily: F.bold, fontSize: 10, color: s ? N.bone : N.mist }}>{n}</Text>
            </View>
          ))}
        </View>
        <View style={styles.courier}>
          <View style={styles.avatar}><Text style={{ fontFamily: F.bold, fontSize: 14, color: N.void }}>YK</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 14, color: N.bone }}>Yousef K.</Text>
            <Text style={{ fontFamily: F.medium, fontSize: 12, color: N.mist }}>Your courier · {V.label}</Text>
          </View>
          <Press onPress={() => actions.toast('Message sent to Yousef')} style={styles.glassBtn} accessibilityLabel="Message courier"><Icon name="chat" size={18} color={N.bone} /></Press>
          <Press onPress={() => { haptic.light(); actions.toast('Calling Yousef…'); }} style={[styles.glassBtn, { backgroundColor: N.primary, borderWidth: 0 }]} accessibilityLabel="Call courier"><Icon name="phone" size={18} color={N.void} /></Press>
        </View>
      </Animated.View>
    </View>
  );
}

const glass = Platform.OS === 'web' ? ({ backdropFilter: 'blur(24px)' } as any) : {};
const styles = StyleSheet.create({
  glassBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(243,240,234,0.12)', borderWidth: 1, borderColor: 'rgba(243,240,234,0.14)', alignItems: 'center', justifyContent: 'center', ...glass },
  orderPill: { height: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: 'rgba(243,240,234,0.12)', borderWidth: 1, borderColor: 'rgba(243,240,234,0.14)', justifyContent: 'center', ...glass },
  stop: { position: 'absolute', width: 22, height: 22, borderRadius: 11, borderWidth: 3, borderColor: N.void, alignItems: 'center', justifyContent: 'center', zIndex: 3 },
  home: { position: 'absolute', width: 40, height: 40, borderRadius: 20, backgroundColor: N.bone, borderWidth: 3, borderColor: N.primary, alignItems: 'center', justifyContent: 'center', zIndex: 3 },
  label: { position: 'absolute', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, backgroundColor: 'rgba(243,240,234,0.14)', borderWidth: 1, borderColor: 'rgba(243,240,234,0.14)', zIndex: 3, ...glass },
  labelT: { fontFamily: F.bold, fontSize: 10, lineHeight: 13, color: N.bone },
  labelS: { fontFamily: F.medium, fontSize: 9, lineHeight: 12, color: N.mist },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: N.carbon, borderTopLeftRadius: 34, borderTopRightRadius: 34, paddingHorizontal: 24, paddingTop: 10 },
  grab: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: 'rgba(243,240,234,0.25)', marginBottom: 14 },
  courier: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 24, backgroundColor: N.graphite, marginTop: 16 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: N.oak, alignItems: 'center', justifyContent: 'center' },
});
