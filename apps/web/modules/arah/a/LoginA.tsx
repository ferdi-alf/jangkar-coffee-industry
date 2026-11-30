/* eslint-disable @next/next/no-img-element -- logo dan bendera berukuran tetap kecil; gambar login diposisikan bebas di luar kotak, bukan isi `fill`. */
"use client";

import Link from "next/link";
import { useState } from "react";

import { LOGIN } from "../shared/content";

/**
 * Login panel arah A: dinding roastery terang dengan mesin di lantainya di kiri, form di atas kertas
 * putih hangat di kanan. Di ponsel mesin menjadi pita atas (latar) dan form naik menumpanginya.
 * Slice tidak tersambung ke API: form hanya memeriksa isian, sesuai aturan slice tahap 5.
 */
export function LoginA() {
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Format email belum benar.";
    if (password.length < 8) next.password = "Kata sandi minimal 8 karakter.";
    setErrors(next);
  }

  return (
    <main className="aa aa-login" data-page="app" data-slice="arah-a-login">
      <div className="aa-login-art" data-mobile="background">
        <Link className="aa-brand" href="/arah/a" data-nav-brand aria-label="Jangkar Coffee Industry, beranda">
          <img src="/brand/jangkar-mark.webp" alt="" width={34} height={34} />
          <span className="aa-brand-name">
            <strong>Jangkar</strong>
            <span>Coffee Industry</span>
          </span>
        </Link>
        <img className="aa-login-machine" src="/arah/roaster-34.webp" alt="" width={1600} height={1600} data-asset="apps/web/public/arah/roaster-34.webp" />
        <p className="aa-login-caption aa-mono">Mesin sangrai di roastery Sako</p>
      </div>

      <div className="aa-login-form">
        <form noValidate onSubmit={submit}>
          <h1 className="aa-display">{LOGIN.title}</h1>
          <p className="aa-lede">{LOGIN.lede}</p>

          <div className="aa-field">
            <label htmlFor="aa-email">{LOGIN.email}</label>
            <div className="aa-input">
              <input
                id="aa-email"
                name="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                aria-invalid={errors.email ? "true" : undefined}
                aria-describedby={errors.email ? "aa-email-err" : undefined}
              />
            </div>
            {errors.email ? (
              <p id="aa-email-err" className="aa-error">
                {errors.email}
              </p>
            ) : null}
          </div>

          <div className="aa-field">
            <label htmlFor="aa-password">{LOGIN.password}</label>
            <div className="aa-input">
              <input
                id="aa-password"
                name="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                style={{ paddingRight: 52 }}
                aria-invalid={errors.password ? "true" : undefined}
                aria-describedby={errors.password ? "aa-pw-err" : undefined}
              />
              <button type="button" className="aa-eye" aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} aria-pressed={show} onClick={() => setShow((v) => !v)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="1.8" />
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
                  {show ? null : <path d="M4 20 20 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
                </svg>
              </button>
            </div>
            {errors.password ? (
              <p id="aa-pw-err" className="aa-error">
                {errors.password}
              </p>
            ) : null}
          </div>

          <button type="submit" className="aa-btn" data-check="primary-action">
            {LOGIN.submit}
          </button>
          <p className="aa-note">{LOGIN.forgot}</p>
          <p className="aa-back">
            <Link className="aa-link" href="/arah/a">
              {LOGIN.back}
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
