import { describe, expect, it } from "vitest";
import type { MenuCategory } from "@/modules/home/constants/menu-data";
import {
  countMenuItems,
  fillTemplate,
  hoursSentence,
  pickDrinks,
  pickProducts,
  wholesaleHref,
  type PreviewProductSource,
} from "./home-preview";

const product = (
  sku: string,
  basePrice?: number | null,
  price = "Rp 35.000",
): PreviewProductSource => ({
  sku,
  name: `Produk ${sku}`,
  price,
  image: `/${sku}.jpg`,
  links: {},
  basePrice,
});

describe("V5 pickProducts", () => {
  it("memakai tiga pertama dan memilih harga dasar tertinggi sebagai unggulan", () => {
    const result = pickProducts([
      product("a", 10),
      product("b", 30),
      product("c", 20),
      product("d", 99),
    ]);
    expect(result.featured?.sku).toBe("b");
    expect(result.others.map((p) => p.sku)).toEqual(["a", "c"]);
  });

  it("satu produk menjadi unggulan tanpa lainnya", () => {
    const result = pickProducts([product("a", 5)]);
    expect(result.featured?.sku).toBe("a");
    expect(result.others).toEqual([]);
  });

  it("kosong tidak galat", () => {
    expect(pickProducts([])).toEqual({ featured: null, others: [] });
  });

  it("semua basePrice null: unggulan yang pertama", () => {
    const result = pickProducts([
      product("a", null),
      product("b"),
      product("c", null),
    ]);
    expect(result.featured?.sku).toBe("a");
    expect(result.others.map((p) => p.sku)).toEqual(["b", "c"]);
  });

  it("seri mempertahankan yang lebih awal", () => {
    expect(pickProducts([product("a", 10), product("b", 10)]).featured?.sku).toBe("a");
  });

  it("harga Rp 0 atau spasi menjadi kosong", () => {
    const result = pickProducts([
      product("a", 1, "Rp 0"),
      product("b", 0, "  "),
    ]);
    expect(result.featured?.price).toBe("");
    expect(result.others[0].price).toBe("");
  });
});

describe("V6 pickDrinks dan countMenuItems", () => {
  // Produk tanpa kategori sudah dibuang lebih awal oleh getOutletMenu (R-079).
  const menu: MenuCategory[] = [
    {
      id: "c1",
      name: "Signature",
      items: [
        { name: "A", price: "8k" },
        { name: "B", price: "9k", soldOut: true },
        { name: "C", price: "10k" },
        { name: "D", price: "10k" },
        { name: "E", price: "10k" },
        { name: "F", price: "10k" },
        { name: "G", price: "10k" },
      ],
    },
    { id: "c2", name: "Lain", items: [{ name: "X", price: "1k" }] },
  ];

  it("membawa soldOut, false bila tidak ada, dan memotong ke 6", () => {
    const drinks = pickDrinks(menu);
    expect(drinks).toHaveLength(6);
    expect(drinks[0]).toEqual({ name: "A", price: "8k", soldOut: false });
    expect(drinks[1].soldOut).toBe(true);
    expect(drinks.map((d) => d.name)).not.toContain("X");
  });

  it("menu kosong atau kategori pertama kosong memberi []", () => {
    expect(pickDrinks([])).toEqual([]);
    expect(pickDrinks([{ id: "e", name: "E", items: [] }, menu[1]])).toEqual([]);
  });

  it("countMenuItems menjumlah semua kategori, 0 untuk kosong", () => {
    expect(countMenuItems(menu)).toBe(8);
    expect(countMenuItems([])).toBe(0);
  });

  it("countMenuItems tidak menghitung kelompok roastery-corner", () => {
    const withRoastery: MenuCategory[] = [
      ...menu,
      {
        id: "roastery-corner",
        name: "Roastery Corner",
        items: [
          { name: "R1", price: "50k" },
          { name: "R2", price: "60k" },
        ],
      },
    ];
    expect(countMenuItems(withRoastery)).toBe(8);
  });
});

