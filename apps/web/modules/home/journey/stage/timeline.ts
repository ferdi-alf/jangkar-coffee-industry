/**
 * Linimasa sinematik arah A "Lantai sangrai". Tanpa three.js, supaya teks, rel babak, dan label juga bisa membacanya.
 *
 * Keputusan Ferdi 2026-12-01:
 * - Mesin TIDAK diurai. Cerita dibawa kamera dan gerak saja: api di drum dan pengaduk di bak. Biji hijau yang jatuh
 *   ke corong dicabut atas permintaan Ferdi.
 * - Pembuka dari bawah, serong, dan jauh lebih dekat di desktop. Versi pertama berdiri di sisi panel (-X) dan
 *   ditolak Ferdi ("kurang cocok"): mesin di kanan layar menghadap KELUAR layar, membelakangi judul. Sekarang kamera
 *   di depan sisi +X, jadi muka mesin (emblem JANGKAR, bak) menghadap ke teks. Babak kartu (mesin di kiri layar)
 *   memakai sisi -X supaya mesin menghadap kartunya.
 * - Kecepatan dikunci: JourneyA memutar tiap babak dengan durasi tetap, jadi `k` bergerak menurut waktu, bukan
 *   menurut seberapa cepat orang menggulir. Kurva masuk dan keluar dipegang pemutar itu, di sini tidak ada kurva
 *   kedua supaya awal gerak tidak terasa tertahan.
 *
 * Satu babak = satu layar gulir. `k` bernilai n saat babak ke-n memenuhi layar.
 */

/** tan(fov/2) kamera panggung: lensa 70 mm pada tinggi film 36 mm, sama dengan FOV di HomeStage. */
export const FOV_TAN = 18 / 70;

type Vec3 = readonly [number, number, number];
/**
 * zoom kamera, geser bidikan (pecahan lebar dan tinggi layar), pengali jarak (ponsel lebih jauh, layar sempit), dan
 * tambahan elevasi. Kamera yang jauh DAN rendah melihat lantai hampir dari samping, sehingga kolam cahaya memipih
 * jadi garis terang mendatar; ponsel karena itu memakai `el` untuk naik sedikit.
 */
export type Frame = { zoom: number; sx: number; sy: number; far?: number; el?: number };

export type Shot = {
  id: string;
  azimuth: number;
  elevation: number;
  /** "center" = pusat kotak mesin */
  target: Vec3 | "center";
  distance: number;
  desktop: Frame;
  phone: Frame;
  /** peralihan MENUJU bidikan ini: busur menjauh, naik di tengah jalan, dan kemiringan kamera */
  move: { arc: number; lift: number; roll: number };
  heat?: number;
  tray?: number;
};

const T = (x: number, y: number, z: number) => [x, y, z] as const;
const CARD = { zoom: 1, sx: -0.18, sy: 0 };

