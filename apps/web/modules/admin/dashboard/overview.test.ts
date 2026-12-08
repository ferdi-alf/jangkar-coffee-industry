import { describe, expect, it } from "vitest";

import { arcPath, attentionItems, auditSentence, catalogFigures, dayChange, entityLabel, greeting, groupAudit, originRows, primaryAction, summarySentence, today, totalVisits, weekAverage, weekdayShort, type Overview } from "./overview";

const base: Overview = {
  counts: {
    products: 40,
    publishedProducts: 40,
    ecommerceProducts: 4,
    soldOutProducts: 0,
    categories: 6,
    outlets: 1,
    contactNew: 2,
    contactTotal: 3,
  },
  trackingConfigured: true,
  visitsByDay: [
    { date: "2026-12-06", visits: 40, uniques: 10 },
    { date: "2026-12-07", visits: 330, uniques: 41 },
  ],
  visitsByCountry: [],
  translation: [
    { entity: "product", total: 40, id: 40, en: 40 },
    { entity: "category", total: 6, id: 6, en: 6 },
  ],
  channelCounts: [],
  recentAudit: [],
};

describe("attentionItems", () => {
  it("selalu membawa baris pesan dan habis, tanpa baris terjemahan bila lengkap", () => {
    const items = attentionItems(base);
    expect(items.map((i) => i.key)).toEqual(["messages", "soldout"]);
    expect(items[0]).toMatchObject({ tone: "act", text: "2 pesan baru belum dibaca" });
    expect(items[0].href).toBeUndefined();
    expect(items[1]).toMatchObject({ tone: "ok", text: "Tidak ada item yang habis" });
  });

  it("menambah pencatat mati di atas dan terjemahan kurang di bawah", () => {
    const items = attentionItems({
      ...base,
      trackingConfigured: false,
      translation: [{ entity: "product", total: 40, id: 40, en: 37 }],
    });
    expect(items[0].key).toBe("tracking");
    expect(items[0].tone).toBe("danger");
    expect(items.at(-1)).toMatchObject({ key: "translation", text: "3 entri belum punya versi English" });
  });
});

describe("pembuka", () => {
  it("aksi utama ke pesan bila ada pesan baru, selain itu ke menu", () => {
    expect(primaryAction(base).href).toBe("/pesan");
    expect(primaryAction({ ...base, counts: { ...base.counts, contactNew: 0 } }).href).toBe("/menu");
    expect(primaryAction(undefined).href).toBe("/menu");
  });

  it("kalimat keadaan tanpa angka", () => {
    expect(summarySentence(base)).toBe("Ada pesan yang menunggu dibaca. Semua menu tersedia.");
    expect(summarySentence(base)).not.toMatch(/\d/);
  });

  it("sapaan menurut jam Jakarta", () => {
    expect(greeting(new Date("2026-12-07T01:00:00Z"))).toBe("Selamat pagi");
    expect(greeting(new Date("2026-12-07T14:46:00Z"))).toBe("Selamat malam");
  });
});

describe("angka", () => {
  it("total dan hari ini", () => {
    expect(totalVisits(base)).toBe(370);
    expect(today(base)).toMatchObject({ visits: 330, uniques: 41 });
    expect(today(base).week).toHaveLength(2);
  });

  it("masuk panel beruntun dirangkum, lalu dibatasi", () => {
    const login = (at: string, actor = "a") => ({ action: "login", entity: "admin_user", summary: null, at, actor });
    const rows = [
      login("2026-12-07T14:58:00Z"),
      login("2026-12-07T14:46:00Z"),
      login("2026-11-30T06:31:00Z"),
      { action: "update", entity: "product", summary: "x", at: "2026-11-30T06:00:00Z", actor: "a" },
      login("2026-11-29T06:00:00Z", "b"),
    ];
    const grouped = groupAudit(rows, 3);
    expect(grouped.map((g) => g.times)).toEqual([2, 1, 1]);
    expect(grouped).toHaveLength(3);
  });

  it("jejak dalam bahasa Indonesia", () => {
    expect(auditSentence({ action: "login", entity: "admin_user", summary: null, at: "", actor: null })).toBe("Masuk panel");
    expect(auditSentence({ action: "update", entity: "product", summary: null, at: "", actor: null })).toBe("Mengubah produk");
    expect(auditSentence({ action: "delete", entity: "timeline", summary: null, at: "", actor: null })).toBe("Menghapus tonggak");
  });
});

