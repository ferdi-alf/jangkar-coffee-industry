"use client";

import { useEffect, type DependencyList, type RefObject } from "react";

/**
 * Loop latar (docs/design/revisi-beranda.md §2.3 butir 4; dipakai hub H2 beranda). Setiap elemen `[data-motion="ambient"]` di
 * dalam `ref` (termasuk `ref` sendiri bila bertanda) diamati SENDIRI dan mendapat `data-playing="true"`
 * hanya saat berada sepertiga layar dari viewport, tab terlihat, dan gerak tidak dikurangi. CSS menjeda
 * animasinya pada `[data-playing="false"]`. Mengamati akar seksi saja tidak cukup: elemen loop kecil
 * di seksi yang tinggi bisa sudah jauh di luar layar sementara akarnya masih terlihat.
 *
 * `deps`: elemen loop yang baru dirender sesudah tata letak (misalnya SVG cincin) memerlukan pemasangan ulang.
 */
export function useAmbient(ref: RefObject<HTMLElement | null>, deps: DependencyList = []) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hosts = [...(root.matches('[data-motion="ambient"]') ? [root] : []), ...root.querySelectorAll<HTMLElement | SVGElement>('[data-motion="ambient"]')];
    if (!hosts.length) return;
    const inView = new Map<Element, boolean>();
    const apply = () => {
      for (const el of hosts) {
        const playing = !reduce && !!inView.get(el) && document.visibilityState === "visible";
        if (el.getAttribute("data-playing") !== String(playing)) el.setAttribute("data-playing", String(playing));
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) inView.set(e.target, e.isIntersecting);
        apply();
      },
      { rootMargin: "33% 0px" },
    );
    hosts.forEach((el) => io.observe(el));
    document.addEventListener("visibilitychange", apply);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", apply);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, ...deps]);
}
