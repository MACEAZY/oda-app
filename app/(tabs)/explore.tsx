import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Platform, TextInput, ScrollView } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ART, IMG, PRODUCTS, Product } from '../../src/data';
import { C, T, money, PHONE_W } from '../../src/theme';
import { Chip, IconButton, Press, Studio, haptic } from '../../src/components/ui';
import { Icon } from '../../src/components/Icon';
import { actions, useStore, cartCount } from '../../src/store';
import { FrameThumb } from '../../src/components/FrameThumb';

const CATS: { label: string; id: string; match: Product['category'][] }[] = [
  { label: 'Seating', id: 'chair_boucle', match: ['Seating'] },
  { label: 'Sofas', id: 'sofa_rust', match: ['Sofas'] },
  { label: 'Lighting', id: 'lamp_travertine', match: ['Lighting'] },
  { label: 'Flowers', id: 'vase_pampas', match: ['Plants & Flowers'] },
  { label: 'Tables', id: 'table_travertine', match: ['Tables'] },
  { label: 'Ceramics', id: 'urn_sage', match: ['Ceramics'] },
  { label: 'Textiles', id: 'cushions', match: ['Textiles'] },
];
const EDITS = [
  { key: 'clay', tag: 'Edit 04', title: 'The Clay Edit', meta: '6 pieces · warm minimal', items: ['chair_boucle', 'sofa_rust', 'lamp_travertine', 'armchair_rust', 'urn_sage', 'table_travertine'] },
  { key: 'olive', tag: 'Edit 05', title: 'Olive Hour', meta: '5 pieces · soft green', items: ['sofa_olive', 'lamp_arc', 'vase_pampas', 'olive_tree', 'fig_tree'] },
  { key: 'paper', tag: 'Edit 06', title: 'Paper Moon', meta: '5 pieces · soft light', items: ['lamp_lantern', 'chair_rattan', 'pouf_jute', 'cushions', 'lamp_ceramic'] },
];
const TREND = ['chair_boucle', 'sofa_rust', 'lamp_arc', 'armchair_rust', 'table_travertine', 'vase_pampas', 'lamp_lantern', 'sofa_olive'];
const FILTERS = ['All', 'Seating', 'Lighting', 'Sofas', 'Wall art'];

