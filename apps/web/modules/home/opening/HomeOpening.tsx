"use client";

/* eslint-disable @next/next/no-img-element -- poster LCP berukuran dari tata letak CSS dan dipakai ulang sebagai tekstur kanvas lewat currentSrc; next/image akan mengganti URL-nya. */
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from "react";

import type { Dictionary } from "@/i18n/dictionaries/id";

import { prefersStaticMotion } from "@/modules/home/lib/static-mode";

import { CUP_FILES, CUP_POSTER } from "./cup/files";
import type { CupFrame, CupHandle, CupMode } from "./cup/CupStage";
import { HeroCopy } from "./HeroCopy";
import "./opening.css";

// React.lazy, bukan next/dynamic: next/dynamic memuat dulu chunk-nya di setiap kunjungan, sedangkan mode
// statis tidak boleh meminta three.js sama sekali (K13). Chunk diambil hanya saat CupStage dirender.
const CupStage = lazy(() => import("./cup/CupStage"));

/**
 * Pembuka beranda "Cangkir tertuang" (F-01, U5; docs/design/pembuka-cangkir.md).
 *
 * Paint pertama: poster cangkir SSR di kotak subjek (posisinya dihitung CSS, jadi tanpa CLS). Saat idle
 * kanvas dimuat, digambar di pose diam yang identik dengan poster, lalu mengambil alih. Gulir tidak pernah
 * dikunci. Di ponsel kotak subjek dipasang di pita antara bawah h1 dan atas lede; koreksi dari perkiraan
 * CSS ke ukuran pita sebenarnya memakai `transform`, yang tidak dihitung sebagai pergeseran tata letak.
 *
 * Mode statis (gerak dikurangi, Save-Data, tanpa WebGL2, `?static=1`, galat kanvas): poster plus lapisan
 * biji diam, tanpa kanvas dan tanpa three.js.
 */
