import React from 'react';
import Svg, { Defs, LinearGradient, RadialGradient, Stop, Rect, Path, Ellipse, G, Circle, Text as SvgText } from 'react-native-svg';
import Animated, { SharedValue, useAnimatedProps } from 'react-native-reanimated';

const AG = Animated.createAnimatedComponent(G);

/**
 * A top-down ODA box truck, drawn in code. Nose points up (−y).
 * Same canvas and pivot as the old van (64 × 150, centred on x 32) so the driving maths is unchanged.
 * Cab 48–76, cargo box 78–136. `brake` 0..1 lights the tail lamps.
 */
export function DeliveryTruck({ brake }: { brake: SharedValue<number> }) {
  const tail = useAnimatedProps(() => ({ opacity: 0.5 + 0.5 * brake.get() }));
  const glow = useAnimatedProps(() => ({ opacity: 0.12 + 0.7 * brake.get() }));
  return (
    <Svg width={64} height={150} viewBox="0 0 64 150">
      <Defs>
        <LinearGradient id="tbox" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#B9B6AE" />
          <Stop offset="0.14" stopColor="#F3F1EC" />
          <Stop offset="0.5" stopColor="#FFFFFF" />
          <Stop offset="0.86" stopColor="#ECE9E3" />
          <Stop offset="1" stopColor="#A6A39B" />
        </LinearGradient>
        <LinearGradient id="tcab" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#0E0E10" />
          <Stop offset="0.2" stopColor="#2A2A2E" />
          <Stop offset="0.5" stopColor="#36363B" />
          <Stop offset="0.8" stopColor="#26262A" />
          <Stop offset="1" stopColor="#0C0C0E" />
        </LinearGradient>
        <LinearGradient id="tglass" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#4A5663" />
          <Stop offset="0.5" stopColor="#141A21" />
          <Stop offset="1" stopColor="#0A0D11" />
        </LinearGradient>
        <LinearGradient id="tbeam" x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor="#FFF6D6" stopOpacity="0.6" />
          <Stop offset="0.6" stopColor="#FFF1C2" stopOpacity="0.12" />
          <Stop offset="1" stopColor="#FFF1C2" stopOpacity="0" />
        </LinearGradient>
        <RadialGradient id="tshadow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <Stop offset="0.7" stopColor="#000" stopOpacity="0.28" />
          <Stop offset="1" stopColor="#000" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="ttail" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#FF3B2F" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#FF3B2F" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      {/* headlight beams */}
      <Path d="M20 50 L3 2 L26 3 L25 50 Z" fill="url(#tbeam)" />
      <Path d="M44 50 L61 2 L38 3 L39 50 Z" fill="url(#tbeam)" />

      {/* ground shadow */}
      <Ellipse cx={34} cy={95} rx={25} ry={50} fill="url(#tshadow)" />

      {/* wheels: single front, dual rear */}
      {[[14, 62], [50, 62]].map(([x, y], i) => <Rect key={'f' + i} x={x - 3.5} y={y - 6} width={7} height={12} rx={2.4} fill="#0D0D0D" />)}
      {[[13, 112], [51, 112], [13, 125], [51, 125]].map(([x, y], i) => <Rect key={'r' + i} x={x - 3.8} y={y - 5.5} width={7.6} height={11} rx={2.4} fill="#0D0D0D" />)}

      {/* mirrors */}
      <Path d="M16 61 l-7 -2 l0 5 l7 1 Z" fill="#1E1E20" />
      <Path d="M48 61 l7 -2 l0 5 l-7 1 Z" fill="#1E1E20" />

      {/* cab */}
      <Path d="M18 52 C18 49 22 47.5 32 47.5 C42 47.5 46 49 46 52 L47 76 L17 76 Z" fill="url(#tcab)" />
      <Rect x={20} y={47} width={24} height={2} rx={1} fill="#111" />
      <Rect x={19} y={48.6} width={6} height={2.4} rx={1.1} fill="#FFF8DD" />
      <Rect x={39} y={48.6} width={6} height={2.4} rx={1.1} fill="#FFF8DD" />
      <Path d="M20.5 56 Q32 53 43.5 56 L42.4 63 Q32 61.6 21.6 63 Z" fill="url(#tglass)" />
      <Path d="M23.5 56.8 Q28 55.6 30.6 55.7 L29.2 60.4 Q26 60.7 23 61.4 Z" fill="#FFFFFF" opacity={0.16} />
      <Rect x={21} y={65} width={22} height={9} rx={2} fill="#3A3A3F" />
      <Rect x={27} y={67} width={10} height={2} rx={1} fill="#F0DC46" opacity={0.85} />

      {/* cargo box */}
      <Rect x={14.5} y={78} width={35} height={59} rx={2.5} fill="url(#tbox)" stroke="#8F8C84" strokeWidth={0.5} />
      {[86, 94, 102, 110, 118, 126].map((y) => <Path key={y} d={`M16.5 ${y} H47.5`} stroke="#DCD9D1" strokeWidth={0.6} />)}
      <Rect x={20} y={95} width={24} height={20} rx={3} fill="#1B1A17" />
      <SvgText x={32} y={104.6} fontSize={7} fontWeight="700" fill="#F0DC46" textAnchor="middle" letterSpacing={0.6}>ODA</SvgText>
      <SvgText x={32} y={111} fontSize={2.8} fill="#F3F0EA" textAnchor="middle" letterSpacing={0.5}>HOME · DOHA</SvgText>

      {/* rear doors + tail lights */}
      <Path d="M32 132 V137" stroke="#B4B1A9" strokeWidth={0.6} />
      <AG animatedProps={glow}>
        <Circle cx={17.5} cy={137} r={6.5} fill="url(#ttail)" />
        <Circle cx={46.5} cy={137} r={6.5} fill="url(#ttail)" />
      </AG>
      <AG animatedProps={tail}>
        <Rect x={15} y={134.6} width={5} height={2.6} rx={1} fill="#E0281C" />
        <Rect x={44} y={134.6} width={5} height={2.6} rx={1} fill="#E0281C" />
      </AG>
    </Svg>
  );
}
