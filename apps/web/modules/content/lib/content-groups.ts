/**
 * Isi situs di panel (F-20, U19 sampai U21): kelompok seksi per halaman situs, label manusiawi medan, medan yang
 * berubah, dan rute "Lihat di situs". Murni, teruji di `content-groups.test.ts`.
 *
 * Label dari KAMUS SEGMEN, bukan kolom baru: `buy.online.title` menjadi "Cara membeli · Toko daring · Judul".
 * Medan baru di basis data tetap berlabel lewat segmennya, tanpa migrasi; segmen yang belum dikenal jatuh ke
 * kunci mentahnya, dan uji memastikan tidak ada satu pun kunci di migrasi yang jatuh ke sana.
 */
import { pathFor, type SitePage } from "@/shared/constants/site-routes";

export type ContentPage =
  "home" | "products" | "menu" | "about" | "contact" | "archive";

export const PAGE_LABEL: Record<ContentPage, string> = {
  home: "Beranda",
  products: "Produk",
  menu: "Menu",
  about: "Tentang",
  contact: "Kontak",
  archive: "Tidak tampil di situs",
};

export const PAGE_ORDER: ContentPage[] = [
  "home",
  "products",
  "menu",
  "about",
  "contact",
  "archive",
];

/**
 * Seksi isi ke halaman situs. Sembilan seksi lama (hero, chain, roastery, origin, menu, keliling, about, contact,
 * outlet) dihapus dari basis data pada hari rilis 2026-12-09 (migrasi 20261209_0100, arsip di
 * docs/discovery/isi-lama.md). Kunci yang tidak dikenal jatuh ke kelompok "Tidak tampil di situs", supaya seksi
 * baru yang belum dipetakan tetap terlihat di panel alih-alih hilang.
 */
export const CONTENT_PAGE_OF: Record<string, ContentPage> = {
  home: "home",
  products: "products",
  menus: "menu",
  company: "about",
  contacts: "contact",
};

export function pageOf(sectionKey: string): ContentPage {
  return CONTENT_PAGE_OF[sectionKey] ?? "archive";
}

const SITE_PAGE: Partial<Record<ContentPage, SitePage>> = {
  home: "home",
  products: "products",
  menu: "menu",
  about: "about",
  contact: "contact",
};

/** Halaman situs bahasa Indonesia untuk tautan "Lihat di situs" (K31). Seksi tanpa halaman: null. */
export function siteHref(sectionKey: string): string | null {
  const page = SITE_PAGE[pageOf(sectionKey)];
  return page ? pathFor(page, "id") : null;
}

export interface Grouped<S> {
  page: ContentPage;
  label: string;
  sections: S[];
}

/** Seksi dikelompokkan per halaman situs menurut `PAGE_ORDER`; kelompok kosong dibuang. */
export function groupSections<S extends { key: string; sortOrder: number }>(
  sections: S[],
): Grouped<S>[] {
  return PAGE_ORDER.map((page) => ({
    page,
    label: PAGE_LABEL[page],
    sections: sections
      .filter((s) => pageOf(s.key) === page)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  })).filter((g) => g.sections.length > 0);
}

