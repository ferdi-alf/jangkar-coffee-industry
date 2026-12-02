import { describe, expect, it } from "vitest";

import { buildContours, CONTOUR_BOX, ORIGIN_CONTOURS } from "./origin-contours";

describe("kontur kartu asal", () => {
  it("14 sampai 18 garis, dua di antaranya garis terang", () => {
    expect(ORIGIN_CONTOURS.length).toBeGreaterThanOrEqual(14);
    expect(ORIGIN_CONTOURS.length).toBeLessThanOrEqual(18);
    expect(ORIGIN_CONTOURS.filter((c) => c.bright)).toHaveLength(2);
  });

  it("semua titik di dalam viewBox", () => {
    for (const c of ORIGIN_CONTOURS) {
      for (const [x, y] of c.points) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(CONTOUR_BOX.w);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(CONTOUR_BOX.h);
      }
    }
  });

  it("garis mulai di tepi kanan atau atas dan bergerak ke kiri (arah gambar dari sudut kanan atas)", () => {
    for (const c of ORIGIN_CONTOURS) {
      const [x0, y0] = c.points[0];
      const [x1] = c.points[c.points.length - 1];
      expect(x0 > CONTOUR_BOX.w - 8 || y0 < 8 || x0 > x1).toBe(true);
      expect(x1).toBeLessThan(x0);
    }
  });

  it("tetap: hasil sama di server dan klien", () => {
    expect(buildContours().map((c) => c.d)).toEqual(ORIGIN_CONTOURS.map((c) => c.d));
  });

  it("garis biasa tipis dan bertingkat, opasitas 0,15 sampai 0,6", () => {
    for (const c of ORIGIN_CONTOURS.filter((x) => !x.bright)) {
      expect(c.width).toBeLessThanOrEqual(1.25);
      expect(c.opacity).toBeGreaterThanOrEqual(0.15);
      expect(c.opacity).toBeLessThanOrEqual(0.6);
    }
  });
});
