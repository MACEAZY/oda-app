export type Finish = { name: string; color: string; tint?: string };
export type Product = {
  id: string;
  name: string;
  category: 'Seating' | 'Sofas' | 'Lighting' | 'Plants & Flowers' | 'Tables' | 'Ceramics' | 'Textiles' | 'Wall art';
  price: number;
  desc: string;
  dims: { w: number; d: number; h: number };
  img: any;
  finishes: Finish[];
  model?: string; // GLB for true AR
  stock?: number;
};

const F = {
  boucle: [
    { name: 'Ivory boucle', color: '#EDE6DA' },
    { name: 'Oat', color: '#C9B79C', tint: '#C9B79C' },
    { name: 'Clay', color: '#9C5A3C', tint: '#9C5A3C' },
    { name: 'Moss', color: '#3F4A34', tint: '#56633F' },
  ],
  velvet: [
    { name: 'Original', color: '#5B6B3A' },
    { name: 'Rust', color: '#9C4A2C', tint: '#A0522D' },
    { name: 'Sand', color: '#CDBB9C', tint: '#CDBB9C' },
  ],
  stone: [
    { name: 'Honed travertine', color: '#D9C7AA' },
    { name: 'Chalk', color: '#EEE9E1', tint: '#EEE9E1' },
  ],
  natural: [{ name: 'Natural', color: '#C7A882' }],
};

export const PRODUCTS: Record<string, Product> = {
  chair_boucle: { id: 'chair_boucle', name: 'Cloud Lounge Chair', category: 'Seating', price: 1290, desc: 'Ivory boucle, solid oak legs', dims: { w: 82, d: 78, h: 74 }, img: require('../assets/products/chair_boucle.webp'), finishes: F.boucle, model: '/models/SheenChair.glb', stock: 3 },
  lamp_travertine: { id: 'lamp_travertine', name: 'Pleat Travertine Lamp', category: 'Lighting', price: 420, desc: 'Honed travertine, linen shade', dims: { w: 38, d: 38, h: 58 }, img: require('../assets/products/lamp_travertine.webp'), finishes: F.stone },
  vase_shore: { id: 'vase_shore', name: 'Shore Vase', category: 'Ceramics', price: 165, desc: 'Hand-thrown stoneware', dims: { w: 18, d: 18, h: 46 }, img: require('../assets/products/vase_shore.webp'), finishes: F.natural },
  table_walnut: { id: 'table_walnut', name: 'Spindle Side Table', category: 'Tables', price: 540, desc: 'Turned solid walnut', dims: { w: 50, d: 50, h: 58 }, img: require('../assets/products/table_walnut.webp'), finishes: F.natural },
  armchair_rust: { id: 'armchair_rust', name: 'Ember Barrel Chair', category: 'Seating', price: 1180, desc: 'Rust cotton velvet, swivel base', dims: { w: 76, d: 74, h: 72 }, img: require('../assets/products/armchair_rust.webp'), finishes: F.velvet, stock: 5 },
  urn_sage: { id: 'urn_sage', name: 'Sage Amphora', category: 'Ceramics', price: 210, desc: 'Crackle-glazed stoneware', dims: { w: 34, d: 34, h: 52 }, img: require('../assets/products/urn_sage.webp'), finishes: F.natural },
  chair_rattan: { id: 'chair_rattan', name: 'Weave Lounge Chair', category: 'Seating', price: 890, desc: 'Black rattan on ash frame', dims: { w: 70, d: 82, h: 72 }, img: require('../assets/products/chair_rattan.webp'), finishes: F.natural },
  lamp_lantern: { id: 'lamp_lantern', name: 'Paper Moon Floor Lamp', category: 'Lighting', price: 310, desc: 'Washi paper, steel tripod', dims: { w: 40, d: 40, h: 140 }, img: require('../assets/products/lamp_lantern.webp'), finishes: F.natural },
  pouf_jute: { id: 'pouf_jute', name: 'Dune Jute Pouf', category: 'Textiles', price: 185, desc: 'Hand-braided jute', dims: { w: 55, d: 55, h: 40 }, img: require('../assets/products/pouf_jute.webp'), finishes: F.natural },
  sofa_olive: { id: 'sofa_olive', name: 'Olive Curve Sofa', category: 'Sofas', price: 2650, desc: 'Olive velvet, rounded arms', dims: { w: 186, d: 92, h: 78 }, img: require('../assets/products/sofa_olive.webp'), finishes: F.velvet, model: '/models/GlamVelvetSofa.glb', stock: 2 },
  lamp_arc: { id: 'lamp_arc', name: 'Brass Arc Lamp', category: 'Lighting', price: 640, desc: 'Brushed brass, marble foot', dims: { w: 110, d: 35, h: 190 }, img: require('../assets/products/lamp_arc.webp'), finishes: F.natural },
  vase_pampas: { id: 'vase_pampas', name: 'Pampas & Glass', category: 'Plants & Flowers', price: 120, desc: 'Dried pampas, clear glass vase', dims: { w: 30, d: 30, h: 90 }, img: require('../assets/products/vase_pampas.webp'), finishes: F.natural },
  fig_tree: { id: 'fig_tree', name: 'Fiddle Leaf Fig', category: 'Plants & Flowers', price: 150, desc: 'Live plant, terracotta pot', dims: { w: 50, d: 50, h: 120 }, img: require('../assets/products/fig_tree.webp'), finishes: F.natural },
  table_travertine: { id: 'table_travertine', name: 'Stone Drum Table', category: 'Tables', price: 980, desc: 'Solid travertine, pedestal base', dims: { w: 90, d: 90, h: 38 }, img: require('../assets/products/table_travertine.webp'), finishes: F.stone },
  lamp_ceramic: { id: 'lamp_ceramic', name: 'Ribbed Ceramic Lamp', category: 'Lighting', price: 260, desc: 'Glazed ceramic, linen shade', dims: { w: 36, d: 36, h: 62 }, img: require('../assets/products/lamp_ceramic.webp'), finishes: F.natural },
  sofa_rust: { id: 'sofa_rust', name: 'Ember Velvet Sofa', category: 'Sofas', price: 3450, desc: 'Rust velvet, oak plinth base', dims: { w: 220, d: 95, h: 80 }, img: require('../assets/products/sofa_rust.webp'), finishes: F.velvet, model: '/models/GlamVelvetSofa.glb' },
  olive_tree: { id: 'olive_tree', name: 'Olive Tree', category: 'Plants & Flowers', price: 175, desc: 'Live olive, white ceramic planter', dims: { w: 45, d: 45, h: 110 }, img: require('../assets/products/olive_tree.webp'), finishes: F.natural },
  cushions: { id: 'cushions', name: 'Linen Cushion Set', category: 'Textiles', price: 140, desc: 'Two linen cushions, mustard throw', dims: { w: 50, d: 50, h: 20 }, img: require('../assets/products/cushions.webp'), finishes: F.natural },
};

