/**
 * Konstanta panggung cangkir (docs/design/pembuka-cangkir.md §2.3, §3, §5.2).
 *
 * Satuan dunia: 1 = tinggi kotak subjek. Posisi biji relatif pusat cangkir, x ke kanan, y ke atas,
 * z ke arah penonton. Bidang fokus kamera ada di z = 0 (bidang cangkir).
 */

export type BeanGroup = "far" | "mid" | "near";

export interface Bean {
  x: number;
  y: number;
  z: number;
  /** Tinggi biji dalam satuan dunia, sebelum perspektif. */
  size: number;
  /** Kolom atlas 0..3. */
  pose: number;
  /** Rotasi awal dalam derajat. */
  rot: number;
  group: BeanGroup;
  /** Fase melayang 0..1 dan periode detik. */
  phase: number;
  period: number;
  /** Kabur 0..2 (baris atlas, dicampur kontinu). */
  blur: number;
  /**
   * Masuk dari kedalaman walau bukan grup jauh. Untuk biji di kuadran judul: dari arah penonton,
   * lintasannya menyapu judul h1 (E2c tahap 3, biji tengah melintasi "y" di "Industry").
   */
  fromBack?: boolean;
}

const b = (
  group: BeanGroup,
  x: number,
  y: number,
  z: number,
  size: number,
  pose: number,
  rot: number,
  phase: number,
  period: number,
  blur: number,
  fromBack?: boolean,
): Bean => ({ group, x, y, z, size, pose, rot, phase, period, blur, ...(fromBack ? { fromBack } : {}) });

/** 19 biji desktop: 6 jauh (lembut), 7 tengah (tajam), 6 dekat (kabur berat, hanya di sudut). */
export const BEANS_DESKTOP: Bean[] = [
  b("far", -0.2, 0.42, -1.0, 0.05, 0, 20, 0.11, 8.2, 0.7),
  b("far", 0.44, 0.47, -1.2, 0.045, 1, -35, 0.53, 9.4, 0.8),
  b("far", 0.66, -0.04, -0.9, 0.055, 2, 70, 0.27, 7.1, 0.6),
  b("far", 0.3, -0.47, -1.1, 0.05, 3, -60, 0.81, 8.8, 0.7),
  b("far", -0.24, -0.43, -0.8, 0.055, 1, 110, 0.37, 6.6, 0.6),
  b("far", 0.84, 0.3, -1.3, 0.045, 0, 15, 0.66, 9.9, 0.85),
  b("mid", -0.3, 0.2, 0.15, 0.08, 2, -25, 0.05, 7.6, 0, true),
  b("mid", 0.52, 0.31, 0.25, 0.085, 0, 40, 0.42, 8.4, 0),
  b("mid", 0.62, -0.2, 0.2, 0.075, 3, -80, 0.73, 6.9, 0),
  b("mid", -0.12, -0.49, 0.3, 0.08, 1, 15, 0.19, 9.1, 0),
  b("mid", 0.18, 0.53, 0.1, 0.07, 2, 95, 0.88, 7.3, 0),
  b("mid", 0.78, 0.06, 0.35, 0.09, 1, -45, 0.31, 8.0, 0),
  b("mid", -0.22, -0.32, 0.2, 0.075, 0, 60, 0.57, 6.4, 0),
  b("near", 0.25, -0.46, 0.9, 0.15, 3, 30, 0.14, 9.6, 2),
  b("near", -0.22, -0.47, 1.0, 0.12, 1, -20, 0.48, 8.7, 2),
  b("near", 0.6, -0.47, 1.2, 0.16, 2, 75, 0.79, 7.8, 2),
  b("near", 0.62, 0.28, 1.1, 0.12, 0, -65, 0.36, 10.0, 1.8),
  b("near", 0.04, -0.56, 1.0, 0.13, 3, 120, 0.62, 9.2, 1.9),
  b("near", 0.5, 0.52, 0.8, 0.11, 0, -10, 0.93, 8.1, 1.8),
];

/** 11 biji ponsel, semuanya di dalam persegi pita (|x| dan |y| paling banyak sekitar 0,55). */
export const BEANS_PHONE: Bean[] = [
  b("far", -0.3, 0.38, -1.0, 0.055, 0, 20, 0.11, 8.2, 0.7),
  b("far", 0.38, 0.42, -1.2, 0.05, 1, -35, 0.53, 9.4, 0.8),
  b("far", 0.42, -0.38, -1.1, 0.055, 3, -60, 0.81, 8.8, 0.7),
  b("far", -0.36, -0.4, -0.8, 0.055, 2, 110, 0.37, 6.6, 0.6),
  b("mid", -0.42, 0.1, 0.15, 0.085, 2, -25, 0.05, 7.6, 0, true),
  b("mid", 0.45, 0.2, 0.25, 0.09, 0, 40, 0.42, 8.4, 0),
  b("mid", 0.44, -0.16, 0.2, 0.08, 3, -80, 0.73, 6.9, 0),
  b("mid", -0.18, -0.46, 0.3, 0.085, 1, 15, 0.19, 9.1, 0),
  b("near", 0.48, 0.46, 0.9, 0.12, 3, 30, 0.14, 9.6, 1.8),
  b("near", -0.5, -0.48, 0.9, 0.13, 1, -20, 0.48, 8.7, 1.9),
  b("near", -0.48, 0.44, 0.8, 0.1, 0, 75, 0.79, 7.8, 1.7),
];

export const CAMERA = {
  fov: 24,
  /** Geser kamera maksimum karena pointer, satuan tinggi kotak. */
  pointerX: 0.14,
  pointerY: 0.09,
  /** Geser kamera ke atas pada gulir penuh. */
  scrollY: 0.3,
  /** Putar z cangkir pada gulir penuh, derajat. */
  scrollRotDeg: 4,
  /** Penghalusan pointer per bingkai 60 Hz. */
  smooth: 0.05,
  /** Gerak ambient kamera ponsel. */
  phoneX: 0.04,
  phoneXPeriod: 14,
  phoneY: 0.025,
  phoneYPeriod: 19,
};

export const FLOW = {
  period: 1.8,
  /** Geser aliran maksimum, uv (5 px di tekstur 2000 px). */
  shift: 0.0025,
  wobble: 0.0006,
  /** Paralaks internal isi cangkir, uv per satuan kamera ternormalkan. */
  parallax: 0.01,
  parallaxPhone: 0.008,
};

export const ENTRANCE = {
  beanMs: 1100,
  staggerMs: 35,
  fromZ: 1.5,
  flowMs: 1200,
  dropsDelayMs: 200,
  floatMs: 1400,
};

export const FLOAT = {
  cupY: 0.006,
  cupYPeriod: 7,
  cupRotDeg: 0.6,
  cupRotPeriod: 9,
  beanX: 0.008,
  beanY: 0.01,
  beanRotDeg: 6,
};

export const PUSH = { radius: 0.22, max: 0.05, damping: 0.1 };

export const TIER = {
  frames: 60,
  desktopMs: 22,
  phoneMs: 24,
  drops: { desktop: 48, phone: 24 },
  iterations: { full: 4, low: 2 },
};
