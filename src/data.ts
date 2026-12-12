export type Finish = { name: string; color: string; tint?: string };
export type Product = {
  id: string;
  name: string;
  category: 'Seating' | 'Sofas' | 'Lighting' | 'Plants & Flowers' | 'Tables' | 'Ceramics' | 'Textiles' | 'Mirrors' | 'Decor' | 'Wall art';
  price: number;
  desc: string;
  dims: { w: number; d: number; h: number };
  img: any;
  photo?: any; // lifestyle studio photo for the product gallery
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
  oak: [
    { name: 'Natural oak', color: '#C9A27A' },
    { name: 'Black', color: '#2A2725', tint: '#3A3633' },
  ],
  leather: [
    { name: 'Cognac', color: '#9A5A32' },
    { name: 'Espresso', color: '#4A3022', tint: '#5A3A28' },
  ],
  mohair: [
    { name: 'Fawn', color: '#A88E74' },
    { name: 'Ivory', color: '#EDE6DA', tint: '#EDE6DA' },
  ],
  linen: [
    { name: 'Sand', color: '#D8CDBA' },
    { name: 'Ivory boucle', color: '#EDE6DA', tint: '#EFEBE3' },
  ],
  clayCream: [
    { name: 'Cream', color: '#EFE6D6' },
    { name: 'Clay', color: '#B5582F', tint: '#C06A43' },
  ],
  rustOat: [
    { name: 'Rust', color: '#A44A2A' },
    { name: 'Oat', color: '#CDBB9C', tint: '#CDBB9C' },
  ],
  walnutOak: [
    { name: 'Walnut', color: '#6B4630' },
    { name: 'Natural oak', color: '#C9A27A', tint: '#C9A27A' },
  ],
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
  ottoman_boucle: { id: 'ottoman_boucle', name: 'Cloud Ottoman', category: 'Seating', price: 560, desc: 'Ivory boucle, domed top', dims: { w: 70, d: 70, h: 40 }, img: require('../assets/products/ottoman_boucle.webp'), finishes: F.boucle },
  chair_cane: { id: 'chair_cane', name: 'Riviera Cane Dining Chair', category: 'Seating', price: 420, desc: 'Natural oak, woven cane', dims: { w: 48, d: 52, h: 82 }, img: require('../assets/products/chair_cane.webp'), finishes: F.oak },
  chair_sling: { id: 'chair_sling', name: 'Saddle Sling Chair', category: 'Seating', price: 980, desc: 'Saddle leather on walnut', dims: { w: 66, d: 78, h: 76 }, img: require('../assets/products/chair_sling.webp'), finishes: F.leather },
  bench_velvet: { id: 'bench_velvet', name: 'Moss Velvet Bench', category: 'Seating', price: 740, desc: 'Channel-tufted velvet, brass legs', dims: { w: 140, d: 42, h: 46 }, img: require('../assets/products/bench_velvet.webp'), finishes: F.velvet },
  stool_rattan: { id: 'stool_rattan', name: 'Weave Bar Stool', category: 'Seating', price: 360, desc: 'Woven rattan seat, black steel', dims: { w: 40, d: 40, h: 76 }, img: require('../assets/products/stool_rattan.webp'), finishes: F.natural },
  chair_mohair: { id: 'chair_mohair', name: 'Fawn Mohair Accent Chair', category: 'Seating', price: 1450, desc: 'Shell back, mohair velvet, oak plinth', dims: { w: 78, d: 74, h: 80 }, img: require('../assets/products/chair_mohair.webp'), finishes: F.mohair, stock: 4 },
  sofa_modular: { id: 'sofa_modular', name: 'Cloud Modular Sofa', category: 'Sofas', price: 4200, desc: 'Sand linen, deep pillow cushions', dims: { w: 270, d: 105, h: 72 }, img: require('../assets/products/sofa_modular.webp'), finishes: F.linen },
  sofa_boucle: { id: 'sofa_boucle', name: 'Crescent Boucle Sofa', category: 'Sofas', price: 3850, desc: 'Ivory boucle, curved back', dims: { w: 240, d: 100, h: 74 }, img: require('../assets/products/sofa_boucle.webp'), finishes: F.boucle, stock: 3 },
  daybed_linen: { id: 'daybed_linen', name: 'Linen Daybed', category: 'Sofas', price: 2100, desc: 'Linen mattress, solid oak frame', dims: { w: 200, d: 85, h: 52 }, img: require('../assets/products/daybed_linen.webp'), finishes: F.natural },
  sofa_leather: { id: 'sofa_leather', name: 'Cognac Leather Loveseat', category: 'Sofas', price: 3200, desc: 'Aged cognac leather, turned legs', dims: { w: 160, d: 90, h: 80 }, img: require('../assets/products/sofa_leather.webp'), finishes: F.leather },
  coffee_oval: { id: 'coffee_oval', name: 'Oval Travertine Coffee Table', category: 'Tables', price: 1650, desc: 'Honed travertine, twin pillars', dims: { w: 130, d: 65, h: 36 }, img: require('../assets/products/coffee_oval.webp'), finishes: F.stone },
  dining_walnut: { id: 'dining_walnut', name: 'Round Walnut Dining Table', category: 'Tables', price: 2400, desc: 'Solid walnut, tulip base', dims: { w: 120, d: 120, h: 75 }, img: require('../assets/products/dining_walnut.webp'), finishes: F.walnutOak },
  side_marble: { id: 'side_marble', name: 'Verde Marble Side Table', category: 'Tables', price: 690, desc: 'Verde marble, column base', dims: { w: 45, d: 45, h: 55 }, img: require('../assets/products/side_marble.webp'), finishes: F.natural },
  console_rattan: { id: 'console_rattan', name: 'Weave Console', category: 'Tables', price: 1180, desc: 'Natural oak, cane doors', dims: { w: 120, d: 40, h: 80 }, img: require('../assets/products/console_rattan.webp'), finishes: F.natural },
  nesting_oak: { id: 'nesting_oak', name: 'Pebble Nesting Tables', category: 'Tables', price: 620, desc: 'Set of two, solid oak', dims: { w: 60, d: 45, h: 48 }, img: require('../assets/products/nesting_oak.webp'), finishes: F.natural },
  pendant_alabaster: { id: 'pendant_alabaster', name: 'Alabaster Globe Pendant', category: 'Lighting', price: 780, desc: 'Alabaster globe, brass rod', dims: { w: 30, d: 30, h: 55 }, img: require('../assets/products/pendant_alabaster.webp'), finishes: F.natural },
  lamp_mushroom: { id: 'lamp_mushroom', name: 'Mushroom Table Lamp', category: 'Lighting', price: 290, desc: 'Glossy glazed ceramic', dims: { w: 34, d: 34, h: 42 }, img: require('../assets/products/lamp_mushroom.webp'), finishes: F.clayCream },
  pendant_paper: { id: 'pendant_paper', name: 'Paper Cloud Pendant', category: 'Lighting', price: 240, desc: 'Washi paper, black cord', dims: { w: 80, d: 60, h: 50 }, img: require('../assets/products/pendant_paper.webp'), finishes: F.natural },
  sconce_brass: { id: 'sconce_brass', name: 'Brass Wall Sconce', category: 'Lighting', price: 330, desc: 'Brushed brass, opal globe', dims: { w: 18, d: 24, h: 28 }, img: require('../assets/products/sconce_brass.webp'), finishes: F.natural },
  floorlamp_stone: { id: 'floorlamp_stone', name: 'Column Floor Lamp', category: 'Lighting', price: 890, desc: 'Fluted travertine, linen shade', dims: { w: 45, d: 45, h: 160 }, img: require('../assets/products/floorlamp_stone.webp'), finishes: F.stone },
  orchid_stone: { id: 'orchid_stone', name: 'White Orchid', category: 'Plants & Flowers', price: 130, desc: 'Live orchid, stone pot', dims: { w: 30, d: 25, h: 60 }, img: require('../assets/products/orchid_stone.webp'), finishes: F.natural },
  bird_paradise: { id: 'bird_paradise', name: 'Bird of Paradise', category: 'Plants & Flowers', price: 210, desc: 'Live plant, ribbed terracotta', dims: { w: 60, d: 60, h: 140 }, img: require('../assets/products/bird_paradise.webp'), finishes: F.natural },
  eucalyptus_bunch: { id: 'eucalyptus_bunch', name: 'Dried Eucalyptus Bunch', category: 'Plants & Flowers', price: 85, desc: 'Eucalyptus & wheat, ceramic jug', dims: { w: 35, d: 30, h: 55 }, img: require('../assets/products/eucalyptus_bunch.webp'), finishes: F.natural },
  peony_vase: { id: 'peony_vase', name: 'Blush Peony Arrangement', category: 'Plants & Flowers', price: 160, desc: 'Fresh peonies, glass vase', dims: { w: 40, d: 40, h: 45 }, img: require('../assets/products/peony_vase.webp'), finishes: F.natural },
  monstera: { id: 'monstera', name: 'Monstera', category: 'Plants & Flowers', price: 145, desc: 'Live plant, seagrass basket', dims: { w: 70, d: 70, h: 90 }, img: require('../assets/products/monstera.webp'), finishes: F.natural },
  bowl_sculpt: { id: 'bowl_sculpt', name: 'Ripple Centre Bowl', category: 'Ceramics', price: 180, desc: 'Sculpted rim, sand glaze', dims: { w: 42, d: 42, h: 12 }, img: require('../assets/products/bowl_sculpt.webp'), finishes: F.natural },
  budvases_trio: { id: 'budvases_trio', name: 'Bud Vase Trio', category: 'Ceramics', price: 120, desc: 'Clay, sage & cream glazes', dims: { w: 30, d: 12, h: 28 }, img: require('../assets/products/budvases_trio.webp'), finishes: F.natural },
  candle_holders: { id: 'candle_holders', name: 'Travertine Candle Holders', category: 'Ceramics', price: 95, desc: 'Pair, honed travertine', dims: { w: 12, d: 12, h: 30 }, img: require('../assets/products/candle_holders.webp'), finishes: F.natural },
  floor_vase: { id: 'floor_vase', name: 'Tall Floor Vase', category: 'Ceramics', price: 340, desc: 'Ribbed charcoal ceramic, olive branches', dims: { w: 30, d: 30, h: 110 }, img: require('../assets/products/floor_vase.webp'), finishes: F.natural },
  rug_round: { id: 'rug_round', name: 'Round Wool Rug', category: 'Textiles', price: 890, desc: 'Hand-tufted wool, ⌀ 200 cm', dims: { w: 200, d: 200, h: 2 }, img: require('../assets/products/rug_round.webp'), finishes: F.natural },
  rug_jute: { id: 'rug_jute', name: 'Herringbone Jute Rug', category: 'Textiles', price: 650, desc: 'Natural jute, 200 × 300 cm', dims: { w: 300, d: 200, h: 1 }, img: require('../assets/products/rug_jute.webp'), finishes: F.natural },
  throw_mohair: { id: 'throw_mohair', name: 'Mohair Throw', category: 'Textiles', price: 210, desc: 'Brushed mohair, fringed', dims: { w: 130, d: 180, h: 1 }, img: require('../assets/products/throw_mohair.webp'), finishes: F.rustOat },
  mirror_arch: { id: 'mirror_arch', name: 'Arched Oak Mirror', category: 'Mirrors', price: 720, desc: 'Floor mirror, slim oak frame', dims: { w: 60, d: 4, h: 170 }, img: require('../assets/products/mirror_arch.webp'), finishes: F.oak },
  mirror_wave: { id: 'mirror_wave', name: 'Wave Mirror', category: 'Mirrors', price: 540, desc: 'Organic edge, brass frame', dims: { w: 70, d: 3, h: 95 }, img: require('../assets/products/mirror_wave.webp'), finishes: F.natural },
  books_stack: { id: 'books_stack', name: 'Coffee Table Book Stack', category: 'Decor', price: 110, desc: 'Three linen-bound books', dims: { w: 32, d: 26, h: 18 }, img: require('../assets/products/books_stack.webp'), finishes: F.natural },
  bookends_marble: { id: 'bookends_marble', name: 'Marble Bookends', category: 'Decor', price: 150, desc: 'Pair, white marble', dims: { w: 15, d: 8, h: 15 }, img: require('../assets/products/bookends_marble.webp'), finishes: F.natural },
};

