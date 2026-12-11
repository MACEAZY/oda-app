import React from 'react';
import { Pressable, Text, TextProps, View, ViewStyle, StyleProp, Platform, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Asset } from 'expo-asset';
import { C, T, F, EASE_OUT, money } from '../theme';
import { Icon, IconName } from './Icon';

export const haptic = {
  light: () => Platform.OS !== 'web' && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  medium: () => Platform.OS !== 'web' && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  select: () => Platform.OS !== 'web' && Haptics.selectionAsync(),
  success: () => Platform.OS !== 'web' && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
};

export function Txt({ v = 'small', style, ...p }: TextProps & { v?: keyof typeof T }) {
  return <Text {...p} style={[T[v], style]} />;
}
export const Overline = ({ children, color = C.muted, style }: { children: React.ReactNode; color?: string; style?: any }) => (
  <Text style={[T.xxsMedium, { color, letterSpacing: 0.6, textTransform: 'uppercase' }, style]}>{children}</Text>
);

/** Pressable with press-in scale feedback (0.97, 120ms). The pressable itself carries the style. */
const APress = Animated.createAnimatedComponent(Pressable);
export function Press({ onPress, style, children, scaleTo = 0.97, disabled, hitSlop = 6, accessibilityLabel }: { onPress?: () => void; style?: StyleProp<ViewStyle>; children?: React.ReactNode; scaleTo?: number; disabled?: boolean; hitSlop?: number; accessibilityLabel?: string }) {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  return (
    <APress
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      hitSlop={hitSlop}
      onPressIn={() => s.set(withTiming(scaleTo, { duration: 110, easing: EASE_OUT }))}
      onPressOut={() => s.set(withTiming(1, { duration: 160, easing: EASE_OUT }))}
      onPress={onPress}
      style={[style, a]}
    >
      {children}
    </APress>
  );
}

export function IconButton({ name, onPress, size = 40, bg = C.white, color = C.ink, border = true, iconSize = 18, label }: { name: IconName; onPress?: () => void; size?: number; bg?: string; color?: string; border?: boolean; iconSize?: number; label?: string }) {
  return (
    <Press onPress={onPress} accessibilityLabel={label ?? name} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: border ? 1 : 0, borderColor: C.hair }}>
      <Icon name={name} size={iconSize} color={color} />
    </Press>
  );
}

export function Chip({ label, on, onPress, glass, check }: { label: string; on?: boolean; onPress?: () => void; glass?: boolean; check?: boolean }) {
  const bg = glass ? (on ? 'rgba(27,26,23,0.72)' : 'rgba(255,255,255,0.14)') : on ? C.ink : C.white;
  const fg = glass ? C.white : on ? C.paper : C.ink;
  const bc = glass ? (on ? C.white : 'rgba(255,255,255,0.28)') : on ? C.ink : C.hair;
  return (
    <Press onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 36, borderRadius: 18, backgroundColor: bg, borderWidth: 1, borderColor: bc }}>
      <Text style={[T.xsMedium, { color: fg }]}>{label}</Text>
      {check && on ? <Icon name="check" size={14} color={fg} stroke={2} /> : null}
    </Press>
  );
}

export function Swatches({ colors, value, onChange, size = 30 }: { colors: string[]; value: number; onChange: (i: number) => void; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {colors.map((c, i) => (
        <Press key={c + i} onPress={() => { haptic.select(); onChange(i); }} scaleTo={0.9} accessibilityLabel={`finish ${i + 1}`}
          style={{ width: size + 8, height: size + 8, borderRadius: size, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: i === value ? C.ink : 'transparent' }}>
          <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c, borderWidth: 1, borderColor: 'rgba(0,0,0,0.08)' }} />
        </Press>
      ))}
    </View>
  );
}