export const SHOTS: Shot[] = [
  {
    // Pembuka: kamera rendah di depan sisi +X, sedikit menengadah. Mesin di kanan layar, mukanya menghadap teks.
    id: "pembuka",
    azimuth: 40,
    elevation: -5,
    target: "center",
    distance: 4.9,
    desktop: { zoom: 1, sx: 0.22, sy: 0 },
    phone: { zoom: 1, sx: 0, sy: -0.03, far: 2.05, el: 9 },
    move: { arc: 0, lift: 0, roll: 0 },
  },
  {
    // Busur panjang melewati muka mesin (emblem JANGKAR) ke depan sisi panel, naik: seluruh jalan biji terlihat sekali.
    id: "uraian",
    azimuth: -36,
    elevation: 16,
    target: T(0, 1.1, 0.15),
    distance: 6.5,
    desktop: { zoom: 1, sx: -0.19, sy: -0.03 },
    phone: { zoom: 1, sx: 0, sy: -0.06, far: 1.63 },
    move: { arc: 0.12, lift: 6, roll: 1.5 },
  },
  {
    // Naik ke mulut corong, tempat biji hijau masuk.
    id: "corong",
    azimuth: 20,
    elevation: 26,
    target: T(0, 1.98, 0.11),
    distance: 2.4,
    desktop: CARD,
    phone: { zoom: 1, sx: 0, sy: -0.08, far: 1.6 },
    move: { arc: 0.06, lift: 3, roll: 1 },
  },
  {
    // Turun rendah ke muka drum: kaca intip menyala dari api di dalamnya.
    id: "drum",
    azimuth: -14,
    elevation: 3,
    target: T(0, 0.98, 0.45),
    distance: 2.3,
    desktop: CARD,
    phone: { zoom: 1, sx: 0, sy: -0.06, far: 1.7 },
    move: { arc: 0.14, lift: -3, roll: 1.2 },
    heat: 1,
  },
  {
    // Naik tinggi menatap bak pendingin: biji sangrai turun dan lengan pengaduk berputar.
    id: "bak",
    azimuth: -34,
    elevation: 46,
    target: T(0, 0.6, 1.2),
    distance: 2.5,
    desktop: CARD,
    phone: { zoom: 1, sx: 0, sy: -0.06, far: 1.6 },
    move: { arc: 0.2, lift: 6, roll: 1.8 },
    tray: 1,
  },
  {
    // Busur terpanjang mengitari sisi kanan (pengukur gas, kisi udara) ke belakang: siklon dan motor birunya.
    id: "siklon",
    azimuth: -128,
    elevation: 12,
    target: T(0, 1.2, -0.72),
    distance: 3.3,
    desktop: CARD,
    phone: { zoom: 1, sx: 0, sy: -0.06, far: 1.6 },
    move: { arc: 0.26, lift: 8, roll: 2 },
  },
  {
    // Pijakan akhir: kembali ke depan sisi kanan yang rendah, seluruh mesin, tenang dan bertahan.
    id: "utuh",
    azimuth: -34,
    elevation: 4,
    target: T(0, 1.1, 0.2),
    distance: 6.0,
    desktop: { zoom: 1, sx: -0.16, sy: 0.03 },
    phone: { zoom: 1, sx: 0, sy: -0.05, far: 1.9 },
    move: { arc: 0.1, lift: 4, roll: 1.2 },
  },
];

export const LAST = SHOTS.length - 1;

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

export type Pose = {
  azimuth: number;
  elevation: number;
  distance: number;
  target: [number, number, number];
  zoom: number;
  sx: number;
  sy: number;
  roll: number;
  heat: number;
  tray: number;
};

/**
 * Pose kamera pada posisi k (0..LAST, lalu LAST..LAST+1 untuk babak keluar saat panggung ikut tergulir).
 * `opening` menggantikan bingkai pembuka bila diberikan: di ponsel bingkai itu diukur dari ruang di antara judul dan
 * teks bawah (lihat `fitPhoneOpening`), bukan angka tetap.
 */
export function poseAt(k: number, phone: boolean, fit: { center: readonly number[] }, opening?: Frame | null): Pose {
  const resolve = (s: Shot) => {
    const frame = s === SHOTS[0] && opening ? opening : phone ? s.phone : s.desktop;
    return {
      az: s.azimuth,
      el: s.elevation + (frame.el ?? 0),
      dist: s.distance * (frame.far ?? 1),
      target: s.target === "center" ? fit.center : s.target,
      frame,
    };
  };
  const kk = Math.max(0, k);
  if (kk >= LAST) {
    // Babak keluar: mesin utuh tetap di layar, kamera naik dan mundur pelan sementara panggung tergulir.
    const r = resolve(SHOTS[LAST]);
    const u = inOutSine(clamp01(kk - LAST));
    return {
      azimuth: r.az - u * 4,
      elevation: r.el + u * 6,
      distance: r.dist * (1 + u * 0.05),
      target: [r.target[0], r.target[1] + u * 0.1, r.target[2]],
      zoom: r.frame.zoom,
      sx: r.frame.sx,
      sy: r.frame.sy,
      roll: 0,
      heat: 0,
      tray: 0,
    };
  }
  const i = Math.min(Math.floor(kk), LAST - 1);
  const p = kk - i;
  const a = SHOTS[i];
  const b = SHOTS[i + 1];
  const ra = resolve(a);
  const rb = resolve(b);
  const arc = Math.sin(Math.PI * p);
  // Efek (api, biji di bak) memudar keluar di paruh pertama peralihan dan masuk di paruh kedua: tidak menyala di jalan.
  const fx = (from: number, to: number) => (p < 0.5 ? from * clamp01(1 - p * 2.5) : to * clamp01((p - 0.6) * 2.5));
  return {
    azimuth: lerp(ra.az, rb.az, p),
    elevation: lerp(ra.el, rb.el, p) + b.move.lift * arc,
    distance: lerp(ra.dist, rb.dist, p) * (1 + b.move.arc * arc),
    target: [
      lerp(ra.target[0], rb.target[0], p),
      lerp(ra.target[1], rb.target[1], p),
      lerp(ra.target[2], rb.target[2], p),
    ],
    zoom: lerp(ra.frame.zoom, rb.frame.zoom, p),
    sx: lerp(ra.frame.sx, rb.frame.sx, p),
    sy: lerp(ra.frame.sy, rb.frame.sy, p),
    roll: b.move.roll * arc * Math.sign(rb.az - ra.az || 1),
    heat: fx(a.heat ?? 0, b.heat ?? 0),
    tray: fx(a.tray ?? 0, b.tray ?? 0),
  };
}

