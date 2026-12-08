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

/* ── Kartu Hari ini (polish putaran 1, P6) ─────────────────────────────────────────────────────────────── */

export type WeekDay = Overview["visitsByDay"][number];

/** Perubahan hari ini terhadap kemarin, sebagai kalimat yang membawa makna sendiri (bukan warna saja). */
export function dayChange(week: WeekDay[]): { delta: number; direction: "up" | "down" | "same"; text: string } | null {
  if (week.length < 2) return null;
  const delta = week[week.length - 1]!.visits - week[week.length - 2]!.visits;
  if (delta > 0) return { delta, direction: "up", text: `naik ${num(delta)} dari kemarin` };
  if (delta < 0) return { delta, direction: "down", text: `turun ${num(-delta)} dari kemarin` };
  return { delta: 0, direction: "same", text: "sama dengan kemarin" };
}

/** Rata-rata muat halaman per hari dalam jendela minggu, dibulatkan. Nol bila tidak ada hari. */
export function weekAverage(week: WeekDay[]): number {
  if (week.length === 0) return 0;
  return Math.round(week.reduce((sum, d) => sum + d.visits, 0) / week.length);
}

const WEEKDAY = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/** Inisial hari dari tanggal ISO `YYYY-MM-DD` (tanggal kalender, jadi dibaca sebagai UTC agar tidak bergeser). */
export function weekdayShort(iso: string): string {
  const day = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return WEEKDAY[day] ?? "";
}

/**
 * Garis lengkung dari nilai minggu untuk sudut kartu Hari ini: kurva Catmull-Rom yang diubah ke Bezier kubik,
 * melewati setiap titik. Bentuknya dari data (bukan hiasan acak); semua nol menjadi garis datar di dasar.
 */
export function arcPath(values: number[], width: number, height: number, pad = 6): string {
  if (values.length === 0) return "";
  const max = Math.max(...values, 0);
  const step = values.length > 1 ? (width - pad * 2) / (values.length - 1) : 0;
  const points = values.map((v, i) => ({
    x: pad + i * step,
    y: max === 0 ? height - pad : height - pad - (v / max) * (height - pad * 2),
  }));
  const r = (n: number) => Math.round(n * 10) / 10;
  if (points.length === 1) return `M${r(points[0]!.x)} ${r(points[0]!.y)}`;
  let d = `M${r(points[0]!.x)} ${r(points[0]!.y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    /* Lengkung tidak boleh menembus dasar atau atap (cacah tidak bisa negatif). */
    const clamp = (y: number) => Math.min(height - pad, Math.max(pad, y));
    d += ` C${r(c1.x)} ${r(clamp(c1.y))} ${r(c2.x)} ${r(clamp(c2.y))} ${r(p2.x)} ${r(p2.y)}`;
  }
  return d;
}

/* ── Asal pengunjung (P7) ─────────────────────────────────────────────────────────────────────────────── */

/** Negara teratas untuk desktop; sisanya di balik "Tampilkan semua". */
export const ORIGIN_TOP = 10;

export function originRows<T>(rows: T[], expanded: boolean, limit = ORIGIN_TOP): { shown: T[]; hidden: number } {
  if (expanded || rows.length <= limit) return { shown: rows, hidden: 0 };
  return { shown: rows.slice(0, limit), hidden: rows.length - limit };
}
