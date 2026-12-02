import { describe, expect, it } from "vitest";

import { HUB, pointerTarget, settled, smoothFactor, stepCam, sway, uvOffset } from "./motion";

describe("mesin 2.5D peta jalur: gerak", () => {
  const vp = { w: 1440, h: 900 };
  const center = { x: 400, y: 300 };

  it("pointer di pusat mesin memberi kamera diam", () => {
    expect(pointerTarget(center, center, vp)).toEqual({ x: 0, y: -0 });
  });

  it("pointer kanan bawah: kamera ke kanan dan ke bawah (y uv negatif), dibatasi -1..1", () => {
    const t = pointerTarget({ x: 400 + 360, y: 300 + 225 }, center, vp);
    expect(t.x).toBeCloseTo(0.5);
    expect(t.y).toBeCloseTo(-0.5);
    const far = pointerTarget({ x: 5000, y: -5000 }, center, vp);
    expect(far).toEqual({ x: 1, y: 1 });
  });

  it("geser paling banyak sekitar 3 persen lebar ke tiap arah", () => {
    const [ux, uy] = uvOffset({ x: 1, y: -1 });
    expect(Math.abs(ux) * 0.5).toBeLessThanOrEqual(0.03);
    expect(Math.abs(uy) * 0.5).toBeGreaterThanOrEqual(0.02);
  });

  it("ayunan ponsel pelan dan terbatas", () => {
    for (let t = 0; t < 60; t += 0.25) {
      const s = sway(t);
      expect(Math.abs(s.x)).toBeLessThanOrEqual(HUB.swayX);
      expect(Math.abs(s.y)).toBeLessThanOrEqual(HUB.swayY);
    }
    // Perubahan per bingkai 60 Hz kecil: tidak ada lompatan.
    const a = sway(3);
    const b = sway(3 + 1 / 60);
    expect(Math.abs(a.x - b.x)).toBeLessThan(0.005);
  });

  it("penghalusan tidak bergantung laju bingkai dan berhenti di target", () => {
    const target = { x: 1, y: 0.5 };
    let a = { x: 0, y: 0 };
    let b = { x: 0, y: 0 };
    for (let i = 0; i < 60; i++) a = stepCam(a, target, 1 / 60);
    for (let i = 0; i < 120; i++) b = stepCam(b, target, 1 / 120);
    expect(a.x).toBeCloseTo(b.x, 3);
    expect(smoothFactor(1)).toBeLessThan(1);
    let c = { x: 0, y: 0 };
    for (let i = 0; i < 600; i++) c = stepCam(c, target, 1 / 60);
    expect(settled(c, target)).toBe(true);
  });
});
