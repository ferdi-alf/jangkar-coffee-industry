import { describe, expect, it } from "vitest";
import { cleanEntry, orderJourney, yearLabel, type JourneyEntry } from "./journey";

const entry = (id: string, over: Partial<JourneyEntry> = {}): JourneyEntry => ({
  id,
  year: 2023,
  yearEnd: null,
  sortOrder: 0,
  title: id,
  subtitle: null,
  description: null,
  ...over,
});

const a = entry("a", { year: 2023, sortOrder: 0, title: "Langkah Pertama", subtitle: "Roastery" });
const b = entry("b", { year: 2025, sortOrder: 1, title: "Gerai Fisik Pertama Buka" });
const c = entry("c", { year: 2024, sortOrder: 2, title: "Armada Keliling Bergerak" });

describe("orderJourney", () => {
  it("mode year mengurutkan menurut tahun naik", () => {
    expect(orderJourney([a, b, c], "year").map((e) => e.id)).toEqual(["a", "c", "b"]);
  });

  it("mode owner mengurutkan menurut sortOrder saja", () => {
    expect(orderJourney([c, b, a], "owner").map((e) => e.id)).toEqual(["a", "b", "c"]);
  });

  it("tahun sama diurutkan menurut sortOrder", () => {
    const x = entry("x", { year: 2024, sortOrder: 5 });
    const y = entry("y", { year: 2024, sortOrder: 1 });
    expect(orderJourney([x, y], "year").map((e) => e.id)).toEqual(["y", "x"]);
  });

  it("tidak mengubah array asal", () => {
    const input = [a, b, c];
    orderJourney(input, "year");
    expect(input.map((e) => e.id)).toEqual(["a", "b", "c"]);
  });
});

describe("yearLabel", () => {
  it("yearEnd kosong menjadi satu tahun", () => {
    expect(yearLabel(a)).toBe("2023");
  });

  it("yearEnd sama dengan tahun menjadi satu tahun", () => {
    expect(yearLabel(entry("x", { yearEnd: 2023 }))).toBe("2023");
  });

  it("yearEnd lebih kecil dari tahun menjadi satu tahun", () => {
    expect(yearLabel(entry("x", { yearEnd: 2020 }))).toBe("2023");
  });

  it("yearEnd lebih besar menjadi rentang", () => {
    expect(yearLabel(entry("x", { yearEnd: 2025 }))).toBe("2023 sampai 2025");
  });

  it("kata rentang bisa diganti", () => {
    expect(yearLabel(entry("x", { yearEnd: 2025 }), true, "to")).toBe("2023 to 2025");
  });

  it("show false menghasilkan null", () => {
    expect(yearLabel(a, false)).toBeNull();
  });
});

describe("cleanEntry", () => {
  it("subtitle kosong menjadi null", () => {
    expect(cleanEntry(entry("x", { subtitle: "" })).subtitle).toBeNull();
  });

  it("description spasi saja menjadi null", () => {
    expect(cleanEntry(entry("x", { description: "  \n " })).description).toBeNull();
  });

  it("description dua baris tetap membawa baris baru", () => {
    expect(cleanEntry(entry("x", { description: "satu\ndua" })).description).toBe("satu\ndua");
  });

  it("judul dan subtitle berisi tetap", () => {
    const r = cleanEntry(a);
    expect(r.title).toBe("Langkah Pertama");
    expect(r.subtitle).toBe("Roastery");
  });
});