/** Kamus segmen kunci medan ke bahasa sehari-hari. */
export const SEGMENT: Record<string, string> = {
  // bagian halaman
  meta: "Data halaman",
  head: "Kepala",
  hero: "Pembuka",
  intro: "Pengantar",
  about: "Tentang",
  chain: "Rantai",
  industry: "Coffee Industry",
  products: "Produk",
  packs: "Kopi kemasan",
  beans: "Biji per asal",
  buy: "Cara membeli",
  online: "Toko daring",
  outlet: "Outlet",
  wholesale: "Grosir",
  grosir: "Grosir",
  menu: "Menu",
  menus: "Menu",
  keliling: "Keliling",
  best: "Best seller",
  roastery: "Roastery",
  origins: "Asal biji",
  process: "Proses sangrai",
  journey: "Perjalanan",
  craft: "Prinsip",
  close: "Penutup",
  visit: "Kunjungi",
  faq: "Tanya jawab",
  form: "Form pesan",
  errors: "Pesan galat",
  contact: "Kontak",
  social: "Sosial media",
  stores: "Toko",
  channels: "Kanal",
  tabs: "Tab",
  steps: "Langkah",
  facts: "Fakta",
  proofs: "Bukti",
  kebun: "Kebun",
  kemasan: "Kemasan",
  marketplace: "Marketplace",
  delivery: "Pengantaran",
  schedule: "Jadwal",
  // tahap mesin sangrai
  corong: "Corong",
  drum: "Drum",
  bak: "Bak pendingin",
  siklon: "Siklon",
  batch: "Batch",
  // minuman best seller
  kopiSusu: "Kopi Susu",
  goldLatte: "Gold Latte",
  matcha: "Matcha",
  robusta: "Robusta",
  arabika: "Arabika",
  // peran teks
  title: "Judul",
  heading: "Judul",
  strong: "Judul tebal",
  light: "Judul tipis",
  line1: "Baris 1",
  line2: "Baris 2",
  lede: "Paragraf pembuka",
  body: "Isi",
  description: "Deskripsi",
  label: "Label",
  place: "Tempat",
  value: "Nilai",
  note: "Catatan",
  notes: "Catatan",
  notesTitle: "Judul catatan",
  cta: "Tombol",
  primary: "Tombol utama",
  secondary: "Tombol kedua",
  call: "Tombol telepon",
  whatsapp: "WhatsApp",
  whatsappMessage: "Pesan WhatsApp",
  message: "Pesan",
  messagePlaceholder: "Contoh isi pesan",
  phone: "Telepon",
  address: "Alamat",
  hours: "Jam buka",
  directions: "Petunjuk arah",
  mapLabel: "Label peta",
  mapPending: "Peta belum siap",
  q: "Pertanyaan",
  a: "Jawaban",
  alt: "Teks gambar",
  aria: "Label pembaca layar",
  crestAlt: "Teks gambar lambang",
  logo: "Logo",
  logoAlt: "Teks gambar logo",
  machineAlt: "Teks gambar mesin",
  grinderAlt: "Teks gambar penggiling",
  grinderTag: "Label penggiling",
  skip: "Tautan lewati",
  play: "Tombol putar",
  pause: "Tombol jeda",
  prev: "Sebelumnya",
  next: "Berikutnya",
  pick: "Pilih",
  end: "Akhir",
  served: "Penyajian",
  available: "Tersedia",
  unavailable: "Belum tersedia",
  soldOut: "Habis",
  noPrice: "Tanpa harga",
  buyAt: "Beli di",
  store: "Toko",
  storeVisit: "Kunjungi toko",
  robustaLabel: "Label Robusta",
  arabikaLabel: "Label Arabika",
  otherLabel: "Label biji lain",
  coffeeLabel: "Label Coffee",
  nonCoffeeLabel: "Label Non-Coffee",
  originsTitle: "Judul asal biji",
  hubTitle: "Judul hub",
  hubBody: "Isi hub",
  kelilingMeta: "Keterangan keliling",
  // form pesan
  name: "Nama",
  namePlaceholder: "Contoh nama",
  email: "Surel",
  emailPlaceholder: "Contoh surel",
  emailInvalid: "Surel tidak valid",
  emailRequired: "Surel kosong",
  nameRequired: "Nama kosong",
  nameTooLong: "Nama terlalu panjang",
  messageRequired: "Pesan kosong",
  messageTooLong: "Pesan terlalu panjang",
  messageTooShort: "Pesan terlalu pendek",
  failure: "Gagal terkirim",
  success: "Berhasil terkirim",
  sending: "Sedang mengirim",
  submit: "Tombol kirim",
  invalidNotice: "Isian belum benar",
  rateLimited: "Terlalu sering",
  privacy: "Catatan privasi",
  website: "Medan jebakan",
  // kunci seksi lama (dihapus di hari rilis; tetap berlabel karena seed 20260903_0100 masih memuatnya)
  accent: "Aksen",
  after: "Sesudah",
  before: "Sebelum",
  at: "Di",
  cards: "Kartu",
  gerai: "Gerai",
  headline: "Judul utama",
  heritage: "Warisan",
  items: "Butir",
  origin: "Asal",
  price: "Harga",
  sangrai: "Sangrai",
  stages: "Tahap",
  stats: "Angka",
  subtitle: "Subjudul",
  timeline: "Timeline",
  today: "Hari ini",
};

/** Label manusiawi medan, mis. "Cara membeli · Toko daring · Judul". Segmen angka menjadi "Butir N". */
export function fieldLabel(key: string): string {
  return key
    .split(".")
    .map((seg) =>
      /^\d+$/.test(seg) ? `Butir ${Number(seg) + 1}` : (SEGMENT[seg] ?? seg),
    )
    .join(" · ");
}

/** Segmen yang tidak dikenal kamus (dipakai uji: harus kosong untuk semua kunci migrasi). */
export function unknownSegments(key: string): string[] {
  return key
    .split(".")
    .filter((seg) => !/^\d+$/.test(seg) && !(seg in SEGMENT));
}

export type Draft = Record<string, Record<"id" | "en", string>>;

/** Hanya medan yang nilainya berbeda dari seksi tersimpan (K16): A11 menerima sebagian medan. */
export function changedFields(
  section: { fields: { id: string; values: Record<"id" | "en", string> }[] },
  draft: Draft,
): { id: string; values: Record<"id" | "en", string> }[] {
  const out: { id: string; values: Record<"id" | "en", string> }[] = [];
  for (const field of section.fields) {
    const next = draft[field.id];
    if (!next) continue;
    if (next.id !== field.values.id || next.en !== field.values.en)
      out.push({ id: field.id, values: next });
  }
  return out;
}
