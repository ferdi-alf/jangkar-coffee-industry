/* eslint-disable @next/next/no-img-element -- logo dan bendera berukuran tetap kecil; gambar login diposisikan bebas di luar kotak, bukan isi `fill`. */
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { LANGS, NAV_LINKS } from "../shared/content";

/**
 * Header arah A. Desktop: bar terpisah tanpa tombol aksi (Produk diberi penekanan sebagai tautan utama).
 * Ponsel: bar menyingkir saat gulir turun dan kembali saat gulir naik (`autohide`), menu layar penuh
 * (`overlay`). Status gulir ditulis ke data-attribute lewat ref, bukan state React (motion.md aturan 8).
 */
export function HeaderA() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const y = window.scrollY;
        el.dataset.scrolled = String(y > 24);
        // Kembali di puncak halaman, saat gulir naik, dan saat fokus keyboard ada di dalamnya. Arah baru dihitung
        // sesudah gulir menempuh 8 px: di ujung babak yang melambat dua frame bisa bernilai sama, dan membaca itu
        // sebagai "berhenti turun" membuat header keluar-masuk (Ferdi, 2026-12-01).
        const focused = el.contains(document.activeElement);
        if (y <= 120 || focused) {
          el.dataset.hidden = "false";
          last = y;
          return;
        }
        if (Math.abs(y - last) < 8) return;
        el.dataset.hidden = String(y > last);
        last = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const opener = toggleRef.current;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  return (
    <>
      <header ref={ref} className="aa-header" data-nav-bar="autohide" data-hidden="false" data-scrolled="false">
        <div className="aa-header-row">
          <Link className="aa-brand" href="/arah/a" data-nav-brand aria-label="Jangkar Coffee Industry, beranda">
            <img src="/brand/jangkar-mark.webp" alt="" width={34} height={34} />
            <span className="aa-brand-name">
              <strong>Jangkar</strong>
              <span>Coffee Industry</span>
            </span>
          </Link>
          <nav aria-label="Navigasi utama">
            <ul className="aa-links">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} data-main={"main" in l ? "true" : undefined}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="aa-header-end">
            <LangSwitch />
            <button
              ref={toggleRef}
              type="button"
              className="aa-menu-btn"
              data-check="nav-toggle"
              aria-expanded={open}
              aria-controls="aa-menu"
              onClick={() => setOpen(true)}
            >
              Navigasi
              <span aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id="aa-menu"
        className="aa-overlay"
        data-state={open ? "open" : "closed"}
        data-check="nav-menu"
        data-nav-pattern="overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
      >
        <img className="aa-overlay-machine" src="/arah/roaster-34.webp" alt="" />
        <div className="aa-overlay-top">
          <Link className="aa-brand" href="/arah/a" aria-label="Jangkar Coffee Industry, beranda">
            <img src="/brand/jangkar-mark.webp" alt="" width={34} height={34} />
            <span className="aa-brand-name">
              <strong>Jangkar</strong>
              <span>Coffee Industry</span>
            </span>
          </Link>
          <button ref={closeRef} type="button" className="aa-menu-btn" style={{ display: "inline-flex" }} onClick={() => setOpen(false)}>
            Tutup
          </button>
        </div>
        <nav aria-label="Navigasi utama">
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)}>
                  {l.label}
                  <small>{MENU_HINT[l.label]}</small>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <LangSwitch />
      </div>
    </>
  );
}

const MENU_HINT: Record<string, string> = {
  Produk: "Kopi kemasan",
  Menu: "Outlet dan keliling",
  Tentang: "Roastery Sako",
  Kontak: "Lokasi dan jam",
};

function LangSwitch() {
  return (
    <div className="aa-lang" data-check="lang-switch" role="group" aria-label="Bahasa">
      {LANGS.map((l) => (
        <Link key={l.code} href={l.current ? "/arah/a" : "/en"} hrefLang={l.code} lang={l.code} aria-current={l.current ? "true" : undefined} aria-label={l.name}>
          <img src={l.flag} alt="" width={16} height={12} />
          {l.label}
        </Link>
      ))}
    </div>
  );
}
