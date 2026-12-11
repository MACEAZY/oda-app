import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { Icon, IconName } from './Icon';
import { Press, haptic } from './ui';
import { C, T, EASE_OUT } from '../theme';
import { actions, useStore, cartCount } from '../store';
import { router, usePathname } from 'expo-router';

const TABS: { route: string; label: string; icon: IconName }[] = [
  { route: 'index', label: 'Runway', icon: 'runway' },
  { route: 'explore', label: 'Explore', icon: 'grid' },
  { route: 'saved', label: 'Saved', icon: 'heart' },
  { route: 'bag', label: 'Bag', icon: 'bag' },
];

export function TabBar(_: any) {
  const insets = useSafeAreaInsets();
  const count = useStore(cartCount);
  const path = usePathname();
  const active = path === '/' ? 'index' : path.replace('/', '');
  const bump = useSharedValue(1);
  const prev = React.useRef(count);
  React.useEffect(() => {
    if (count > prev.current) bump.set(withSequence(withTiming(1.35, { duration: 140, easing: EASE_OUT }), withTiming(1, { duration: 220, easing: EASE_OUT })));
    prev.current = count;
  }, [count]);
  const badgeStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.get() }] }));
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.bar}>
        {TABS.map((t) => {
          const on = t.route !== 'bag' && active === t.route;
          return (
            <Press
              key={t.route}
              accessibilityLabel={t.label}
              onPress={() => {
                haptic.select();
                if (t.route === 'bag') return actions.openBag();
                router.navigate(t.route === 'index' ? '/' : (`/${t.route}` as any));
              }}
              style={[styles.item, on && { backgroundColor: C.ink }]}
            >
              <View>
                <Icon name={t.icon} size={20} color={on ? C.paper : C.ink} />
                {t.route === 'bag' && count > 0 ? (
                  <Animated.View style={[styles.badge, badgeStyle]}>
                    <Text style={[T.xxsSemi, { color: C.white, fontSize: 9, lineHeight: 11 }]}>{count}</Text>
                  </Animated.View>
                ) : null}
              </View>
              <Text style={[on ? T.xxsSemi : T.xxsMedium, { color: on ? C.paper : C.muted, marginTop: 2 }]}>{t.label}</Text>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16 },
  bar: {
    height: 64, borderRadius: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6,
    backgroundColor: 'rgba(255,255,255,0.92)', borderWidth: 1, borderColor: C.hair,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(20px)', boxShadow: '0 8px 24px rgba(26,23,18,0.08)' } as any) : { shadowColor: '#1a1712', shadowOpacity: 0.08, shadowRadius: 24, shadowOffset: { width: 0, height: 8 } }),
  },
  item: { width: 80, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', right: -7, top: -6, minWidth: 15, height: 15, borderRadius: 8, backgroundColor: C.clay, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
});
