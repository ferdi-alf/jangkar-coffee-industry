"use client";

import { useRef } from "react";

import { useAmbient } from "@/shared/hooks/useAmbient";

/**
 * Lapisan hiasan dengan loop latar (S1, bayang daun di pita Kontak). Bertanda `data-motion="ambient"` dan
 * diamati useAmbient, jadi `data-playing` hanya "true" saat dekat layar, tab terlihat, dan gerak tidak
 * dikurangi. CSS menjalankan animasinya hanya pada `[data-playing="true"]`.
 */
export function AmbientLayer({ className }: { className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useAmbient(ref);
  return <div ref={ref} className={className} data-motion="ambient" aria-hidden="true" />;
}