export type Look = { id: string; title: string; hero: string; pieces: string[]; scale: number };
/** Runway order. hero = the piece that walks the runway; scale = visual size vs. a chair. */
export const LOOKS: Look[] = [
  { id: 'l1', title: 'Cloud Lounge', hero: 'chair_boucle', pieces: ['chair_boucle', 'lamp_travertine', 'vase_shore'], scale: 1 },
  { id: 'l2', title: 'Olive Hour', hero: 'sofa_olive', pieces: ['sofa_olive', 'lamp_arc', 'vase_pampas'], scale: 1.25 },
  { id: 'l3', title: 'Ember Room', hero: 'armchair_rust', pieces: ['armchair_rust', 'table_walnut', 'urn_sage'], scale: 1 },
  { id: 'l4', title: 'Paper Moon', hero: 'lamp_lantern', pieces: ['lamp_lantern', 'cushions', 'pouf_jute'], scale: 1.05 },
  { id: 'l5', title: 'Weave & Shade', hero: 'chair_rattan', pieces: ['chair_rattan', 'olive_tree', 'cushions'], scale: 1 },
  { id: 'l6', title: 'Velvet Dusk', hero: 'sofa_rust', pieces: ['sofa_rust', 'lamp_ceramic', 'pouf_jute'], scale: 1.25 },
  { id: 'l7', title: 'Green Corner', hero: 'fig_tree', pieces: ['fig_tree', 'urn_sage', 'table_walnut'], scale: 1.05 },
  { id: 'l8', title: 'Stone Light', hero: 'table_travertine', pieces: ['table_travertine', 'lamp_ceramic', 'vase_shore'], scale: 1.1 },
];

