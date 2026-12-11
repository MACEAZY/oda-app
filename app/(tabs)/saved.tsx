import React from 'react';
import { View, Text, ScrollView, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, LinearTransition, FadeOut } from 'react-native-reanimated';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRODUCTS } from '../../src/data';
import { C, T, money, PHONE_W } from '../../src/theme';
import { IconButton, Overline, Press, Studio, PrimaryButton, haptic } from '../../src/components/ui';
import { actions, useStore } from '../../src/store';

export default function Saved() {
  const saved = useStore((s) => s.saved);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const colW = (W - 53) / 2;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.paper }} contentContainerStyle={{ paddingTop: insets.top + 24, paddingHorizontal: 20, paddingBottom: 130 }}>
      <Overline>{saved.length} pieces</Overline>
      <Text style={T.h3Semi}>Saved</Text>
      {saved.length === 0 ? (
        <View style={{ marginTop: 60, alignItems: 'center' }}>
          <Text style={T.h7Semi}>Nothing saved yet</Text>
          <Text style={[T.small, { color: C.muted, textAlign: 'center' }]}>Tap the heart on any look or piece to keep it here.</Text>
          <PrimaryButton label="Walk the runway" style={{ marginTop: 20, alignSelf: 'stretch' }} onPress={() => router.navigate('/')} />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 13, marginTop: 16 }}>
          {saved.map((id, i) => {
            const p = PRODUCTS[id];
            return (
              <Animated.View key={id} entering={FadeInDown.delay(i * 50)} exiting={FadeOut.duration(160)} layout={LinearTransition.duration(240)} style={{ width: colW }}>
                <Press onPress={() => router.push(`/product/${id}`)} scaleTo={0.98}>
                  <Studio img={p.img} style={{ width: colW, height: colW * 1.2 }} />
                </Press>
                <View style={{ position: 'absolute', right: 8, top: 8 }}>
                  <IconButton name="heart" size={30} iconSize={15} border={false} color={C.clay} onPress={() => { haptic.light(); actions.toggleSave(id); }} label="Remove" />
                </View>
                <Text style={[T.mediumSemi, { marginTop: 8 }]} numberOfLines={1}>{p.name}</Text>
                <Text style={T.xsMedium}>{money(p.price)}</Text>
              </Animated.View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}
