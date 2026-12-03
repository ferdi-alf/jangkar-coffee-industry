/**
 * Fungsi murni katalog halaman Produk: memisahkan kemasan dan biji,
 * mengelompokkan biji, merapikan harga dan tombol toko. Tanpa fetch dan tanpa
 * React supaya bisa diuji tanpa server.
 */

export type Store = "shopee" | "tokopedia";

/** Bentuk produk dari GET /products yang dipakai halaman Produk. */
export interface CatalogProduct {
  sku: string;
  slug: string;
  title: string;
  description: string | null;
  basePrice: number | null;
  priceNote: string | null;
  image: string | null;
  isSoldOut: boolean;
  isEcommerce: boolean;
  categorySlug: string | null;
  sortOrder: number;
  marketplaceLinks: { marketplace: Store; url: string }[];
  channels: { channel: string; available: boolean }[];
}

export interface BeanRowData {
  /** Slug produk, null pada cadangan kamus. */
  id: string | null;
  sku: string;
  name: string;
  price: string;
  soldOut: boolean;
}

export interface GroupedBeans {
  robusta: BeanRowData[];
  arabika: BeanRowData[];
  other: BeanRowData[];
}

export interface StoreButton {
  store: Store;
  storeName: "Shopee" | "Tokopedia";
  /** Terisi hanya bila tautan berupa https. */
  href: string | null;
}

/** Kemasan: semua yang `is_ecommerce`. Biji: kategori roastery tanpa `is_ecommerce`. */
export function splitCatalog(products: CatalogProduct[]): {
  packs: CatalogProduct[];
  beans: CatalogProduct[];
} {
  return {
    packs: products.filter((p) => p.isEcommerce),
    beans: products.filter(
      (p) => p.categorySlug === "roastery-corner" && !p.isEcommerce,
    ),
  };
}

/** Catatan harga apa adanya; angka sebagai "Rp 9.000"; selain itu kosong, tidak pernah "Rp 0". */
export function priceLabel(input: {
  basePrice: number | null;
  priceNote: string | null;
}): string {
  const note = (input.priceNote ?? "").trim();
  if (note) return note;
  if (input.basePrice !== null && input.basePrice > 0) {
    return `Rp ${input.basePrice.toLocaleString("id-ID")}`;
  }
  return "";
}

/** Nama tanpa kata jenis di depannya, karena judul kelompok sudah menyebutnya. */
function beanName(title: string): string {
  const stripped = title.trim().replace(/^(robusta|arabika|arabica)\s+/i, "");
  return stripped || title.trim();
}

/** Kelompok menurut awalan slug (dikunci, R-081), bukan menurut judul. */
export function groupBeans(beans: CatalogProduct[]): GroupedBeans {
  const grouped: GroupedBeans = { robusta: [], arabika: [], other: [] };
  for (const bean of beans) {
    const row: BeanRowData = {
      id: bean.slug,
      sku: bean.sku,
      name: beanName(bean.title),
      price: priceLabel(bean),
      soldOut: bean.isSoldOut,
    };
    if (bean.slug.startsWith("robusta-")) grouped.robusta.push(row);
    else if (bean.slug.startsWith("arabika-")) grouped.arabika.push(row);
    else grouped.other.push(row);
  }
  return grouped;
}

function isHttps(raw: string | undefined): boolean {
  if (!raw || raw.trim() === "") return false;
  try {
    return new URL(raw.trim()).protocol === "https:";
  } catch {
    return false;
  }
}

/** Dua tombol toko, Shopee lalu Tokopedia; aktif hanya untuk tautan https (R-082). */
export function storeButtons(
  links: { marketplace: Store; url: string }[],
): [StoreButton, StoreButton] {
  const build = (
    store: Store,
    storeName: StoreButton["storeName"],
  ): StoreButton => {
    const url = links.find((l) => l.marketplace === store)?.url;
    return { store, storeName, href: isHttps(url) ? url!.trim() : null };
  };
  return [build("shopee", "Shopee"), build("tokopedia", "Tokopedia")];
}

/**
 * Indeks kemasan unggulan: harga dasar tertinggi, seri dan semua kosong jatuh
 * ke yang pertama (aturan yang sama dengan `pickProducts` beranda).
 */
export function pickFeatured(packs: { basePrice: number | null }[]): number {
  let featured = 0;
  let best = -Infinity;
  packs.forEach((pack, index) => {
    const value = pack.basePrice ?? -Infinity;
    if (value > best) {
      best = value;
      featured = index;
    }
  });
  return featured;
}

/** Cadangan saat API mati: nama dari daftar kamus, tanpa harga dan tanpa id. */
export function beansFromLists(
  robusta: string[],
  arabika: string[],
): GroupedBeans {
  const toRow = (name: string): BeanRowData => ({
    id: null,
    sku: "",
    name,
    price: "",
    soldOut: false,
  });
  return { robusta: robusta.map(toRow), arabika: arabika.map(toRow), other: [] };
}
