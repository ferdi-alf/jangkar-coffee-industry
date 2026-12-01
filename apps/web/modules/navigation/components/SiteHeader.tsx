/* eslint-disable @next/next/no-img-element -- logo 34 px berukuran tetap. */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/i18n/config";
import { pairOf, pathFor, type SitePage } from "@/shared/constants/site-routes";

import { LanguageSwitch } from "./LanguageSwitch";
import { PhoneMenu, type NavLink } from "./PhoneMenu";

export interface HeaderLabels {
  products: string;
  menu: string;
  about: string;
  contact: string;
  open: string;
  close: string;
  home: string;
  aria: string;
  language: string;
}

/** Empat halaman di header, urut seperti peta navigasi tahap 5. Produk adalah aksi utama situs. */
const PAGES: { page: SitePage; key: keyof HeaderLabels; main?: true }[] = [
  { page: "products", key: "products", main: true },
  { page: "menu", key: "menu" },
  { page: "about", key: "about" },
  { page: "contact", key: "contact" },
];

/**
 * Header situs publik arah A (F-01, U2), dipakai semua halaman lewat layout locale.
 *
 * Desktop: bar terpisah, logo kiri, empat tautan di tengah, pengalih bahasa di kanan, TANPA
 * tombol aksi (S-54); Produk ditekankan lewat bobot dan garis emas. Ponsel: bar `autohide` yang
 * menyingkir saat gulir turun dan kembali saat gulir naik, dengan tombol "Navigasi" yang membuka
 * menu `overlay`.
 *
 * Status gulir ditulis ke data-attribute lewat ref, bukan state React, supaya gulir tidak memicu
 * render ulang. Arah gulir baru dihitung sesudah 8 px: di ujung babak proses yang melambat, dua
 * frame bisa bernilai sama, dan membacanya sebagai "berhenti" membuat header keluar-masuk
 * (Ferdi, 2026-12-01).
 */
export function SiteHeader({ locale, labels }: { locale: Locale; labels: HeaderLabels }) {
  const pathname = usePathname() ?? `/${locale}`;
  const ref = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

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
        if (y <= 120 || el.contains(document.activeElement)) {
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

  const currentPage = pairOf(pathname).page;
  const links: (NavLink & { main?: true })[] = PAGES.map(({ page, key, main }) => ({
    href: pathFor(page, locale),
    label: labels[key],
    // Menu keliling adalah tab di dalam Menu, jadi tautan Menu ikut menyala di sana.
    current: currentPage === page || (page === "menu" && currentPage === "keliling"),
    main,
  }));
  const homeHref = pathFor("home", locale);

  return (
    <>
      <header ref={ref} className="aa-header" data-nav-bar="autohide" data-hidden="false" data-scrolled="false">
        <div className="aa-header-row">
          <Link className="aa-brand" href={homeHref} data-nav-brand aria-label={labels.home}>
            <img src="/brand/jangkar-mark.webp" alt="" width={34} height={34} />
            <span className="aa-brand-name">
              <strong>Jangkar</strong>
              <span>Coffee Industry</span>
            </span>
          </Link>
          <nav aria-label={labels.aria}>
            <ul className="aa-links">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={link.current ? "page" : undefined}
                    data-main={link.main ? "true" : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="aa-header-end">
            <LanguageSwitch locale={locale} pathname={pathname} label={labels.language} />
            <button
              ref={toggleRef}
              type="button"
              className="aa-menu-btn"
              data-check="nav-toggle"
              aria-expanded={open}
              aria-controls="aa-menu"
              onClick={() => setOpen(true)}
            >
              {labels.open}
              <span aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </header>

      <PhoneMenu
        open={open}
        onClose={() => setOpen(false)}
        opener={toggleRef}
        links={links}
        locale={locale}
        pathname={pathname}
        labels={{ close: labels.close, home: labels.home, aria: labels.aria, language: labels.language }}
        homeHref={homeHref}
      />
    </>
  );
}
