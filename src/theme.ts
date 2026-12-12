import { Easing } from 'react-native-reanimated';
import type { TextStyle } from 'react-native';

export const C = {
  ivory: '#F4F1EC',
  paper: '#FBFAF7',
  stone: '#E9E5DE',
  studio: '#ECE8E2',
  ink: '#1B1A17',
  muted: '#7D776D',
  hair: '#E2DCD2',
  olive: '#3F4A34',
  clay: '#B5582F',
  pin: '#D8392B',
  success: '#3F7A4B',
  live: '#4CC26A',
  white: '#FFFFFF',
};

/** Font families — Plus Jakarta Sans scale copied from Talencia Go. DM Mono only on the printed receipt. */
export const F = {
  light: 'PlusJakartaSans_300Light',
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
  mono: 'DMMono_400Regular',
  monoMedium: 'DMMono_500Medium',
};

const t = (fontFamily: string, fontSize: number, lineHeight: number, tight = false): TextStyle => ({
  fontFamily,
  fontSize,
  lineHeight,
  letterSpacing: tight ? -fontSize * 0.01 : 0,
  color: C.ink,
});

/** Typography/… styles (size/line-height, −1% tracking ≥ 20px). */
export const T = {
  display1Light: t(F.light, 64, 76, true),
  display2Light: t(F.light, 56, 66, true),
  h2Semi: t(F.semibold, 40, 50, true),
  h3Semi: t(F.semibold, 36, 46, true),
  h4Semi: t(F.semibold, 32, 44, true),
  h5Semi: t(F.semibold, 28, 40, true),
  h6Semi: t(F.semibold, 24, 32, true),
  h7Semi: t(F.semibold, 20, 30, true),
  largeSemi: t(F.semibold, 18, 28),
  mediumSemi: t(F.semibold, 16, 26),
  medium: t(F.medium, 16, 26),
  smallMedium: t(F.medium, 14, 24),
  smallSemi: t(F.semibold, 14, 24),
  small: t(F.regular, 14, 24),
  xsMedium: t(F.medium, 12, 18),
  xsSemi: t(F.semibold, 12, 18),
  xs: t(F.regular, 12, 18),
  xxs: t(F.regular, 10, 14),
  xxsMedium: t(F.medium, 10, 14),
  xxsSemi: t(F.semibold, 10, 14),
};

export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
export const EASE_SHEET = Easing.bezier(0.32, 0.72, 0, 1);

export const money = (n: number) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export const PHONE_W = 430;
