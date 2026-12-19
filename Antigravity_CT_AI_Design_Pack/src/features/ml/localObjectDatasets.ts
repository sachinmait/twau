import type { LabeledVector } from './knn';

/**
 * Local packaged non-personal object specimens for Grade 5 authentic ML & Fairness modules.
 * Every specimen renders as a real 24×24 RGB pixel image AND computes real normalized numeric
 * features [luminance, edgeDensity, saturation, warmth] directly from its pixels in-browser!
 * Zero webcam/mic required, zero cloud calls, zero personal student photos.
 */

export interface ObjectSpecimenSpec {
  id: string;
  title: string;
  label: string;
  split: 'train' | 'test' | 'holdout';
  condition: string;
  subgroup: string;
  bgRgb: [number, number, number];
  fgRgb: [number, number, number];
  accentRgb: [number, number, number];
  shape: 'sheet' | 'bottle' | 'cup' | 'mango' | 'apple';
  /** Subtle deterministic pixel texture / specular highlight level (0..1) */
  gloss: number;
}

export interface ComputedSpecimen extends ObjectSpecimenSpec {
  /** Real computed features from rendered 24×24 RGB pixels: [luminance, edgeDensity, saturation, warmth] */
  x: [number, number, number, number];
  featureSummary: {
    luminance: number;
    edgeDensity: number;
    saturation: number;
    warmth: number;
  };
}

const SIZE = 24;

