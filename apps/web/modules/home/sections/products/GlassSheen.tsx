"use client";

import { useEffect, useRef } from "react";

/**
 * Kilap kaca kartu asal yang bergeser sedikit mengikuti mouse (desktop saja). Menulis `--mx` dan `--my`
 * (0..1) ke kartu induk; CSS menggeser elips kilapnya. Tanpa informasi apa pun: di layar sentuh dan saat
 * gerak dikurangi kilap diam di tempat bawaannya.
 */
export function GlassSheen() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const card = ref.current?.parentElement;
    if (!card) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    let raf = 0;
    let x = 0.5;
    let y = 0.2;
    const write = () => {
      raf = 0;
      card.style.setProperty("--mx", x.toFixed(3));
      card.style.setProperty("--my", y.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      if (!raf) raf = requestAnimationFrame(write);
    };
    const onLeave = () => {
      x = 0.5;
      y = 0.2;
      if (!raf) raf = requestAnimationFrame(write);
    };
    card.addEventListener("pointermove", onMove, { passive: true });
    card.addEventListener("pointerleave", onLeave);
    return () => {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return <span ref={ref} className="aa-origin-sheen" aria-hidden="true" />;
}
