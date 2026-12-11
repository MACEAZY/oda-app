import React from 'react';
import Svg, { Defs, LinearGradient, RadialGradient, Stop, Rect, Path, Ellipse, G, Circle, Text as SvgText } from 'react-native-svg';
import Animated, { SharedValue, useAnimatedProps } from 'react-native-reanimated';

const AG = Animated.createAnimatedComponent(G);

/**
 * A top-down ODA delivery van, drawn (no bitmap). Nose points up (−y).
 * `brake` 0..1 brightens the tail lights; headlight beams fan out ahead.
 * Canvas: 64 × 150 — body 34 × 74 centred at (32, 86); beams use the space above.
 */
export function DeliveryVan({ brake }: { brake: SharedValue<number> }) {
  const tail = useAnimatedProps(() => ({ opacity: 0.55 + 0.45 * brake.get() }));
  const glow = useAnimatedProps(() => ({ opacity: 0.15 + 0.6 * brake.get() }));
  return (
    <Svg width={64} height={150} viewBox="0 0 64 150">
      <Defs>
        <LinearGradient id="body" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#BDBAB2" />
          <Stop offset="0.18" stopColor="#F4F2EC" />
          <Stop offset="0.5" stopColor="#FFFFFF" />
          <Stop offset="0.82" stopColor="#ECE9E2" />
          <Stop offset="1" stopColor="#A9A69E" />
        </LinearGradient>
        <LinearGradient id="roof" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#E7E4DD" />
        </LinearGradient>
        <LinearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#3C4652" />
          <Stop offset="0.45" stopColor="#141A21" />
          <Stop offset="0.6" stopColor="#2A333D" />
          <Stop offset="1" stopColor="#0C1015" />
        </LinearGradient>
        <LinearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor="#FFF6D6" stopOpacity="0.55" />
          <Stop offset="0.6" stopColor="#FFF1C2" stopOpacity="0.12" />
          <Stop offset="1" stopColor="#FFF1C2" stopOpacity="0" />
        </LinearGradient>
        <RadialGradient id="shadow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <Stop offset="0.7" stopColor="#000" stopOpacity="0.25" />
          <Stop offset="1" stopColor="#000" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="tailGlow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#FF3B2F" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#FF3B2F" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      {/* headlight beams */}
      <Path d="M20 52 L4 2 L26 4 L25 52 Z" fill="url(#beam)" />
      <Path d="M44 52 L60 2 L38 4 L39 52 Z" fill="url(#beam)" />

      {/* soft ground shadow */}
      <Ellipse cx={33} cy={90} rx={24} ry={44} fill="url(#shadow)" />

      {/* wheels peeking out */}
      {[[13, 64], [47, 64], [13, 110], [47, 110]].map(([x, y], i) => (
        <Rect key={i} x={x - 3.5} y={y - 7} width={7} height={14} rx={2.5} fill="#111" />
      ))}

      {/* mirrors */}
      <Path d="M14 63 l-6 -2 l0 5 l6 1 Z" fill="#2A2A2A" />
      <Path d="M50 63 l6 -2 l0 5 l-6 1 Z" fill="#2A2A2A" />

      {/* body */}
      <Path d="M17 54 C17 50 21 48.5 32 48.5 C43 48.5 47 50 47 54 L48 118 C48 122 45 123.5 32 123.5 C19 123.5 16 122 16 118 Z" fill="url(#body)" stroke="#8F8C84" strokeWidth={0.6} />
      {/* bonnet crease + bumper */}
      <Path d="M20 51.5 Q32 49.5 44 51.5" stroke="#CFCCC5" strokeWidth={0.8} fill="none" />
      <Rect x={20} y={48.2} width={24} height={2} rx={1} fill="#2D2D2D" />
      {/* headlights */}
      <Rect x={18.5} y={50} width={6} height={2.6} rx={1.2} fill="#FFF8DD" />
      <Rect x={39.5} y={50} width={6} height={2.6} rx={1.2} fill="#FFF8DD" />
      {/* windscreen */}
      <Path d="M19.5 60 Q32 56.5 44.5 60 L43 70 Q32 68 21 70 Z" fill="url(#glass)" />
      <Path d="M23 61 Q28 59.5 31 59.6 L29 66 Q25.5 66.4 22.6 67.2 Z" fill="#FFFFFF" opacity={0.14} />
      {/* side windows */}
      <Path d="M18.4 72 L20.4 72 L20.6 84 L18.6 84 Z" fill="#1A2027" />
      <Path d="M45.6 72 L43.6 72 L43.4 84 L45.4 84 Z" fill="#1A2027" />
      {/* roof */}
      <Rect x={21} y={72} width={22} height={47} rx={3} fill="url(#roof)" stroke="#D7D4CC" strokeWidth={0.5} />
      {[80, 88, 96, 104, 112].map((y) => <Path key={y} d={`M22.5 ${y} H41.5`} stroke="#DEDBD3" strokeWidth={0.6} />)}
      {/* ODA mark on the roof */}
      <Rect x={24.5} y={88.5} width={15} height={12} rx={2.5} fill="#1B1A17" />
      <SvgText x={32} y={96.8} fontSize={5.2} fontWeight="700" fill="#F0DC46" textAnchor="middle" letterSpacing={0.4}>ODA</SvgText>
      {/* rear doors + tail lights */}
      <Path d="M32 119.5 V123" stroke="#B9B6AE" strokeWidth={0.6} />
      <AG animatedProps={glow}>
        <Circle cx={19.5} cy={123} r={6} fill="url(#tailGlow)" />
        <Circle cx={44.5} cy={123} r={6} fill="url(#tailGlow)" />
      </AG>
      <AG animatedProps={tail}>
        <Rect x={17} y={120.5} width={5} height={2.6} rx={1} fill="#E0281C" />
        <Rect x={42} y={120.5} width={5} height={2.6} rx={1} fill="#E0281C" />
      </AG>
    </Svg>
  );
}
