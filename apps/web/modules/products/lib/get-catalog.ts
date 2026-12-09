import "server-only";

import {
  ECOMMERCE_PRODUCTS,
  MARKETPLACES,
} from "@/modules/home/constants/menu-data";
import {
  beansFromLists,
  groupBeans,
  pickFeatured,
  priceLabel,
  splitCatalog,
  storeButtons,
  type CatalogProduct,
  type GroupedBeans,
  type StoreButton,
} from "./catalog";

/**
 * Katalog halaman Produk dari basis data, dengan cadangan konstanta dan kamus
 * bila API mati saat build (K10). Kegagalan dicatat ke konsol build.
 */
export interface PackData {
  /** Slug produk, null pada cadangan. */
  id: string | null;
  sku: string;
  name: string;
  description: string | null;
  price: string;
  image: string;
  soldOut: boolean;
  atOutlet: boolean;
  stores: [StoreButton, StoreButton];
}

export interface RoasteryCatalog {
  packs: PackData[];
  featured: number;
  beans: GroupedBeans;
  source: "api" | "fallback";
  /** Produk terbit apa adanya (kemasan dan biji), untuk data terstruktur `Product` (F-08). Kosong pada cadangan. */
  products: CatalogProduct[];
}

const API = process.env.API_ORIGIN ?? "http://localhost:4000";
const DEFAULT_IMAGE = "/roastery/kopi-bubuk-200gr.webp";

function fallbackCatalog(fallbackLists: {
  robusta: string[];
  arabika: string[];
}): RoasteryCatalog {
  const packs: PackData[] = ECOMMERCE_PRODUCTS.map((p) => ({
    id: null,
    sku: p.sku,
    name: p.name,
    description: null,
    price: p.price,
    image: p.image,
    soldOut: false,
    atOutlet: false,
    stores: storeButtons(
      MARKETPLACES.flatMap((m) => {
        const url = p.links[m];
        return url ? [{ marketplace: m, url }] : [];
      }),
    ),
  }));
  return {
    packs,
    featured: pickFeatured(
      ECOMMERCE_PRODUCTS.map((p) => ({ basePrice: p.basePrice ?? null })),
    ),
    beans: beansFromLists(fallbackLists.robusta, fallbackLists.arabika),
    source: "fallback",
    products: [],
  };
}

export async function getRoasteryCatalog(
  locale: string,
  fallbackLists: { robusta: string[]; arabika: string[] },
): Promise<RoasteryCatalog> {
  try {
    const res = await fetch(
      `${API}/products?status=published&perPage=100&sort=sort_order&order=asc&locale=${locale}`,
      { next: { revalidate: 300 } },
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const body = (await res.json()) as {
      success: boolean;
      data: CatalogProduct[];
      meta?: { hasNext?: boolean };
    };
    if (!body.success || !Array.isArray(body.data) || body.data.length === 0) {
      throw new Error("kosong");
    }

    // API membatasi perPage 100. Lebih dari itu, produk di ujung sort_order hilang dari halaman:
    // jangan diam, catat di log build supaya pengambilan berhalaman ditambahkan.
    if (body.meta?.hasNext) {
      console.warn("[produk] lebih dari 100 produk terbit, sebagian tidak terbaca; tambahkan pengambilan berhalaman");
    }

    const { packs, beans } = splitCatalog(body.data);
    const grouped = groupBeans(beans);
    for (const row of grouped.other) {
      console.warn("[produk] biji tanpa awalan jenis:", row.sku);
    }

    return {
      packs: packs.map((p) => ({
        id: p.slug,
        sku: p.sku,
        name: p.title,
        description: p.description,
        price: priceLabel(p),
        image:
          p.image ??
          ECOMMERCE_PRODUCTS.find((e) => e.sku === p.sku)?.image ??
          DEFAULT_IMAGE,
        soldOut: p.isSoldOut,
        atOutlet: p.channels.some((c) => c.channel === "outlet" && c.available),
        stores: storeButtons(p.marketplaceLinks),
      })),
      featured: pickFeatured(packs),
      beans: grouped,
      source: "api",
      products: [...packs, ...beans],
    };
  } catch (error) {
    console.warn(
      "[produk] gagal membaca katalog dari API, memakai cadangan:",
      error instanceof Error ? error.message : error,
    );
    return fallbackCatalog(fallbackLists);
  }
}
