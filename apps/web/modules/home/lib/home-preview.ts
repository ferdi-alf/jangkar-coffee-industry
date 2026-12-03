import type {
  EcommerceProduct,
  MenuCategory,
} from "@/modules/home/constants/menu-data";

/**
 * Fungsi murni untuk bagian pratinjau beranda (produk, menu, hub Coffee
 * Industry). Tanpa fetch dan tanpa React supaya bisa diuji tanpa server.
 */

/** Produk sumber dengan harga dasar angka, dipakai hanya untuk memilih unggulan. */
export type PreviewProductSource = EcommerceProduct & {
  basePrice?: number | null;
};

export interface PreviewProduct {
  sku: string;
  name: string;
  price: string;
  image: string;
}

export interface PreviewDrink {
  name: string;
  price: string;
  soldOut: boolean;
}

const PREVIEW_PRODUCT_COUNT = 3;

/** Harga "Rp 0" menyesatkan, jadi dikosongkan dan UI tidak menampilkannya. */
function cleanPrice(price: string): string {
  const trimmed = (price ?? "").trim();
  if (trimmed === "" || /^Rp\s*0$/.test(trimmed)) return "";
  return price;
}

/**
 * Ambil tiga produk pertama. Urutan masukan sudah urutan pilihan pemilik,
 * jadi tidak diurutkan ulang. Unggulan: harga dasar tertinggi, harga kosong
 * dihitung terendah, seri mempertahankan yang lebih awal.
 */
export function pickProducts(products: PreviewProductSource[]): {
  featured: PreviewProduct | null;
  others: PreviewProduct[];
} {
  const picked = products.slice(0, PREVIEW_PRODUCT_COUNT);
  if (picked.length === 0) return { featured: null, others: [] };

  let featuredIndex = 0;
  let best = picked[0].basePrice ?? -Infinity;
  picked.forEach((product, index) => {
    const value = product.basePrice ?? -Infinity;
    if (value > best) {
      best = value;
      featuredIndex = index;
    }
  });

  const toPreview = (p: PreviewProductSource): PreviewProduct => ({
    sku: p.sku,
    name: p.name,
    price: cleanPrice(p.price),
    image: p.image,
  });

  return {
    featured: toPreview(picked[featuredIndex]),
    others: picked.filter((_, i) => i !== featuredIndex).map(toPreview),
  };
}

/**
 * Minuman pratinjau dari kategori PERTAMA saja: urutan kategori adalah
 * pilihan pemilik. Produk tanpa kategori sudah dibuang lebih awal.
 */
export function pickDrinks(menu: MenuCategory[], max = 6): PreviewDrink[] {
  const first = menu[0];
  if (!first) return [];
  return first.items.slice(0, max).map((item) => ({
    name: item.name,
    price: item.price,
    soldOut: item.soldOut === true,
  }));
}

/**
 * Jumlah item untuk kalimat "{count} item di menu outlet". Roastery Corner tidak
 * dihitung: ia tidak ada di papan menu, jadi angkanya harus sama dengan papan.
 */
export { countMenuItems } from "@/modules/menu/lib/menu";

type TemplateValue = string | number | null | undefined;

function isBlank(value: TemplateValue): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "number") return value === 0;
  return value.trim() === "";
}

/**
 * Isi templat per kalimat. Kalimat yang memuat placeholder tanpa nilai
 * (kosong, null, atau 0) dibuang utuh, supaya halaman tidak pernah menulis
 * "Buka ." atau "0 item".
 */
export function fillTemplate(
  template: string,
  values: Record<string, TemplateValue>,
): string {
  const sentences = template.split(/(?<=[.!?])\s+/);
  const kept: string[] = [];
  for (const sentence of sentences) {
    const names = [...sentence.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    if (names.some((name) => isBlank(values[name]))) continue;
    kept.push(
      sentence.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name])),
    );
  }
  return kept.join(" ").trim();
}

/**
 * Kalimat jam buka; hilang sendiri bila jam belum diisi.
 *
 * Templat sudah membawa kata "Buka"/"Open", sedangkan medan jam outlet di panel
 * biasa diisi utuh ("Buka Setiap Hari, 08.00 sampai 20.00"). Kata pembuka di
 * awal jam dibuang supaya situs tidak menulis "Buka Buka Setiap Hari".
 */
export function hoursSentence(template: string, hours: string | null): string {
  const trimmed = hours?.replace(/^\s*(buka|open)\b[\s,:]*/i, "") ?? null;
  return fillTemplate(template, { hours: trimmed });
}

export type WholesaleLink =
  | { kind: "whatsapp"; href: string }
  | { kind: "phone"; href: string; label: string };

/**
 * Tautan pesan grosir. WhatsApp diutamakan dengan teks pesan terisi; bila
 * alamatnya kosong atau bukan https, jatuh ke telepon (K10). Tanpa keduanya
 * null, tidak pernah tautan ke alamat kosong.
 */
export function wholesaleHref(input: {
  whatsapp: string | null;
  phoneHref: string | null;
  phone: string | null;
  message: string;
}): WholesaleLink | null {
  const whatsapp = (input.whatsapp ?? "").trim();
  if (whatsapp) {
    try {
      const url = new URL(whatsapp);
      // Hanya alamat WhatsApp: nilai lain di setelan jatuh ke telepon, bukan ke situs sembarang.
      if (url.protocol === "https:" && (url.hostname === "wa.me" || url.hostname === "api.whatsapp.com")) {
        url.searchParams.set("text", input.message);
        return { kind: "whatsapp", href: url.toString() };
      }
    } catch {
      // Tidak valid: lanjut ke cadangan telepon.
    }
  }

  const phoneHref = (input.phoneHref ?? "").trim();
  if (phoneHref) {
    const label = (input.phone ?? "").trim() || phoneHref.replace(/^tel:/, "");
    return { kind: "phone", href: phoneHref, label };
  }
  return null;
}
