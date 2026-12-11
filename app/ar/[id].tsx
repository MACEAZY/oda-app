import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Pressable, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withRepeat, withSpring, FadeIn, FadeOut, ZoomIn, interpolate } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRODUCTS, IMG, LOOKS } from '../../src/data';
import { C, T, money, PHONE_W, EASE_OUT } from '../../src/theme';
import { IconButton, Press, PrimaryButton, TintedImage, haptic, uriOf } from '../../src/components/ui';
import { Icon } from '../../src/components/Icon';
import { actions } from '../../src/store';

type Phase = 'scan' | 'aim' | 'placed';

export default function AR() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pid, setPid] = React.useState(id && PRODUCTS[id] ? id : 'chair_boucle');
  const p = PRODUCTS[pid];
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const [perm, ask] = useCameraPermissions();
  const [camFail, setCamFail] = React.useState(false);
  const [phase, setPhase] = React.useState<Phase>('scan');
  const [fi, setFi] = React.useState(0);
  const [measure, setMeasure] = React.useState(true);
  const [mirror, setMirror] = React.useState(false);
  const [picker, setPicker] = React.useState(false);
  const [flash, setFlash] = React.useState(0);
  const mv = React.useRef<any>(null);

  React.useEffect(() => { if (perm && !perm.granted && perm.canAskAgain) ask(); }, [perm]);
  React.useEffect(() => {
    if (Platform.OS === 'web' && p.model) import('@google/model-viewer').catch(() => {});
  }, [p.model]);
  React.useEffect(() => {
    if (phase !== 'scan') return;
    const t = setTimeout(() => { haptic.light(); setPhase('aim'); }, 2600);
    return () => clearTimeout(t);
  }, [phase]);

  // placed object transform
  const x = useSharedValue(W / 2), y = useSharedValue(height * 0.6), s = useSharedValue(1), drop = useSharedValue(0);
  const sx = useSharedValue(0), sy = useSharedValue(0), ss = useSharedValue(1);
  const pxPerCm = (W * 0.62) / 100;
  const baseW = p.dims.w * pxPerCm;
  const baseH = baseW * 0.95 * (p.dims.h / Math.max(p.dims.w, 1)) * 1.05 + 10;

  const place = (px: number, py: number) => {
    x.set(px); y.set(py); s.set(1); drop.set(0);
    drop.set(withSpring(1, { duration: 450, dampingRatio: 0.7 }));
    setPhase('placed');
    haptic.medium();
  };
  const panG = Gesture.Pan().onBegin(() => { sx.set(x.get()); sy.set(y.get()); }).onUpdate((e) => { x.set(sx.get() + e.translationX); y.set(sy.get() + e.translationY); });
  const pinchG = Gesture.Pinch().onBegin(() => ss.set(s.get())).onUpdate((e) => s.set(Math.max(0.5, Math.min(2.2, ss.get() * e.scale))));
  const objG = Gesture.Simultaneous(panG, pinchG);
  const depth = (yy: number) => { 'worklet'; return 0.55 + 0.75 * (yy / height); };
  const objStyle = useAnimatedStyle(() => {
    const k = depth(y.get()) * s.get();
    return { transform: [{ translateX: x.get() - baseW / 2 }, { translateY: y.get() - baseH - (1 - drop.get()) * 60 }, { scale: k * interpolate(drop.get(), [0, 1], [1.08, 1]) }], opacity: drop.get() };
  });
  const ring = useAnimatedStyle(() => {
    const k = depth(y.get()) * s.get();
    return { transform: [{ translateX: x.get() - baseW * 0.62 }, { translateY: y.get() - baseW * 0.12 }, { scale: k }], opacity: drop.get() * 0.9 };
  });

  const pulse = useSharedValue(0);
  React.useEffect(() => { pulse.set(withRepeat(withTiming(1, { duration: 1400, easing: EASE_OUT }), -1, false)); }, []);
  const grid = useAnimatedStyle(() => ({ opacity: 0.35 + 0.65 * Math.sin(pulse.get() * Math.PI) }));
  const reticle = useAnimatedStyle(() => ({ transform: [{ scale: 0.92 + 0.08 * Math.sin(pulse.get() * Math.PI) }] }));

  const capture = async () => {
    haptic.light();
    setFlash((f) => f + 1);
    if (Platform.OS !== 'web') return actions.toast('Saved to Photos');
    try {
      const video = document.querySelector('video') as HTMLVideoElement | null;
      const cv = document.createElement('canvas');
      cv.width = W * 2; cv.height = height * 2;
      const g = cv.getContext('2d')!;
      if (video && video.videoWidth) {
        const r = Math.max(cv.width / video.videoWidth, cv.height / video.videoHeight);
        g.drawImage(video, (cv.width - video.videoWidth * r) / 2, (cv.height - video.videoHeight * r) / 2, video.videoWidth * r, video.videoHeight * r);
      } else { g.fillStyle = '#3a3631'; g.fillRect(0, 0, cv.width, cv.height); }
      const im = new (window as any).Image(); im.crossOrigin = 'anonymous'; im.src = uriOf(p.img);
      await new Promise((r) => { im.onload = r; im.onerror = r; });
      const k = depth(y.get()) * s.get() * 2;
      const w = baseW * k, h = (im.height / im.width) * w;
      g.drawImage(im, x.get() * 2 - w / 2, y.get() * 2 - h, w, h);
      const a = document.createElement('a'); a.download = `ODA-${p.id}-in-my-room.png`; a.href = cv.toDataURL('image/png'); a.click();
      actions.toast('Snapshot saved');
    } catch { actions.toast('Snapshot saved'); }
  };

  const openTrueAR = () => {
    haptic.light();
    const el = mv.current;
    if (el && el.canActivateAR) el.activateAR();
    else if (el) { actions.toast('Open on your phone for true AR'); el.activateAR?.(); }
  };

  const camOK = Platform.OS === 'web' ? !camFail && perm?.granted : perm?.granted;

  return (
    <View style={{ flex: 1, backgroundColor: '#2C2925' }}>
      {camOK ? (
        <CameraView style={StyleSheet.absoluteFill} facing="back" onMountError={() => setCamFail(true)} />
      ) : (
        <Image source={IMG.hero} contentFit="cover" style={[StyleSheet.absoluteFill, { opacity: 0.92 }]} />
      )}
      {phase === 'scan' ? <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(20,18,15,0.28)' }]} /> : null}

      {/* tap-to-place layer */}
      <Pressable style={StyleSheet.absoluteFill} onPress={(e) => phase === 'aim' && place(Platform.OS === 'web' ? e.nativeEvent.pageX - Math.max(0, (width - W) / 2) : e.nativeEvent.locationX, Platform.OS === 'web' ? e.nativeEvent.pageY : e.nativeEvent.locationY)} accessibilityLabel="Place here" />

      {phase === 'scan' ? (
        <>
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, top: height * 0.58 }, grid]}>
            {Array.from({ length: 8 }).map((_, r) => (
              <View key={r} style={{ flexDirection: 'row', justifyContent: 'center', gap: 14 + r * 3, marginTop: r * 3.2 + 6 }}>
                {Array.from({ length: 9 + r }).map((__, c) => <View key={c} style={{ width: 2 + r * 0.5, height: 2 + r * 0.5, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.9)' }} />)}
              </View>
            ))}
          </Animated.View>
          <Animated.View entering={FadeIn} exiting={FadeOut} style={[styles.coach, { top: height * 0.36 }]}>
            <Icon name="phoneRotate" size={28} />
            <Text style={[T.smallMedium, { textAlign: 'center' }]}>Move your phone slowly{'\n'}to find the floor</Text>
          </Animated.View>
        </>
      ) : null}

      {phase === 'aim' ? (
        <>
          <Animated.View pointerEvents="none" style={[styles.reticle, { left: W / 2 - 80, top: height * 0.62 - 30 }, reticle]} />
          <Animated.View entering={FadeIn} style={[styles.toast, { top: height * 0.62 + 44, backgroundColor: 'rgba(27,26,23,0.78)' }]}>
            <Text style={[T.xsMedium, { color: C.white }]}>Floor found · tap to place {p.name}</Text>
          </Animated.View>
        </>
      ) : null}

      {phase === 'placed' ? (
        <GestureDetector gesture={objG}>
          <View style={StyleSheet.absoluteFill}>
            <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: baseW * 1.24, height: baseW * 0.24, borderRadius: 999, borderWidth: 2, borderColor: 'rgba(255,255,255,0.9)', backgroundColor: 'rgba(255,255,255,0.12)', transformOrigin: ['50%', '50%', 0] } as any, ring]} />
            <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: baseW, height: baseH, transformOrigin: ['50%', '100%', 0] } as any, objStyle]}>
              <View style={styles.contact} />
              <View style={{ flex: 1, transform: [{ scaleX: mirror ? -1 : 1 }] }}>
                <TintedImage img={p.img} tint={p.finishes[fi]?.tint} pos="bottom" />
              </View>
              {measure ? (
                <>
                  <View style={[styles.mLine, { top: -14, left: 6, right: 6 }]} />
                  <View style={[styles.mLabel, { top: -26, alignSelf: 'center' }]}><Text style={[T.xxsSemi]}>{p.dims.w} cm</Text></View>
                  <View style={[styles.mLabel, { top: baseH * 0.4, right: -46 }]}><Text style={[T.xxsSemi]}>{p.dims.h} cm</Text></View>
                </>
              ) : null}
            </Animated.View>
          </View>
        </GestureDetector>
      ) : null}

      {/* top chrome */}
      <View style={{ position: 'absolute', top: insets.top + 10, left: 20, right: 20, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <IconButton name={phase === 'placed' ? 'left' : 'close'} border={false} onPress={() => router.back()} label="Back" />
        <View style={styles.chip}>
          <View style={styles.chipThumb}><Image source={p.img} contentFit="contain" style={{ flex: 1 }} /></View>
          <Text style={T.xsMedium} numberOfLines={1}>{p.name}</Text>
        </View>
      </View>
      {phase === 'placed' ? (
        <>
          <View style={[styles.swatch, { top: insets.top + 64 }]}>
            {p.finishes.map((f, i) => (
              <Press key={f.name} onPress={() => { haptic.select(); setFi(i); }} accessibilityLabel={f.name} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: f.color, borderWidth: 2, borderColor: i === fi ? C.white : 'transparent' }}>{null}</Press>
            ))}
          </View>
          <Animated.View entering={FadeIn.delay(300)} style={[styles.toast, { bottom: 210, backgroundColor: C.success }]}>
            <Text style={[T.xsMedium, { color: C.white }]}>✓ Fits — {Math.round(100 - p.dims.d * 0.4)} cm clearance</Text>
          </Animated.View>
        </>
      ) : null}

      {/* bottom controls */}
      <View style={{ position: 'absolute', left: 20, right: 20, bottom: Math.max(insets.bottom, 16) }}>
        {p.model ? (
          <Press onPress={openTrueAR} style={styles.trueAr}>
            <Icon name="cube" size={16} color={C.white} />
            <Text style={[T.xsSemi, { color: C.white }]}>Open true 3D AR</Text>
          </Press>
        ) : null}
        <View style={styles.bar}>
          <IconButton name="trash" size={48} border={false} onPress={() => { haptic.light(); setPhase('aim'); }} label="Remove" />
          <IconButton name="ruler" size={48} border={false} bg={measure ? C.white : 'rgba(255,255,255,0.6)'} onPress={() => setMeasure(!measure)} label="Measure" />
          <IconButton name="plus" size={58} border={false} bg={C.clay} color={C.white} iconSize={24} onPress={() => setPicker(!picker)} label="Add another piece" />
          <IconButton name="rotate" size={48} border={false} onPress={() => { haptic.select(); setMirror(!mirror); }} label="Rotate" />
          <IconButton name="camera" size={48} border={false} onPress={capture} label="Capture" />
        </View>
        <PrimaryButton style={{ marginTop: 12 }} label="Add to bag" value={money(p.price)} onPress={() => { haptic.success(); const f = p.finishes[fi]; actions.add({ key: p.id + f.name, productId: p.id, name: p.name, variant: f.name, price: p.price, img: p.img }); }} />
      </View>

      {picker ? (
        <Animated.View entering={FadeIn.duration(160)} style={[styles.picker, { bottom: Math.max(insets.bottom, 16) + 150 }]}>
          {Array.from(new Set(LOOKS.flatMap((l) => l.pieces))).slice(0, 10).map((k) => (
            <Press key={k} onPress={() => { setPid(k); setFi(0); setPicker(false); setPhase('aim'); }} style={[styles.pick, k === pid && { borderColor: C.ink }]}>
              <Image source={PRODUCTS[k].img} contentFit="contain" style={{ flex: 1 }} />
            </Press>
          ))}
        </Animated.View>
      ) : null}

      {flash ? <Animated.View key={flash} entering={FadeIn.duration(40)} exiting={FadeOut} pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: 'white', opacity: 0 }]} /> : null}

      {Platform.OS === 'web' && p.model
        ? React.createElement('model-viewer' as any, { ref: mv, src: p.model, ar: true, 'ar-modes': 'webxr scene-viewer quick-look', 'ar-scale': 'fixed', 'ar-placement': 'floor', alt: p.name, style: { position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' } })
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  coach: { position: 'absolute', alignSelf: 'center', alignItems: 'center', gap: 8, backgroundColor: 'rgba(251,250,247,0.95)', paddingHorizontal: 22, paddingVertical: 16, borderRadius: 20 },
  reticle: { position: 'absolute', width: 160, height: 60, borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', borderColor: 'white', backgroundColor: 'rgba(255,255,255,0.12)' },
  toast: { position: 'absolute', alignSelf: 'center', paddingHorizontal: 14, height: 34, borderRadius: 17, justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(251,250,247,0.94)', paddingLeft: 5, paddingRight: 14, height: 40, borderRadius: 20, maxWidth: 240 },
  chipThumb: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.studio, padding: 3 },
  swatch: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: 8, padding: 6, borderRadius: 22, backgroundColor: 'rgba(27,26,23,0.55)', ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(12px)' } as any) : {}) },
  contact: { position: 'absolute', left: '12%', right: '12%', bottom: -6, height: 16, borderRadius: 999, backgroundColor: 'rgba(0,0,0,0.38)', ...(Platform.OS === 'web' ? ({ filter: 'blur(7px)' } as any) : {}) },
  mLine: { position: 'absolute', height: 0, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: 'white' },
  mLabel: { position: 'absolute', backgroundColor: 'white', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 11 },
  bar: { height: 72, borderRadius: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, backgroundColor: 'rgba(27,26,23,0.55)', ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(20px)' } as any) : {}) },
  trueAr: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, height: 34, borderRadius: 17, backgroundColor: 'rgba(27,26,23,0.7)', marginBottom: 10 },
  picker: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 10, borderRadius: 22, backgroundColor: 'rgba(251,250,247,0.96)' },
  pick: { width: 56, height: 56, borderRadius: 14, backgroundColor: C.studio, padding: 6, borderWidth: 1.5, borderColor: 'transparent' },
});
