"use client";

import { useEffect } from "react";

/**
 * Masuknya seksi tenang beranda (F-01, U20). Satu IntersectionObserver untuk seksi 3 sampai 7:
 * elemen `[data-enter]` mendapat `data-shown` sekali saat masuk layar, lalu CSS tiap seksi
 * menjalankan koreografinya. Status ditulis ke data-attribute, bukan state React.
 *
 * `html[data-reveal="on"]` baru dipasang di sini, jadi tanpa skrip tidak ada yang tersembunyi dan
 * halaman tidak butuh blok noscript. Saat gerak dikurangi, keadaan tersembunyi tidak pernah ada
 * (semua aturannya di dalam `prefers-reduced-motion: no-preference`), dan observer tidak dipasang.
 */
export function HomeReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = [...document.querySelectorAll<HTMLElement>("[data-enter]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.shown = "true";
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    items.forEach((el) => io.observe(el));
    document.documentElement.dataset.reveal = "on";
    return () => {
      io.disconnect();
      delete document.documentElement.dataset.reveal;
    };
  }, []);
  return null;
}
