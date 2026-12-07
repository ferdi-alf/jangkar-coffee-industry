"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import type { OutletInfo } from "@/modules/home/lib/outlet";

/**
 * Pembungkus malas peta HQ (F-06 U4, K6, K7). Dua lapis:
 *
 *   1. `next/dynamic` dengan `ssr: false`, karena Leaflet menyentuh `window` saat dimuat.
 *   2. `IntersectionObserver`, dipasang SESUDAH `load` dan waktu senggang, jadi Leaflet tidak pernah
 *      bersaing dengan LCP. Sebelum gulir pertama ia hanya bereaksi pada kotak yang benar-benar terlihat
 *      (di 1440x900 kotak ini sudah mengintip di layar pertama); sesudah gulir pertama jaraknya satu
 *      layar, jadi peta sudah siap saat pengunjung tiba. Pengunjung ponsel yang berhenti di kepala tidak
 *      membayar apa pun.
 *
 * Kotaknya bertinggi tetap dari CSS (`.ct-map`), dengan latar plester sebagai tanda tunggu, jadi
 * memasang peta tidak menggeser tata letak (CLS), dan ubin yang gagal (offline, diblokir) hanya
 * menyisakan kotak plester; alamat, jam, dan tombol arah di sebelahnya tetap berfungsi.
 */
const OutletMap = dynamic(() => import("./OutletMap").then((m) => m.OutletMap), { ssr: false });

export function LazyMap({ label, outlet }: { label: string; outlet: OutletInfo }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || near) return;
    let observer: IntersectionObserver | null = null;
    let idle: number | null = null;
    let timer: number | null = null;

    const watch = (rootMargin: string) => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            setNear(true);
            observer?.disconnect();
          }
        },
        { rootMargin },
      );
      observer.observe(el);
    };
    const onScroll = () => watch("100% 0px");
    const win: Window = window;
    const start = () => {
      const run = () => {
        watch("0px");
        window.addEventListener("scroll", onScroll, { once: true, passive: true });
      };
      /* Safari belum punya requestIdleCallback; jatuh ke jeda pendek. */
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(run, { timeout: 2000 });
      else timer = win.setTimeout(run, 200);
    };

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("load", start);
      window.removeEventListener("scroll", onScroll);
      if (idle !== null) window.cancelIdleCallback(idle);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [near]);

  return (
    <div className="ct-map" ref={box}>
      {near ? <OutletMap label={label} outlet={outlet} /> : null}
    </div>
  );
}