const PHOTOS: Record<string, any> = {
  armchair_rust: require('../assets/photos/armchair_rust.webp'),
  bench_velvet: require('../assets/photos/bench_velvet.webp'),
  bird_paradise: require('../assets/photos/bird_paradise.webp'),
  bookends_marble: require('../assets/photos/bookends_marble.webp'),
  books_stack: require('../assets/photos/books_stack.webp'),
  bowl_sculpt: require('../assets/photos/bowl_sculpt.webp'),
  budvases_trio: require('../assets/photos/budvases_trio.webp'),
  candle_holders: require('../assets/photos/candle_holders.webp'),
  chair_boucle: require('../assets/photos/chair_boucle.webp'),
  chair_cane: require('../assets/photos/chair_cane.webp'),
  chair_mohair: require('../assets/photos/chair_mohair.webp'),
  chair_rattan: require('../assets/photos/chair_rattan.webp'),
  chair_sling: require('../assets/photos/chair_sling.webp'),
  coffee_oval: require('../assets/photos/coffee_oval.webp'),
  console_rattan: require('../assets/photos/console_rattan.webp'),
  cushions: require('../assets/photos/cushions.webp'),
  daybed_linen: require('../assets/photos/daybed_linen.webp'),
  dining_walnut: require('../assets/photos/dining_walnut.webp'),
  eucalyptus_bunch: require('../assets/photos/eucalyptus_bunch.webp'),
  fig_tree: require('../assets/photos/fig_tree.webp'),
  floor_vase: require('../assets/photos/floor_vase.webp'),
  floorlamp_stone: require('../assets/photos/floorlamp_stone.webp'),
  lamp_arc: require('../assets/photos/lamp_arc.webp'),
  lamp_ceramic: require('../assets/photos/lamp_ceramic.webp'),
  lamp_lantern: require('../assets/photos/lamp_lantern.webp'),
  lamp_mushroom: require('../assets/photos/lamp_mushroom.webp'),
  lamp_travertine: require('../assets/photos/lamp_travertine.webp'),
  mirror_arch: require('../assets/photos/mirror_arch.webp'),
  mirror_wave: require('../assets/photos/mirror_wave.webp'),
  monstera: require('../assets/photos/monstera.webp'),
  nesting_oak: require('../assets/photos/nesting_oak.webp'),
  olive_tree: require('../assets/photos/olive_tree.webp'),
  orchid_stone: require('../assets/photos/orchid_stone.webp'),
  ottoman_boucle: require('../assets/photos/ottoman_boucle.webp'),
  pendant_alabaster: require('../assets/photos/pendant_alabaster.webp'),
  pendant_paper: require('../assets/photos/pendant_paper.webp'),
  peony_vase: require('../assets/photos/peony_vase.webp'),
  pouf_jute: require('../assets/photos/pouf_jute.webp'),
  rug_jute: require('../assets/photos/rug_jute.webp'),
  rug_round: require('../assets/photos/rug_round.webp'),
  sconce_brass: require('../assets/photos/sconce_brass.webp'),
  side_marble: require('../assets/photos/side_marble.webp'),
  sofa_boucle: require('../assets/photos/sofa_boucle.webp'),
  sofa_leather: require('../assets/photos/sofa_leather.webp'),
  sofa_modular: require('../assets/photos/sofa_modular.webp'),
  sofa_olive: require('../assets/photos/sofa_olive.webp'),
  sofa_rust: require('../assets/photos/sofa_rust.webp'),
  stool_rattan: require('../assets/photos/stool_rattan.webp'),
  table_travertine: require('../assets/photos/table_travertine.webp'),
  table_walnut: require('../assets/photos/table_walnut.webp'),
  throw_mohair: require('../assets/photos/throw_mohair.webp'),
  urn_sage: require('../assets/photos/urn_sage.webp'),
  vase_pampas: require('../assets/photos/vase_pampas.webp'),
  vase_shore: require('../assets/photos/vase_shore.webp'),
};
Object.values(PRODUCTS).forEach((p) => { p.photo = PHOTOS[p.id]; });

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
  { id: 'chair_boucle', scale: 1 }, { id: 'lamp_travertine', scale: 0.78 }, { id: 'sofa_boucle', scale: 1.3 }, { id: 'chair_mohair', scale: 1 },
  { id: 'peony_vase', scale: 0.72 }, { id: 'floorlamp_stone', scale: 1.1 }, { id: 'coffee_oval', scale: 1.05 }, { id: 'armchair_rust', scale: 1 },
  { id: 'bird_paradise', scale: 1.1 }, { id: 'sofa_olive', scale: 1.25 }, { id: 'lamp_mushroom', scale: 0.7 }, { id: 'chair_sling', scale: 1 },
  { id: 'mirror_arch', scale: 1.15 }, { id: 'side_marble', scale: 0.8 }, { id: 'sofa_leather', scale: 1.2 }, { id: 'vase_pampas', scale: 0.9 },
  { id: 'chair_rattan', scale: 1 }, { id: 'lamp_arc', scale: 1.1 }, { id: 'dining_walnut', scale: 1.05 }, { id: 'ottoman_boucle', scale: 0.8 },
  { id: 'monstera', scale: 1 }, { id: 'sofa_rust', scale: 1.25 }, { id: 'floor_vase', scale: 0.95 }, { id: 'console_rattan', scale: 1.05 },
];
export const RUNWAY_CATS: { label: string; match: Product['category'][] }[] = [
  { label: 'All', match: [] },
  { label: 'Furniture', match: ['Seating', 'Sofas', 'Tables'] },
  { label: 'Lighting', match: ['Lighting'] },
  { label: 'Flowers', match: ['Plants & Flowers'] },
  { label: 'Decor', match: ['Ceramics', 'Mirrors', 'Decor', 'Textiles'] },
  { label: 'Wall art', match: ['Wall art'] },
];
export const catLabel = (c: Product['category']) => (['Seating', 'Sofas', 'Tables'].includes(c) ? 'Furnitures' : c === 'Plants & Flowers' ? 'Flowers' : c);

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
  { id: 'a9', title: 'Corniche at Dusk', artist: 'Sahra Press', img: require('../assets/art/art_doha_dusk.webp') },
  { id: 'a10', title: 'Dhow Sail', artist: 'M. Haddad', img: require('../assets/art/art_dhow.webp') },
  { id: 'a11', title: 'Courtyard Geometry', artist: 'Studio Imole', img: require('../assets/art/art_geometry.webp') },
  { id: 'a12', title: 'Palm Shadow', artist: 'Noor Atelier', img: require('../assets/art/art_palm_shadow.webp') },
  { id: 'a13', title: 'Lemon Branch', artist: 'Noor Atelier', img: require('../assets/art/art_lemon.webp') },
  { id: 'a14', title: 'Blue Jug', artist: 'M. Haddad', img: require('../assets/art/art_blue_jug.webp') },
  { id: 'a15', title: 'Sand Field', artist: 'Studio Imole', img: require('../assets/art/art_sand_field.webp') },
  { id: 'a16', title: 'Desert Rose', artist: 'Sahra Press', img: require('../assets/art/art_desert_rose.webp') },
  { id: 'a17', title: 'Mangrove Study', artist: 'L. Ferrante', img: require('../assets/art/art_mangrove.webp') },
  { id: 'a18', title: 'Three Arches', artist: 'Studio Imole', img: require('../assets/art/art_arches.webp') },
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
  rack: require('../assets/img/frame_rack.webp'),
  arRoom: require('../assets/img/ar_room.webp'),
  welcome: require('../assets/img/welcome.webp'),
  runway1: require('../assets/img/runway_01.webp'),
  runway2: require('../assets/img/runway_02.webp'),
  editOlive: require('../assets/img/edit_olive.webp'),
  editPaper: require('../assets/img/edit_paper.webp'),
  editStone: require('../assets/img/edit_stone.webp'),
  editMajlis: require('../assets/img/edit_majlis.webp'),
};

export const DELIVERY_FEE = 45;
export const ADDRESS = { line1: 'Home · Villa 14, Al Waab Street', line2: 'Al Waab, Doha · +974 5*** 4471', area: 'Al Waab' };
