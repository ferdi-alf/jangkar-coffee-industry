/**
 * Garis kontur kartu asal Produk (E2c tahap 4, langkah 4b). Kontur topografi dataran tinggi tempat kopi
 * tumbuh: puncak di luar sudut kanan atas kartu, garis ketinggian melengkung turun ke dalam. Dihitung
 * sekali (modul murni, tanpa DOM), diuji di origin-contours.test.ts.
 *
 * Tiap garis adalah lingkaran bergelombang di sekitar puncak, diambil hanya bagian yang jatuh di dalam
 * viewBox, dari tepi kanan ke tepi atas. Arah path itu juga arah gambarnya saat kartu masuk.
 */

export const CONTOUR_BOX = { w: 320, h: 240 } as const;

export interface Contour {
  d: string;
  /** Urutan dari dalam (dekat puncak) ke luar. */
  index: number;
  /** Garis terang: dua indeks yang lebih tebal dan lebih pekat. */
  bright: boolean;
  opacity: number;
  width: number;
  /** Titik-titik sampel di dalam viewBox (untuk uji). */
  points: [number, number][];
}

const SUMMIT = { x: 352, y: -46 };
const COUNT = 16;
const BRIGHT = new Set([6, 11]);

/** Pembangkit acak tetap (LCG), supaya bentuk sama di setiap render server dan klien. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Catmull-Rom ke kubik Bezier, untuk lengkung halus melewati semua titik. */
function smoothPath(pts: [number, number][]) {
  if (pts.length < 2) return "";
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

const inside = ([x, y]: [number, number]) => x >= 0 && x <= CONTOUR_BOX.w && y >= 0 && y <= CONTOUR_BOX.h;

export function buildContours(count = COUNT, seed = 7): Contour[] {
  const rand = rng(seed);
  // Gelombang bersama semua garis (lereng yang sama), sedikit bergeser per garis: kontur nyata tidak sejajar sempurna.
  const phase3 = rand() * Math.PI * 2;
  const phase5 = rand() * Math.PI * 2;
  const out: Contour[] = [];
  for (let i = 0; i < count; i++) {
    const base = 74 + i * 17 + i * i * 0.35;
    const a3 = 0.035 + i * 0.0025;
    const a5 = 0.018 + rand() * 0.012;
    const drift = (rand() - 0.5) * 0.5;
    const pts: [number, number][] = [];
    const steps = 96;
    for (let k = 0; k <= steps; k++) {
      // Dari tepat di bawah puncak (90 derajat) ke tepat di kirinya (180 derajat), koordinat layar (y ke bawah).
      const t = Math.PI / 2 + (k / steps) * (Math.PI / 2);
      const r = base * (1 + a3 * Math.sin(3 * t + phase3 + drift) + a5 * Math.sin(5 * t + phase5 - drift));
      const p: [number, number] = [SUMMIT.x + r * Math.cos(t), SUMMIT.y + r * Math.sin(t)];
      if (inside(p)) pts.push(p);
    }
    if (pts.length < 2) continue;
    const bright = BRIGHT.has(i);
    out.push({
      d: smoothPath(pts),
      index: i,
      bright,
      // Pekat di dekat puncak, memudar ke luar; garis terang di atas itu.
      opacity: bright ? 0.85 : Math.round((0.55 - (i / count) * 0.4) * 100) / 100,
      width: bright ? 1.25 : 0.75,
      points: pts,
    });
  }
  return out;
}

export const ORIGIN_CONTOURS = buildContours();