export default function Explore() {
  const { width } = useWindowDimensions();
  const W = Math.min(width, PHONE_W);
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string }>();
  const saved = useStore((s) => s.saved);
  const count = useStore(cartCount);
  const [q, setQ] = React.useState('');
  const [focus, setFocus] = React.useState(false);
  const [cat, setCat] = React.useState<number | null>(null);
  const [edit, setEdit] = React.useState<number | null>(null);
  const [f, setF] = React.useState(0);
  const input = React.useRef<any>(null);
  const scroll = React.useRef<any>(null);
  const gridY = React.useRef(0);
  const refs = React.useRef<Record<string, any>>({});

  React.useEffect(() => { if (params.q) setTimeout(() => input.current?.focus(), 250); }, [params.q]);

  const searching = focus || q.length > 0;
  const results = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return Object.values(PRODUCTS).filter((p) => (p.name + ' ' + p.desc + ' ' + p.category + ' ' + p.finishes.map((x) => x.name).join(' ')).toLowerCase().includes(s));
  }, [q]);
  const suggestions = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return ['boucle', 'travertine', 'velvet sofa', 'floor lamp'];
    const words = new Set<string>();
    Object.values(PRODUCTS).forEach((p) => p.name.toLowerCase().split(' ').concat(p.desc.toLowerCase().split(/[ ,]+/)).forEach((w) => w.startsWith(s) && w.length > 2 && words.add(w)));
    return [...words].slice(0, 4);
  }, [q]);

  const colW = (W - 40 - 13) / 2;
  let grid = TREND;
  let gridTitle = 'Trending in Doha';
  if (edit !== null) { grid = EDITS[edit].items; gridTitle = EDITS[edit].title; }
  else if (cat !== null) { grid = Object.keys(PRODUCTS).filter((id) => CATS[cat].match.includes(PRODUCTS[id].category)); gridTitle = CATS[cat].label; }
  else if (f > 0) grid = TREND.filter((id) => PRODUCTS[id].category === FILTERS[f]);

  const open = (id: string) => {
    const r = refs.current[id];
    if (r && r.measureInWindow) {
      r.measureInWindow((x: number, yy: number, w: number, h: number) => {
        actions.setHeroRect({ x: x - (Platform.OS === 'web' ? Math.max(0, (width - W) / 2) : 0), y: yy, w, h });
        router.push(`/product/${id}`);
      });
    } else router.push(`/product/${id}`);
  };

  const Card = ({ id, i }: { id: string; i: number }) => {
    const p = PRODUCTS[id];
    return (
      <Animated.View entering={FadeInDown.delay(40 * (i % 6)).duration(340)} layout={LinearTransition.duration(260)} style={{ width: colW }}>
        <Press onPress={() => open(id)} scaleTo={0.98}>
          <View ref={(r) => { refs.current[id] = r; }} collapsable={false}>
            <Studio img={p.img} style={{ width: colW, height: colW * 1.15 }} />
          </View>
        </Press>
        <View style={{ position: 'absolute', right: 8, top: 8 }}>
          <IconButton name="heart" size={30} border={false} color={saved.includes(id) ? C.clay : C.ink} iconSize={15} onPress={() => { haptic.light(); actions.toggleSave(id); }} label={`Save ${p.name}`} />
        </View>
        <Press onPress={() => open(id)} scaleTo={1}>
          <Text style={[T.xxsMedium, { color: C.muted, marginTop: 10, letterSpacing: 0.6 }]}>NO. {String(i + 1).padStart(2, '0')} · {p.category.toUpperCase()}</Text>
          <Text style={T.mediumSemi} numberOfLines={1}>{p.name}</Text>
          <Text style={T.xsMedium}>{money(p.price)}</Text>
        </Press>
      </Animated.View>
    );
  };

  const Head = ({ t, a, onA }: { t: string; a?: string; onA?: () => void }) => (
    <View style={styles.sh}>
      <Text style={T.largeSemi}>{t}</Text>
      {a ? <Press onPress={onA}><Text style={[T.smallMedium, { color: C.clay }]}>{a}</Text></Press> : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      {/* header */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 12 }}>
        {!searching ? (
          <Animated.View entering={FadeIn.duration(200)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <View>
              <Text style={[T.xsMedium, { color: C.muted }]}>Al Waab, Doha · {Object.keys(PRODUCTS).length + ART.length} pieces</Text>
              <Text style={T.h4Semi}>Explore</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 4 }}>
              <View>
                <IconButton name="bag" size={40} onPress={actions.openBag} label="Open bag" />
                {count ? <View style={styles.dot}><Text style={[T.xxsSemi, { color: C.white, fontSize: 9, lineHeight: 11 }]}>{count}</Text></View> : null}
              </View>
              <View style={styles.avatar}><Text style={[T.smallSemi, { color: C.white }]}>IA</Text></View>
            </View>
          </Animated.View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: searching ? 0 : 14 }}>
          {searching ? <IconButton name="left" size={44} onPress={() => { setQ(''); setFocus(false); input.current?.blur(); }} label="Close search" /> : null}
          <View style={[styles.search, focus && { borderColor: C.ink, borderWidth: 1.5 }]}>
            <Icon name="search" size={18} color={focus ? C.ink : C.muted} />
            <TextInput
              ref={input}
              value={q}
              onChangeText={setQ}
              onFocus={() => setFocus(true)}
              onBlur={() => setTimeout(() => setFocus(false), 160)}
              placeholder="Search sofas, lamps, flowers…"
              placeholderTextColor={C.muted}
              returnKeyType="search"
              style={[T.small, { flex: 1, height: 44, color: C.ink, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}) }]}
            />
            {q ? (
              <Press onPress={() => setQ('')} style={styles.clear} accessibilityLabel="Clear search"><Icon name="close" size={12} /></Press>
            ) : !searching ? (
              <Press onPress={() => input.current?.focus()} style={styles.filter} accessibilityLabel="Filters"><Icon name="sliders" size={18} color={C.paper} /></Press>
            ) : null}
          </View>
        </View>
      </View>

      {searching ? (
        <Animated.ScrollView entering={FadeIn.duration(200)} exiting={FadeOut.duration(120)} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140, gap: 18 }}>
          {suggestions.length ? (
            <View style={styles.sugg}>
              {suggestions.map((s, i) => (
                <Press key={s} scaleTo={0.99} onPress={() => { haptic.select(); setQ(s); }} style={[styles.suggRow, i > 0 && { borderTopWidth: 1, borderColor: C.hair }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Icon name="search" size={14} color={C.muted} />
                    <Text style={T.smallMedium}>{s}</Text>
                  </View>
                  <Icon name="right" size={14} color={C.muted} />
                </Press>
              ))}
            </View>
          ) : null}
          {q ? (
            <>
              <Text style={T.largeSemi}>{results.length} {results.length === 1 ? 'result' : 'results'}</Text>
              {results.length ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 13 }}>
                  {results.map((p, i) => <Card key={p.id} id={p.id} i={i} />)}
                </View>
              ) : (
                <Text style={[T.small, { color: C.muted }]}>Nothing matches “{q}”. Try a material like boucle or travertine.</Text>
              )}
            </>
          ) : null}
        </Animated.ScrollView>
      ) : (
        <ScrollView ref={scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, gap: 22 }}>
          {/* category rail */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingHorizontal: 20 }}>
            {CATS.map((c, i) => (
              <Press key={c.label} onPress={() => { haptic.select(); setEdit(null); setCat(cat === i ? null : i); setTimeout(() => scroll.current?.scrollTo({ y: gridY.current - 20, animated: true }), 60); }} style={{ alignItems: 'center', gap: 8 }}>
                <View style={[styles.catImg, cat === i && { borderColor: C.ink }]}>
                  <Image source={PRODUCTS[c.id].img} contentFit="contain" style={{ flex: 1 }} />
                </View>
                <Text style={[T.xsMedium, { color: cat === i ? C.ink : C.muted }]}>{c.label}</Text>
              </Press>
            ))}
          </ScrollView>

          {/* edits */}
          <View style={{ gap: 12 }}>
            <Head t="The Edits" a={edit !== null ? 'Clear' : undefined} onA={() => setEdit(null)} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={276 + 12} decelerationRate="fast" contentContainerStyle={{ gap: 12, paddingHorizontal: 20 }}>
              {EDITS.map((e, i) => (
                <Press key={e.key} scaleTo={0.985} onPress={() => { haptic.select(); setCat(null); setEdit(i); setTimeout(() => scroll.current?.scrollTo({ y: gridY.current - 20, animated: true }), 60); }} style={[styles.edit, edit === i && { borderWidth: 2, borderColor: C.ink }]}>
                  {i === 0 ? (
                    <Image source={IMG.hero} contentFit="cover" style={StyleSheet.absoluteFill} />
                  ) : (
                    <>
                      <LinearGradient colors={i === 1 ? ['#E7E4D6', '#CFCDB8'] : ['#F1E6D6', '#E2CDB1']} style={StyleSheet.absoluteFill} />
                      <View style={{ position: 'absolute', right: -10, bottom: 18, width: 190, height: 150, flexDirection: 'row', alignItems: 'flex-end' }}>
                        <Image source={PRODUCTS[e.items[0]].img} contentFit="contain" style={{ width: 150, height: 110 }} />
                        <Image source={PRODUCTS[e.items[1]].img} contentFit="contain" style={{ width: 60, height: 150, marginLeft: -24 }} />
                      </View>
                    </>
                  )}
                  <LinearGradient colors={['rgba(26,20,14,0)', 'rgba(26,20,14,0.68)']} locations={[0.35, 1]} style={StyleSheet.absoluteFill} />
                  <View style={styles.tag}><Text style={[T.xxsSemi, { letterSpacing: 0.8 }]}>{e.tag.toUpperCase()}</Text></View>
                  <View style={{ position: 'absolute', left: 16, right: 16, bottom: 14, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                    <View>
                      <Text style={[T.h6Semi, { color: C.white }]}>{e.title}</Text>
                      <Text style={[T.xsMedium, { color: 'rgba(255,255,255,0.85)' }]}>{e.meta}</Text>
                    </View>
                    <View style={styles.arrow}><Icon name="right" size={16} /></View>
                  </View>
                </Press>
              ))}
            </ScrollView>
          </View>

          {/* doors */}
          <View style={{ gap: 12 }}>
            <Head t="Try before you buy" />
            <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 20 }}>
              <Press onPress={() => router.push('/frames')} scaleTo={0.98} style={styles.door}>
                <LinearGradient colors={['#F0D2AE', '#E2B88E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
                <View style={{ position: 'absolute', top: 14, left: 18, right: 18, height: 86, flexDirection: 'row', gap: 8, transform: [{ rotate: '-4deg' }] }}>
                  <View style={{ flex: 1, paddingTop: 10 }}><FrameThumb art={ART[0].img} /></View>
                  <View style={{ flex: 1 }}><FrameThumb art={ART[2].img} color="#222020" /></View>
                  <View style={{ flex: 1, paddingTop: 16 }}><FrameThumb art={ART[4].img} color="#C7A35A" /></View>
                </View>
                <DoorLabel icon="rotate" t="The Frame Rack" s={`Spin ${ART.length} prints`} />
              </Press>
              <Press onPress={() => router.push('/ar/chair_boucle')} scaleTo={0.98} style={styles.door}>
                <Studio img={PRODUCTS.chair_boucle.img} style={StyleSheet.absoluteFill} radius={0} pad={0.18} />
                <View style={styles.arPill}><Icon name="ar" size={12} /><Text style={[T.xxsSemi]}>AR</Text></View>
                <DoorLabel icon="cube" t="View in your room" s="AR · true scale" />
              </Press>
            </View>
          </View>

          {/* grid */}
          <View style={{ gap: 12 }} onLayout={(e) => { gridY.current = e.nativeEvent.layout.y; }}>
            <Head t={gridTitle} a={edit !== null || cat !== null ? 'Show all' : undefined} onA={() => { setEdit(null); setCat(null); }} />
            {edit === null && cat === null ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
                {FILTERS.map((x, i) => (
                  <Chip key={x} label={x} on={i === f} onPress={() => { haptic.select(); if (x === 'Wall art') return router.push('/frames'); setF(i); }} />
                ))}
              </ScrollView>
            ) : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 13, paddingHorizontal: 20 }}>
              {grid.map((id, i) => <Card key={id} id={id} i={i} />)}
            </View>
          </View>
        </ScrollView>
      )}
      <LinearGradient pointerEvents="none" colors={['rgba(251,250,247,0)', 'rgba(251,250,247,0.95)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 120 }} />
    </View>
  );
}

