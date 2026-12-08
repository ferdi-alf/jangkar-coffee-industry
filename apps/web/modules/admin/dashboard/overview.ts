/**
 * Fungsi murni Ringkasan situs (docs/design/panel.md bagian 3). Teruji di `overview.test.ts`.
 *
 * Bentuk `Overview` sepadan dengan `apps/api/src/modules/stats/stats.contract.ts`.
 */
export interface Overview {
  counts: {
    products: number;
    publishedProducts: number;
    ecommerceProducts: number;
    soldOutProducts: number;
    categories: number;
    outlets: number;
    contactNew: number;
    contactTotal: number;
  };
  trackingConfigured: boolean;
  visitsByDay: { date: string; visits: number; uniques: number }[];
  visitsByCountry: { country: string | null; visits: number; uniques: number }[];
  translation: { entity: string; total: number; id: number; en: number }[];
  channelCounts: { channel: string; count: number }[];
  recentAudit: { action: string; entity: string; summary: string | null; at: string; actor: string | null }[];
}

const nf = new Intl.NumberFormat("id-ID");
export const num = (value: number) => nf.format(value);

/** Sapaan menurut jam di zona Jakarta, karena owner dan staff bekerja di Palembang. */
export function greeting(now: Date): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Jakarta" }).format(now),
  );
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export function longDate(now: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(now);
}

export interface AttentionItem {
  key: string;
  tone: "act" | "ok" | "danger";
  text: string;
  href?: string;
  link?: string;
}

/**
 * Daftar "perlu perhatian". Dua baris tetap (pesan dan habis) supaya "tidak ada" juga terbaca; terjemahan dan
 * pencatat kunjungan hanya muncul bila bermasalah. Angka pesan baru dan item habis tampil HANYA di sini.
 */
export function attentionItems(data: Overview): AttentionItem[] {
  const items: AttentionItem[] = [];
  const { contactNew, soldOutProducts } = data.counts;

  if (!data.trackingConfigured) {
    items.push({
      key: "tracking",
      tone: "danger",
      text: "Pencatat kunjungan mati, jadi kunjungan tidak terhitung. Minta developer mengisi kunci pencatat di Vercel.",
    });
  }

  items.push(
    contactNew > 0
      ? /* Tanpa tautan: tombol utama kepala halaman sudah "Baca pesan" (satu aksi per tujuan). */
        { key: "messages", tone: "act", text: `${num(contactNew)} pesan baru belum dibaca` }
      : { key: "messages", tone: "ok", text: "Tidak ada pesan baru", href: "/pesan", link: "Pesan" },
  );

  items.push(
    soldOutProducts > 0
      ? { key: "soldout", tone: "act", text: `${num(soldOutProducts)} item ditandai habis`, href: "/menu", link: "Periksa" }
      : { key: "soldout", tone: "ok", text: "Tidak ada item yang habis", href: "/menu", link: "Menu" },
  );

  const missing = data.translation.reduce((sum, row) => sum + Math.max(0, row.total - row.en), 0);
  if (missing > 0) {
    items.push({
      key: "translation",
      tone: "act",
      text: `${num(missing)} entri belum punya versi English`,
      href: "/content",
      link: "Isi",
    });
  }

  return items;
}

/** Satu kalimat keadaan untuk pembuka; tanpa angka, karena angkanya sudah di daftar perhatian. */
export function summarySentence(data: Overview): string {
  if (!data.trackingConfigured) return "Pencatat kunjungan sedang mati. Hal lain berjalan.";
  const parts: string[] = [];
  parts.push(data.counts.contactNew > 0 ? "Ada pesan yang menunggu dibaca." : "Kotak pesan sudah bersih.");
  parts.push(data.counts.soldOutProducts > 0 ? "Sebagian menu sedang habis." : "Semua menu tersedia.");
  return parts.join(" ");
}

/** Aksi utama pembuka: ke Pesan bila ada pesan baru, selain itu ke Menu utama. */
export function primaryAction(data: Overview | undefined): { href: string; label: string } {
  if (data && data.counts.contactNew > 0) return { href: "/pesan", label: "Baca pesan" };
  return { href: "/menu", label: "Buka menu utama" };
}

export function today(data: Overview) {
  const days = data.visitsByDay;
  const last = days.at(-1) ?? { date: "", visits: 0, uniques: 0 };
  return { ...last, week: days.slice(-7) };
}

export function totalVisits(data: Overview): number {
  return data.visitsByDay.reduce((sum, day) => sum + day.visits, 0);
}

const ENTITY: Record<string, string> = {
  product: "Produk",
  category: "Kategori",
  outlet: "Outlet",
  page_content: "Isi situs",
  timeline_entry: "Timeline",
  timeline: "Tonggak",
  media: "Gambar",
  seo: "Setelan SEO",
  settings: "Setelan",
  contact: "Kontak",
  contact_message: "Pesan",
  admin_user: "Akun panel",
  content: "Isi situs",
  content_section: "Isi situs",
};

/**
 * Angka katalog untuk blok Katalog di kolom Kesiapan isi (catatan gate 2, K8). Menggantikan kalimat katalog lama,
 * jadi tiap angka muncul sekali di halaman: habis dan pesan baru tetap hanya di daftar perhatian.
 */
export interface CatalogFigure {
  key: "published" | "roastery" | "categories" | "outlets";
  value: number;
  unit: string;
}

export function catalogFigures(data: Pick<Overview, "counts">): CatalogFigure[] {
  const c = data.counts;
  return [
    { key: "published", value: c.publishedProducts, unit: `dari ${num(c.products)} produk tayang` },
    { key: "roastery", value: c.ecommerceProducts, unit: "produk roastery" },
    { key: "categories", value: c.categories, unit: "kategori" },
    { key: "outlets", value: c.outlets, unit: "outlet" },
  ];
}

export const entityLabel = (entity: string) => ENTITY[entity] ?? "Isi situs";

const VERB: Record<string, string> = {
  create: "Menambah",
  update: "Mengubah",
  delete: "Menghapus",
};

/** Kalimat jejak dalam bahasa Indonesia: "Masuk panel", "Mengubah produk", bukan kode `update`. */
export function auditSentence(row: Overview["recentAudit"][number]): string {
  if (row.action === "login") return "Masuk panel";
  const verb = VERB[row.action] ?? "Mengubah";
  return `${verb} ${entityLabel(row.entity).toLowerCase()}`;
}

export function shortDateTime(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}

export interface AuditEntry {
  row: Overview["recentAudit"][number];
  times: number;
}

/**
 * Jejak untuk ditampilkan: masuk panel beruntun oleh orang yang sama di hari yang sama dirangkum jadi satu
 * ("Masuk panel, 3 kali"), lalu dibatasi `limit` peristiwa. Tanpa ini sembilan dari dua belas baris berbunyi
 * sama dan perubahan isi yang sebenarnya tenggelam.
 */
export function groupAudit(rows: Overview["recentAudit"], limit = 6): AuditEntry[] {
  const out: AuditEntry[] = [];
  for (const row of rows) {
    const last = out.at(-1);
    if (
      last &&
      row.action === "login" &&
      last.row.action === "login" &&
      last.row.actor === row.actor &&
      last.row.at.slice(0, 10) === row.at.slice(0, 10)
    ) {
      last.times += 1;
      continue;
    }
    out.push({ row, times: 1 });
  }
  return out.slice(0, limit);
}

export const shortDay = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
