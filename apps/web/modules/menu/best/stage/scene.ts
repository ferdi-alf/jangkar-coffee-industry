/**
 * Nilai panggung best seller yang dipakai BestStage (docs/design/panggung-best-seller.md §1, §2).
 * MURNI: palet, bingkai gelas, dan susunan bahan yang deterministik (seed tetap), supaya still yang
 * ditangkap dari kanvas sama dengan kanvas diam.
 */
import type { BestAsset } from "../lib/best-sellers";

export type Rgb = [number, number, number];
const hex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as Rgb;

/** Warna tetes yang lepas dari ujung cipratan (badan, bagian dalam, sorot) per minuman. */
export interface DropPalette {
  base: Rgb;
  inner: Rgb;
  hi: Rgb;
}

export const PALETTE: Record<BestAsset, DropPalette> = {
  "kopi-susu": { base: hex("#A0703F"), inner: hex("#5A3520"), hi: hex("#F3E6D0") },
  "gold-latte": { base: hex("#B8843C"), inner: hex("#7A4E1E"), hi: hex("#F2CF6A") },
  matcha: { base: hex("#A9C47F"), inner: hex("#6F8F47"), hi: hex("#E4EFCB") },
};

/**
 * Kotak panggung punya aspek tetap (desktop 1,25, ponsel 0,893 = 1 / 1,12), jadi still dan kanvas selalu
 * berimpit. Bingkai gelas dalam pecahan kotak: pusat dan tinggi gelas (tinggi badan dari bibir ke dasar,
 * bukan tinggi gambar).
 */
export const FRAME = {
  desktop: { aspect: 1.25, cx: 0.5, cy: 0.53, cupH: 0.47 },
  phone: { aspect: 1 / 1.12, cx: 0.5, cy: 0.54, cupH: 0.44 },
};

/** Aliran cipratan (pola FLOW pembuka cangkir): geser uv maksimum dan goyang. */
export const FLOW = { shift: 0.0028, wobble: 0.0006, tips: 32, glint: 0.16 };

/** Geser paralaks per lapis (px CSS per satuan kamera) dan baris kabur atlas. */
export const LAYERS = {
  far: { shift: 15, beanRow: 2, iceRow: 1, soft: 0.6, order: 1 },
  mid: { shift: 30, beanRow: 0, iceRow: 0, soft: 0, order: 4 },
  near: { shift: 60, beanRow: 1, iceRow: 1, soft: 0.35, order: 7 },
} as const;
export type Layer = keyof typeof LAYERS;

/** 0 biji (atlas biji), 1 es (atlas es), 2 serpih emas, 3 tetes matcha. */
export type Kind = 0 | 1 | 2 | 3;

export interface Piece {
  layer: Layer;
  kind: Kind;
  /** Posisi relatif pusat gelas, satuan tinggi gelas, y ke atas. */
  x: number;
  y: number;
  /** Sisi panjang, satuan tinggi gelas. */
  size: number;
  rot: number;
  cell: number;
  seed: number;
}

const KINDS: Record<BestAsset, [Kind, Kind]> = {
  "kopi-susu": [0, 1],
  "gold-latte": [2, 0],
  matcha: [3, 1],
};

function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Zona teks desktop dalam satuan tinggi gelas dari pusat gelas (y ke atas). */
export function inTextZone(x: number, y: number): boolean {
  return (x < -0.5 && y > 0.05) || (x > 0.45 && y < -0.2);
}

/**
 * Bahan per minuman di tiga kedalaman, tersebar di diagonal yang sama dengan gelas (L-05): dari kiri
 * bawah ke kanan atas di sekitar gelas, tidak menutupi badan gelas. Ponsel: bahan dekat 6 butir.
 */
export function pieces(asset: BestAsset, phone: boolean): Piece[] {
  const [main, second] = KINDS[asset];
  const r = rng(asset === "kopi-susu" ? 4101 : asset === "gold-latte" ? 4202 : 4303);
  const out: Piece[] = [];
  const plan: [Layer, number, number, number][] = [
    // lapis, jumlah, ukuran dasar, jarak minimum dari sumbu gelas
    ["far", phone ? 7 : 9, 0.07, 0.34],
    ["mid", phone ? 6 : 8, 0.085, 0.42],
    ["near", phone ? 6 : 7, 0.14, 0.5],
  ];
  for (const [layer, count, base, clear] of plan) {
    for (let i = 0; i < count; i++) {
      const kind = i % 3 === 2 ? second : main;
      // Sepanjang diagonal -35 derajat (kiri bawah ke kanan atas), sebar melintang.
      const along = (i / Math.max(1, count - 1) - 0.5) * (layer === "near" ? 1.7 : 1.45) + (r() - 0.5) * 0.18;
      const across = (r() < 0.5 ? -1 : 1) * (clear + r() * 0.28);
      const a = (35 * Math.PI) / 180;
      const x = along * Math.cos(a) - across * Math.sin(a);
      const y = along * Math.sin(a) + across * Math.cos(a);
      const sizeK = kind === 3 ? 0.36 : kind === 2 ? 0.42 : kind === 1 ? 1.15 : 1;
      const cx = Math.max(-1.05, Math.min(1.05, x));
      // Pojok kanan atas milik pemilih (desktop), jadi bahan tidak naik ke sana.
      let cy = Math.max(-0.62, Math.min(cx > 0.35 ? 0.4 : 0.62, y));
      // Desktop: kiri atas milik judul, kanan bawah milik nama minuman (tata letak Soda). Bahan yang jatuh
      // di sana dicerminkan ke atas atau bawah sumbu, supaya tidak pernah berada di belakang teks.
      if (!phone && inTextZone(cx, cy)) cy = -cy;
      out.push({
        layer,
        kind,
        x: cx,
        y: cy,
        size: base * sizeK * (0.75 + r() * 0.5),
        rot: r() * Math.PI * 2,
        cell: Math.floor(r() * 4),
        seed: r(),
      });
    }
  }
  return out;
}