/** Babak bagian (untuk label dan rel), berurutan menurut jalan biji. */
export const PART_CHAPTERS = [
  { id: "corong", index: 2 },
  { id: "drum", index: 3 },
  { id: "bak", index: 4 },
  { id: "siklon", index: 5 },
] as const;

const bump = (k: number, at: number, width: number) => clamp01((1 - Math.abs(k - at) / width) * 1.8);

/**
 * Label menempel di bagian, hanya di desktop: semua di babak "uraian", lalu hanya bagian yang sedang diceritakan.
 * Ponsel tanpa label: tidak ada teks yang melintas di atas mesin yang sedang bergerak (Ferdi, 2026-11-27).
 */
export function labelAlpha(id: string, k: number, phone: boolean): number {
  if (phone) return 0;
  const map = ["corong", "drum", "panel", "bak", "siklon"].includes(id) ? bump(k, 1, 0.5) : 0;
  const own = PART_CHAPTERS.find((c) => c.id === id);
  return Math.max(map, own ? bump(k, own.index, 0.5) : 0);
}

/**
 * Ukuran mesin pada bidikan pembuka ponsel dengan zoom 1, sebagai pecahan tinggi panggung. Diukur dari render di
 * 360x740 dan 390x844 (tinggi 0,38 di keduanya, lebar 0,73 kali tingginya); pusat visualnya jatuh di 0,5 + sy.
 */
const PHONE_OPENING_SHARE = 0.38;
const PHONE_OPENING_ASPECT = 0.73;
/** Jarak bebas antara mesin dan teks di atas dan di bawahnya, dan dari tepi layar, dalam piksel. */
const PHONE_OPENING_GAP = 14;
const PHONE_OPENING_SIDE = 24;
/** Batas pembesaran: lebih dari ini mesin terasa menempel ke judul meski pitanya cukup. */
const PHONE_OPENING_MAX_ZOOM = 1.45;

/**
 * Bingkai pembuka ponsel yang memasang mesin sebesar mungkin di pita antara bawah judul dan atas teks bawah (piksel
 * dari atas panggung), tanpa melewati lebar layar. Mesin tidak pernah melintasi teks di layar setinggi apa pun (Ferdi,
 * 2026-11-27: di ponsel tidak ada teks atau tombol di atas 3D yang bergerak), dan membesar mengisi ruang yang dilepas
 * baris fakta (Ferdi, gate F-01).
 */
export function fitPhoneOpening(bandTop: number, bandBottom: number, width: number, height: number): Frame {
  const base = SHOTS[0].phone;
  const tall = PHONE_OPENING_SHARE * height;
  const room = Math.max(0, bandBottom - bandTop - PHONE_OPENING_GAP * 2);
  const zoom = Math.min(PHONE_OPENING_MAX_ZOOM, room / tall, (width - PHONE_OPENING_SIDE * 2) / (tall * PHONE_OPENING_ASPECT));
  return { ...base, zoom: Math.max(0.2, zoom), sy: (bandTop + bandBottom) / 2 / height - 0.5 };
}
