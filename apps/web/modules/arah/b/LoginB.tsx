/* eslint-disable @next/next/no-img-element -- logo dan bendera berukuran tetap kecil; gambar login diposisikan bebas di luar kotak, bukan isi `fill`. */
"use client";

import Link from "next/link";
import { useState } from "react";

import { LOGIN } from "../shared/content";

/**
 * Login panel arah B: ground maroon dengan sorot bara, mesin dari poster gelap di kiri, form di kartu kaca
 * menyala. Di ponsel mesin menjadi latar atas dan kartu naik menumpanginya. Slice tidak tersambung ke API.
 */
export function LoginB() {
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(String(data.get("email") ?? "").trim())) next.email = "Format email belum benar.";
    if (String(data.get("password") ?? "").length < 8) next.password = "Kata sandi minimal 8 karakter.";
    setErrors(next);
  }

  return (
    <main className="ab ab-login" data-page="app" data-slice="arah-b-login">
      <Link className="ab-brand" href="/arah/b" data-nav-brand aria-label="Jangkar Coffee Industry, beranda">
        <img src="/brand/jangkar-mark.webp" alt="" width={32} height={32} />
        <span aria-hidden="true">Jangkar</span>
      </Link>
      <div className="ab-login-art" data-mobile="background">
        <img src="/arah/roaster-dark.webp" alt="" width={1600} height={1600} data-asset="apps/web/public/arah/roaster-dark.webp" />
      </div>
      <form className="ab-login-card ab-glass" noValidate onSubmit={submit}>
        <h1 className="ab-display">{LOGIN.title}</h1>
        <p className="ab-lede">{LOGIN.lede}</p>
        <div className="ab-field">
          <label htmlFor="ab-email">{LOGIN.email}</label>
          <div className="ab-input">
            <input id="ab-email" name="email" type="email" autoComplete="username" inputMode="email" aria-invalid={errors.email ? "true" : undefined} aria-describedby={errors.email ? "ab-email-err" : undefined} />
          </div>
          {errors.email ? (
            <p id="ab-email-err" className="ab-error">
              {errors.email}
            </p>
          ) : null}
        </div>
        <div className="ab-field">
          <label htmlFor="ab-password">{LOGIN.password}</label>
          <div className="ab-input">
            <input
              id="ab-password"
              name="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              style={{ paddingRight: 52 }}
              aria-invalid={errors.password ? "true" : undefined}
              aria-describedby={errors.password ? "ab-pw-err" : undefined}
            />
            <button type="button" className="ab-eye" aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} aria-pressed={show} onClick={() => setShow((v) => !v)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
                {show ? null : <path d="M4 20 20 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
              </svg>
            </button>
          </div>
          {errors.password ? (
            <p id="ab-pw-err" className="ab-error">
              {errors.password}
            </p>
          ) : null}
        </div>
        <button type="submit" className="ab-btn" data-check="primary-action">
          {LOGIN.submit}
        </button>
        <p className="ab-note">{LOGIN.forgot}</p>
        <p className="ab-note">
          <Link className="ab-link" href="/arah/b">
            {LOGIN.back}
          </Link>
        </p>
      </form>
    </main>
  );
}
