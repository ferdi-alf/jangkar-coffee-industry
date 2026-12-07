import type { BestAsset } from "./lib/best-sellers";

/** URL aset panggung best seller, tanpa impor three (aman dari komponen mana pun). */
export const BEST_DIR = "/menu/best";

export const BEST_META = `${BEST_DIR}/best.json`;
export const ICE_ATLAS = `${BEST_DIR}/es.webp`;
/** Atlas biji HD pembuka beranda (4 pose, kabur 0, 5, 14), dipakai ulang. */
export const BEAN_ATLAS = "/kopi/cangkir/biji-hd.webp";

export function bestFiles(asset: BestAsset) {
  return {
    color2000: `${BEST_DIR}/${asset}-2000.webp`,
    color1200: `${BEST_DIR}/${asset}-1200.webp`,
    depth: `${BEST_DIR}/${asset}-depth.webp`,
    /** Peta aliran cipratan 512 px (R, G arah, B jarak, A bobot), lossless. */
    data: `${BEST_DIR}/${asset}-data.png`,
    thumb: `${BEST_DIR}/${asset}-thumb.webp`,
    /** Still desktop 2112 px (DPR 2) dan 1056 px (DPR 1), lewat srcset. */
    still: `${BEST_DIR}/still-${asset}.webp`,
    still1x: `${BEST_DIR}/still-${asset}-1x.webp`,
    stillPhone: `${BEST_DIR}/still-${asset}-ponsel.webp`,
  };
}

/** Isi best.json dari tools/web/best_assets.py web (koordinat 0..1 terhadap kotak potong). */
export interface BestMeta {
  crop: [number, number, number, number];
  aspect: number;
  rim: { cx: number; cy: number; a: number; b: number };
  axisDeg: number;
  height: number;
  /** Titik ujung cipratan per minuman: x, y (0..1, y ke bawah), arah aliran dx, dy. */
  tips?: Record<string, [number, number, number, number][]>;
}
