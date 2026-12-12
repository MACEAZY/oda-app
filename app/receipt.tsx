import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, withSequence, Easing, FadeIn, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect, Polygon } from 'react-native-svg';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, T, F, PHONE_W, EASE_OUT } from '../src/theme';
import { Press, haptic } from '../src/components/ui';
import { Icon } from '../src/components/Icon';
import { useStore, actions } from '../src/store';

const QR = 'M0 0.5h7m5 0h1m1 0h1m3 0h1m3 0h7m-29 1h1m5 0h1m1 0h3m1 0h1m1 0h1m1 0h2m4 0h1m5 0h1m-29 1h1m1 0h3m1 0h1m1 0h2m5 0h2m5 0h1m1 0h3m1 0h1m-29 1h1m1 0h3m1 0h1m1 0h1m1 0h2m1 0h2m1 0h2m4 0h1m1 0h3m1 0h1m-29 1h1m1 0h3m1 0h1m3 0h1m1 0h2m2 0h1m2 0h2m1 0h1m1 0h3m1 0h1m-29 1h1m5 0h1m4 0h1m1 0h2m1 0h3m1 0h1m1 0h1m5 0h1m-29 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-21 1h1m1 0h2m3 0h1m2 0h1m1 0h1m-21 1h1m5 0h1m1 0h1m2 0h1m1 0h3m1 0h1m1 0h1m1 0h2m2 0h3m-28 1h1m1 0h2m1 0h1m1 0h5m2 0h2m3 0h2m2 0h2m1 0h2m-24 1h6m5 0h1m4 0h1m2 0h2m-25 1h1m2 0h1m3 0h2m2 0h2m1 0h2m2 0h1m2 0h1m2 0h2m-26 1h1m1 0h1m1 0h3m4 0h1m3 0h1m3 0h2m1 0h2m4 0h1m-29 1h1m1 0h1m1 0h2m5 0h2m1 0h3m1 0h3m1 0h3m2 0h2m-29 1h1m2 0h1m2 0h2m1 0h2m4 0h3m4 0h1m2 0h2m-22 1h1m2 0h1m1 0h1m1 0h1m1 0h1m3 0h1m3 0h1m1 0h1m1 0h1m1 0h1m-29 1h3m1 0h1m1 0h1m1 0h3m1 0h4m1 0h1m1 0h1m1 0h1m1 0h1m1 0h2m-27 1h1m2 0h1m5 0h4m1 0h7m1 0h3m1 0h3m-29 1h2m2 0h3m1 0h2m1 0h1m1 0h4m2 0h1m5 0h1m2 0h1m-29 1h1m6 0h1m1 0h2m1 0h1m2 0h2m4 0h1m2 0h1m-25 1h1m1 0h6m4 0h1m2 0h3m2 0h5m1 0h3m-21 1h3m1 0h1m1 0h2m1 0h2m1 0h1m3 0h2m-26 1h7m2 0h4m2 0h1m3 0h2m1 0h1m1 0h3m-27 1h1m5 0h1m4 0h2m2 0h2m1 0h3m3 0h1m2 0h1m-28 1h1m1 0h3m1 0h1m2 0h1m3 0h2m1 0h1m2 0h7m1 0h1m-28 1h1m1 0h3m1 0h1m3 0h2m1 0h1m1 0h1m1 0h2m1 0h2m1 0h1m1 0h2m1 0h1m-29 1h1m1 0h3m1 0h1m4 0h6m1 0h1m1 0h8m-28 1h1m5 0h1m3 0h1m1 0h1m2 0h1m6 0h5m1 0h1m-29 1h7m1 0h2m2 0h1m4 0h1m1 0h1m6 0h1';

const BARS = (() => {
  let s = 7, x = 0; const out: [number, number][] = [];
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  while (x < 196) { const w = [1, 1, 2, 3][Math.floor(r() * 4)]; out.push([x, w]); x += w + [1, 2, 2, 3][Math.floor(r() * 4)]; }
  return out;
})();

