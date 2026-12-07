import { describe, expect, it } from "vitest";

import { BEST_SELLERS } from "../lib/best-sellers";

import { FRAME, inTextZone, PALETTE, pieces } from "./scene";

describe("pieces", () => {
  it("deterministik, sehingga still sama dengan kanvas diam", () => {
    expect(pieces("matcha", false)).toEqual(pieces("matcha", false));
  });

  it("ponsel: bahan dekat enam butir, lapisannya tetap ada (S-47)", () => {
    const p = pieces("kopi-susu", true);
    expect(p.filter((x) => x.layer === "near")).toHaveLength(6);
    expect(new Set(p.map((x) => x.layer))).toEqual(new Set(["far", "mid", "near"]));
  });

  it("bahan sesuai minuman: serpih emas hanya gold latte, tetes matcha hanya matcha", () => {
    expect(pieces("gold-latte", false).some((x) => x.kind === 2)).toBe(true);
    expect(pieces("kopi-susu", false).some((x) => x.kind === 2 || x.kind === 3)).toBe(false);
    expect(pieces("matcha", false).some((x) => x.kind === 3)).toBe(true);
  });

  it("desktop: tidak ada bahan di zona judul dan nama", () => {
    for (const b of BEST_SELLERS) {
      for (const p of pieces(b.asset, false)) expect(inTextZone(p.x, p.y)).toBe(false);
    }
  });

  it("tidak ada bahan di tengah badan gelas", () => {
    for (const b of BEST_SELLERS) {
      for (const p of pieces(b.asset, false)) expect(Math.hypot(p.x, p.y)).toBeGreaterThan(0.2);
    }
  });
});

describe("palet dan bingkai", () => {
  it("setiap minuman punya palet tetes", () => {
    for (const b of BEST_SELLERS) expect(PALETTE[b.asset].base).toHaveLength(3);
  });
  it("aspek kotak ponsel 1 : 1,12", () => {
    expect(1 / FRAME.phone.aspect).toBeCloseTo(1.12, 6);
  });
});
