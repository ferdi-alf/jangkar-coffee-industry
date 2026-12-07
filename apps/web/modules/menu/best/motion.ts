/**
 * Gerak panggung best seller (docs/design/panggung-best-seller.md §1, §3). MURNI, diuji di motion.test.ts.
 * Shader dan DOM membaca angka yang sama dari sini, jadi kanvas, teks, dan uji tidak pernah berselisih.
 */

export const BEST_MOTION = {
  /** Lama transisi ganti minuman. */
  transitionMs: 900,
  /** Pecahan waktu saat tekstur ditukar (kabur maksimum). */
  swapAt: 0.5,
  /** Puncak transisi. */
  tiltDeg: 10,
  scale: 0.94,
  squash: 0.82,
  blurPx: 28,
  /** Konstanta easeOutBack untuk overshoot sekitar 4 persen. */
  back: 1.04,

  /** Aliran cipratan: periode dua fase (detik, pola pembuka cangkir) dan pengali saat transisi. */
  flowPeriodS: 1.8,
  flowBoost: 4,
  /** Melayang. */
  floatPx: 6,
  floatPeriodS: 5.2,
  floatRotDeg: 0.8,
  /** Usap ponsel. */
  swipePx: 48,
  swipeVelocity: 0.3,
};

const TAU = Math.PI * 2;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const easeInCubic = (t: number) => t * t * t;
/** Naik ke 1 dengan overshoot `BEST_MOTION.back` (sekitar 4 persen) lalu menetap tepat di 1. */
export function easeOutBack(t: number, c1 = BEST_MOTION.back) {
  const c3 = c1 + 1;
  const u = clamp(t, 0, 1) - 1;
  return 1 + c3 * u ** 3 + c1 * u ** 2;
}

export interface TransitionState {
  /** Intensitas puncak 0..1; sedikit di bawah 0 saat pegas melewati titik diam. */
  amount: number;
  tiltDeg: number;
  scale: number;
  /** Pipih horizontal (yaw palsu). */
  squash: number;
  /** Blur arah tangensial, px CSS. */
  blurPx: number;
  /** Kilat cahaya yang menyapu 0..1. */
  flash: number;
  /** Tekstur minuman baru sudah dipakai. */
  swapped: boolean;
  /** Pengali kecepatan aliran cipratan. */
  flowBoost: number;
}

/**
 * Keadaan transisi pada pecahan waktu `p` (0..1 dari 900 ms). Paruh pertama masuk ke puncak dengan
 * easeInCubic; tekstur ditukar di 0,5 saat kabur maksimum; paruh kedua kembali dengan pegas.
 */
export function transition(p: number): TransitionState {
  const t = clamp(p, 0, 1);
  const s = BEST_MOTION.swapAt;
  const amount = t < s ? easeInCubic(t / s) : 1 - easeOutBack((t - s) / (1 - s));
  const pos = Math.max(0, amount);
  return {
    amount,
    tiltDeg: amount * BEST_MOTION.tiltDeg,
    scale: 1 - amount * (1 - BEST_MOTION.scale),
    squash: 1 - pos * (1 - BEST_MOTION.squash),
    blurPx: pos * BEST_MOTION.blurPx,
    flash: Math.exp(-(((t - s) / 0.14) ** 2)) * (t > 0 && t < 1 ? 1 : 0),
    swapped: t >= s,
    flowBoost: 1 + (BEST_MOTION.flowBoost - 1) * Math.sin(Math.PI * t),
  };
}

/** Diam, dipakai di luar transisi. */
export const REST: TransitionState = transition(1);

/**
 * Waktu aliran cipratan sesudah `dt` detik. Dijumlah, bukan dihitung dari jam, supaya percepatan saat
 * transisi tidak meloncatkan aliran; `dt` dijepit supaya tab yang kembali tidak melompat.
 */
export function flowTime(prev: number, dt: number, boost = 1): number {
  return prev + Math.min(0.1, Math.max(0, dt)) * boost;
}

/** Melayang naik-turun (px CSS, y ke bawah positif) dan rotasi kecil (derajat) pada detik `t`. */
export function cupFloat(t: number): { y: number; rotDeg: number } {
  const w = (t * TAU) / BEST_MOTION.floatPeriodS;
  return {
    y: Math.sin(w) * BEST_MOTION.floatPx,
    rotDeg: Math.sin(w * 0.73 + 1.1) * BEST_MOTION.floatRotDeg,
  };
}

/**
 * Arah usap horizontal: 1 = berikutnya (usap ke kiri), -1 = sebelumnya, 0 = bukan usap. Lolos bila
 * jaraknya melewati ambang ATAU cepat (px/ms) dengan jarak minimal sepertiga ambang.
 */
export function swipeIntent(dx: number, dy: number, dtMs: number): -1 | 0 | 1 {
  if (Math.abs(dx) <= Math.abs(dy)) return 0;
  const far = Math.abs(dx) >= BEST_MOTION.swipePx;
  const fast = Math.abs(dx) / Math.max(1, dtMs) >= BEST_MOTION.swipeVelocity && Math.abs(dx) >= BEST_MOTION.swipePx / 3;
  if (!far && !fast) return 0;
  return dx < 0 ? 1 : -1;
}

/** Indeks berikutnya dengan putaran, untuk panah dan usap. */
export const wrap = (i: number, n: number) => ((i % n) + n) % n;