const n2 = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const M = (s: object = {}) => [{ fontFamily: F.mono, fontSize: 10, lineHeight: 15, color: C.ink }, s];

function Paper({ order }: { order: NonNullable<ReturnType<typeof useOrder>> }) {
  // layout mirrors Figma "Receipt — Printed" (54:5645): 22 side padding, 34 top, 16 between blocks
  const INK = '#141414', GREY = '#73736E';
  const Dash = () => <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(20,20,20,0.55)' }} />;
  const Row = ({ l, r, size = 11, color = INK, rColor }: { l: string; r: string; size?: number; color?: string; rColor?: string }) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
      <Text style={M({ fontSize: size, lineHeight: size + 3, color, flexShrink: 1 })} numberOfLines={1}>{l}</Text>
      <Text style={M({ fontSize: size, lineHeight: size + 3, color: rColor ?? color })}>{r}</Text>
    </View>
  );
  const stamp = (() => {
    const d = new Date();
    const mon = d.toLocaleString('en-GB', { month: 'short' }).toUpperCase();
    return `${String(d.getDate()).padStart(2, '0')} ${mon} ${String(d.getFullYear()).slice(2)} · ${d.toTimeString().slice(0, 5)}`;
  })();
  const total = order.total;
  return (
    <View style={{ paddingHorizontal: 22, paddingTop: 34, paddingBottom: 18, gap: 16 }}>
      <View style={{ gap: 10 }}>
        <Text style={{ fontFamily: F.extrabold, fontSize: 19, lineHeight: 20, color: INK }}>{'Israel Ajala\nDesign Studio'}</Text>
        <Text style={{ fontFamily: F.medium, fontSize: 11, lineHeight: 14, color: GREY }}>Product designer · Open to work</Text>
      </View>
      <View style={{ gap: 10 }}>
        <Dash />
        <Row l={`ORDER ${order.id}`} r={stamp} size={10} rColor={GREY} />
        {order.lines.map((l) => <Row key={l.key} l={`${l.name} ×${l.qty}`} r={n2(l.price * l.qty)} />)}
        <Row l="Delivery · Doha" r={n2(order.delivery)} />
        <Dash />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 2 }}>
          <Text style={M({ fontFamily: F.monoMedium, fontSize: 14, lineHeight: 18 })}>TOTAL USD</Text>
          <Text style={{ fontFamily: F.bold, fontSize: 18, lineHeight: 28, color: C.ink }}>${total % 1 ? n2(total) : total.toLocaleString('en-US')}</Text>
        </View>
        <Text style={M({ fontSize: 10, lineHeight: 13, color: GREY })}>Paid · {order.pay}</Text>
      </View>
      <View style={{ gap: 10 }}>
        <Dash />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Svg width={62} height={62} viewBox="0 0 29 29"><Path d={QR} stroke={INK} strokeWidth={1} /></Svg>
          <View style={{ gap: 3 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 11, lineHeight: 14, color: INK }}>Scan for portfolio</Text>
            <Text style={{ fontFamily: F.medium, fontSize: 10, lineHeight: 13, color: GREY }}>Contact me: +974 500 42941</Text>
            <Text style={{ fontFamily: F.medium, fontSize: 10, lineHeight: 13, color: GREY }}>ajalaisrael2015@gmail.com</Text>
          </View>
        </View>
        <Dash />
      </View>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <Text style={{ fontFamily: F.extrabold, fontSize: 16, lineHeight: 20, color: INK }}>THANK YOU</Text>
        <Text style={{ fontFamily: F.medium, fontSize: 10, lineHeight: 13, color: GREY }}>Doha, Qatar</Text>
      </View>
      <Svg width="100%" height={30} viewBox="0 0 196 30" preserveAspectRatio="none">
        {BARS.map(([x, w], i) => <Rect key={i} x={x} y={0} width={w} height={30} fill={INK} />)}
      </Svg>
    </View>
  );
}

const useOrder = () => useStore((s) => s.order);
const CURL3D = Platform.OS === 'web';

