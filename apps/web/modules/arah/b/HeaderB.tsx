/* eslint-disable @next/next/no-img-element -- logo dan bendera berukuran tetap kecil; gambar login diposisikan bebas di luar kotak, bukan isi `fill`. */
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { LANGS, NAV_LINKS } from "../shared/content";

/**
 * Header arah B. Desktop: pil kaca menyala mengambang di atas panggung, tanpa tombol aksi (Produk diberi
 * penekanan). Ponsel: bar yang membawa perjalanan (`progress`): nama babak yang sedang tampil dan garis
 * emas yang terisi oleh gulir (ditulis JourneyB lewat DOM), lalu laci kaca dari kanan (`drawer`) yang
 * menyisakan mesin terlihat di kirinya.
 */
export function HeaderB() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = toggle.current;
    document.documentElement.style.overflow = "hidden";
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  return (
    <>
      <header className="ab-header" data-nav-bar="progress">
        <div className="ab-pill ab-glass">
          <Brand />
          <nav aria-label="Navigasi utama">
            <ul className="ab-links">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} data-main={"main" in l ? "true" : undefined}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Lang />
        </div>
        <div className="ab-bar ab-glass">
          <Link className="ab-brand" href="/arah/b" aria-label="Jangkar Coffee Industry, beranda">
            <img src="/brand/jangkar-mark.webp" alt="" width={32} height={32} />
          </Link>
          <span id="ab-bar-chapter" className="ab-bar-chapter ab-mono" aria-live="off">
            Jangkar
          </span>
          <button
            ref={toggle}
            type="button"
            className="ab-menu-btn"
            data-check="nav-toggle"
            aria-expanded={open}
            aria-controls="ab-menu"
            onClick={() => setOpen(true)}
          >
            Navigasi
          </button>
          <span className="ab-bar-line" aria-hidden="true" />
        </div>
      </header>

      <div className="ab-drawer-scrim" data-state={open ? "open" : "closed"} onClick={() => setOpen(false)} aria-hidden="true" />
      <div
        id="ab-menu"
        className="ab-drawer ab-glass"
        data-state={open ? "open" : "closed"}
        data-check="nav-menu"
        data-nav-pattern="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
      >
        <div className="ab-drawer-top">
          <Brand />
          <button ref={close} type="button" className="ab-close" onClick={() => setOpen(false)}>
            Tutup
          </button>
        </div>
        <nav aria-label="Navigasi utama">
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)}>
                  {l.label}
                  <span>{HINT[l.label]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Lang />
      </div>
    </>
  );
}

const HINT: Record<string, string> = {
  Produk: "Kopi kemasan",
  Menu: "Outlet dan keliling",
  Tentang: "Roastery Sako",
  Kontak: "Lokasi dan jam",
};

function Brand() {
  return (
    <Link className="ab-brand" href="/arah/b" data-nav-brand aria-label="Jangkar Coffee Industry, beranda">
      <img src="/brand/jangkar-mark.webp" alt="" width={32} height={32} />
      <span aria-hidden="true">Jangkar</span>
    </Link>
  );
}

function Lang() {
  return (
    <div className="ab-lang" data-check="lang-switch" role="group" aria-label="Bahasa">
      {LANGS.map((l) => (
        <Link key={l.code} href={l.current ? "/arah/b" : "/en"} hrefLang={l.code} lang={l.code} aria-current={l.current ? "true" : undefined} aria-label={l.name}>
          <img src={l.flag} alt="" width={16} height={12} />
          {l.label}
        </Link>
      ))}
    </div>
  );
}
