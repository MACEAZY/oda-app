import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import { C, T, F, money } from '../theme';
import { Press, haptic } from './ui';
import { Icon } from './Icon';
import { actions, useStore, CartLine } from '../store';

type Line = Omit<CartLine, 'qty'>;

/**
 * "Add to bag" that turns into a − n + stepper once the line is in the bag.
 * The count is read from the bag itself, so the runway, product page and bag sheet always agree.
 * `price` shows the peach price pill (product page); without it the button is compact (runway card).
 */
export function BagStepper({ line, height = 44, price, style }: { line: Line; height?: number; price?: number; style?: StyleProp<ViewStyle> }) {
  const qty = useStore((s) => s.cart.find((l) => l.key === line.key)?.qty ?? 0);
  const r = height / 2;
  const add = () => { haptic.medium(); actions.add(line); };
  const dec = () => { haptic.select(); actions.qty(line.key, -1); };
  const inc = () => { haptic.select(); actions.add(line); };

  if (qty === 0) {
    return (
      <Animated.View key="add" entering={FadeIn.duration(180)} style={[{ flex: 1 }, style]}>
        <Press onPress={add} accessibilityLabel={`Add ${line.name} to bag`} style={[styles.pill, { height, borderRadius: r, paddingLeft: price != null ? 20 : 0, paddingRight: price != null ? 6 : 0, justifyContent: price != null ? 'space-between' : 'center' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={[price != null ? T.medium : T.smallMedium, { color: C.paper }]}>Add to bag</Text>
            {price == null ? <Icon name="bag" size={18} color={C.paper} /> : null}
          </View>
          {price != null ? (
            <View style={[styles.pricePill, { height: height - 12, borderRadius: (height - 12) / 2 }]}>
              <Text style={styles.price}>{money(price)}</Text>
              <View style={[styles.arrow, { width: height - 20, height: height - 20, borderRadius: (height - 20) / 2 }]}>
                <Icon name="right" size={16} color={C.paper} />
              </View>
            </View>
          ) : null}
        </Press>
      </Animated.View>
    );
  }

  const b = height - 12;
  return (
    <Animated.View key="step" entering={FadeIn.duration(180)} exiting={FadeOut.duration(120)} style={[{ flex: 1 }, style]}>
      <View style={[styles.pill, { height, borderRadius: r, paddingHorizontal: 6, justifyContent: 'space-between' }]} accessibilityLabel={`${qty} in bag`}>
        <Press onPress={dec} accessibilityLabel={qty === 1 ? 'Remove from bag' : 'Remove one'} scaleTo={0.9} style={[styles.round, { width: b, height: b, borderRadius: b / 2, backgroundColor: 'rgba(251,250,247,0.12)' }]}>
          <Icon name={qty === 1 ? 'trash' : 'minus'} size={16} color={C.paper} />
        </Press>
        <View style={{ alignItems: 'center' }}>
          <Animated.Text key={qty} entering={ZoomIn.duration(200)} style={[styles.count, { fontSize: height > 50 ? 20 : 17 }]}>{qty}</Animated.Text>
          {height > 50 ? <Text style={[T.xxsMedium, { color: 'rgba(251,250,247,0.6)', marginTop: -2 }]}>{price != null ? `in bag · ${money(price * qty)}` : 'in bag'}</Text> : null}
        </View>
        <Press onPress={inc} accessibilityLabel="Add one more" scaleTo={0.9} style={[styles.round, { width: b, height: b, borderRadius: b / 2, backgroundColor: '#FBE3C6' }]}>
          <Icon name="plus" size={16} color={C.ink} />
        </Press>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.ink },
  pricePill: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, paddingRight: 4, backgroundColor: '#FBE3C6' },
  price: { fontFamily: F.monoMedium, fontSize: 15, color: C.ink },
  arrow: { backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  round: { alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: F.bold, color: C.paper, fontVariant: ['tabular-nums'] },
});
