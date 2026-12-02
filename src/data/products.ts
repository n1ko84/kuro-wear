export type GarmentCategory = 'ALL' | 'HOODIES' | 'TEES' | 'OUTERWEAR' | 'BOTTOMS' | 'SETS';
export type GarmentSize = 'XS' | 'S' | 'M' | 'L' | 'XL';
export type GarmentSilhouette =
  | 'hoodie'
  | 'tee'
  | 'varsity'
  | 'cargo'
  | 'bomber'
  | 'cardigan'
  | 'denim'
  | 'accessories';

export interface GarmentColorway {
  id: string;
  name: string;
  body: string;
  trim: string;
  accent: string;
  ink: string;
  swatch: string;
  imageUrl: string;
}

export interface Product {
  id: string;
  sku: string;
  issue: string;
  name: string;
  jpName: string;
  category: Exclude<GarmentCategory, 'ALL'>;
  silhouette: GarmentSilhouette;
  price: number;
  gsm: number;
  fabric: string;
  fit: string;
  badge?: string;
  editionSize: number;
  remaining: number;
  inStock: boolean;
  rating: number;
  sizes: Array<{ size: GarmentSize; stock: number }>;
  colorways: GarmentColorway[];
  description: string;
  details: string[];
  /** Studio e-commerce packshot URL */
  imageUrl?: string;
  /** Optional editorial on-model studio lookbook photo */
  modelImageUrl?: string;
}

export interface LookbookFrame {
  id: string;
  sceneNo: string;
  caption: string;
  title: string;
  subtitle: string;
  sfx: 'don' | 'gogo' | 'shu' | 'zuza' | 'kachi' | 'pon';
  layout: 'tall' | 'normal' | 'wide';
  featuredProductId: string;
  sceneStyle: 'shibuya-duo' | 'back-print' | 'varsity-flash' | 'crosswalk-stride';
  narrationYellow?: boolean;
  imageUrl?: string;
  secondaryImageUrl?: string;
}

export const ALL_SIZES: GarmentSize[] = ['XS', 'S', 'M', 'L', 'XL'];

export const SIZE_MEASUREMENTS_CM: Record<GarmentSize, { chest: number; length: number; shoulder: number }> = {
  XS: { chest: 58, length: 66, shoulder: 55 },
  S: { chest: 61, length: 69, shoulder: 57 },
  M: { chest: 64, length: 72, shoulder: 60 },
  L: { chest: 67, length: 75, shoulder: 63 },
  XL: { chest: 71, length: 78, shoulder: 66 },
};

