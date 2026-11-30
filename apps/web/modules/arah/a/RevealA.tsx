"use client";

import { useEffect } from "react";

/**
 * Masuknya seksi sesudah sinematik (butir 8 perbaikan tahap 6). Satu koreografi per seksi, dipicu sekali saat
 * seksinya masuk layar: elemen `[data-enter]` mendapat `data-shown`, dan CSS menjalankan urutan seksi itu
 * (judul naik dari balik topeng, lalu bentuk khas seksinya). Status ditulis ke data-attribute, bukan state
 * React. Reduced motion dan tanpa skrip: semuanya langsung tampil (CSS).
 */
export function RevealA() {
  useEffect(() => {
    const items = [...document.querySelectorAll<HTMLElement>("[data-enter]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.shown = "true";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    items.forEach((el) => io.observe(el));
    document.documentElement.dataset.reveal = "on";
    return () => io.disconnect();
  }, []);
  return null;
}
