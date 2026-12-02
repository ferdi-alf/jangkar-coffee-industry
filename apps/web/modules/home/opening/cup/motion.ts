/**
 * Fungsi murni gerak pembuka cangkir (docs/design/pembuka-cangkir.md §3, §5.2, §5.3).
 * Cermin rumus shader, supaya bisa diuji tanpa WebGL (motion.test.ts).
 */

import { CAMERA, ENTRANCE, FLOAT, FLOW, PUSH, type Bean } from "./scene";

const TAU = Math.PI * 2;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const fract = (v: number) => v - Math.floor(v);
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/** Faktor penghalusan yang tidak bergantung laju bingkai: `1 - (1 - k)^(dt x 60)`. */
export function smoothFactor(dt: number, k = CAMERA.smooth) {
  return 1 - (1 - k) ** (dt * 60);
}

/**
 * Geser kamera (satuan tinggi kotak). Desktop: pointer ternormalkan -1..1 (y ke bawah positif).
 * Ponsel: gerak ambient. Gulir 0..1 menaikkan kamera.
 */
export function cameraOffset(o: { nx: number; ny: number; scroll: number; phone: boolean; time: number }) {
  const s = clamp(o.scroll, 0, 1);
  if (o.phone) {
    return {
      tx: Math.sin((o.time * TAU) / CAMERA.phoneXPeriod) * CAMERA.phoneX,
      ty: Math.sin((o.time * TAU) / CAMERA.phoneYPeriod) * CAMERA.phoneY - s * CAMERA.scrollY,
    };
  }
  return {
    tx: clamp(o.nx, -1, 1) * CAMERA.pointerX + 0,
    ty: -clamp(o.ny, -1, 1) * CAMERA.pointerY - s * CAMERA.scrollY + 0,
  };
}

/**
 * Proyeksi off-axis dengan bidang fokus terkunci di z = 0 (cermin §5.2: kamera di (tx, ty, d), lalu
 * `P[8] = -P[0] tx / d`, `P[9] = -P[5] ty / d`). Mengembalikan koordinat layar ternormalkan dengan
 * P[0] = P[5] = 1.
 */
export function projectOffAxis(p: [number, number, number], cam: { tx: number; ty: number; d: number }): [number, number] {
  const [x, y, z] = p;
  const zv = z - cam.d;
  const w = -zv;
  const cx = x - cam.tx + (-cam.tx / cam.d) * zv;
  const cy = y - cam.ty + (-cam.ty / cam.d) * zv;
  return [cx / w, cy / w];
}

/** Hash yang sama dengan shader tetes: `fract(sin(x * 12.9898) * 43758.5453)`. */
export function hash(x: number) {
  return fract(Math.sin(x * 12.9898) * 43758.5453);
}

const dropLife = (ph: number) => smoothstep(0, 0.15, ph) * (1 - smoothstep(0.7, 1, ph));

/** Keadaan satu tetes (cermin vertex shader tetes, §5.3). `seed` empat angka 0..1. */
export function dropState(seed: [number, number, number, number], time: number) {
  const len = 1.6 + seed[0] * 1.4;
  const t = time + seed[1] * len;
  const cyc = Math.floor(t / len);
  const ph = fract(t / len);
  const tip = Math.min(63, Math.floor(hash(seed[2] + cyc) * 64));
  return { len, ph, cyc, tip, life: dropLife(ph), lifeAt: dropLife };
}

/** Dua fase aliran (§5.3): sampel p0 dan p1 dicampur dengan bobot w; sampel yang membungkus berbobot nol. */
export function flowPhase(time: number) {
  const p0 = fract(time / FLOW.period);
  const p1 = fract(time / FLOW.period + 0.5);
  return { p0, p1, w: Math.abs(p0 - 0.5) * 2 };
}

/**
 * Masuk biji (§3): tengah dan dekat datang dari arah penonton, jauh (dan yang bertanda fromBack) dari
 * kedalaman, supaya lintasannya tidak menyapu judul. Jeda 35 ms per biji
 * DI DALAM grupnya, supaya grup terbesar (7 biji) selesai di 1,31 s.
 */
export function entrance(t: number, bean: Bean, index: number, set: readonly Bean[]) {
  let order = 0;
  for (let i = 0; i < index; i++) if (set[i].group === bean.group) order++;
  const delay = (order * ENTRANCE.staggerMs) / 1000;
  const raw = clamp((t - delay) / (ENTRANCE.beanMs / 1000), 0, 1);
  const k = raw >= 1 ? 1 : easeOutCubic(raw);
  const from = bean.group === "far" || bean.fromBack ? -ENTRANCE.fromZ : ENTRANCE.fromZ;
  return { k, dz: k === 1 ? 0 : (1 - k) * from };
}

/** Amplitudo yang naik bertahap sesudah masuk (aliran 1,2 s, melayang 1,4 s). */
export function ramp(t: number, ms: number) {
  return smoothstep(0, ms / 1000, t);
}

/** Melayang cangkir: geser y dan rotasi z (radian). */
export function cupFloat(time: number, amp: number) {
  return {
    y: Math.sin((time * TAU) / FLOAT.cupYPeriod) * FLOAT.cupY * amp,
    rot: ((Math.sin((time * TAU) / FLOAT.cupRotPeriod) * FLOAT.cupRotDeg * Math.PI) / 180) * amp,
  };
}

/** Melayang satu biji: geser x, y dan rotasi (radian) dengan fase dan periodenya sendiri. */
export function beanFloat(bean: Bean, time: number, amp: number) {
  const a = (time / bean.period + bean.phase) * TAU;
  return {
    x: Math.sin(a) * FLOAT.beanX * amp,
    y: Math.cos(a * 0.77 + 1.3) * FLOAT.beanY * amp,
    rot: ((Math.sin(a * 0.61 + 0.4) * FLOAT.beanRotDeg * Math.PI) / 180) * amp,
  };
}

/** Dorongan pointer pada biji tengah: keluar dari pointer, paling banyak 0,05 dalam radius 0,22. */
export function pointerPush(bx: number, by: number, px: number, py: number) {
  const dx = bx - px;
  const dy = by - py;
  const dist = Math.hypot(dx, dy);
  if (dist >= PUSH.radius || dist < 1e-6) return { x: 0, y: 0 };
  const f = (1 - dist / PUSH.radius) ** 2 * PUSH.max;
  return { x: (dx / dist) * f, y: (dy / dist) * f };
}
