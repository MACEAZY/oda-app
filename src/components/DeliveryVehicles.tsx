import React from 'react';
import Svg, { Defs, LinearGradient, RadialGradient, Stop, Rect, Path, Ellipse, G, Circle, Text as SvgText } from 'react-native-svg';
import Animated, { SharedValue, useAnimatedProps } from 'react-native-reanimated';
import { DeliveryTruck } from './DeliveryTruck';
import type { DeliveryMethod } from '../store';

const AG = Animated.createAnimatedComponent(G);

/**
 * Top-down ODA delivery vehicles, drawn in code. All share the truck's canvas (64 × 150)
 * and pivot (32, 92) so the driving maths in the tracking screen is identical for each.
 */
export function DeliveryVehicle({ method, brake }: { method: DeliveryMethod; brake: SharedValue<number> }) {
  if (method === 'car') return <DeliveryCar brake={brake} />;
  if (method === 'rider') return <DispatchRider brake={brake} />;
  return <DeliveryTruck brake={brake} />;
}

/** Vehicle facts for the courier card and pacing. */
export const VEHICLE: Record<DeliveryMethod, { label: string; eta: number; scale: number }> = {
  truck: { label: 'ODA truck 4821', eta: 18, scale: 0.66 },
  car: { label: 'ODA car · Lexus RX 2208', eta: 14, scale: 0.66 },
  rider: { label: 'Dispatch rider · bike 316', eta: 11, scale: 0.85 },
};

function useLights(brake: SharedValue<number>) {
  const tail = useAnimatedProps(() => ({ opacity: 0.5 + 0.5 * brake.get() }));
  const glow = useAnimatedProps(() => ({ opacity: 0.12 + 0.7 * brake.get() }));
  return { tail, glow };
}

function Common() {
  return (
    <Defs>
      <LinearGradient id="vbeam" x1="0" y1="1" x2="0" y2="0">
        <Stop offset="0" stopColor="#FFF6D6" stopOpacity="0.6" />
        <Stop offset="0.6" stopColor="#FFF1C2" stopOpacity="0.12" />
        <Stop offset="1" stopColor="#FFF1C2" stopOpacity="0" />
      </LinearGradient>
      <RadialGradient id="vshadow" cx="0.5" cy="0.5" r="0.5">
        <Stop offset="0" stopColor="#000" stopOpacity="0.6" />
        <Stop offset="0.7" stopColor="#000" stopOpacity="0.28" />
        <Stop offset="1" stopColor="#000" stopOpacity="0" />
      </RadialGradient>
      <RadialGradient id="vtail" cx="0.5" cy="0.5" r="0.5">
        <Stop offset="0" stopColor="#FF3B2F" stopOpacity="0.9" />
        <Stop offset="1" stopColor="#FF3B2F" stopOpacity="0" />
      </RadialGradient>
      <LinearGradient id="carbody" x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor="#A9A69E" />
        <Stop offset="0.16" stopColor="#ECEAE4" />
        <Stop offset="0.5" stopColor="#FFFFFF" />
        <Stop offset="0.84" stopColor="#E6E3DC" />
        <Stop offset="1" stopColor="#9C9991" />
      </LinearGradient>
      <LinearGradient id="vglass" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#4A5663" />
        <Stop offset="0.5" stopColor="#141A21" />
        <Stop offset="1" stopColor="#0A0D11" />
      </LinearGradient>
      <LinearGradient id="vbox" x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor="#C9B21F" />
        <Stop offset="0.5" stopColor="#F0DC46" />
        <Stop offset="1" stopColor="#B9A31A" />
      </LinearGradient>
      <RadialGradient id="helmet" cx="0.38" cy="0.35" r="0.7">
        <Stop offset="0" stopColor="#4A4A50" />
        <Stop offset="1" stopColor="#0E0E10" />
      </RadialGradient>
    </Defs>
  );
}

