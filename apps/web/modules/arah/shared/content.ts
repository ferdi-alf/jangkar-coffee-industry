/**
 * Isi bersama kedua slice arah desain (tahap 5). Semua fakta dari dokumen proyek, tanpa angka karangan:
 * sepuluh daerah asal dari owner (docs/tugas-sebelum-tahap-5.md), roastery dan outlet di Sako, menu
 * outlet dan Jangkar Keliling, kemasan di Shopee dan Tokopedia. Tidak ada tahun berdiri, kapasitas
 * mesin, atau jumlah batch, karena tidak satu pun tercatat (Q-022).
 */

export const NAV_LINKS = [
  { href: "/id/produk", label: "Produk", main: true },
  { href: "/id/menu", label: "Menu" },
  { href: "/id/tentang", label: "Tentang" },
  { href: "/id/kontak", label: "Kontak" },
] as const;

export const LANGS = [
  { code: "id", label: "ID", flag: "/flags/id.svg", name: "Bahasa Indonesia", current: true },
  { code: "en", label: "EN", flag: "/flags/us.svg", name: "English", current: false },
] as const;

export const ORIGINS = {
  robusta: [
    { name: "Pagar Alam", region: "Sumatera Selatan" },
    { name: "Kerinci", region: "Jambi" },
    { name: "Gayo", region: "Aceh" },
    { name: "Temanggung", region: "Jawa Tengah" },
    { name: "Sidikalang", region: "Sumatera Utara" },
    { name: "Bengkulu", region: "Bengkulu" },
  ],
  arabika: [
    { name: "Gayo", region: "Takengon, Aceh" },
    { name: "Wamena", region: "Lembah Baliem, Papua" },
    { name: "Toraja Sapan", region: "Sulawesi Selatan" },
    { name: "Semendo", region: "Sumatera Selatan" },
  ],
} as const;

/* Pilihan headline dari copy deck (docs/design/copy.md); opsi pertama yang direkomendasikan. */
export const HERO = {
  place: "Roastery Jangkar · Sako, Palembang",
  strong: "Disangrai di Sako,",
  light: "dari Gayo sampai Wamena.",
  lede: "Kami menyangrai sepuluh kopi robusta dan arabika dari sembilan daerah di mesin kami sendiri, lalu mengemasnya untuk diseduh di rumah.",
  primary: { href: "/id/produk", label: "Lihat produk" },
  secondary: { href: "/id/menu", label: "Lihat menu outlet" },
  facts: [
    { value: "6 robusta, 4 arabika", label: "dari sembilan daerah" },
    { value: "Batch kecil", label: "profil sangrai kami atur sendiri" },
    { value: "Outlet dan Keliling", label: "diseduh di Sako dan di jalan" },
  ],
} as const;

/** Empat tahap satu batch, urut menurut jalan biji di mesin. `part` cocok dengan titik di still dan nama objek GLB. */
export const STEPS = [
  {
    part: "corong",
    title: "Biji hijau masuk lewat corong",
    body: "Biji hijau robusta dan arabika dari sembilan daerah dituang ke corong, lalu turun ke drum lewat gerbang biji.",
  },
  {
    part: "drum",
    title: "Drum berputar di atas api",
    body: "Biji diaduk terus di dalam drum panas. Lewat kaca intip dan sonde suhu, kami menentukan kapan sangrai selesai.",
  },
  {
    part: "bak",
    title: "Turun ke bak pendingin",
    body: "Pintu drum dibuka, biji jatuh ke bak dan diaduk lengan berputar supaya cepat dingin dan matangnya berhenti.",
  },
  {
    part: "siklon",
    title: "Siklon menarik sekam dan asap",
    body: "Kipas bermotor biru di puncak siklon menarik asap dan kulit ari yang lepas saat sangrai. Sekamnya jatuh ke wadah di bawah siklon, jadi yang masuk kemasan hanya bijinya.",
  },
  {
    part: "grinder",
    title: "Digiling di bar outlet",
    body: "Biji sangrai kami digiling di grinder ini sesaat sebelum diseduh untuk menu outlet. Untuk dibawa pulang, tersedia biji utuh dan kopi bubuk.",
  },
] as const;

/** Nama pendek tiap bagian, dipakai label 3D, indeks babak, dan bar ponsel. */
export const PART_LABEL: Record<StepPartName, string> = {
  corong: "Corong biji",
  drum: "Drum dan kaca intip",
  bak: "Bak pendingin",
  siklon: "Siklon dan kipas",
  grinder: "Grinder",
};

type StepPartName = (typeof STEPS)[number]["part"];

export type StepPart = (typeof STEPS)[number]["part"];

export const LOGIN = {
  title: "Masuk ke panel",
  lede: "Kelola isi situs, menu, dan angka bisnis Jangkar.",
  email: "Email",
  password: "Kata sandi",
  submit: "Masuk",
  forgot: "Lupa kata sandi? Minta owner mengatur ulang dari halaman Pengguna.",
  back: "Kembali ke situs",
} as const;
