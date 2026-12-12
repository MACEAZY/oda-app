import React from 'react';
import { View, Text, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming, withSpring, FadeIn } from 'react-native-reanimated';
import { Icon, IconName } from './Icon';
import { Press, haptic } from './ui';
import { C, T, F, EASE_OUT, PHONE_W } from '../theme';
import { actions, useStore, cartCount } from '../store';
import { router, usePathname } from 'expo-router';

const TABS: { route: string; label: string; icon: IconName }[] = [
  { route: 'index', label: 'Runway', icon: 'runway' },
  { route: 'explore', label: 'Explore', icon: 'grid' },
  { route: 'saved', label: 'Saved', icon: 'heart' },
];
const PEACH = '#FBE3C6';
const H = 62;
const BAG = 62;

/**
 * Floating ink dock + a separate bag "puck".
 * The dock's light pill slides to the active tab (spring), the active tab reveals its label.
 * The bag puck carries the live count and bumps when something is added.
 */
export function TabBar(_: any) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const count = useStore(cartCount);
  const path = usePathname();
  const active = path === '/' ? 'index' : path.replace('/', '');
  const ai = Math.max(0, TABS.findIndex((t) => t.route === active));

  const dockW = W - 32 - BAG - 10;
  const slot = (dockW - 12) / TABS.length;
  const x = useSharedValue(ai * slot);
  React.useEffect(() => { x.set(withSpring(ai * slot, { duration: 380, dampingRatio: 0.82 })); }, [ai, slot]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const bump = useSharedValue(1);
  const prev = React.useRef(count);
  React.useEffect(() => {
    if (count > prev.current) bump.set(withSequence(withTiming(1.12, { duration: 140, easing: EASE_OUT }), withSpring(1, { duration: 360, dampingRatio: 0.6 })));
    prev.current = count;
  }, [count]);
  const bagStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.get() }] }));

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={[styles.dock, { width: dockW }]}>
        <Animated.View pointerEvents="none" style={[styles.pill, { width: slot }, pill]} />
        {TABS.map((t, i) => {
          const on = i === ai;
          return (
            <Press key={t.route} accessibilityLabel={t.label} scaleTo={0.94}
              onPress={() => { if (!on) haptic.select(); router.navigate(t.route === 'index' ? '/' : (`/${t.route}` as any)); }}
              style={[styles.item, { width: slot }]}>
              <Icon name={t.icon} size={19} color={on ? C.ink : 'rgba(251,250,247,0.62)'} fill={on && t.icon === 'heart' ? C.ink : undefined} />
              {on ? <Animated.Text key={t.route} entering={FadeIn.duration(200)} style={[T.xsSemi, { color: C.ink }]}>{t.label}</Animated.Text> : null}
            </Press>
          );
        })}
      </View>

      <Animated.View style={bagStyle}>
        <Press onPress={() => { haptic.select(); actions.openBag(); }} accessibilityLabel={`Bag, ${count} items`} scaleTo={0.92} style={styles.bag}>
          <Icon name="bag" size={22} color={C.ink} />
          {count > 0 ? (
            <View style={styles.count}>
              <Text style={styles.countT}>{count}</Text>
            </View>
          ) : null}
        </Press>
      </Animated.View>
    </View>
  );
}

const lift = Platform.OS === 'web'
  ? ({ boxShadow: '0 14px 34px rgba(20,17,12,0.28), 0 2px 6px rgba(20,17,12,0.18)' } as any)
  : { shadowColor: '#14110c', shadowOpacity: 0.28, shadowRadius: 22, shadowOffset: { width: 0, height: 12 }, elevation: 10 };

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dock: { height: H, borderRadius: H / 2, backgroundColor: C.ink, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, ...lift },
  pill: { position: 'absolute', left: 6, top: 6, height: H - 12, borderRadius: (H - 12) / 2, backgroundColor: PEACH },
  item: { height: H - 12, borderRadius: (H - 12) / 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  bag: { width: BAG, height: BAG, borderRadius: BAG / 2, backgroundColor: PEACH, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(27,26,23,0.06)', ...lift },
  count: { position: 'absolute', top: 8, right: 8, minWidth: 20, height: 20, paddingHorizontal: 5, borderRadius: 10, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: PEACH },
  countT: { fontFamily: F.bold, fontSize: 10, lineHeight: 12, color: PEACH },
});