export const PRODUCTS: Product[] = [
  {
    id: 'kw-001',
    sku: 'KW-01-HD520',
    issue: 'ISSUE #01',
    name: 'SHIBUYA INK 520GSM HOODIE',
    jpName: '渋谷インク・ヘビーフーディー',
    category: 'HOODIES',
    silhouette: 'hoodie',
    price: 148,
    gsm: 520,
    fabric: '100% Wakayama Loopback French Terry',
    fit: 'Boxy Drop-Shoulder / Cropped Rib',
    badge: 'SIGNATURE',
    editionSize: 250,
    remaining: 34,
    inStock: true,
    rating: 5,
    sizes: [
      { size: 'XS', stock: 4 },
      { size: 'S', stock: 8 },
      { size: 'M', stock: 12 },
      { size: 'L', stock: 7 },
      { size: 'XL', stock: 3 },
    ],
    colorways: [
      { id: 'pitch', name: 'Pitch Ink', body: '#121215', trim: '#25252b', accent: '#F2C230', ink: '#F24F13', swatch: '#121215', imageUrl: '/images/prod-hoodie.jpg' },
      { id: 'sunburst', name: 'Sunburst', body: '#F2C230', trim: '#121215', accent: '#000000', ink: '#F24F13', swatch: '#F2C230', imageUrl: '/images/prod-hoodie-sunburst.jpg' },
      { id: 'vermilion', name: 'Vermilion', body: '#F24F13', trim: '#121215', accent: '#F2C230', ink: '#000000', swatch: '#F24F13', imageUrl: '/images/prod-hoodie-vermilion.jpg' },
    ],
    description:
      'Milled at 520GSM on vintage circular knitting machines. Features a double-layer self-standing hood, zero-drawstring clean neckline, and high-density puff-ink manga impact panel across the chest.',
    details: [
      '520GSM heavyweight combed loopback cotton (pre-shrunk)',
      '3-layer puff plastisol + Ben-Day halftone screenprint',
      'Serialized woven ISSUE #01 neck label & hem seal',
      'Heavy 2x2 ribbed cuffs and waist that hold boxy structure',
    ],
    imageUrl: '/images/prod-hoodie.jpg',
    modelImageUrl: '/images/lookbook-01.jpg',
  },
  {
    id: 'kw-002',
    sku: 'KW-01-TS310',
    issue: 'ISSUE #01',
    name: 'SPEEDLINE OVERSIZED GRAPHIC TEE',
    jpName: 'スピードライン・グラフィックT',
    category: 'TEES',
    silhouette: 'tee',
    price: 68,
    gsm: 310,
    fabric: '100% Open-End Dry Hand Cotton',
    fit: 'Oversized Boxy / 2.8cm Mock Collar',
    badge: 'BESTSELLER',
    editionSize: 400,
    remaining: 78,
    inStock: true,
    rating: 5,
    sizes: [
      { size: 'XS', stock: 12 },
      { size: 'S', stock: 22 },
      { size: 'M', stock: 26 },
      { size: 'L', stock: 14 },
      { size: 'XL', stock: 4 },
    ],
    colorways: [
      { id: 'chalk', name: 'Newsprint Chalk', body: '#faf6ec', trim: '#000000', accent: '#F24F13', ink: '#F2C230', swatch: '#faf6ec', imageUrl: '/images/prod-tee.jpg' },
      { id: 'pitch', name: 'Pitch Ink', body: '#121215', trim: '#F2C230', accent: '#F24F13', ink: '#faf6ec', swatch: '#121215', imageUrl: '/images/prod-tee-pitch.jpg' },
      { id: 'tangerine', name: 'Tangerine', body: '#F2921D', trim: '#000000', accent: '#000000', ink: '#faf6ec', swatch: '#F2921D', imageUrl: '/images/prod-tee-tangerine.jpg' },
    ],
    description:
      'Cut from crisp 310GSM open-end dry-hand jersey with an extra-thick ribbed mock collar. Printed with radial shonen action speedlines and a multi-screen comic panel centerpiece.',
    details: [
      '310GSM dry-hand heavyweight jersey — zero translucency',
      'Cracked vintage plastisol print designed to patina over time',
      'Drop-shoulder boxy block with wide elbow-grazing sleeves',
      'Contrast yellow zig-zag lockstitch at side vents',
    ],
    imageUrl: '/images/prod-tee.jpg',
  },
  {
    id: 'kw-003',
    sku: 'KW-01-VJ640',
    issue: 'ISSUE #01',
    name: 'TANKŌBON WOOL VARSITY JACKET',
    jpName: '単行本・メルトンバーシティ',
    category: 'OUTERWEAR',
    silhouette: 'varsity',
    price: 295,
    gsm: 640,
    fabric: '640GSM Melton Wool + Pebbled Leather Sleeves',
    fit: 'Relaxed Cropped Stadium Cut',
    badge: 'LIMITED 100',
    editionSize: 100,
    remaining: 9,
    inStock: true,
    rating: 5,
    sizes: [
      { size: 'XS', stock: 0 },
      { size: 'S', stock: 2 },
      { size: 'M', stock: 3 },
      { size: 'L', stock: 3 },
      { size: 'XL', stock: 1 },
    ],
    colorways: [
      { id: 'ink-gold', name: 'Ink / Sunburst', body: '#111114', trim: '#F2C230', accent: '#F24F13', ink: '#faf6ec', swatch: '#111114', imageUrl: '/images/prod-varsity.jpg' },
      { id: 'red-ink', name: 'Vermilion / Ink', body: '#F24F13', trim: '#111114', accent: '#F2C230', ink: '#ffffff', swatch: '#F24F13', imageUrl: '/images/prod-varsity-vermilion.jpg' },
    ],
    description:
      'The flagship centerpiece of Drop 01. Built from dense 640GSM wool melton with matte grained sleeves, heavy chenille Japanese クロ chest patch, and quilted satin speedline interior lining.',
    details: [
      '640GSM Japanese melton wool body with quilted insulated lining',
      'Custom sunburst yellow & black heavy knit collar, cuffs, and hem',
      'Chain-stitched back manga volume stamp + chenille chest crest',
      'Custom matte-black enamel snap closures + hidden interior pocket',
    ],
    imageUrl: '/images/prod-varsity.jpg',
    modelImageUrl: '/images/lookbook-02.jpg',
  },
  {
    id: 'kw-004',
    sku: 'KW-01-CG340',
    issue: 'ISSUE #01',
    name: 'GUTTER PARACHUTE CARGO PANTS',
    jpName: 'ガター・パラシュートカーゴ',
    category: 'BOTTOMS',
    silhouette: 'cargo',
    price: 165,
    gsm: 340,
    fabric: '340GSM Ripstop Cotton-Nylon Blend',
    fit: 'Wide Architectural / Adjustable Hem',
    badge: 'NEW DROP',
    editionSize: 200,
    remaining: 41,
    inStock: true,
    rating: 4,
    sizes: [
      { size: 'XS', stock: 6 },
      { size: 'S', stock: 10 },
      { size: 'M', stock: 14 },
      { size: 'L', stock: 8 },
      { size: 'XL', stock: 3 },
    ],
    colorways: [
      { id: 'pitch', name: 'Pitch Black', body: '#131317', trim: '#F2C230', accent: '#F24F13', ink: '#2c2c33', swatch: '#131317', imageUrl: '/images/prod-cargo.jpg' },
      { id: 'graphite', name: 'Ink Ash', body: '#36363d', trim: '#F2921D', accent: '#F2C230', ink: '#141418', swatch: '#4a4c54', imageUrl: '/images/prod-cargo-graphite.jpg' },
    ],
    description:
      'Engineered with double-darted articulated knees and oversized comic-gutter bellow cargo pockets. Sunburst yellow bungee toggles cinch from full wide-leg drape to stacked taper.',
    details: [
      'Water-repellent 340GSM Japanese micro-ripstop fabric',
      'Articulated 4-dart knee volume for kinetic movement',
      '6-pocket utility layout with contrast bar-tack reinforcement',
      'Sunburst yellow shock-cord ankle & waist adjusters',
    ],
    imageUrl: '/images/prod-cargo.jpg',
    modelImageUrl: '/images/lookbook-01.jpg',
  },
  {
    id: 'kw-005',
    sku: 'KW-01-BM380',
    issue: 'ISSUE #01',
    name: 'SAKUGA IMPACT BOMBER SHELL',
    jpName: '作画インパクト・ボンバーシェル',
    category: 'OUTERWEAR',
    silhouette: 'bomber',
    price: 245,
    gsm: 380,
    fabric: '3-Layer Stormproof Technical Ripstop',
    fit: 'Cropped Technical Boxy Fit',
    badge: 'HOT',
    editionSize: 150,
    remaining: 19,
    inStock: true,
    rating: 5,
    sizes: [
      { size: 'XS', stock: 2 },
      { size: 'S', stock: 5 },
      { size: 'M', stock: 6 },
      { size: 'L', stock: 4 },
      { size: 'XL', stock: 2 },
    ],
    colorways: [
      { id: 'vermilion-blk', name: 'Vermilion Split', body: '#F24F13', trim: '#111114', accent: '#F2C230', ink: '#000000', swatch: '#F24F13', imageUrl: '/images/prod-bomber.jpg' },
      { id: 'stealth', name: 'Stealth Black', body: '#121215', trim: '#25252b', accent: '#F2921D', ink: '#F2C230', swatch: '#1c1d22', imageUrl: '/images/prod-bomber-stealth.jpg' },
    ],
    description:
      'High-visibility vermilion & matte black asymmetrical technical bomber built for Tokyo rainstorms. Sealed AquaGuard zippers, yellow woven pull tabs, and stencil issue telemetry down the sleeve.',
    details: [
      '3L windproof & waterproof breathable technical membrane',
      'Two-way matte AquaGuard front zip with yellow woven pullers',
      'Utility sleeve zip pocket + magnetic storm welt pockets',
      'Reflective black-on-black speedline back yoke graphic',
    ],
    imageUrl: '/images/prod-bomber.jpg',
  },
  {
    id: 'kw-006',
    sku: 'KW-01-KN480',
    issue: 'ISSUE #01',
    name: 'HALFTONE JACQUARD ZIP CARDIGAN',
    jpName: 'ハーフトーン・ジャガードニット',
    category: 'HOODIES',
    silhouette: 'cardigan',
    price: 155,
    gsm: 480,
    fabric: '100% Heavy 5-Gauge Combed Cotton Knit',
    fit: 'Slouchy Oversized / Two-Way Zip',
    badge: 'WOVEN ART',
    editionSize: 180,
    remaining: 27,
    inStock: true,
    rating: 5,
    sizes: [
      { size: 'XS', stock: 3 },
      { size: 'S', stock: 7 },
      { size: 'M', stock: 9 },
      { size: 'L', stock: 6 },
      { size: 'XL', stock: 2 },
    ],
    colorways: [
      { id: 'halftone-bw', name: 'Halftone Ink', body: '#141418', trim: '#faf6ec', accent: '#F2921D', ink: '#faf6ec', swatch: '#141418', imageUrl: '/images/prod-cardigan.jpg' },
      { id: 'sunburst-dot', name: 'Sunburst Dot', body: '#F2C230', trim: '#121215', accent: '#F24F13', ink: '#000000', swatch: '#F2C230', imageUrl: '/images/prod-cardigan-sunburst.jpg' },
    ],
    description:
      'Custom jacquard-knitted Ben-Day manga screentone gradient engineered directly into the yarn—never printed. Finished with a heavy antique silver two-way zipper and tangerine seam tag.',
    details: [
      'Chunky 5-gauge 100% combed cotton knit (breathable all-season)',
      'Engineered jacquard halftone dot fade across torso & sleeves',
      'Two-way YKK Excella metal zipper for custom styling',
      'Woven tangerine ISSUE #01 hem flag',
    ],
    imageUrl: '/images/prod-cardigan.jpg',
  },
  {
    id: 'kw-007',
    sku: 'KW-01-DN15Z',
    issue: 'ISSUE #01',
    name: 'MANGA PANEL RAW SELVEDGE DENIM',
    jpName: '岡山セルビッジ・バギーデニム',
    category: 'BOTTOMS',
    silhouette: 'denim',
    price: 188,
    gsm: 425,
    fabric: '15oz Okayama Red-Line Selvedge Denim',
    fit: 'Baggy Straight / Full Stack',
    badge: 'OKAYAMA 15OZ',
    editionSize: 160,
    remaining: 22,
    inStock: true,
    rating: 5,
    sizes: [
      { size: 'XS', stock: 2 },
      { size: 'S', stock: 6 },
      { size: 'M', stock: 8 },
      { size: 'L', stock: 4 },
      { size: 'XL', stock: 2 },
    ],
    colorways: [
      { id: 'raw-black', name: 'Raw Pitch', body: '#141418', trim: '#F2C230', accent: '#F24F13', ink: '#32323a', swatch: '#141418', imageUrl: '/images/prod-denim.jpg' },
      { id: 'washed-ash', name: 'Washed Charcoal', body: '#3a3a42', trim: '#F2C230', accent: '#F2921D', ink: '#18181d', swatch: '#4a4d56', imageUrl: '/images/prod-denim-washed.jpg' },
    ],
    description:
      'Woven on shuttle looms in Okayama from 15oz sulfur-dyed black rope yarn. Laser-etched with a subtle comic panel frame on the left thigh and anchored with bright sunburst yellow bar-tacks.',
    details: [
      '15oz Okayama shuttle-loom black selvedge denim',
      'Laser-etched halftone manga panel detail (zero hand-feel stiffness)',
      'Sunburst yellow heavy bar-tack stitching & embossed leather patch',
      'Custom debossed KURO:WEAR donut tack buttons',
    ],
    imageUrl: '/images/prod-denim.jpg',
    modelImageUrl: '/images/lookbook-02.jpg',
  },
  {
    id: 'kw-008',
    sku: 'KW-01-SET01',
    issue: 'ISSUE #01',
    name: 'SHIBUYA COMPLETE FIT CAPSULE',
    jpName: '渋谷コンプリート・ルックセット',
    category: 'SETS',
    silhouette: 'accessories',
    price: 285,
    gsm: 520,
    fabric: '520GSM French Terry + 340GSM Ripstop Set',
    fit: 'Curated Full Lookbook Fit',
    badge: 'FULL LOOK',
    editionSize: 50,
    remaining: 7,
    inStock: true,
    rating: 5,
    sizes: [
      { size: 'XS', stock: 1 },
      { size: 'S', stock: 2 },
      { size: 'M', stock: 2 },
      { size: 'L', stock: 1 },
      { size: 'XL', stock: 1 },
    ],
    colorways: [
      { id: 'concrete-set', name: 'Concrete Fit', body: '#121215', trim: '#F2C230', accent: '#F24F13', ink: '#faf6ec', swatch: '#121215', imageUrl: '/images/lookbook-01.jpg' },
      { id: 'strobe-set', name: 'Varsity Fit', body: '#F2C230', trim: '#121215', accent: '#F24F13', ink: '#faf6ec', swatch: '#F2C230', imageUrl: '/images/lookbook-02.jpg' },
    ],
    description:
      'Complete lookbook uniform bundled directly from the Issue #01 Tokyo studio shoot. Choose Concrete Fit (520GSM Hoodie + Parachute Cargo) or Varsity Fit (640GSM Melton Varsity + 15oz Raw Denim) packaged in a numbered Tyvek collector sleeve.',
    details: [
      'Includes matched serialized Issue #01 top & bottom set',
      'Saves 10% compared to purchasing individual capsule pieces',
      'Packed in heavyweight Tyvek comic-book collector folio',
      'Priority express worldwide shipping included automatically',
    ],
    imageUrl: '/images/lookbook-01.jpg',
    modelImageUrl: '/images/lookbook-02.jpg',
  },
];

