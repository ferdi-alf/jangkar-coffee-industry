import { describe, expect, it } from "vitest";

import { BEST_MOTION, cupFloat, easeOutBack, flowTime, swipeIntent, transition, wrap } from "./motion";

describe("transition", () => {
  it("diam di kedua ujung", () => {
    for (const p of [0, 1]) {
      const s = transition(p);
      expect(s.amount).toBeCloseTo(0, 6);
      expect(s.blurPx).toBeCloseTo(0, 6);
      expect(s.scale).toBeCloseTo(1, 6);
      expect(s.squash).toBeCloseTo(1, 6);
    }
  });

  it("puncak tepat di titik tukar: kabur maksimum, pipih, kilat", () => {
    const s = transition(BEST_MOTION.swapAt);
    expect(s.amount).toBeCloseTo(1, 6);
    expect(s.blurPx).toBeCloseTo(BEST_MOTION.blurPx, 6);
    expect(s.squash).toBeCloseTo(BEST_MOTION.squash, 6);
    expect(s.tiltDeg).toBeCloseTo(BEST_MOTION.tiltDeg, 6);
    expect(s.flash).toBeCloseTo(1, 6);
    expect(s.swapped).toBe(true);
    expect(transition(0.499).swapped).toBe(false);
  });

  it("kurva tidak meloncat di sekitar titik tukar", () => {
    const a = transition(0.4999).amount;
    const b = transition(0.5001).amount;
    expect(Math.abs(a - b)).toBeLessThan(0.01);
  });

  it("pegas melewati titik diam sekitar 4 persen, blur tidak pernah negatif", () => {
    let min = 0;
    for (let i = 0; i <= 1000; i++) {
      const s = transition(i / 1000);
      min = Math.min(min, s.amount);
      expect(s.blurPx).toBeGreaterThanOrEqual(0);
    }
    expect(-min).toBeGreaterThan(0.035);
    expect(-min).toBeLessThan(0.045);
    expect(easeOutBack(1)).toBeCloseTo(1, 9);
  });

  it("aliran dipercepat sampai empat kali di tengah transisi", () => {
    expect(transition(0.5).flowBoost).toBeCloseTo(BEST_MOTION.flowBoost, 6);
    expect(transition(0).flowBoost).toBeCloseTo(1, 6);
  });
});

describe("flowTime", () => {
  it("menjumlah dt dengan pengali", () => {
    expect(flowTime(1, 0.05, 4)).toBeCloseTo(1.2, 6);
  });
  it("dt besar (tab kembali) dijepit, tidak meloncat", () => {
    expect(flowTime(0, 5)).toBeCloseTo(0.1, 6);
    expect(flowTime(0, -1)).toBe(0);
  });
});

describe("cupFloat", () => {
  it("dalam batas 6 px dan 0,8 derajat", () => {
    for (let t = 0; t < 12; t += 0.05) {
      const f = cupFloat(t);
      expect(Math.abs(f.y)).toBeLessThanOrEqual(BEST_MOTION.floatPx + 1e-9);
      expect(Math.abs(f.rotDeg)).toBeLessThanOrEqual(BEST_MOTION.floatRotDeg + 1e-9);
    }
  });
});

describe("swipeIntent", () => {
  it("usap kiri = berikutnya, kanan = sebelumnya", () => {
    expect(swipeIntent(-60, 5, 400)).toBe(1);
    expect(swipeIntent(60, 5, 400)).toBe(-1);
  });
  it("pendek dan pelan bukan usap; gerak tegak bukan usap", () => {
    expect(swipeIntent(-20, 0, 400)).toBe(0);
    expect(swipeIntent(-60, 80, 200)).toBe(0);
  });
  it("cepat dengan jarak sedang tetap usap", () => {
    expect(swipeIntent(-30, 0, 60)).toBe(1);
  });
});

describe("wrap", () => {
  it("memutar indeks", () => {
    expect(wrap(-1, 3)).toBe(2);
    expect(wrap(3, 3)).toBe(0);
  });
});