export function HomeOpening({
  hero,
  primaryHref,
  secondaryHref,
}: {
  hero: Dictionary["home"]["hero"];
  primaryHref: string;
  secondaryHref: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const subject = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const stage = useRef<CupHandle>(null);
  const frame = useRef<CupFrame>({ cx: 0, cy: 0, h: 400, phone: false });
  const [mode, setMode] = useState<"pending" | "static" | CupMode>("pending");
  const [colorUrl, setColorUrl] = useState<string>(CUP_FILES.color2000);

  useEffect(() => {
    const el = root.current!;
    const box = subject.current!;
    const heroEl = el.querySelector<HTMLElement>(".aa-hero")!;
    const h1El = heroEl.querySelector<HTMLElement>(".aa-h1");
    const footEl = heroEl.querySelector<HTMLElement>(".aa-foot");
    const phoneQuery = window.matchMedia("(max-width: 1023px)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const params = new URLSearchParams(window.location.search);
    const dev = process.env.NODE_ENV !== "production";
    const pick = () => setColorUrl(poster.current?.currentSrc || CUP_FILES.color2000);

    // Mode poster (dev): biji dan tetes di pose diam, wilayah STILL_REGION memenuhi jendela, untuk capture-poster.mjs.
    const posterParam = dev ? params.get("poster") : null;
    if (posterParam === "biji" || posterParam === "biji-ponsel") {
      const h = window.innerHeight / 1.45;
      frame.current = { cx: window.innerWidth / 2, cy: 0.75 * h, h, phone: posterParam === "biji-ponsel" };
      document.documentElement.dataset.cupPoster = "loading";
      const t = window.setTimeout(() => {
        pick();
        setMode(posterParam === "biji" ? "poster" : "poster-phone");
      }, 0);
      return () => window.clearTimeout(t);
    }

    const staticMode = prefersStaticMotion();
    el.dataset.static = staticMode ? "on" : "off";

    let vh = window.innerHeight;
    let lockedWidth = 0;
    const layout = () => {
      if (window.innerWidth !== lockedWidth) {
        lockedWidth = window.innerWidth;
        vh = window.innerHeight;
        el.style.setProperty("--aa-vh", `${vh}px`);
      }
      const phone = phoneQuery.matches;
      // Kotak CSS tanpa transform (offset tidak terpengaruh transform).
      box.style.transform = "";
      const cssH = box.offsetHeight;
      const cssCx = box.offsetLeft + box.offsetWidth / 2;
      const cssCy = box.offsetTop + cssH / 2;
      let f: CupFrame = { cx: cssCx, cy: cssCy, h: cssH, phone };
      if (phone && h1El && footEl) {
        // Pita antara bawah judul dan atas teks bawah, dari tata letak (offset), bukan rect bertransform.
        const copyEl = h1El.offsetParent as HTMLElement;
        const bandTop = heroEl.offsetTop + copyEl.offsetTop + h1El.offsetTop + h1El.offsetHeight;
        const bandBottom = heroEl.offsetTop + copyEl.offsetTop + footEl.offsetTop;
        const band = Math.max(80, bandBottom - bandTop);
        const w = el.clientWidth;
        const h = Math.min(0.94 * band, (0.9 * w) / CUP_POSTER.aspect);
        // Geseran dibulatkan ke piksel perangkat dan kanvas memakai nilai yang sama: tanpa itu poster dan
        // kanvas berselisih setengah piksel CSS (terukur di 390 px, DPR 2).
        const dpr = window.devicePixelRatio || 1;
        const snap = (v: number) => Math.round(v * dpr) / dpr;
        const dx = snap(w / 2 - cssCx);
        const dy = snap((bandTop + bandBottom) / 2 - cssCy);
        f = { cx: cssCx + dx, cy: cssCy + dy, h, phone };
        const s = h / Math.max(1, cssH);
        box.style.transform = `translate(${dx}px, ${dy}px) scale(${s.toFixed(5)})`;
      }
      frame.current = f;
      el.style.setProperty("--cup-cx", `${f.cx}px`);
      el.style.setProperty("--cup-cy", `${f.cy}px`);
    };

    // ------------------------------------------------------------ gulir, visibilitas, pointer
    let frameReq = 0;
    let inView = true;
    const update = () => {
      frameReq = 0;
      const r = el.getBoundingClientRect();
      const s = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      stage.current?.setScroll(s);
      stage.current?.setActive(inView && document.visibilityState === "visible");
    };
    const onScroll = () => {
      if (!frameReq) frameReq = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        update();
      },
      { rootMargin: "33% 0px" },
    );
    io.observe(el);
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || phoneQuery.matches) return;
      const r = el.getBoundingClientRect();
      const f = frame.current;
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      stage.current?.setPointer({
        nx: (x - f.cx) / (window.innerWidth / 2),
        ny: (y - f.cy) / (window.innerHeight / 2),
        x,
        y,
      });
    };
    const onPointerLeave = () => stage.current?.setPointer(null);
    const onVisibility = () => update();
    const onResize = () => {
      layout();
      update();
    };

    layout();
    update();
    const ro = new ResizeObserver(onResize);
    ro.observe(el);
    if (h1El) ro.observe(h1El);
    if (footEl) ro.observe(footEl);
    // Ukur ulang saat font dimuat: tinggi h1 berubah dan pita ponsel ikut.
    document.fonts?.ready.then(() => onResize()).catch(() => undefined);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (fine.matches) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
    }

    // Kanvas dimuat sesudah paint pertama (requestIdleCallback, batas 1.200 ms).
    let idle = 0;
    let idleIsCallback = false;
    if (staticMode) {
      idle = window.setTimeout(() => setMode("static"), 0);
    } else {
      const start = () => {
        pick();
        setMode(dev && params.get("cup") === "rest" ? "rest" : "live");
      };
      idleIsCallback = typeof window.requestIdleCallback === "function";
      idle = idleIsCallback ? window.requestIdleCallback(start, { timeout: 1200 }) : window.setTimeout(start, 700);
    }
    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      if (frameReq) cancelAnimationFrame(frameReq);
      if (idleIsCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  const onReady = () => {
    const el = root.current;
    if (!el) return;
    if (mode === "poster" || mode === "poster-phone") {
      document.documentElement.dataset.cupPoster = "ready";
      return;
    }
    // Kanvas memudar masuk 400 ms di atas poster yang identik, lalu poster disembunyikan dan biji masuk.
    el.dataset.ready = "true";
    window.setTimeout(() => {
      el.dataset.taken = "true";
      stage.current?.startEntrance();
    }, 400);
  };
  const onError = () => setMode("static");

  if (mode === "poster" || mode === "poster-phone") {
    return (
      <div ref={root} className="aa-cup aa-cup-postermode">
        <div ref={subject} hidden />
        <img ref={poster} src={CUP_FILES.color2000} alt="" hidden />
        <section className="aa-hero" hidden />
        <div className="aa-cup-layer">
          <Suspense fallback={null}>
            <CupStage ref={stage} mode={mode} frame={frame} colorUrl={colorUrl} onReady={onReady} onError={onError} />
          </Suspense>
        </div>
      </div>
    );
  }

  const live = mode === "live" || mode === "rest";
  return (
    <div
      ref={root}
      className="aa-cup"
      data-ready="false"
      data-taken="false"
      data-mode={mode}
      style={{ "--cup-aspect": CUP_POSTER.aspect } as CSSProperties}
    >
      <div className="aa-cup-frame" aria-hidden="true">
        <svg className="aa-cup-sweeps" data-motion="ambient" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M -10 72 C 22 44, 58 88, 110 30" />
          <path d="M -10 98 C 30 74, 66 104, 110 64" />
        </svg>
        <div
          ref={subject}
          className="aa-cup-subject"
          data-check="hero-subject"
          data-asset="apps/web/public/kopi/cangkir/cangkir-2000.webp apps/web/public/kopi/cangkir/cangkir-data.png apps/web/public/kopi/cangkir/cangkir-depth.webp apps/web/public/kopi/cangkir/biji-hd.webp"
        >
          <div className="aa-glow aa-cup-glow" />
          <div className="aa-cup-caustic" />
          <img
            ref={poster}
            className="aa-cup-poster"
            src={CUP_FILES.color2000}
            srcSet={`${CUP_FILES.color800} 800w, ${CUP_FILES.color1200} 1200w, ${CUP_FILES.color2000} 2000w`}
            // Lebar kotak sebenarnya: desktop 0,78 x 100lvh x aspek (sekitar 74lvh), paling banyak 0,6 x 100vw x
            // aspek. Ponsel dibatasi 260px supaya layar 3x memilih berkas 800w (sekitar 2,5x untuk kotak sekitar
            // 300 px): berkas 1200 membuat LCP 3,1 s di profil V17 360 px, berkas 800 di bawah 2,5 s.
            sizes="(max-width: 1023px) min(84vw, 260px), min(74lvh, 57vw)"
            width={CUP_POSTER.width}
            height={CUP_POSTER.height}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
          {mode === "static" ? (
            <picture className="aa-cup-still">
              <source media="(max-width: 1023px)" srcSet={CUP_FILES.stillPhone} />
              <img src={CUP_FILES.still} alt="" />
            </picture>
          ) : null}
        </div>
      </div>
      <div className="aa-cup-layer" aria-hidden="true">
        {live ? (
          <Suspense fallback={null}>
            <CupStage ref={stage} mode={mode} frame={frame} colorUrl={colorUrl} onReady={onReady} onError={onError} />
          </Suspense>
        ) : null}
      </div>
      <section
        className="aa-hero aa-cup-hero"
        data-check="hero"
        data-form="stage"
        data-motion-mode="interactive"
        data-cinematic="scene"
        data-width="bleed"
        aria-labelledby="home-h1"
      >
        <HeroCopy hero={hero} primaryHref={primaryHref} secondaryHref={secondaryHref} />
      </section>
    </div>
  );
}
