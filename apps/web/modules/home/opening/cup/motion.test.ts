import { describe, expect, it } from "vitest";

import { BEANS_DESKTOP, BEANS_PHONE } from "./scene";
import { cameraOffset, dropState, entrance, flowPhase, projectOffAxis } from "./motion";

describe("gerak cangkir", () => {
  it("kamera diam di tengah, dijepit di sudut, gulir menaikkan kamera", () => {
    const rest = cameraOffset({ nx: 0, ny: 0, scroll: 0, phone: false, time: 0 });
    expect(rest.tx).toBeCloseTo(0, 9);
    expect(rest.ty).toBeCloseTo(0, 9);
    const corner = cameraOffset({ nx: 5, ny: -5, scroll: 0, phone: false, time: 0 });
    expect(corner.tx).toBeCloseTo(0.14, 9);
    expect(corner.ty).toBeCloseTo(0.09, 9);
    const other = cameraOffset({ nx: -5, ny: 5, scroll: 0, phone: false, time: 0 });
    expect(other.tx).toBeCloseTo(-0.14, 9);
    expect(other.ty).toBeCloseTo(-0.09, 9);
    const scrolled = cameraOffset({ nx: 0, ny: 0, scroll: 1, phone: false, time: 0 });
    expect(scrolled.ty).toBeCloseTo(-0.3, 9);
  });

  it("bidang fokus z = 0 tidak bergeser oleh geseran kamera", () => {
    const d = 2.9;
    let seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    for (let i = 0; i < 50; i++) {
      const p: [number, number, number] = [rnd(), rnd(), 0];
      const tx = rnd() * 0.2;
      const ty = rnd() * 0.4;
      const a = projectOffAxis(p, { tx, ty, d });
      const b = projectOffAxis(p, { tx: 0, ty: 0, d });
      expect(Math.abs(a[0] - b[0])).toBeLessThan(1e-6);
      expect(Math.abs(a[1] - b[1])).toBeLessThan(1e-6);
    }
  });

  it("biji dekat bergeser lebih jauh dan berlawanan dengan biji jauh", () => {
    const d = 2.9;
    const shift = (z: number) =>
      projectOffAxis([0.3, 0.1, z], { tx: 0.14, ty: 0, d })[0] - projectOffAxis([0.3, 0.1, z], { tx: 0, ty: 0, d })[0];
    const near = shift(1);
    const far = shift(-0.8);
    expect(Math.abs(near)).toBeGreaterThan(Math.abs(far));
    expect(Math.sign(near)).toBe(-Math.sign(far));
  });

  it("tetes mati di awal dan akhir hidupnya, indeks ujung 0..63", () => {
    for (let i = 0; i < 40; i++) {
      const s: [number, number, number, number] = [(i * 0.37) % 1, (i * 0.61) % 1, (i * 0.13) % 1, (i * 0.29) % 1];
      for (let t = 0; t < 12; t += 0.37) {
        const st = dropState(s, t);
        expect(st.tip).toBeGreaterThanOrEqual(0);
        expect(st.tip).toBeLessThanOrEqual(63);
        expect(Number.isInteger(st.tip)).toBe(true);
      }
      expect(dropState(s, 0).lifeAt(0)).toBe(0);
      expect(dropState(s, 0).lifeAt(1)).toBe(0);
    }
  });

  it("bobot dua fase di 0..1 dan kontinu saat fase membungkus", () => {
    for (let t = 0; t < 8; t += 0.013) {
      const a = flowPhase(t);
      expect(a.w).toBeGreaterThanOrEqual(0);
      expect(a.w).toBeLessThanOrEqual(1);
      const b = flowPhase(t + 1e-4);
      expect(Math.abs(b.w - a.w)).toBeLessThan(1e-3);
    }
    // Saat p0 membungkus, sampel p0 tidak dipakai (w = 1); saat p1 membungkus, sampel p1 tidak dipakai (w = 0).
    expect(flowPhase(1.8 - 1e-6).w).toBeCloseTo(1, 4);
    expect(flowPhase(0.9 - 1e-6).w).toBeCloseTo(0, 4);
  });

  it("semua biji di pose akhir pada t >= 1,6 s", () => {
    for (const set of [BEANS_DESKTOP, BEANS_PHONE]) {
      set.forEach((bean, i) => {
        const e = entrance(1.6, bean, i, set);
        expect(e.k).toBe(1);
        expect(e.dz).toBe(0);
      });
    }
  });
});
