/**
 * Konfigurasi adegan mesin untuk kedua arah, tanpa three.js supaya bisa dipakai CSS poster dan teks.
 * Koordinat dalam meter, sumbu glTF: X ke kanan, Y ke atas, Z ke arah depan mesin (Blender -Y).
 */

export type Variant = "a" | "b";
type Frame = { zoom: number; sx: number; sy: number };
export type Chapter = {
  /** azimuth dan elevasi kamera dalam derajat (0 = tepat dari depan) */
  azimuth: number;
  elevation: number;
  /** titik bidik; diabaikan di babak 0 yang memakai pusat mesin seperti kamera Blender */
  target: readonly [number, number, number] | "grinder";
  distance: number;
  /** 0 mesin utuh, 1 terurai penuh */
  explode: number;
  desktop: Frame;
  phone: Frame;
};

const T = (x: number, y: number, z: number) => [x, y, z] as const;

export const CHAPTERS: Record<Variant, Chapter[]> = {
  // A, Lantai sangrai: pembuka, lalu mesin terurai dan kamera singgah di empat bagian. Grinder tidak di sini:
  // ia pindah ke seksi menu sebagai 2.5D, karena tempatnya di bar outlet (Ferdi, 2026-11-27).
  a: [
    { azimuth: -30, elevation: 10, target: T(0, 0, 0), distance: 0, explode: 0, desktop: { zoom: 1.28, sx: 0.2, sy: 0.04 }, phone: { zoom: 0.7, sx: 0, sy: -0.055 } },
    { azimuth: -36, elevation: 16, target: T(-0.05, 1.05, 0.2), distance: 6.4, explode: 1, desktop: { zoom: 1, sx: -0.2, sy: 0.02 }, phone: { zoom: 0.8, sx: 0, sy: -0.15 } },
    { azimuth: -26, elevation: 24, target: T(0, 2.25, 0.11), distance: 2.7, explode: 1, desktop: { zoom: 1, sx: -0.18, sy: 0 }, phone: { zoom: 0.9, sx: 0, sy: -0.16 } },
    { azimuth: -18, elevation: 8, target: T(0, 0.98, 0.66), distance: 2.6, explode: 1, desktop: { zoom: 1, sx: -0.18, sy: 0 }, phone: { zoom: 0.9, sx: 0, sy: -0.16 } },
    { azimuth: 22, elevation: 40, target: T(0, 0.7, 1.3), distance: 3.0, explode: 1, desktop: { zoom: 1, sx: -0.18, sy: 0 }, phone: { zoom: 0.9, sx: 0, sy: -0.16 } },
    { azimuth: 135, elevation: 16, target: T(0, 1.35, -1.0), distance: 3.4, explode: 0.6, desktop: { zoom: 1, sx: -0.18, sy: 0 }, phone: { zoom: 0.9, sx: 0, sy: -0.16 } },
  ],  // B, Bara: pembuka, lalu kamera menyusuri jalan biji di mesin utuh, terakhir grinder.
  b: [
    { azimuth: -22, elevation: 6, target: T(0, 0, 0), distance: 0, explode: 0, desktop: { zoom: 1.4, sx: 0.17, sy: 0.04 }, phone: { zoom: 0.85, sx: -0.05, sy: -0.097 } },
    { azimuth: -32, elevation: 34, target: T(0, 1.76, 0.11), distance: 3.1, explode: 0, desktop: { zoom: 1, sx: 0.16, sy: 0 }, phone: { zoom: 1, sx: 0, sy: -0.16 } },
    { azimuth: -16, elevation: 6, target: T(0, 0.96, 0.32), distance: 2.5, explode: 0, desktop: { zoom: 1, sx: 0.16, sy: 0 }, phone: { zoom: 1, sx: 0, sy: -0.16 } },
    { azimuth: 24, elevation: 46, target: T(0, 0.66, 0.76), distance: 3.0, explode: 0, desktop: { zoom: 1, sx: 0.16, sy: 0 }, phone: { zoom: 1, sx: 0, sy: -0.16 } },
    { azimuth: 128, elevation: 14, target: T(0, 1.25, -0.52), distance: 3.4, explode: 0, desktop: { zoom: 1, sx: 0.16, sy: 0 }, phone: { zoom: 1, sx: 0, sy: -0.16 } },
    { azimuth: 38, elevation: 8, target: "grinder", distance: 2.0, explode: 0, desktop: { zoom: 1, sx: 0.16, sy: 0 }, phone: { zoom: 1, sx: 0, sy: -0.16 } },
  ],
};

/** Jarak uraian tiap grup model (nama empty grup-<nama> di roaster.py) saat explode = 1. */
export const GROUP_OFFSET: Record<string, readonly [number, number, number]> = {
  corong: T(0, 0.5, 0),
  pelat: T(0, 0, 0.35),
  panel: T(-0.45, 0, 0.05),
  bak: T(0, 0, 0.55),
  siklon: T(0, 0.12, -0.5),
};

/** Grinder ikut di panggung 3D? Di A grinder dipindah ke seksi menu sebagai 2.5D (keputusan Ferdi 2026-11-27). */
export const SHOW_GRINDER: Record<Variant, boolean> = { a: false, b: true };

/** Grinder berdiri di alas pamer setinggi meja bar, di kanan depan mesin, sedikit menghadap kamera. */
export const GRINDER_SPOT = { position: T(0.78, 0, 0.25), plinth: 0.72, turn: -0.5 } as const;

/** Titik label pada model (arah A). `group` membuat label ikut bergeser saat bagian diurai. */
export const LABEL_POINTS: Record<string, { point: readonly [number, number, number]; group?: string }> = {
  corong: { point: T(0, 1.8, 0.11), group: "corong" },
  drum: { point: T(0, 0.95, 0.33), group: "pelat" },
  panel: { point: T(-0.49, 0.96, 0.35), group: "panel" },
  bak: { point: T(0, 0.76, 1.2), group: "bak" },
  siklon: { point: T(0, 1.5, -0.52), group: "siklon" },
  grinder: { point: T(0.78, 1.32, 0.25) },
};

const bump = (k: number, at: number, width: number) => Math.max(0, Math.min(1, (1 - Math.abs(k - at) / width) * 1.6));

/** Label mana yang tampil di babak mana (arah A). Pembuka: tiga label; uraian: semua; tiap babak: miliknya. */
export function labelAlphaA(id: string, k: number, phone = false): number {
  // Ponsel: dua label di pembuka dan hanya label bagian aktif di uraian, supaya tidak berdesakan.
  const heroSet = phone ? ["corong", "bak"] : ["corong", "panel", "bak"];
  const hero = heroSet.includes(id) ? Math.max(0, 1 - k * 2.2) : 0;
  const overview = id === "grinder" || (phone && !["corong", "bak", "siklon"].includes(id)) ? 0 : bump(k, 1, 0.55);
  const own = { corong: 2, drum: 3, bak: 4, siklon: 5 }[id];
  const step = own ? bump(k, own, 0.55) : 0;
  return Math.max(hero, overview, step);
}

/** Bingkai poster arah A: still terang dipotong dari bingkai Blender 2400 px (tools/blender/export_stills.py). */
export const POSTER_A = { left: 542 / 2400, top: 465 / 2400, size: 1507 / 2400 } as const;
/** Kotak badan mesin di poster arah B (alfa > 220 pada roaster-dark-raw.png): kiri, atas, kanan, bawah. */
export const POSTER_BOX_B = [0.3429, 0.2263, 0.7233, 0.7875] as const;