/** Pearl-white SUV with the ODA roof tile. Body 30 × 64, nose at y 56. */
export function DeliveryCar({ brake }: { brake: SharedValue<number> }) {
  const { tail, glow } = useLights(brake);
  return (
    <Svg width={64} height={150} viewBox="0 0 64 150">
      <Common />
      <Path d="M21 58 L5 8 L27 9 L26 58 Z" fill="url(#vbeam)" />
      <Path d="M43 58 L59 8 L37 9 L38 58 Z" fill="url(#vbeam)" />
      <Ellipse cx={34} cy={93} rx={21} ry={40} fill="url(#vshadow)" />
      {[[16, 70], [48, 70], [16, 114], [48, 114]].map(([x, y], i) => <Rect key={i} x={x - 3.4} y={y - 6} width={6.8} height={12} rx={2.4} fill="#0B0B0B" />)}
      <Path d="M17 69 l-6 -2 l0 5 l6 1 Z" fill="#111" />
      <Path d="M47 69 l6 -2 l0 5 l-6 1 Z" fill="#111" />
      <Path d="M19 62 C19 57 23 55.5 32 55.5 C41 55.5 45 57 45 62 L46.5 120 C46.5 125 43 126.5 32 126.5 C21 126.5 17.5 125 17.5 120 Z" fill="url(#carbody)" />
      <Rect x={21} y={55} width={22} height={2} rx={1} fill="#111" />
      <Rect x={20} y={56.6} width={6} height={2.2} rx={1} fill="#FFF8DD" />
      <Rect x={38} y={56.6} width={6} height={2.2} rx={1} fill="#FFF8DD" />
      {/* windscreen, roof, rear glass */}
      <Path d="M21.5 70 Q32 66.5 42.5 70 L41 80 Q32 78.4 23 80 Z" fill="url(#vglass)" />
      <Path d="M24.5 70.8 Q28.5 69.6 31 69.7 L29.6 75.6 Q26.6 75.9 24 76.6 Z" fill="#FFFFFF" opacity={0.16} />
      <Rect x={22.5} y={81} width={19} height={28} rx={3.5} fill="#F4F2ED" stroke="#D2CFC7" strokeWidth={0.5} />
      <Rect x={26} y={88} width={12} height={12} rx={2.5} fill="#1B1A17" />
      <SvgText x={32} y={95.6} fontSize={4.4} fontWeight="700" fill="#F0DC46" textAnchor="middle">ODA</SvgText>
      <Path d="M23 110 Q32 108.6 41 110 L42 118 Q32 120 22 118 Z" fill="url(#vglass)" />
      <AG animatedProps={glow}>
        <Circle cx={21} cy={125.5} r={6} fill="url(#vtail)" />
        <Circle cx={43} cy={125.5} r={6} fill="url(#vtail)" />
      </AG>
      <AG animatedProps={tail}>
        <Rect x={18.5} y={123.4} width={5.5} height={2.4} rx={1} fill="#E0281C" />
        <Rect x={40} y={123.4} width={5.5} height={2.4} rx={1} fill="#E0281C" />
      </AG>
    </Svg>
  );
}

/** Dispatch motorbike seen from above: rider in a helmet, yellow ODA delivery box on the rack. */
export function DispatchRider({ brake }: { brake: SharedValue<number> }) {
  const { tail, glow } = useLights(brake);
  return (
    <Svg width={64} height={150} viewBox="0 0 64 150">
      <Common />
      <Path d="M29 66 L18 20 L46 20 L35 66 Z" fill="url(#vbeam)" />
      <Ellipse cx={34} cy={95} rx={13} ry={34} fill="url(#vshadow)" />
      {/* tyres */}
      <Rect x={29.5} y={64} width={5} height={15} rx={2.5} fill="#0B0B0B" />
      <Rect x={29.2} y={108} width={5.6} height={16} rx={2.8} fill="#0B0B0B" />
      {/* frame + tank */}
      <Path d="M27.5 76 Q32 72 36.5 76 L36 106 Q32 109 28 106 Z" fill="#26262B" />
      <Ellipse cx={32} cy={83} rx={4.6} ry={6.5} fill="#F0DC46" />
      <Ellipse cx={31} cy={81} rx={1.6} ry={3} fill="#FFFFFF" opacity={0.35} />
      {/* handlebar + mirrors */}
      <Rect x={20} y={74} width={24} height={2.2} rx={1.1} fill="#121214" />
      <Circle cx={19.5} cy={73} r={2.2} fill="#121214" />
      <Circle cx={44.5} cy={73} r={2.2} fill="#121214" />
      <Rect x={30} y={66} width={4} height={2.4} rx={1} fill="#FFF8DD" />
      {/* rider: arms, shoulders, helmet */}
      <Path d="M24 90 Q21 82 22 76 L24.5 76 Q24.5 82 27 88 Z" fill="#2B2F38" />
      <Path d="M40 90 Q43 82 42 76 L39.5 76 Q39.5 82 37 88 Z" fill="#2B2F38" />
      <Ellipse cx={32} cy={94} rx={10} ry={7.5} fill="#343944" />
      <Ellipse cx={32} cy={91} rx={6.2} ry={6.8} fill="url(#helmet)" />
      <Path d="M27.6 88 Q32 85 36.4 88" stroke="#F0DC46" strokeWidth={1.1} fill="none" />
      {/* delivery box */}
      <Rect x={22} y={100} width={20} height={16} rx={2.5} fill="url(#vbox)" stroke="#8C7A10" strokeWidth={0.5} />
      <Rect x={25} y={103.5} width={14} height={9} rx={1.5} fill="#1B1A17" />
      <SvgText x={32} y={109.6} fontSize={4.4} fontWeight="700" fill="#F0DC46" textAnchor="middle">ODA</SvgText>
      <AG animatedProps={glow}><Circle cx={32} cy={124} r={5} fill="url(#vtail)" /></AG>
      <AG animatedProps={tail}><Rect x={29.5} y={122.4} width={5} height={2.2} rx={1} fill="#E0281C" /></AG>
    </Svg>
  );
}
