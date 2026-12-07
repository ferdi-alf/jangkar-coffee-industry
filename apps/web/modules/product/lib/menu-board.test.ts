import { describe, expect, it } from "vitest";

import type { ProductListItem } from "../contracts/product";
import { channelText, filterCounts, groupMenu, priceText } from "./menu-board";

const item = (over: Partial<ProductListItem>): ProductListItem => ({
  id: over.sku ?? "x",
  sku: "X-1",
  slug: "x",
  title: "X",
  description: null,
  basePrice: 10000,
  priceNote: null,
  image: null,
  status: "published",
  isEcommerce: false,
  isSignature: false,
  isFavourite: false,
  isSoldOut: false,
  sortOrder: 0,
  categoryId: "sig",
  categorySlug: "signature-series",
  marketplaceLinks: [],
  channels: [{ channel: "outlet", available: true }],
  ...over,
});

const categories = [
  { id: "snk", name: "Snacks", sortOrder: 5 },
  { id: "sig", name: "Signature Series", sortOrder: 1 },
];

const items = [
  item({ sku: "SIG-1", title: "Kopi Susu Jangkar" }),
  item({ sku: "SNA-1", title: "Kentang Goreng", categoryId: "snk", categorySlug: "snacks", isSoldOut: true }),
  item({ sku: "KEL-1", title: "Americano", categoryId: null, categorySlug: null }),
  item({ sku: "SIG-2", title: "Gold Latte", status: "draft" }),
];

describe("groupMenu", () => {
  it("tanpa kategori pertama, lalu kategori menurut urutan", () => {
    const groups = groupMenu(items, categories, "all", "");
    expect(groups.map((g) => g.name)).toEqual(["Tanpa kategori", "Signature Series", "Snacks"]);
    expect(groups[0].uncategorized).toBe(true);
  });

  it("saringan dan cari", () => {
    expect(groupMenu(items, categories, "soldout", "").flatMap((g) => g.items.map((i) => i.sku))).toEqual(["SNA-1"]);
    expect(groupMenu(items, categories, "all", "gold").flatMap((g) => g.items.map((i) => i.sku))).toEqual(["SIG-2"]);
    expect(groupMenu(items, categories, "all", "sig-1")).toHaveLength(1);
  });

  it("kategori yang tidak termuat tetap tampil dengan slugnya", () => {
    const groups = groupMenu([item({ categoryId: "arsip", categorySlug: "lama" })], categories, "all", "");
    expect(groups).toEqual([expect.objectContaining({ id: "arsip", name: "lama" })]);
  });
});

describe("filterCounts", () => {
  it("menghitung tiap saringan", () => {
    expect(filterCounts(items)).toEqual({ all: 4, soldout: 1, uncategorized: 1, unpublished: 1 });
  });
});

describe("teks baris", () => {
  it("harga tidak pernah Rp 0", () => {
    expect(priceText({ basePrice: 12000, priceNote: null })).toBe("Rp 12.000");
    expect(priceText({ basePrice: null, priceNote: "19k / 100gr" })).toBe("19k / 100gr");
    expect(priceText({ basePrice: 0, priceNote: null })).toBe("Belum ada harga");
  });

  it("kanal", () => {
    expect(channelText(item({ channels: [{ channel: "outlet", available: true }, { channel: "keliling", available: true }] }))).toBe(
      "Outlet, Keliling",
    );
    expect(channelText(item({ channels: [] }))).toBe("Tanpa kanal");
  });
});