describe("V7 wholesaleHref, fillTemplate, hoursSentence", () => {
  const base = {
    whatsapp: "https://wa.me/628999993030",
    phoneHref: "tel:+628999993030",
    phone: "0899 999 3030",
    message: "Halo Jangkar, saya mau pesan grosir",
  };

  it("wa.me: teks pesan terpasang", () => {
    const r = wholesaleHref(base);
    expect(r?.kind).toBe("whatsapp");
    const url = new URL(r!.href);
    expect(url.origin + url.pathname).toBe("https://wa.me/628999993030");
    expect(url.searchParams.get("text")).toBe(base.message);
  });

  it("api.whatsapp.com: parameter phone dipertahankan, text lama diganti", () => {
    const r = wholesaleHref({
      ...base,
      whatsapp: "https://api.whatsapp.com/send?phone=628999993030&text=lama",
    });
    const url = new URL(r!.href);
    expect(url.searchParams.get("phone")).toBe("628999993030");
    expect(url.searchParams.getAll("text")).toEqual([base.message]);
  });

  it("tanpa whatsapp jatuh ke telepon", () => {
    expect(wholesaleHref({ ...base, whatsapp: "" })).toEqual({
      kind: "phone",
      href: "tel:+628999993030",
      label: "0899 999 3030",
    });
  });

  it("label telepon dari phoneHref bila nomor tampilan kosong", () => {
    const r = wholesaleHref({ ...base, whatsapp: "", phone: "" });
    expect(r).toEqual({ kind: "phone", href: "tel:+628999993030", label: "+628999993030" });
  });

  it("whatsapp tidak valid atau http jatuh ke telepon", () => {
    expect(wholesaleHref({ ...base, whatsapp: "bukan url" })?.kind).toBe("phone");
    expect(wholesaleHref({ ...base, whatsapp: "http://wa.me/1" })?.kind).toBe("phone");
  });

  it("tanpa keduanya null", () => {
    expect(wholesaleHref({ ...base, whatsapp: "", phoneHref: "", phone: "" })).toBeNull();
  });

  it("hoursSentence dengan dan tanpa jam", () => {
    const t = "Menu lengkap diseduh setiap hari. Buka {hours}.";
    expect(hoursSentence(t, "08.00 sampai 22.00")).toBe(
      "Menu lengkap diseduh setiap hari. Buka 08.00 sampai 22.00.",
    );
    expect(hoursSentence(t, null)).toBe("Menu lengkap diseduh setiap hari.");
  });

  it("hoursSentence tidak mengulang kata Buka dari data outlet", () => {
    const t = "Menu lengkap diseduh setiap hari. Buka {hours}.";
    expect(hoursSentence(t, "Buka Setiap Hari, 08.00 sampai 20.00")).toBe(
      "Menu lengkap diseduh setiap hari. Buka Setiap Hari, 08.00 sampai 20.00.",
    );
    expect(hoursSentence("Open {hours}.", "Open daily, 8 to 20")).toBe("Open daily, 8 to 20.");
    expect(hoursSentence(t, "Buka")).toBe("Menu lengkap diseduh setiap hari.");
  });

  it("fillTemplate dengan count 0 dan 30", () => {
    const t =
      "Biji yang sama dari roastery kami, digiling di bar outlet HQ Sako. {count} item di menu outlet.";
    expect(fillTemplate(t, { count: 0 })).toBe(
      "Biji yang sama dari roastery kami, digiling di bar outlet HQ Sako.",
    );
    expect(fillTemplate(t, { count: 30 })).toBe(
      "Biji yang sama dari roastery kami, digiling di bar outlet HQ Sako. 30 item di menu outlet.",
    );
  });
});

describe("wholesaleHref hanya menerima alamat WhatsApp (temuan review F-01)", () => {
  it("alamat https bukan WhatsApp jatuh ke telepon", () => {
    expect(
      wholesaleHref({ whatsapp: "https://contoh.com/chat", phoneHref: "tel:+628999993030", phone: "0899 999 3030", message: "Halo" }),
    ).toEqual({ kind: "phone", href: "tel:+628999993030", label: "0899 999 3030" });
  });
});