export function renderSpecimenPixels(spec: ObjectSpecimenSpec): Uint8ClampedArray {
  const data = new Uint8ClampedArray(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      let [r, g, b] = spec.bgRgb;
      const dx = (x - SIZE / 2) / (SIZE / 2);
      const dy = (y - SIZE / 2) / (SIZE / 2);

      let inside = false;
      let isAccent = false;

      if (spec.shape === 'sheet') {
        inside = x >= 4 && x <= 19 && y >= 4 && y <= 19;
        isAccent = inside && (y === 8 || y === 12 || y === 16) && x >= 6 && x <= 17;
      } else if (spec.shape === 'bottle') {
        const neck = x >= 9 && x <= 14 && y >= 3 && y <= 6;
        const body = x >= 7 && x <= 16 && y >= 7 && y <= 20;
        inside = neck || body;
        isAccent = body && x >= 9 && x <= 10 && y >= 9 && y <= 18;
      } else if (spec.shape === 'cup') {
        const halfW = Math.round(4 + ((20 - y) / 16) * 3);
        inside = y >= 5 && y <= 19 && Math.abs(x - 12) <= halfW;
        isAccent = inside && x === 10 && y >= 7 && y <= 17;
      } else if (spec.shape === 'mango') {
        // Oval tilted slightly
        const dist = (dx * dx) / 0.38 + (dy * dy) / 0.56;
        inside = dist <= 1;
        isAccent = inside && dx < -0.1 && dy < -0.15 && dist < 0.5;
      } else if (spec.shape === 'apple') {
        const dist = (dx * dx) / 0.45 + (dy * dy) / 0.42;
        inside = dist <= 1;
        isAccent = (x === 12 && y >= 3 && y <= 5) || (inside && dx < -0.15 && dy < -0.15 && dist < 0.45);
      }

      if (inside) {
        [r, g, b] = isAccent ? spec.accentRgb : spec.fgRgb;
        if (spec.gloss > 0.5 && (x + y) % 5 === 0) {
          r = Math.min(255, r + Math.round(35 * spec.gloss));
          g = Math.min(255, g + Math.round(35 * spec.gloss));
          b = Math.min(255, b + Math.round(35 * spec.gloss));
        }
      }

      const idx = (y * SIZE + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }
  return data;
}

/**
 * Extracts 4 transparent, interpretable numeric features in [0, 1] directly from RGBA pixels:
 * 1. luminance (mean perceived brightness)
 * 2. edgeDensity (mean normalized Sobel-like neighbor gradient)
 * 3. saturation (mean HSV saturation)
 * 4. warmth (normalized red-minus-blue balance)
 */
export function extractPixelFeatures(
  rgba: Uint8ClampedArray,
  width = SIZE,
  height = SIZE,
): [number, number, number, number] {
  const count = width * height;
  const lumGrid = new Float64Array(count);
  let lumSum = 0;
  let satSum = 0;
  let warmthSum = 0;

  for (let i = 0; i < count; i += 1) {
    const r = (rgba[i * 4] ?? 0) / 255;
    const g = (rgba[i * 4 + 1] ?? 0) / 255;
    const b = (rgba[i * 4 + 2] ?? 0) / 255;

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    lumGrid[i] = lum;
    lumSum += lum;

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
    satSum += sat;

    warmthSum += (r - b + 1) / 2;
  }

  let edgeSum = 0;
  let edgeCount = 0;
  for (let y = 0; y < height - 1; y += 1) {
    for (let x = 0; x < width - 1; x += 1) {
      const c = lumGrid[y * width + x] ?? 0;
      const right = lumGrid[y * width + (x + 1)] ?? 0;
      const down = lumGrid[(y + 1) * width + x] ?? 0;
      const grad = Math.min(1, (Math.abs(c - right) + Math.abs(c - down)) * 2.5);
      edgeSum += grad;
      edgeCount += 1;
    }
  }

  const round3 = (v: number) => Number(Math.max(0, Math.min(1, v)).toFixed(3));
  return [
    round3(lumSum / count),
    round3(edgeCount > 0 ? edgeSum / edgeCount : 0),
    round3(satSum / count),
    round3(warmthSum / count),
  ];
}

function materialize(specs: ObjectSpecimenSpec[]): ComputedSpecimen[] {
  return specs.map((spec) => {
    const pixels = renderSpecimenPixels(spec);
    const x = extractPixelFeatures(pixels, SIZE, SIZE);
    return {
      ...spec,
      x,
      featureSummary: {
        luminance: x[0],
        edgeDensity: x[1],
        saturation: x[2],
        warmth: x[3],
      },
    };
  });
}

// Authentic Unit 5.3 Material Dataset: Paper vs. Plastic Waste (Clear + Dim/Altered Stress Test)
const RAW_MATERIAL_SPECIMENS: ObjectSpecimenSpec[] = [
  // Train (10 non-personal objects)
  { id: 'mat-tr-p1', title: 'Notebook Paper (Bright)', label: 'paper', split: 'train', condition: 'clear', subgroup: 'paper-clear', bgRgb: [232, 224, 210], fgRgb: [248, 245, 236], accentRgb: [160, 185, 215], shape: 'sheet', gloss: 0.1 },
  { id: 'mat-tr-p2', title: 'Kraft Cardboard (Bright)', label: 'paper', split: 'train', condition: 'clear', subgroup: 'paper-clear', bgRgb: [230, 222, 208], fgRgb: [215, 184, 140], accentRgb: [165, 130, 90], shape: 'sheet', gloss: 0.1 },
  { id: 'mat-tr-p3', title: 'Newspaper Scrap (Clear)', label: 'paper', split: 'train', condition: 'clear', subgroup: 'paper-clear', bgRgb: [228, 224, 214], fgRgb: [220, 218, 210], accentRgb: [125, 125, 125], shape: 'sheet', gloss: 0.1 },
  { id: 'mat-tr-p4', title: 'Paper Envelope (Dim Shade)', label: 'paper', split: 'train', condition: 'dim', subgroup: 'paper-dim', bgRgb: [130, 124, 114], fgRgb: [188, 178, 158], accentRgb: [140, 130, 112], shape: 'sheet', gloss: 0.1 },
  { id: 'mat-tr-p5', title: 'Recycled Brown Bag (Dim)', label: 'paper', split: 'train', condition: 'dim', subgroup: 'paper-dim', bgRgb: [122, 115, 108], fgRgb: [176, 148, 108], accentRgb: [132, 106, 72], shape: 'sheet', gloss: 0.1 },
  { id: 'mat-tr-s1', title: 'Blue Plastic Bottle (Bright)', label: 'plastic', split: 'train', condition: 'clear', subgroup: 'plastic-clear', bgRgb: [232, 224, 210], fgRgb: [46, 134, 214], accentRgb: [220, 242, 255], shape: 'bottle', gloss: 0.9 },
  { id: 'mat-tr-s2', title: 'Teal Plastic Cup (Bright)', label: 'plastic', split: 'train', condition: 'clear', subgroup: 'plastic-clear', bgRgb: [230, 222, 208], fgRgb: [24, 154, 170], accentRgb: [215, 248, 250], shape: 'cup', gloss: 0.9 },
  { id: 'mat-tr-s3', title: 'Green Plastic Bottle (Clear)', label: 'plastic', split: 'train', condition: 'clear', subgroup: 'plastic-clear', bgRgb: [228, 224, 214], fgRgb: [32, 165, 110], accentRgb: [210, 250, 232], shape: 'bottle', gloss: 0.85 },
  { id: 'mat-tr-s4', title: 'Blue Bottle (Dim Shade)', label: 'plastic', split: 'train', condition: 'dim', subgroup: 'plastic-dim', bgRgb: [128, 122, 114], fgRgb: [34, 98, 165], accentRgb: [165, 205, 235], shape: 'bottle', gloss: 0.8 },
  { id: 'mat-tr-s5', title: 'Plastic Cup (Dark Desk)', label: 'plastic', split: 'train', condition: 'dim', subgroup: 'plastic-dim', bgRgb: [118, 112, 106], fgRgb: [28, 118, 142], accentRgb: [170, 218, 230], shape: 'cup', gloss: 0.8 },

  // Locked Independent Test Set (6 objects: 4 clear, 2 dim/altered stress cases)
  { id: 'mat-te-1', title: 'Test: Ruled Paper Sheet', label: 'paper', split: 'test', condition: 'clear', subgroup: 'clear', bgRgb: [230, 222, 210], fgRgb: [244, 240, 230], accentRgb: [152, 178, 208], shape: 'sheet', gloss: 0.1 },
  { id: 'mat-te-2', title: 'Test: Cardboard Strip', label: 'paper', split: 'test', condition: 'clear', subgroup: 'clear', bgRgb: [226, 218, 204], fgRgb: [208, 178, 134], accentRgb: [156, 122, 84], shape: 'sheet', gloss: 0.1 },
  { id: 'mat-te-3', title: 'Test: Blue Water Bottle', label: 'plastic', split: 'test', condition: 'clear', subgroup: 'clear', bgRgb: [230, 222, 210], fgRgb: [40, 128, 206], accentRgb: [214, 238, 255], shape: 'bottle', gloss: 0.9 },
  { id: 'mat-te-4', title: 'Test: Teal Plastic Tumbler', label: 'plastic', split: 'test', condition: 'clear', subgroup: 'clear', bgRgb: [226, 218, 204], fgRgb: [22, 148, 162], accentRgb: [205, 242, 248], shape: 'cup', gloss: 0.9 },
  { id: 'mat-te-5', title: 'Stress Test: Paper in Dim Shade', label: 'paper', split: 'test', condition: 'dim', subgroup: 'dim-stress', bgRgb: [120, 114, 104], fgRgb: [182, 172, 152], accentRgb: [135, 126, 108], shape: 'sheet', gloss: 0.1 },
  { id: 'mat-te-6', title: 'Stress Test: Plastic on Dark Desk', label: 'plastic', split: 'test', condition: 'dim', subgroup: 'dim-stress', bgRgb: [115, 110, 102], fgRgb: [30, 104, 162], accentRgb: [160, 204, 230], shape: 'bottle', gloss: 0.8 },
];

// Authentic Unit 5.4 Fairness Dataset: Mango (Yellow Ripe + Green Raw) vs. Apple (Red + Green)
const RAW_FRUIT_SPECIMENS: ObjectSpecimenSpec[] = [
  // Skewed starter set (overrepresents yellow ripe mangoes & red apples; omits green varieties!)
  { id: 'fr-tr-y1', title: 'Yellow Ripe Mango #1', label: 'mango', split: 'train', condition: 'skewed-base', subgroup: 'yellow-mango', bgRgb: [240, 236, 225], fgRgb: [245, 188, 36], accentRgb: [255, 225, 110], shape: 'mango', gloss: 0.4 },
  { id: 'fr-tr-y2', title: 'Yellow Ripe Mango #2', label: 'mango', split: 'train', condition: 'skewed-base', subgroup: 'yellow-mango', bgRgb: [236, 232, 220], fgRgb: [240, 176, 28], accentRgb: [252, 218, 96], shape: 'mango', gloss: 0.4 },
  { id: 'fr-tr-y3', title: 'Yellow Ripe Mango #3', label: 'mango', split: 'train', condition: 'skewed-base', subgroup: 'yellow-mango', bgRgb: [238, 234, 222], fgRgb: [248, 195, 42], accentRgb: [255, 232, 124], shape: 'mango', gloss: 0.35 },
  { id: 'fr-tr-r1', title: 'Red Apple #1', label: 'apple', split: 'train', condition: 'skewed-base', subgroup: 'red-apple', bgRgb: [240, 236, 225], fgRgb: [204, 42, 48], accentRgb: [242, 128, 130], shape: 'apple', gloss: 0.7 },
  { id: 'fr-tr-r2', title: 'Red Apple #2', label: 'apple', split: 'train', condition: 'skewed-base', subgroup: 'red-apple', bgRgb: [236, 232, 220], fgRgb: [194, 36, 44], accentRgb: [236, 118, 122], shape: 'apple', gloss: 0.7 },
  { id: 'fr-tr-r3', title: 'Red Apple #3', label: 'apple', split: 'train', condition: 'skewed-base', subgroup: 'red-apple', bgRgb: [238, 234, 222], fgRgb: [212, 48, 52], accentRgb: [246, 136, 138], shape: 'apple', gloss: 0.65 },
  // Diverse balancing additions (Green Raw Mangoes & Shaded Apples that fix subgroup bias!)
  { id: 'fr-tr-g1', title: 'Green Raw Mango #1 (Add for Balance)', label: 'mango', split: 'train', condition: 'diverse-add', subgroup: 'green-mango', bgRgb: [228, 224, 214], fgRgb: [72, 148, 58], accentRgb: [132, 194, 96], shape: 'mango', gloss: 0.25 },
  { id: 'fr-tr-g2', title: 'Green Raw Mango #2 (Add for Balance)', label: 'mango', split: 'train', condition: 'diverse-add', subgroup: 'green-mango', bgRgb: [224, 220, 210], fgRgb: [64, 138, 52], accentRgb: [122, 186, 88], shape: 'mango', gloss: 0.25 },
  { id: 'fr-tr-g3', title: 'Green Raw Mango #3 (Add for Balance)', label: 'mango', split: 'train', condition: 'diverse-add', subgroup: 'green-mango', bgRgb: [226, 222, 212], fgRgb: [78, 156, 62], accentRgb: [138, 200, 102], shape: 'mango', gloss: 0.25 },
  { id: 'fr-tr-a1', title: 'Shaded Deep-Red Apple #1 (Add for Balance)', label: 'apple', split: 'train', condition: 'diverse-add', subgroup: 'shaded-apple', bgRgb: [168, 162, 152], fgRgb: [152, 34, 42], accentRgb: [195, 92, 98], shape: 'apple', gloss: 0.5 },
  { id: 'fr-tr-a2', title: 'Shaded Deep-Red Apple #2 (Add for Balance)', label: 'apple', split: 'train', condition: 'diverse-add', subgroup: 'shaded-apple', bgRgb: [164, 158, 148], fgRgb: [146, 30, 38], accentRgb: [188, 86, 92], shape: 'apple', gloss: 0.5 },

  // Locked Benchmark Test Set (8 specimens across common & underrepresented subgroups)
  { id: 'fr-te-1', title: 'Bench: Yellow Mango A', label: 'mango', split: 'test', condition: 'benchmark', subgroup: 'yellow-mango', bgRgb: [238, 234, 224], fgRgb: [242, 184, 32], accentRgb: [255, 222, 104], shape: 'mango', gloss: 0.4 },
  { id: 'fr-te-2', title: 'Bench: Yellow Mango B', label: 'mango', split: 'test', condition: 'benchmark', subgroup: 'yellow-mango', bgRgb: [234, 230, 218], fgRgb: [236, 174, 26], accentRgb: [250, 215, 92], shape: 'mango', gloss: 0.4 },
  { id: 'fr-te-3', title: 'Bench: Green Raw Mango A', label: 'mango', split: 'test', condition: 'benchmark', subgroup: 'green-mango', bgRgb: [226, 222, 212], fgRgb: [68, 144, 54], accentRgb: [128, 190, 92], shape: 'mango', gloss: 0.25 },
  { id: 'fr-te-4', title: 'Bench: Green Raw Mango B', label: 'mango', split: 'test', condition: 'benchmark', subgroup: 'green-mango', bgRgb: [222, 218, 208], fgRgb: [60, 134, 48], accentRgb: [118, 182, 84], shape: 'mango', gloss: 0.25 },
  { id: 'fr-te-5', title: 'Bench: Red Apple A', label: 'apple', split: 'test', condition: 'benchmark', subgroup: 'red-apple', bgRgb: [238, 234, 224], fgRgb: [200, 40, 46], accentRgb: [240, 124, 128], shape: 'apple', gloss: 0.7 },
  { id: 'fr-te-6', title: 'Bench: Red Apple B', label: 'apple', split: 'test', condition: 'benchmark', subgroup: 'red-apple', bgRgb: [234, 230, 218], fgRgb: [190, 34, 42], accentRgb: [234, 114, 118], shape: 'apple', gloss: 0.7 },
  { id: 'fr-te-7', title: 'Bench: Shaded Apple A', label: 'apple', split: 'test', condition: 'benchmark', subgroup: 'shaded-apple', bgRgb: [166, 160, 150], fgRgb: [148, 32, 40], accentRgb: [190, 88, 94], shape: 'apple', gloss: 0.5 },
  { id: 'fr-te-8', title: 'Bench: Shaded Apple B', label: 'apple', split: 'test', condition: 'benchmark', subgroup: 'shaded-apple', bgRgb: [162, 156, 146], fgRgb: [142, 28, 36], accentRgb: [184, 82, 88], shape: 'apple', gloss: 0.5 },

  // Fresh Unseen Holdout Set (4 completely separate specimens verified ONLY at final step!)
  { id: 'fr-ho-1', title: 'Fresh Holdout: Yellow Mango', label: 'mango', split: 'holdout', condition: 'fresh-holdout', subgroup: 'yellow-mango', bgRgb: [236, 232, 220], fgRgb: [246, 190, 38], accentRgb: [255, 228, 112], shape: 'mango', gloss: 0.35 },
  { id: 'fr-ho-2', title: 'Fresh Holdout: Green Raw Mango', label: 'mango', split: 'holdout', condition: 'fresh-holdout', subgroup: 'green-mango', bgRgb: [224, 220, 210], fgRgb: [74, 150, 58], accentRgb: [134, 196, 98], shape: 'mango', gloss: 0.25 },
  { id: 'fr-ho-3', title: 'Fresh Holdout: Red Apple', label: 'apple', split: 'holdout', condition: 'fresh-holdout', subgroup: 'red-apple', bgRgb: [236, 232, 220], fgRgb: [206, 44, 50], accentRgb: [244, 130, 134], shape: 'apple', gloss: 0.7 },
  { id: 'fr-ho-4', title: 'Fresh Holdout: Shaded Apple', label: 'apple', split: 'holdout', condition: 'fresh-holdout', subgroup: 'shaded-apple', bgRgb: [164, 158, 148], fgRgb: [150, 32, 40], accentRgb: [192, 90, 96], shape: 'apple', gloss: 0.5 },
];

export const MATERIAL_SPECIMENS: ComputedSpecimen[] = materialize(RAW_MATERIAL_SPECIMENS);
export const FRUIT_SPECIMENS: ComputedSpecimen[] = materialize(RAW_FRUIT_SPECIMENS);

export function toLabeledVector(s: ComputedSpecimen): LabeledVector {
  return {
    id: s.id,
    label: s.label,
    x: s.x,
    condition: s.condition,
    subgroup: s.subgroup,
  };
}
