import React from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';

const P: Record<string, React.ReactNode> = {
  runway: <><Path d="M3 21h18" /><Path d="M6 21V10a6 6 0 0 1 12 0v11" /><Path d="M10 21v-5h4v5" /></>,
  grid: <><Rect x={3} y={3} width={7} height={9} rx={1} /><Rect x={14} y={3} width={7} height={5} rx={1} /><Rect x={14} y={12} width={7} height={9} rx={1} /><Rect x={3} y={16} width={7} height={5} rx={1} /></>,
  heart: <Path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
  bag: <><Path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><Path d="M3 6h18" /><Path d="M16 10a4 4 0 0 1-8 0" /></>,
  plus: <Path d="M12 5v14M5 12h14" />,
  minus: <Path d="M5 12h14" />,
  left: <Path d="m15 18-6-6 6-6" />,
  right: <Path d="m9 18 6-6-6-6" />,
  down: <Path d="m6 9 6 6 6-6" />,
  up: <Path d="m6 15 6-6 6 6" />,
  close: <Path d="M18 6 6 18M6 6l12 12" />,
  search: <><Circle cx={11} cy={11} r={7} /><Path d="m20 20-3.5-3.5" /></>,
  sliders: <Path d="M4 6h10M18 6h2M4 18h4M12 18h8M14 4v4M8 16v4" />,
  share: <Path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />,
  ar: <><Path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><Path d="m12 7 4.5 2.5v5L12 17l-4.5-2.5v-5Z" /><Path d="M7.5 9.5 12 12l4.5-2.5M12 12v5" /></>,
  cube: <><Path d="M21 8 12 3 3 8v8l9 5 9-5Z" /><Path d="m3 8 9 5 9-5M12 13v8" /></>,
  rotate: <><Path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><Path d="M21 3v5h-5" /></>,
  flip: <Path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5" />,
  trash: <Path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />,
  ruler: <><Path d="M3 17 17 3l4 4L7 21Z" /><Path d="m7 13 2 2M10 10l2 2M13 7l2 2" /></>,
  camera: <><Path d="M4 8h3l2-3h6l2 3h3v11H4Z" /><Circle cx={12} cy={13} r={3.5} /></>,
  tag: <><Path d="M3 12V4h8l10 10-8 8Z" /><Circle cx={7.5} cy={8.5} r={1.2} /></>,
  pin: <><Path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><Circle cx={12} cy={9} r={2.5} /></>,
  card: <><Rect x={3} y={6} width={18} height={13} rx={2} /><Path d="M3 10h18" /></>,
  bank: <><Path d="M3 10h18L12 4Z" /><Path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" /></>,
  cash: <><Rect x={3} y={7} width={18} height={11} rx={2} /><Circle cx={12} cy={12.5} r={2.5} /></>,
  check: <Path d="m5 12 5 5 9-10" />,
  download: <Path d="M12 3v12M7 10l5 5 5-5M5 21h14" />,
  truck: <><Path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><Circle cx={7} cy={17.5} r={1.8} /><Circle cx={17} cy={17.5} r={1.8} /></>,
  chat: <Path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />,
  phone: <Path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  phoneRotate: <><Rect x={8} y={3} width={8} height={14} rx={1.6} /><Path d="M11 14.5h2" /><Path d="M4 13a8 8 0 0 0 7 7.5M20 11a8 8 0 0 0-7-7.5" /><Path d="m9.5 19 1.5 1.5L9.5 22M14.5 2l-1.5 1.5L14.5 5" /></>,
  info: <><Circle cx={12} cy={12} r={9} /><Path d="M12 11v5M12 8h.01" /></>,
};

export type IconName = keyof typeof P;
export function Icon({ name, size = 20, color = '#1B1A17', stroke = 1.6, fill }: { name: IconName; size?: number; color?: string; stroke?: number; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill ?? 'none'} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {P[name]}
    </Svg>
  );
}