const DoorLabel = ({ icon, t, s }: { icon: any; t: string; s: string }) => (
  <View style={styles.doorLabel}>
    <View style={styles.doorIcon}><Icon name={icon} size={14} color={C.paper} /></View>
    <View style={{ flex: 1 }}>
      <Text style={T.xsSemi} numberOfLines={1}>{t}</Text>
      <Text style={[T.xxs, { color: C.muted }]}>{s}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  sh: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.clay, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', right: -3, top: -3, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: C.clay, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: C.paper },
  search: { flex: 1, height: 52, borderRadius: 26, backgroundColor: C.white, borderWidth: 1, borderColor: C.hair, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 18, paddingRight: 6 },
  filter: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  clear: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.stone, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  catImg: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.studio, padding: 9, borderWidth: 2, borderColor: 'transparent', overflow: 'hidden' },
  edit: { width: 276, height: 196, borderRadius: 24, overflow: 'hidden', backgroundColor: C.stone },
  tag: { position: 'absolute', left: 16, top: 16, backgroundColor: 'rgba(255,255,255,0.88)', paddingHorizontal: 10, height: 24, borderRadius: 12, justifyContent: 'center' },
  arrow: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  door: { flex: 1, height: 160, borderRadius: 22, overflow: 'hidden', justifyContent: 'flex-end', padding: 10 },
  doorLabel: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(251,250,247,0.94)', borderRadius: 16, padding: 8, paddingRight: 10 },
  doorIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  arPill: { position: 'absolute', right: 10, top: 10, flexDirection: 'row', gap: 4, alignItems: 'center', backgroundColor: C.white, paddingHorizontal: 8, height: 24, borderRadius: 12 },
  sugg: { backgroundColor: C.white, borderRadius: 20, borderWidth: 1, borderColor: C.hair, overflow: 'hidden' },
  suggRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, height: 46 },
});
