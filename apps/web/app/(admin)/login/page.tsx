"use client";

import { useMutation } from "@tanstack/react-query";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { TextField } from "@/shared/components/Field";
import { PasswordField } from "@/shared/components/PasswordField";
import { useAmbient } from "@/shared/hooks/useAmbient";
import { ApiError, api } from "@/shared/lib/api-client";

/**
 * Halaman masuk panel.
 *
 * PESAN GALATNYA SATU BENTUK untuk semua sebab, dan itu memang sengaja
 * dipertahankan dari sisi server: email tidak terdaftar, kata sandi salah, akun
 * bukan admin, dan akun dinonaktifkan semuanya menghasilkan kalimat yang sama.
 * Membedakannya berarti memberi tahu penyerang alamat mana yang terdaftar.
 *
 * Setelah berhasil, ia MEMUAT DOKUMEN PENUH ke /dashboard, bukan router.push.
 * Cookie sesi baru saja dipasang server, dan muat penuh memastikan middleware
 * ikut melihatnya pada permintaan berikutnya.
 */
type Values = { email: string; password: string };

const MESSAGES: Record<string, string> = {
  "email.invalid": "Format email belum benar.",
  "email.tooLong": "Email terlalu panjang.",
  "password.required": "Kata sandi wajib diisi.",
  "password.tooShort": "Kata sandi minimal 8 karakter.",
  "password.tooLong": "Kata sandi terlalu panjang.",
};

/** Jejak tujuh biji dari tumpuk hijau ke tumpuk matang: baris atlas (0 hijau, 1 sedang, 2 gelap), pose,
 *  rotasi, ukuran px, posisi pada busur 0..1. Di ponsel hanya yang bertanda `keep` (empat biji). */
const TRAIL = [
  { row: 0, pose: 1, rot: 24, size: 34, t: 0.08 },
  { row: 0, pose: 3, rot: -40, size: 36, t: 0.22 },
  { row: 1, pose: 0, rot: 70, size: 36, t: 0.36 },
  { row: 1, pose: 2, rot: 10, size: 38, t: 0.5 },
  { row: 2, pose: 1, rot: -62, size: 38, t: 0.64 },
  { row: 2, pose: 3, rot: 35, size: 40, t: 0.78 },
  { row: 2, pose: 0, rot: -15, size: 40, t: 0.92 },
];

/**
 * Panel seni L1: kertas dengan bayang daun, ranting ceri dari kebun, tumpuk biji hijau dan matang (sebelum
 * dan sesudah sangrai), jejak biji yang berubah warna di antaranya, dan uap di atas tumpuk matang. Tanpa
 * WebGL. Paralaks pointer desktop paling banyak 8 px; loop ambient berhenti di luar layar dan tab
 * tersembunyi (useAmbient); gerak dikurangi menampilkan semuanya diam.
 */