/** The runway queue: single pieces in walking order. scale = visual size vs. a chair. */
export const RUNWAY: { id: string; scale: number }[] = [
  { id: 'chair_boucle', scale: 1 }, { id: 'lamp_travertine', scale: 0.78 }, { id: 'sofa_olive', scale: 1.25 }, { id: 'armchair_rust', scale: 1 },
  { id: 'vase_pampas', scale: 0.9 }, { id: 'lamp_arc', scale: 1.1 }, { id: 'table_walnut', scale: 0.8 }, { id: 'chair_rattan', scale: 1 },
  { id: 'lamp_lantern', scale: 1.05 }, { id: 'sofa_rust', scale: 1.25 }, { id: 'urn_sage', scale: 0.75 }, { id: 'fig_tree', scale: 1.05 },
  { id: 'table_travertine', scale: 1.1 }, { id: 'lamp_ceramic', scale: 0.78 }, { id: 'pouf_jute', scale: 0.72 }, { id: 'olive_tree', scale: 1.02 },
  { id: 'vase_shore', scale: 0.7 }, { id: 'cushions', scale: 0.8 },
];
export const RUNWAY_CATS: { label: string; match: Product['category'][] }[] = [
  { label: 'All', match: [] },
  { label: 'Furniture', match: ['Seating', 'Sofas', 'Tables', 'Textiles'] },
  { label: 'Lighting', match: ['Lighting'] },
  { label: 'Flowers', match: ['Plants & Flowers', 'Ceramics'] },
  { label: 'Wall art', match: ['Wall art'] },
];
export const catLabel = (c: Product['category']) => (['Seating', 'Sofas', 'Tables', 'Textiles'].includes(c) ? 'Furnitures' : c === 'Plants & Flowers' ? 'Flowers' : c);

export const lookFrom = (l: Look) => Math.min(...l.pieces.map((p) => PRODUCTS[p].price));
export const lookTotal = (l: Look) => l.pieces.reduce((s, p) => s + PRODUCTS[p].price, 0);

export const EDIT_ITEMS = ['chair_boucle', 'sofa_rust', 'lamp_travertine', 'armchair_rust', 'urn_sage', 'lamp_arc', 'table_travertine', 'fig_tree', 'chair_rattan', 'vase_pampas', 'sofa_olive', 'lamp_lantern'];

export type Art = { id: string; title: string; artist: string; img: any };
export const ART: Art[] = [
  { id: 'a1', title: 'Clay & Olive', artist: 'Studio Imole', img: require('../assets/art/art_clay_olive.webp') },
  { id: 'a2', title: 'Wildflower Study', artist: 'Noor Atelier', img: require('../assets/art/art_wildflowers.webp') },
  { id: 'a3', title: 'Amalfi Afternoon', artist: 'L. Ferrante', img: require('../assets/art/art_coast.webp') },
  { id: 'a4', title: 'Oranges', artist: 'M. Haddad', img: require('../assets/art/art_oranges.webp') },
  { id: 'a5', title: 'Three Suns', artist: 'Studio Imole', img: require('../assets/art/art_circles.webp') },
  { id: 'a6', title: 'Dune Light', artist: 'Sahra Press', img: require('../assets/art/art_dunes.webp') },
  { id: 'a7', title: 'Olive Branch', artist: 'Noor Atelier', img: require('../assets/art/art_olive_branch.webp') },
  { id: 'a8', title: 'Medina Door', artist: 'Sahra Press', img: require('../assets/art/art_arch.webp') },
];
export const FRAME_FINISH = [
  { name: 'Natural oak', color: '#C9A27A', edge: '#A88158' },
  { name: 'Black', color: '#222020', edge: '#000' },
  { name: 'Brass', color: '#C7A35A', edge: '#9A7A36' },
  { name: 'Walnut', color: '#6B4630', edge: '#4D3020' },
];
export const PRINT_SIZES = [
  { name: '30 × 40', price: 160 },
  { name: '50 × 70', price: 240 },
  { name: '70 × 100', price: 360 },
];

export const IMG = {
  hero: require('../assets/img/edit_hero.webp'),
  road: require('../assets/img/road.webp'),
  truck: require('../assets/img/truck.webp'),
  hand: require('../assets/img/hand.webp'),
  boxOpen: require('../assets/img/box_open.webp'),
  boxClosed: require('../assets/img/box_closed.webp'),
};

export const DELIVERY_FEE = 45;
export const ADDRESS = { line1: 'Home · Villa 14, Al Waab Street', line2: 'Al Waab, Doha · +974 5*** 4471', area: 'Al Waab' };