export function Qty({ value, onChange, small }: { value: number; onChange: (d: number) => void; small?: boolean }) {
  const s = small ? 26 : 30;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 4, borderRadius: 22, borderWidth: 1, borderColor: C.hair, alignSelf: 'flex-start' }}>
      <IconButton name="minus" size={s} bg={C.ivory} border={false} iconSize={14} onPress={() => { haptic.select(); onChange(-1); }} label="decrease" />
      <Text style={[T.smallSemi, { minWidth: 14, textAlign: 'center' }]}>{value}</Text>
      <IconButton name="plus" size={s} bg={C.ivory} border={false} iconSize={14} onPress={() => { haptic.select(); onChange(1); }} label="increase" />
    </View>
  );
}

export function PrimaryButton({ label, value, onPress, icon, style, dark = true, disabled }: { label: string; value?: string; onPress?: () => void; icon?: IconName; style?: StyleProp<ViewStyle>; dark?: boolean; disabled?: boolean }) {
  const fg = dark ? C.paper : C.ink;
  return (
    <Press onPress={onPress} disabled={disabled} style={[{ height: 56, borderRadius: 28, backgroundColor: dark ? C.ink : C.paper, flexDirection: 'row', alignItems: 'center', justifyContent: value ? 'space-between' : 'center', paddingHorizontal: 24, gap: 10, opacity: disabled ? 0.5 : 1 }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {icon ? <Icon name={icon} size={18} color={fg} /> : null}
        <Text style={[T.medium, { color: fg }]}>{label}</Text>
      </View>
      {value ? <Text style={[T.smallSemi, { color: fg }]}>{value}</Text> : null}
    </Press>
  );
}

/** Product cut-out staged on a soft studio backdrop with a contact shadow. */
export function Studio({ img, style, pad = 0.14, tint, radius = 18 }: { img: any; style?: StyleProp<ViewStyle>; pad?: number; tint?: string; radius?: number }) {
  return (
    <View style={[{ backgroundColor: C.studio, borderRadius: radius, overflow: 'hidden' }, style]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: '#F3F0EB', top: '58%' }]} />
      <View style={{ position: 'absolute', left: '24%', right: '24%', bottom: `${pad * 100 + 1}%` as any, height: '4%', borderRadius: 999, backgroundColor: 'rgba(40,30,20,0.13)', ...(Platform.OS === 'web' ? ({ filter: 'blur(9px)' } as any) : {}) }} />
      <View style={{ flex: 1, padding: `${pad * 100}%` as any, paddingBottom: `${pad * 100 + 4}%` as any }}>
        <TintedImage img={img} tint={tint} />
      </View>
    </View>
  );
}

/** Finish preview: on web, a colour wash blended into the cut-out so swatches change the piece live. */
export const uriOf = (img: any): string => {
  try { return Asset.fromModule(img).uri; } catch { return img?.uri ?? String(img); }
};
export function TintedImage({ img, tint, style, fit = 'contain', pos }: { img: any; tint?: string; style?: any; fit?: 'contain' | 'cover'; pos?: 'bottom' }) {
  const u = tint && Platform.OS === 'web' ? uriOf(img) : '';
  return (
    <View style={[{ flex: 1 }, style]}>
      <Image source={img} contentFit={fit} contentPosition={pos ?? 'center'} style={{ flex: 1 }} transition={200} />
      {u ? (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { maskImage: `url(${u})`, WebkitMaskImage: `url(${u})`, maskSize: 'contain', WebkitMaskSize: 'contain', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskPosition: pos === 'bottom' ? 'bottom' : 'center', WebkitMaskPosition: pos === 'bottom' ? 'bottom' : 'center', backgroundColor: tint, mixBlendMode: 'color', opacity: 0.9, transitionProperty: 'background-color', transitionDuration: '220ms' } as any]} />
      ) : null}
    </View>
  );
}

export const Price = ({ n, style }: { n: number; style?: any }) => <Text style={[T.smallSemi, style]}>{money(n)}</Text>;

export const Hair = ({ style }: { style?: any }) => <View style={[{ height: 1, backgroundColor: C.hair }, style]} />;

export { C, T, F, money };