function LoginArt() {
  // Kertas adalah latar CSS seluas panel dan form, jadi ia yang menjadi LCP; preload membuatnya ditemukan dari
  // HTML, bukan sesudah CSS diurai.
  preload("/kopi/kertas.webp", { as: "image", fetchPriority: "high" });
  const scene = useRef<HTMLDivElement>(null);
  useAmbient(scene);

  useEffect(() => {
    const el = scene.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t = { x: 0, y: 0 };
    const c = { x: 0, y: 0 };
    const tick = () => {
      c.x += (t.x - c.x) * 0.08;
      c.y += (t.y - c.y) * 0.08;
      el.style.setProperty("--px", c.x.toFixed(3));
      el.style.setProperty("--py", c.y.toFixed(3));
      raf = Math.abs(t.x - c.x) + Math.abs(t.y - c.y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || window.innerWidth <= 900) return;
      t.x = (e.clientX / window.innerWidth) * 2 - 1;
      t.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={scene} className="adm-login-scene" aria-hidden="true">
      {/* Bayang daun adalah elemen terbesar panel, jadi ia yang menjadi LCP: next/image dengan priority supaya
          ditemukan dari HTML, bukan sesudah CSS diurai (3,84 s sebagai latar CSS). */}
      <div className="adm-login-leaf" data-motion="ambient">
        <Image src="/kopi/bayang-daun.webp" alt="" fill priority sizes="(max-width: 900px) 100vw, 55vw" />
      </div>
      <Image className="adm-login-branch" src="/kopi/ceri-daun.webp" alt="" width={962} height={850} sizes="(max-width: 900px) 52vw, 26vw" loading="eager" />
      <Image className="adm-login-heap adm-login-green" src="/kopi/tumpuk-hijau.webp" alt="" width={640} height={366} sizes="(max-width: 900px) 24vw, 15vw" loading="eager" />
      <Image className="adm-login-heap adm-login-dark" src="/kopi/tumpuk-matang.webp" alt="" width={640} height={422} sizes="(max-width: 900px) 30vw, 17vw" loading="eager" />
      <div className="adm-login-trail">
        {TRAIL.map((b, i) => (
          <i
            key={i}
            data-phone={i % 2 === 0 ? "keep" : "drop"}
            style={{
              ["--row" as string]: b.row,
              ["--pose" as string]: b.pose,
              ["--rot" as string]: `${b.rot}deg`,
              ["--s" as string]: `${b.size}px`,
              ["--t" as string]: b.t,
              ["--i" as string]: i,
            }}
          />
        ))}
      </div>
      <div className="adm-login-steam" data-motion="ambient">
        <Image src="/kopi/uap-tegak.webp" alt="" width={512} height={768} sizes="8vw" />
        <Image src="/kopi/uap-tegak.webp" alt="" width={512} height={768} sizes="8vw" />
      </div>
    </div>
  );
}

function LoginForm() {
  const params = useSearchParams();
  const [formError, setFormError] = useState<string | null>(null);

  /* Middleware membawa halaman yang tadi dituju lewat `next`, jadi pengguna
     kembali ke sana setelah masuk. Nilainya DIPERIKSA harus jalur relatif yang
     diawali satu garis miring: tanpa itu, `?next=https://situs-lain` akan
     mengubah halaman masuk ini jadi alat pengalihan terbuka, dan pengalihan
     dari domain yang dipercaya adalah bahan phishing yang sangat berguna. */
  const raw = params.get("next");
  const target = raw && /^\/[^/\\]/.test(raw) ? raw : "/dashboard";
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({ mode: "onBlur" });

  const mutation = useMutation({
    mutationFn: (values: Values) => api.post<{ user: unknown }>("/auth/login", values),
    onSuccess: () => {
      toast.success("Berhasil masuk.");
      window.location.href = target;
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.code === "VALIDATION_ERROR") {
          for (const detail of error.details) {
            if (detail.field === "email" || detail.field === "password") {
              setError(detail.field, { message: MESSAGES[detail.message] ?? detail.message });
            }
          }
          return;
        }
        if (error.code === "NOT_CONFIGURED") {
          /* Halaman ini PUBLIK, jadi pesannya sengaja tidak menyebut nama
             variabel environment maupun layanan basis data yang dipakai.
             Menyebutkannya memberi tahu siapa pun yang membuka /login tentang
             tumpukan teknologi dan tahap penyiapan sistem, dan itu peta gratis
             bagi penyerang. Petunjuk lengkapnya ada di dashboard, yang hanya
             bisa dibuka setelah masuk. */
          setFormError("Layanan belum siap. Hubungi pengelola sistem.");
          return;
        }
        if (error.status === 429) {
          setFormError("Terlalu banyak percobaan. Coba lagi satu menit lagi.");
          return;
        }
        setFormError(error.message);
        return;
      }
      setFormError("Tidak bisa menghubungi server. Pastikan API berjalan di port 4000.");
    },
  });

  return (
    <div className="adm-login-side">
      <form
        className="adm-login-card"
        noValidate
        onSubmit={handleSubmit((values) => {
          setFormError(null);
          mutation.mutate(values);
        })}
      >
        <p className="adm-login-kicker">Panel Jangkar</p>
        <h1>Masuk ke panel</h1>
        <p className="adm-login-lede">Kelola isi situs dan menu Jangkar. Sesi berlaku sampai Anda keluar.</p>

        <TextField
          id="login-email"
          label="Email"
          type="email"
          autoComplete="username"
          placeholder="nama@contoh.com"
          error={errors.email?.message}
          {...register("email", { required: "Email wajib diisi." })}
        />

        <PasswordField
          id="login-password"
          label="Kata sandi"
          autoComplete="current-password"
          placeholder="Kata sandi"
          error={errors.password?.message}
          {...register("password", { required: "Kata sandi wajib diisi." })}
        />

        {/* Galat tingkat form diumumkan lewat aria-live, jadi pembaca layar
            mendengarnya tanpa harus menjelajah ulang halaman. */}
        <p className="adm-error" role="status" aria-live="polite" style={{ minHeight: 18 }}>
          {formError ?? ""}
        </p>

        <button className="adm-btn" data-variant="primary" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Memeriksa..." : "Masuk"}
        </button>

        <p className="adm-login-note">Lupa kata sandi? Minta owner mengatur ulang dari halaman Pengguna.</p>

        <p className="adm-login-back">
          {/* Menyeberang ke route group (site), jadi Next melakukan muat
              dokumen penuh dengan sendirinya. Itu memang yang dibutuhkan:
              `<html lang>` situs publik mengikuti locale, dan atribut itu
              dirender layout akar yang berbeda. */}
          <Link href="/id">Kembali ke situs</Link>
        </p>
      </form>
    </div>
  );
}

/**
 * `useSearchParams` menuntut Suspense di sekelilingnya, kalau tidak seluruh
 * rute jatuh ke render dinamis saat build. Batas Suspense inilah yang menjaga
 * halaman masuk tetap bisa dirender statis.
 */
export default function LoginPage() {
  // Hanya form yang memakai useSearchParams, jadi hanya ia yang di dalam Suspense. Panel seni dirender
  // statis di HTML: sebelumnya seluruh halaman menunggu JavaScript dan LCP login 4,8 s di 4G.
  return (
    <main className="adm-login">
      {/* Login L1 "Meja sampel" (revisi 2026-12-01, docs/design/revisi-beranda.md §7.1): meja kerja orang yang
          menjalankan Jangkar. Mesin dan grinder keluar dari panel ini atas masukan owner ("hanya mesin roaster");
          rantai Jangkar di kaki panel tetap. Di ponsel adegan menjadi pita atas dan form naik menumpanginya. */}
      <div className="adm-login-art">
        <Link className="adm-login-brand" href="/id" aria-label="Jangkar Coffee Industry, kembali ke situs">
          <span className="brand-mark" aria-hidden="true" />
          <span>
            <strong>Jangkar</strong>
            <span>Coffee Industry</span>
          </span>
        </Link>
        <LoginArt />
        <ol className="adm-login-chain" aria-label="Rantai Jangkar dari kebun sampai gelas">
          <li>Kebun</li>
          <li>Roastery Sako</li>
          <li>Bar outlet</li>
          <li>
            <Image src="/brand/keliling-mark.webp" alt="" width={28} height={28} />
            Jangkar Keliling
          </li>
        </ol>
      </div>

      <Suspense fallback={<div className="adm-login-side" />}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
