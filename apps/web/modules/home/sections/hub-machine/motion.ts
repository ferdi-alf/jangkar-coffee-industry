/**
 * Gerak mesin 2.5D stasiun peta jalur (E2c tahap 4). Fungsi murni, diuji di motion.test.ts.
 *
 * Satuan kamera: -1..1 per sumbu, x ke kanan, y ke atas (ruang uv). Shader menggeser sampel sebesar
 * `cam x HUB.parallax x (kedalaman - 0,5)`, jadi isi paling dekat dan paling jauh bergeser paling banyak
 * `HUB.parallax / 2` lebar gambar ke arah berlawanan.
 */
export const HUB = {
  /** uv per satuan kamera: ujung ke ujung 6 persen lebar (sekitar 3 persen ke tiap arah). */
  parallax: 0.06,
  /** Penghalusan per bingkai 60 Hz, sama dengan CAMERA.smooth pembuka cangkir. */
  smooth: 0.05,
  /** Ayunan ponsel: amplitudo satuan kamera dan periode detik (pola CAMERA.phoneX/phoneY pembuka). */
  swayX: 0.6,
  swayXPeriod: 14,
  swayY: 0.35,
  swayYPeriod: 19,
  /** Di bawah selisih ini kamera dianggap diam dan kanvas tidak digambar ulang. */
  epsilon: 0.0004,
};

const TAU = Math.PI * 2;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export interface Cam {
  x: number;
  y: number;
}

/**
 * Target kamera dari pointer layar, relatif pusat mesin, dinormalkan setengah viewport: pointer di
 * kanan mesin = kamera ke kanan; pointer di bawah = kamera ke bawah (y negatif di ruang uv).
 */
export function pointerTarget(
  pointer: { x: number; y: number },
  center: { x: number; y: number },
  viewport: { w: number; h: number },
): Cam {
  return {
    x: clamp((pointer.x - center.x) / Math.max(1, viewport.w / 2), -1, 1),
    y: -clamp((pointer.y - center.y) / Math.max(1, viewport.h / 2), -1, 1),
  };
}

/** Ayunan pelan ponsel pada detik `t`; dua sinus dengan periode tidak sebanding supaya tidak terasa berulang. */
export function sway(t: number): Cam {
  return {
    x: Math.sin((t * TAU) / HUB.swayXPeriod) * HUB.swayX,
    y: Math.sin((t * TAU) / HUB.swayYPeriod) * HUB.swayY,
  };
}

/** Faktor penghalusan yang tidak bergantung laju bingkai: `1 - (1 - k)^(dt x 60)`. */
export function smoothFactor(dt: number, k = HUB.smooth) {
  return 1 - (1 - k) ** (clamp(dt, 0, 0.1) * 60);
}

/** Satu langkah kamera menuju target. */
export function stepCam(cur: Cam, target: Cam, dt: number): Cam {
  const k = smoothFactor(dt);
  return { x: cur.x + (target.x - cur.x) * k, y: cur.y + (target.y - cur.y) * k };
}

/** Kamera sudah cukup dekat ke target untuk berhenti menggambar. */
export function settled(cur: Cam, target: Cam) {
  return Math.abs(cur.x - target.x) < HUB.epsilon && Math.abs(cur.y - target.y) < HUB.epsilon;
}

/** Offset uv yang dikirim ke shader (`parallaxUv(..., offset, ...)`). */
export function uvOffset(cam: Cam): [number, number] {
  return [cam.x * HUB.parallax, cam.y * HUB.parallax];
}