export const LOOKBOOK_FRAMES: LookbookFrame[] = [
  {
    id: 'lb-01',
    sceneNo: 'PANEL 01 // CONCRETE STUDIO',
    caption: 'HEAVYWEIGHT 520GSM ARMOR CUT FOR ARCHITECTURAL DRAPE.',
    title: 'THE SHIBUYA INK SILHOUETTE',
    subtitle: 'KW-001 Hoodie + KW-004 Parachute Cargo',
    sfx: 'don',
    layout: 'tall',
    featuredProductId: 'kw-001',
    sceneStyle: 'shibuya-duo',
    narrationYellow: true,
    imageUrl: '/images/lookbook-01.jpg',
  },
  {
    id: 'lb-02',
    sceneNo: 'PANEL 02 // STUDIO STROBE',
    caption: '640GSM MELTON WOOL. PEBBLED LEATHER. ONLY 100 NUMBERED.',
    title: 'TANKŌBON VARSITY EDITION',
    subtitle: 'KW-003 Varsity Jacket + KW-007 Raw Denim',
    sfx: 'gogo',
    layout: 'normal',
    featuredProductId: 'kw-003',
    sceneStyle: 'varsity-flash',
    imageUrl: '/images/lookbook-02.jpg',
  },
  {
    id: 'lb-03',
    sceneNo: 'PANEL 03 // HALFTONE KNIT',
    caption: 'BEN-DAY DOTS WOVEN DIRECTLY INTO 5-GAUGE COTTON.',
    title: 'OPTICAL SCREENTONE TEXTURE',
    subtitle: 'KW-006 Halftone Cardigan · Studio Detail',
    sfx: 'kachi',
    layout: 'normal',
    featuredProductId: 'kw-006',
    sceneStyle: 'back-print',
    imageUrl: '/images/prod-cardigan.jpg',
  },
  {
    id: 'lb-04',
    sceneNo: 'PANEL 04 // STUDIO DIPTYCH',
    caption: '3-LAYER STORMPROOF SHELL + ARTICULATED MICRO-RIPSTOP.',
    title: 'SAKUGA VERMILION FIT SPEC',
    subtitle: 'KW-005 Impact Bomber + KW-004 Gutter Cargo',
    sfx: 'zuza',
    layout: 'wide',
    featuredProductId: 'kw-005',
    sceneStyle: 'crosswalk-stride',
    narrationYellow: true,
    imageUrl: '/images/prod-bomber.jpg',
    secondaryImageUrl: '/images/prod-cargo.jpg',
  },
];

export const PROMO_CODES: Record<string, { percent: number; label: string }> = {
  KURO15: { percent: 15, label: '15% OFF DROP 01' },
  SHIBUYA10: { percent: 10, label: '10% OFF VIP' },
  MANGA20: { percent: 20, label: '20% OFF ARCHIVE PASS' },
};
