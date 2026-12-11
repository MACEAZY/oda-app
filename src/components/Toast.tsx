import React from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { C, T } from '../theme';
import { Icon } from './Icon';

export function Toast() {
  const t = useStore((s) => s.toast);
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: insets.top + 8, left: 0, right: 0, alignItems: 'center' }}>
      {t ? (
        <Animated.View key={t.id} entering={FadeInUp.duration(240)} exiting={FadeOutUp.duration(180)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.ink, paddingHorizontal: 14, height: 38, borderRadius: 19 }}>
          <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: C.success, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check" size={12} color={C.white} stroke={2.4} />
          </View>
          <Text style={[T.xsMedium, { color: C.paper }]}>{t.text}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}