const NOISE = Platform.OS === 'web'
  ? `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.4 0 0 0 0 0.32 0 0 0 0.06 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`
  : undefined;

export default function Receipt() {
  const order = useOrder();
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const PW = W - 88;
  const [h, setH] = React.useState(0);
  const feed = useSharedValue(0); // 0→1 paper fed out of the slot
  const unfurl = useSharedValue(0); // 0 curled → 1 flat
  const tear = useSharedValue(0);
  const fall = useSharedValue(0);
  const [state, setState] = React.useState<'printing' | 'printed' | 'saving' | 'saved'>('printing');
  const paperRef = React.useRef<any>(null);
  const SLOT = insets.top + 104;
  const BAR = Math.max(insets.bottom, 16) + 84;
  const AREA = height - (SLOT + 26) - BAR - 8;
  const fit = h ? Math.min(1, (AREA - 6) / (h + 10)) : 1;

  React.useEffect(() => { if (!order) router.replace('/'); }, []);
  React.useEffect(() => {
    if (!h) return;
    // linear feed; the stepped "line by line" look is done in the style (Easing.steps isn't reliable on the UI thread)
    feed.set(withTiming(1, { duration: 2600, easing: Easing.linear }));
    const iv = setInterval(() => haptic.select(), 240);
    const t1 = setTimeout(() => {
      clearInterval(iv);
      // the curled paper relaxes and folds out flat
      unfurl.set(withSpring(1, { duration: 900, dampingRatio: 0.62 }));
      haptic.success();
      setState('printed');
    }, 2700);
    return () => { clearTimeout(t1); clearInterval(iv); };
  }, [h]);

  const steps = Math.max(1, Math.round(h / 14));
  const clip = useAnimatedStyle(() => ({ height: Math.max(0, (Math.ceil(feed.get() * steps) / steps) * (h + 10)) }));
  const paper = useAnimatedStyle(() => {
    const u = unfurl.get();
    const sway = Math.sin(feed.get() * Math.PI * 3) * (1 - u) * 0.6;
    const sc = 1 + (fit - 1) * u;
    const ty = tear.get() * 7 + fall.get() * height * 0.7;
    const rot = `${sway + fall.get() * -12}deg`;
    const s2 = sc * (1 - fall.get() * 0.4);
    // web gets a real 3D curl; native fakes it with a vertical squash (rotateX + perspective can blank the view on device)
    return CURL3D
      ? { transform: [{ perspective: 700 }, { translateY: ty }, { rotateX: `${(1 - u) * -26}deg` }, { rotate: rot }, { scale: s2 }], opacity: 1 - fall.get() * 0.95 }
      : { transform: [{ translateY: ty }, { rotate: rot }, { scaleX: s2 }, { scaleY: s2 * (0.9 + 0.1 * u) }], opacity: 1 - fall.get() * 0.95 };
  });
  const curlShade = useAnimatedStyle(() => ({ opacity: (1 - unfurl.get()) * 0.9 }));
  const tornTop = useAnimatedStyle(() => ({ opacity: tear.get() }));
  const slotTear = useAnimatedStyle(() => ({ opacity: tear.get() > 0 && fall.get() < 0.5 ? 1 : 0 }));

  const download = async () => {
    try {
      if (Platform.OS === 'web') {
        const html2canvas = (await import('html2canvas')).default;
        const node = paperRef.current as HTMLElement;
        const canvas = await html2canvas(node, { backgroundColor: '#FAF8F3', scale: 3 });
        const a = document.createElement('a');
        a.download = `Receipt-${order?.id}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
      } else {
        const { captureRef } = await import('react-native-view-shot');
        const MediaLibrary = await import('expo-media-library');
        const uri = await captureRef(paperRef, { format: 'png', quality: 1 });
        const p = await MediaLibrary.requestPermissionsAsync(true);
        if (p.granted) await MediaLibrary.saveToLibraryAsync(uri);
      }
    } catch (e) { console.warn(e); }
  };

  const save = () => {
    if (state !== 'printed') return;
    setState('saving');
    download(); // capture runs alongside the tear
    haptic.medium();
    // a short tug while the fibres give, then it drops free
    tear.set(withSequence(withTiming(0.6, { duration: 260, easing: Easing.inOut(Easing.quad) }), withTiming(1, { duration: 140, easing: EASE_OUT })));
    setTimeout(() => { haptic.light(); fall.set(withTiming(1, { duration: 760, easing: Easing.bezier(0.55, 0, 0.75, 0.3) })); }, 430);
    setTimeout(() => { setState('saved'); haptic.success(); }, 1200);
  };

  if (!order) return <View style={{ flex: 1, backgroundColor: '#161513' }} />;
  const zig = (y0: number, y1: number) => `0,${y0} ` + Array.from({ length: 31 }, (_, i) => `${((i * PW) / 30).toFixed(1)},${i % 2 ? y1 : y0}`).join(' ') + ` ${PW},${y0}`;

  return (
    <View style={{ flex: 1, backgroundColor: '#161513' }}>
      <View style={{ position: 'absolute', left: -20, top: 220, width: 440, height: 440, borderRadius: 220, backgroundColor: 'rgba(181,88,47,0.16)', ...(Platform.OS === 'web' ? ({ filter: 'blur(90px)' } as any) : {}) }} />
      <View style={{ paddingTop: insets.top + 14, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: C.success, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={13} color={C.white} stroke={2.4} /></View>
          <Text style={[T.smallMedium, { color: C.ivory }]}>Payment approved</Text>
        </View>
        <Animated.Text key={state === 'saved' ? 's' : state === 'printing' ? 'p' : 'd'} entering={FadeIn.duration(260)} style={[T.h5Semi, { color: C.paper, marginTop: 2 }]}>
          {state === 'printing' ? 'Your receipt is printing' : state === 'saved' ? 'Receipt saved' : 'Your receipt is ready'}
        </Animated.Text>
      </View>

      {/* invisible measuring copy, outside the clipped feed so it always lays out at full height */}
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: PW, opacity: 0 }} onLayout={(e) => { const v = e.nativeEvent.layout.height + 8; if (!h && v > 40) setH(v); }}>
        <Paper order={order} />
      </View>

      {/* paper fed out from under the slot; stops above the action bar */}
      <View style={{ position: 'absolute', top: SLOT + 26, left: 0, right: 0, height: AREA + (state === 'saving' || state === 'saved' ? BAR + 40 : 0), overflow: 'hidden' }} pointerEvents="none">
        <Animated.View style={[{ position: 'absolute', left: (W - PW) / 2, top: 0, width: PW, overflow: 'hidden' }, state === 'printing' ? clip : { height: h + 20 }]}>
          <Animated.View style={[{ width: PW, transformOrigin: ['50%', '0%', 0] } as any, paper]}>
            <View style={[styles.sheet, NOISE ? ({ backgroundImage: `${NOISE}, linear-gradient(90deg, rgba(0,0,0,0.035), rgba(255,255,255,0) 8%, rgba(255,255,255,0) 92%, rgba(0,0,0,0.035))` } as any) : null]}>
              <View ref={paperRef} collapsable={false} style={{ opacity: 0.93 }}>
                <Paper order={order} />
              </View>
              {/* curl shading while the strip is still rolled */}
              <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, curlShade]}>
                <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(60,45,30,0.10)', 'rgba(30,22,15,0.32)']} locations={[0, 0.55, 0.85, 1]} style={StyleSheet.absoluteFill} />
              </Animated.View>
              <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, top: -1 }, tornTop]}>
                <Svg width={PW} height={6} viewBox={`0 0 ${PW} 6`}><Polygon points={zig(6, 0)} fill="#161513" /></Svg>
              </Animated.View>
            </View>
            <Svg width={PW} height={8} viewBox={`0 0 ${PW} 8`}>
              <Polygon points={`0,0 ${PW},0 ` + Array.from({ length: 31 }, (_, i) => `${(PW - (i * PW) / 30).toFixed(1)},${i % 2 ? 7.5 : 0}`).join(' ')} fill="#FAF8F3" />
            </Svg>
          </Animated.View>
        </Animated.View>
        {/* paper shadow under the slot lip */}
        <LinearGradient colors={['rgba(0,0,0,0.45)', 'rgba(0,0,0,0)']} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 14 }} />
      </View>

      {/* printer */}
      <View style={[styles.printer, { top: SLOT }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: state === 'printing' ? '#E3A33B' : C.live }} />
          <Text style={{ fontFamily: F.mono, fontSize: 8, color: '#A8A398', letterSpacing: 1.6 }}>{state === 'printing' ? 'PRINTING' : state === 'saving' || state === 'saved' ? 'TORN' : 'PRINTED'}</Text>
        </View>
        <View style={styles.mouth} />
        <Animated.View style={[{ position: 'absolute', left: 18, right: 18, bottom: -4 }, slotTear]}>
          <Svg width={W - 76} height={5} viewBox={`0 0 ${W - 76} 5`}><Polygon points={Array.from({ length: 33 }, (_, i) => `${((i * (W - 76)) / 32).toFixed(1)},${i % 2 ? 5 : 0}`).join(' ') + ` ${W - 76},0`} fill="#FAF8F3" /></Svg>
        </Animated.View>
      </View>

      {state === 'saved' ? (
        <Animated.View entering={FadeInUp.duration(320)} style={[styles.toast, { top: SLOT + 70 }]}>
          <Icon name="check" size={14} color={C.success} stroke={2.4} />
          <Text style={T.xsMedium}>Saved · Receipt-{order.id}.png</Text>
        </Animated.View>
      ) : null}

      {/* action bar: Save = primary, Track = secondary */}
      <LinearGradient pointerEvents="none" colors={['rgba(22,21,19,0)', '#161513']} locations={[0, 0.3]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: BAR + 24 }} />
      <View style={{ position: 'absolute', left: 20, right: 20, bottom: Math.max(insets.bottom, 16) + 8, flexDirection: 'row', gap: 10 }}>
        <Press onPress={save} disabled={state !== 'printed'} style={[styles.save, state === 'printing' && { opacity: 0.45 }]} accessibilityLabel="Save receipt to device">
          <Icon name={state === 'saved' ? 'check' : 'download'} size={18} />
          <Text style={T.smallSemi}>{state === 'saved' ? 'Saved to device' : 'Save to device'}</Text>
        </Press>
        <Press onPress={() => router.replace('/track')} style={styles.track} accessibilityLabel="Track order">
          <Icon name="truck" size={18} color={C.paper} />
          <Text style={[T.smallSemi, { color: C.paper }]}>Track</Text>
        </Press>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { backgroundColor: '#FAF8F3', ...(Platform.OS === 'web' ? ({ boxShadow: '0 18px 40px rgba(0,0,0,0.45)' } as any) : {}) },
  printer: { position: 'absolute', left: 20, right: 20, height: 34, borderRadius: 12, backgroundColor: '#3B3935', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 14, paddingTop: 6, ...(Platform.OS === 'web' ? ({ backgroundImage: 'linear-gradient(180deg,#55524C,#29271F)', boxShadow: '0 8px 20px rgba(0,0,0,0.4)' } as any) : {}) },
  mouth: { position: 'absolute', left: 18, right: 18, bottom: 5, height: 5, borderRadius: 3, backgroundColor: '#050505' },
  toast: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.paper, paddingHorizontal: 14, height: 36, borderRadius: 18 },
  save: { flex: 1.5, height: 54, borderRadius: 27, backgroundColor: C.paper, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  track: { flex: 1, height: 54, borderRadius: 27, borderWidth: 1.5, borderColor: 'rgba(251,250,247,0.6)', backgroundColor: 'rgba(251,250,247,0.06)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
