import type { NextConfig } from "next";

/**
 * Tiga hal; dua yang pertama menentukan apakah produksi hidup atau mati.
 *
 * 1. REWRITE /api KE EXPRESS.
 *
 * Peramban tidak pernah memanggil apps/api langsung. Ia memanggil `/api/...`
 * pada origin situs, dan berkas inilah yang meneruskannya. Karena itu tidak ada
 * NEXT_PUBLIC_API_URL di kode mana pun.
 *
 * Alasannya bukan kerapian. Cookie sesi panel adalah httpOnly SameSite=Lax, dan
 * dua proyek Vercel mendapat domain a.vercel.app dan b.vercel.app. Terverifikasi:
 * vercel.app ada di Public Suffix List, jadi kedua subdomain itu LINTAS SITE dan
 * peramban tidak akan pernah mengirim cookie Lax ke sana. Tanpa proksi ini panel
 * admin mustahil dimasuki di domain bawaan Vercel maupun di preview deployment.
 * Sebagai bonus, CORS lenyap sepenuhnya.
 *
 * 2. REMOTE PATTERNS UNTUK SUPABASE STORAGE.
 *
 * Gambar produk ecommerce diunggah pemilik lewat panel dan disimpan di bucket
 * `public-media`, jadi `product.image_path` berisi URL penuh ke host Supabase,
 * bukan lagi jalur statis di public/. Beranda dan halaman Produk merender nilai itu lewat
 * next/image, dan next/image MENOLAK host yang tidak terdaftar dengan melempar
 * galat, bukan sekadar menampilkan gambar rusak. Tanpa blok di bawah, halaman
 * Produk mati total begitu satu gambar diunggah.
 *
 * Polanya sengaja sempit: hanya proyek Supabase kita dan hanya jalur objek
 * PUBLIK. Host wildcard `**.supabase.co` membuat pengoptimal gambar Vercel mau
 * memproses gambar dari bucket publik milik siapa pun, dengan kuota kita (P3).
 *
 * 3. HEADER KEAMANAN UNTUK HALAMAN WEB.
 *
 * Respons /api sudah membawa header helmet dari Express, halaman Next tidak.
 * Tanpa blok `headers()` halaman /login bisa dibingkai situs lain (P2). CSP
 * sengaja hanya `frame-ancestors`: CSP penuh butuh nonce untuk skrip Next dan
 * itu perubahan terpisah. /api DIKECUALIKAN supaya header helmet tidak ganda;
 * dua X-Frame-Options yang berbeda bisa membuat peramban mengabaikan keduanya.
 */
const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "fylxkwqwuaidbfpmdwhu.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },

  async headers() {
    return [{ source: "/:path((?!api(?:/|$)).*)", headers: SECURITY_HEADERS }];
  },

  async rewrites() {
    const origin = process.env.API_ORIGIN;
    if (!origin) {
      if (process.env.NODE_ENV === "production") {
        console.warn(
          "[next.config] API_ORIGIN belum diisi. Seluruh panggilan /api akan 404 " +
            "dan panel admin tidak bisa dipakai.",
        );
      }
      return [];
    }
    return [{ source: "/api/:path*", destination: `${origin.replace(/\/+$/, "")}/:path*` }];
  },
};

export default nextConfig;
