import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMG } from '../src/data';
import { C, T, F } from '../src/theme';
import { Press, PrimaryButton, haptic } from '../src/components/ui';

// Web remembers across visits; native shows it once per app launch (no storage package needed in Expo Go).
let seenThisLaunch = false;
export const markWelcomed = () => { seenThisLaunch = true; try { if (Platform.OS === 'web') localStorage.setItem('oda.welcomed', '1'); } catch {} };
export const wasWelcomed = () => { if (seenThisLaunch) return true; try { return Platform.OS === 'web' ? localStorage.getItem('oda.welcomed') === '1' : false; } catch { return true; } };

/** First launch: a calm Doha morning room, the brand, one clear way in. */
export default function Welcome() {
  const insets = useSafeAreaInsets();
  const go = () => { haptic.medium(); markWelcomed(); router.replace('/'); };
  return (
    <View style={{ flex: 1, backgroundColor: C.ivory }}>
      <Animated.View entering={FadeIn.duration(700)} style={StyleSheet.absoluteFill}>
        <Image source={IMG.welcome} contentFit="cover" style={StyleSheet.absoluteFill} />
      </Animated.View>
      <LinearGradient colors={['rgba(251,250,247,0)', 'rgba(251,250,247,0)', 'rgba(251,250,247,0.92)', C.paper]} locations={[0, 0.42, 0.66, 0.82]} style={StyleSheet.absoluteFill} />
      <View style={{ position: 'absolute', top: insets.top + 12, left: 24, right: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <View style={[styles.dot, { width: 28, backgroundColor: C.ink }]} />
          <View style={styles.dot} /><View style={styles.dot} />
        </View>
        <Press onPress={go}><Text style={[T.smallSemi, { color: C.ink }]}>Skip</Text></Press>
      </View>
      <View style={{ position: 'absolute', left: 24, right: 24, bottom: Math.max(insets.bottom, 16) + 12 }}>
        <Animated.Text entering={FadeInDown.delay(200).duration(500)} style={[T.xsSemi, { color: C.clay, letterSpacing: 1.6 }]}>INTERIOR RUNWAY · DOHA</Animated.Text>
        <Animated.Text entering={FadeInDown.delay(280).duration(500)} style={styles.word}>ODA</Animated.Text>
        <Animated.Text entering={FadeInDown.delay(360).duration(500)} style={[T.h5Semi, { marginTop: 2 }]}>Your home, walked down the runway.</Animated.Text>
        <Animated.Text entering={FadeInDown.delay(440).duration(500)} style={[T.small, { color: C.muted, marginTop: 8 }]}>
          Swipe through pieces like a fashion runway, place them in your room with AR, and watch them roll to your door.
        </Animated.Text>
        <Animated.View entering={FadeInDown.delay(540).duration(500)}>
          <PrimaryButton style={{ marginTop: 22 }} label="Get started" onPress={go} />
          <Press onPress={go} style={{ alignItems: 'center', paddingVertical: 14 }}><Text style={T.smallSemi}>I already have an account</Text></Press>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { width: 8, height: 4, borderRadius: 2, backgroundColor: 'rgba(27,26,23,0.25)' },
  word: { fontFamily: F.bold, fontSize: 96, lineHeight: 96, color: C.ink, letterSpacing: -4, marginTop: 6 },
});
