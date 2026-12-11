import React from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';

/** A print inside a moulded frame with a white mat. Frame colour = finish. */
export function FrameThumb({ art, color = '#C9A27A', border = 0.07, mat = 0.08, style }: { art: any; color?: string; border?: number; mat?: number; style?: any }) {
  return (
    <View style={[{ flex: 1, aspectRatio: 0.73, alignSelf: 'center', backgroundColor: color, padding: `${border * 100}%` as any, borderRadius: 2, boxShadow: '0 6px 14px rgba(40,25,10,0.25), inset 0 0 0 1px rgba(0,0,0,0.15)' } as any, style]}>
      <View style={{ flex: 1, backgroundColor: '#FBF8F2', padding: `${mat * 100}%` as any, boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.18)' } as any}>
        <Image source={art} contentFit="cover" style={{ flex: 1 }} />
      </View>
    </View>
  );
}
