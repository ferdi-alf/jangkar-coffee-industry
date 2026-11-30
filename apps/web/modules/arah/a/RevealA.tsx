"use client";

import { useEffect } from "react";

/**
 * Satu perlakuan masuk untuk konten biasa (motion.md aturan 2): elemen `.aa-reveal` naik pelan sekali saat
 * masuk layar. Status ditulis ke data-attribute, bukan state React. Reduced motion: langsung tampil (CSS).
 */
export function RevealA() {
  useEffect(() => {
    const items = [...document.querySelectorAll<HTMLElement>(".aa-reveal")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.shown = "true";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    items.forEach((el) => io.observe(el));
    document.documentElement.dataset.reveal = "on";
    return () => io.disconnect();
  }, []);
  return null;
}
