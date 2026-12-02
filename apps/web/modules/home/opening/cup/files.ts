/**
 * Konstanta berkas pembuka cangkir TANPA impor three, supaya HomeOpening (bundel utama beranda) tidak
 * menarik three.js. Pemuat tekstur ada di assets.ts, yang hanya diimpor CupStage (dimuat malas).
 */

/** Berkas web pembuka cangkir (docs/design/pembuka-cangkir.md §4.3). */
export const CUP_FILES = {
  color2000: "/kopi/cangkir/cangkir-2000.webp",
  color1200: "/kopi/cangkir/cangkir-1200.webp",
  color800: "/kopi/cangkir/cangkir-800.webp",
  data: "/kopi/cangkir/cangkir-data.png",
  depth: "/kopi/cangkir/cangkir-depth.webp",
  meta: "/kopi/cangkir/cangkir.json",
  beans: "/kopi/cangkir/biji-hd.webp",
  still: "/kopi/cangkir/cangkir-biji-still.webp",
  stillPhone: "/kopi/cangkir/cangkir-biji-still-ponsel.webp",
} as const;

/**
 * Ukuran poster 2000 dan aspeknya, disalin dari `cangkir.json` (keluaran `cangkir_assets.py data`) supaya
 * SSR bisa menulis ukuran eksplisit tanpa membaca berkas. Perbarui bila aset dibuat ulang.
 */
export const CUP_POSTER = { width: 1893, height: 2000, aspect: 0.94645 } as const;

/** Wilayah lapisan biji diam di sekitar pusat cangkir, satuan tinggi kotak (§6 langkah 6). */
export const STILL_REGION = { left: -1.2, right: 1.2, bottom: -0.7, top: 0.75 } as const;
