import { describe, expect, it } from "vitest";
import type { ProductListItem } from "@/modules/product/contracts/product";
import { categoryCounts, groupKeliling, storeStatus, uncategorizedCount } from "./list-boards";

function item(title: string, categorySlug: string | null, categoryId: string | null = categorySlug): ProductListItem {
  return {
    id: title,
    sku: title,
    slug: title,
    title,
    description: null,
    basePrice: 8000,
    priceNote: null,
    image: null,
    status: "published",
    isEcommerce: false,
    isSignature: false,
    isFavourite: false,
    isSoldOut: false,
    sortOrder: 0,
    categoryId,
    categorySlug,
    marketplaceLinks: [],
    channels: [{ channel: "keliling", available: true }],
  };
}

const COFFEE = ["Kopi Susu JangkaR", "Americano", "Kopi Susu Gula Aren", "Kopi Milo", "Salted Caramel Latte", "Jangkar Gold Latte"];
const NON = ["Lemon Tea", "Teh Tarik", "Signature Chocolate", "Matcha Latte"];

describe("groupKeliling", () => {
  const items = [
    item(COFFEE[0], "signature-series"),
    item(NON[0], "non-coffee"),
    ...COFFEE.slice(1, 5).map((t) => item(t, "classic-coffee")),
    ...NON.slice(1).map((t) => item(t, "non-coffee")),
    item(COFFEE[5], "signature-series"),
  ];

  it("memisah 6 kopi dan 4 non-kopi dari 10 item", () => {
    const [coffee, non] = groupKeliling(items);
    expect(coffee.id).toBe("coffee");
    expect(coffee.name).toBe("Coffee");
    expect(coffee.items.map((i) => i.title)).toEqual(COFFEE);
    expect(non.id).toBe("non-coffee");
    expect(non.name).toBe("Non-Coffee");
    expect(non.items.map((i) => i.title)).toEqual(NON);
  });

  it("produk tanpa kategori masuk Coffee", () => {
    const [coffee, non] = groupKeliling([item("Tanpa", null)]);
    expect(coffee.items).toHaveLength(1);
    expect(non.items).toHaveLength(0);
  });

  it("kosong tetap mengembalikan dua kelompok kosong", () => {
    const groups = groupKeliling([]);
    expect(groups.map((g) => g.id)).toEqual(["coffee", "non-coffee"]);
    expect(groups.every((g) => g.items.length === 0)).toBe(true);
  });

  it("tidak mengelompokkan menurut nama", () => {
    const [coffee, non] = groupKeliling([item("X", "tanpa-kopi")]);
    expect(coffee.items).toHaveLength(1);
    expect(non.items).toHaveLength(0);
  });
});

describe("categoryCounts dan uncategorizedCount", () => {
  const products = [item("a", "x", "c1"), item("b", "x", "c1"), item("c", "y", "c2"), item("d", null, null)];

  it("menghitung per id kategori, kategori tanpa produk dibaca 0", () => {
    const counts = categoryCounts(products);
    expect(counts).toEqual({ c1: 2, c2: 1 });
    expect(counts["c3"] ?? 0).toBe(0);
  });

  it("produk tanpa kategori tidak masuk hitungan, dihitung terpisah", () => {
    expect(categoryCounts(products)[""]).toBeUndefined();
    expect(uncategorizedCount(products)).toBe(1);
  });

  it("daftar kosong", () => {
    expect(categoryCounts([])).toEqual({});
    expect(uncategorizedCount([])).toBe(0);
  });
});

describe("storeStatus (R-082)", () => {
  it("empat produk roastery tanpa tautan: tidak aktif", () => {
    for (let i = 0; i < 4; i++) {
      expect(storeStatus([])).toEqual({ active: [], inactive: true });
    }
  });

  it("tautan kosong atau http: tidak dihitung", () => {
    const status = storeStatus([
      { marketplace: "shopee", url: "" },
      { marketplace: "tokopedia", url: "http://tokopedia.com/jangkar" },
    ]);
    expect(status.active).toEqual([]);
    expect(status.inactive).toBe(true);
  });

  it("https: aktif dengan label manusiawi", () => {
    const status = storeStatus([{ marketplace: "shopee", url: "https://shopee.co.id/jangkar" }]);
    expect(status.active).toEqual([{ platform: "shopee", label: "Shopee" }]);
    expect(status.inactive).toBe(false);
  });

  it("campuran: hanya yang https", () => {
    const status = storeStatus([
      { marketplace: "shopee", url: "http://shopee.co.id/x" },
      { marketplace: "tokopedia", url: "https://tokopedia.com/jangkar" },
    ]);
    expect(status.active).toEqual([{ platform: "tokopedia", label: "Tokopedia" }]);
    expect(status.inactive).toBe(false);
  });

  it("menolak skema berbahaya", () => {
    expect(storeStatus([{ marketplace: "shopee", url: "javascript:alert(1)" }]).inactive).toBe(true);
  });
});