describe("catalogFigures (K8)", () => {
  it("empat angka katalog, masing-masing sekali, tanpa habis dan pesan baru", () => {
    const figs = catalogFigures(base);
    expect(figs.map((f) => [f.key, f.value])).toEqual([
      ["published", 40],
      ["roastery", 4],
      ["categories", 6],
      ["outlets", 1],
    ]);
    expect(figs[0]!.unit).toBe("dari 40 produk tayang");
    const values = figs.map((f) => f.value);
    expect(values).not.toContain(base.counts.contactNew);
  });

  it("menulis 0, bukan kosong, untuk katalog kosong", () => {
    const empty = { counts: { ...base.counts, publishedProducts: 0, products: 0, ecommerceProducts: 0, categories: 0, outlets: 0 } };
    expect(catalogFigures(empty).every((f) => f.value === 0)).toBe(true);
    expect(catalogFigures(empty)[0]!.unit).toBe("dari 0 produk tayang");
  });

  it("isi situs dan timeline ikut kesiapan dan daftar perhatian (K29, V29)", () => {
    expect(entityLabel("page_content")).toBe("Isi situs");
    expect(entityLabel("timeline_entry")).toBe("Timeline");
    const items = attentionItems({
      ...base,
      translation: [
        { entity: "product", total: 40, id: 40, en: 40 },
        { entity: "page_content", total: 230, id: 230, en: 228 },
        { entity: "timeline_entry", total: 3, id: 3, en: 2 },
      ],
    });
    expect(items.at(-1)).toMatchObject({ key: "translation", text: "3 entri belum punya versi English" });
  });
});

describe("kartu Hari ini (P6)", () => {
  const week = [3, 5, 2, 8, 6, 4, 7].map((visits, i) => ({ date: `2026-12-0${i + 1}`, visits, uniques: 1 }));

  it("menyebut perubahan dari kemarin dengan kata, termasuk turun dan sama", () => {
    expect(dayChange(week)).toEqual({ delta: 3, direction: "up", text: "naik 3 dari kemarin" });
    expect(dayChange(week.slice(0, 6))?.text).toBe("turun 2 dari kemarin");
    expect(dayChange([week[0]!, { ...week[0]!, date: "2026-12-02" }])?.direction).toBe("same");
    expect(dayChange(week.slice(0, 1))).toBeNull();
  });

  it("menghitung rata-rata minggu dibulatkan, nol untuk minggu kosong", () => {
    expect(weekAverage(week)).toBe(5);
    expect(weekAverage([])).toBe(0);
  });

  it("membaca hari dari tanggal kalender tanpa bergeser zona", () => {
    expect(weekdayShort("2026-12-07")).toBe("Sen");
    expect(weekdayShort("2026-12-13")).toBe("Min");
  });

  it("membentuk garis lengkung dari data, datar di dasar bila semua nol, tidak menembus batas", () => {
    const d = arcPath([0, 0, 0], 100, 40);
    expect(d).toBe("M6 34 C13.3 34 35.3 34 50 34 C64.7 34 86.7 34 94 34");
    const curve = arcPath(week.map((w) => w.visits), 140, 56);
    const ys = [...curve.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((m) => Number(m[2]));
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(6);
    expect(Math.max(...ys)).toBeLessThanOrEqual(50);
    expect(curve.startsWith("M6 ")).toBe(true);
  });
});

describe("asal pengunjung (P7)", () => {
  const rows = Array.from({ length: 45 }, (_, i) => i);
  it("membatasi ke 10 teratas dan menghitung sisanya", () => {
    expect(originRows(rows, false)).toEqual({ shown: rows.slice(0, 10), hidden: 35 });
    expect(originRows(rows, true).shown).toHaveLength(45);
    expect(originRows(rows.slice(0, 7), false)).toEqual({ shown: rows.slice(0, 7), hidden: 0 });
  });
});
