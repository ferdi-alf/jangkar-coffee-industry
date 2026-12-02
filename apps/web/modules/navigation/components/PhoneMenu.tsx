/* eslint-disable @next/next/no-img-element -- logo 34 px dan mesin redup di latar berukuran tetap, bukan isi yang dioptimalkan. */
"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import type { Locale } from "@/i18n/config";

import { LanguageSwitch } from "./LanguageSwitch";

export interface NavLink {
  href: string;
  label: string;
  current: boolean;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Menu ponsel layar penuh (`overlay`, F-01 U3).
 *
 * Fokus terkunci di dalam selama terbuka, Escape dan tombol Tutup menutupnya, dan memilih tautan
 * juga menutupnya. Saat tertutup fokus kembali ke tombol "Navigasi" yang membukanya.
 *
 * `onClose` dipegang lewat ref, dan effect hanya bergantung pada `open`. Pemanggil mengirim arrow
 * inline yang identitasnya baru setiap render; memasukkannya ke dependensi membuat effect berjalan
 * ulang dan merebut fokus (bug yang sama yang sudah diperbaiki di overlay panel, lihat CLAUDE.md).
 */
export function PhoneMenu({
  open,
  onClose,
  opener,
  links,
  locale,
  pathname,
  labels,
  homeHref,
}: {
  open: boolean;
  onClose: () => void;
  opener: React.RefObject<HTMLButtonElement | null>;
  links: NavLink[];
  locale: Locale;
  pathname: string;
  labels: { close: string; home: string; aria: string; language: string };
  homeHref: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const back = opener.current;
    const root = rootRef.current;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !root) return;
      const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      back?.focus();
    };
  }, [open, opener]);

  const close = () => onCloseRef.current();

  return (
    <div
      ref={rootRef}
      id="aa-menu"
      className="aa-overlay"
      data-check="nav-menu"
      data-nav-pattern="overlay"
      role="dialog"
      aria-modal="true"
      aria-label={labels.aria}
      hidden={!open}
    >
      <img className="aa-overlay-machine" src="/arah/roaster-34.webp" alt="" width={520} height={520} loading="lazy" decoding="async" />
      <div className="aa-overlay-top">
        <Link className="aa-brand" href={homeHref} aria-label={labels.home} onClick={close}>
          <img src="/brand/jangkar-mark.webp" alt="" width={34} height={34} />
          <span className="aa-brand-name">
            <strong>Jangkar</strong>
            <span>Coffee Industry</span>
          </span>
        </Link>
        <button ref={closeRef} type="button" className="aa-menu-btn" onClick={close}>
          {labels.close}
        </button>
      </div>
      <nav aria-label={labels.aria}>
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} aria-current={link.current ? "page" : undefined} onClick={close}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <LanguageSwitch locale={locale} pathname={pathname} label={labels.language} onNavigate={close} />
    </div>
  );
}
