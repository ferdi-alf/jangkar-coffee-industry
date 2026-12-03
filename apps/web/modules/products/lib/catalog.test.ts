import { describe, expect, it } from "vitest";
import {
  beansFromLists,
  groupBeans,
  pickFeatured,
  priceLabel,
  splitCatalog,
  storeButtons,
  type CatalogProduct,
} from "./catalog";

const item = (
  over: Partial<CatalogProduct> & { slug: string },
): CatalogProduct => ({
  sku: over.slug.toUpperCase(),
  title: over.slug,
  description: null,
  basePrice: null,
  priceNote: null,
  image: null,
  isSoldOut: false,
  isEcommerce: false,
  categorySlug: "roastery-corner",
  sortOrder: 0,
  marketplaceLinks: [],
  channels: [],
  ...over,
});

const today: CatalogProduct[] = [
  item({ slug: "kopi-bubuk-80gr", title: "Kopi Bubuk 80gr", isEcommerce: true }),
  item({ slug: "kopi-bubuk-200gr", title: "Kopi Bubuk 200gr", isEcommerce: true }),
  item({ slug: "robusta-gold-series-250gr", title: "Robusta Gold Series 250gr", isEcommerce: true }),
  item({ slug: "arabika-gold-series-250gr", title: "Arabika Gold Series 250gr", isEcommerce: true }),
  item({ slug: "robusta-kerinci", title: "Robusta Kerinci", priceNote: "19k / 100gr" }),
  item({ slug: "robusta-roasted-beans", title: "Robusta Bengkulu", priceNote: "19k / 100gr" }),
  item({ slug: "robusta-semendo", title: "Robusta Semendo" }),
  item({ slug: "arabika-gayo", title: "Arabika Gayo" }),
  item({ slug: "arabika-papua-wamena", title: "Arabika Papua Wamena" }),
  item({ slug: "arabika-toraja-sapan", title: "Arabica Toraja Sapan" }),
  item({ slug: "es-kopi-susu", title: "Es Kopi Susu", categorySlug: "signature-series" }),
  item({ slug: "americano", title: "Americano", categorySlug: null }),
];

describe("splitCatalog dan groupBeans (V2)", () => {
  it("memisahkan empat kemasan dan enam biji, menu lain tidak masuk", () => {
    const { packs, beans } = splitCatalog(today);
    expect(packs).toHaveLength(4);
    expect(beans).toHaveLength(6);
    expect(beans.map((b) => b.slug)).not.toContain("es-kopi-susu");
  });

  it("Bengkulu masuk Robusta dan kata jenis dibuang dari nama", () => {
    const g = groupBeans(splitCatalog(today).beans);
    expect(g.robusta.map((r) => r.name)).toEqual(["Kerinci", "Bengkulu", "Semendo"]);
    expect(g.robusta[1].id).toBe("robusta-roasted-beans");
    expect(g.arabika.map((r) => r.name)).toEqual(["Gayo", "Papua Wamena", "Toraja Sapan"]);
    expect(g.other).toEqual([]);
    expect(g.robusta[0].price).toBe("19k / 100gr");
  });
});

describe("priceLabel (V3)", () => {
  it("angka, catatan, nol, null, dan kosong", () => {
    expect(priceLabel({ basePrice: 9000, priceNote: null })).toMatch(/^Rp\s9\.000$/);
    expect(priceLabel({ basePrice: 9000, priceNote: " 19k / 100gr " })).toBe("19k / 100gr");
    expect(priceLabel({ basePrice: 0, priceNote: null })).toBe("");
    expect(priceLabel({ basePrice: null, priceNote: null })).toBe("");
    expect(priceLabel({ basePrice: null, priceNote: "  " })).toBe("");
  });
});

describe("storeButtons (V4)", () => {
  it("urutan Shopee lalu Tokopedia, keduanya https aktif", () => {
    const b = storeButtons([
      { marketplace: "tokopedia", url: "https://tokopedia.com/x" },
      { marketplace: "shopee", url: "https://shopee.co.id/x" },
    ]);
    expect(b.map((s) => s.store)).toEqual(["shopee", "tokopedia"]);
    expect(b.map((s) => s.href)).toEqual(["https://shopee.co.id/x", "https://tokopedia.com/x"]);
    expect(b.map((s) => s.storeName)).toEqual(["Shopee", "Tokopedia"]);
  });

  it("kosong, http, javascript, dan sampah tidak aktif", () => {
    expect(storeButtons([])[0].href).toBeNull();
    expect(storeButtons([{ marketplace: "shopee", url: "" }])[0].href).toBeNull();
    expect(storeButtons([{ marketplace: "shopee", url: "http://shopee.co.id" }])[0].href).toBeNull();
    expect(storeButtons([{ marketplace: "shopee", url: "javascript:alert(1)" }])[0].href).toBeNull();
    expect(storeButtons([{ marketplace: "shopee", url: "bukan url" }])[0].href).toBeNull();
    const [shopee, toko] = storeButtons([
      { marketplace: "shopee", url: "http://x.id" },
      { marketplace: "tokopedia", url: "https://t.id/a" },
    ]);
    expect(shopee.href).toBeNull();
    expect(toko.href).toBe("https://t.id/a");
  });
});

describe("groupBeans lanjutan dan cadangan (V5)", () => {
  it("slug tanpa awalan ke other, habis dibawa", () => {
    const g = groupBeans([
      item({ slug: "house-blend", title: "House Blend" }),
      item({ slug: "arabika-gayo", title: "Arabika Gayo", isSoldOut: true }),
    ]);
    expect(g.other.map((r) => r.sku)).toEqual(["HOUSE-BLEND"]);
    expect(g.arabika[0].soldOut).toBe(true);
  });

  it("cadangan dari kamus tanpa id dan tanpa harga", () => {
    const g = beansFromLists(["Kerinci"], ["Gayo", "Toraja"]);
    expect(g.robusta).toEqual([
      { id: null, sku: "", name: "Kerinci", price: "", soldOut: false },
    ]);
    expect(g.arabika).toHaveLength(2);
    expect(g.other).toEqual([]);
  });
});

describe("pickFeatured", () => {
  it("harga tertinggi menang, seri dan semua kosong ke yang pertama", () => {
    expect(pickFeatured([{ basePrice: 9000 }, { basePrice: 30000 }, { basePrice: 30000 }])).toBe(1);
    expect(pickFeatured([{ basePrice: null }, { basePrice: null }])).toBe(0);
    expect(pickFeatured([])).toBe(0);
  });
});
