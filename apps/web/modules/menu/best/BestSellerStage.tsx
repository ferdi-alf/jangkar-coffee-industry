"use client";

/* eslint-disable @next/next/no-img-element -- still dan thumbnail berukuran dari CSS dengan aspek tetap; next/image tidak menambah apa pun di sini. */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";

import { pointerTarget, sway } from "@/modules/home/sections/hub-machine/motion";
import { prefersStaticMotion } from "@/modules/home/lib/static-mode";
import { useAmbient } from "@/shared/hooks/useAmbient";

import { bestFiles } from "./files";
import type { BestKey, BestSeller } from "./lib/best-sellers";
import { BEST_MOTION, swipeIntent, wrap } from "./motion";
import type { StageHandle, StageInput } from "./stage/BestStage";

import "./best-seller.css";

export interface BestCopy {
  place: string;
  strong: string;
  light: string;
  available: string;
  pick: string;
  prev: string;
  next: string;
  pause: string;
  play: string;
  lede: string;
  alt: Record<BestKey, string>;
}

type Mode = "pending" | "static" | "live";

/**
 * Panggung best seller di kedua tab Menu (docs/design/panggung-best-seller.md). Still per minuman selalu
 * dirender lebih dulu dengan aspek tetap (tanpa CLS, bukan LCP: lazy). Kanvas three dibuat saat seksi
 * 200 px dari layar dan dilepas saat lebih dari satu layar jauhnya (pola HubMachine); chunk three hanya
 * diminta saat itu. Mode statis (gerak dikurangi, Save-Data, tanpa WebGL2, `?static=1`, galat): still
 * berganti dengan pudar silang 200 ms, tanpa tombol jeda.
 */
export function BestSellerStage({ items, copy, soldOut }: { items: BestSeller[]; copy: BestCopy; soldOut: string }) {
  const root = useRef<HTMLElement>(null);
  const stageEl = useRef<HTMLDivElement>(null);
  const hostEl = useRef<HTMLDivElement>(null);
  const handle = useRef<StageHandle | null>(null);
  const input = useRef<StageInput>({ cam: { x: 0, y: 0 }, playing: false });
  const radios = useRef<(HTMLButtonElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const [visual, setVisual] = useState(0);
  // Still hanya untuk minuman yang pernah tampil: still tersembunyi (opasitas 0) di layar tetap diunduh
  // walau lazy, dan di Keliling 1440 ketiganya berebut dengan LCP kepala (4,5 s, 2026-12-07).
  const [seen, setSeen] = useState<number[]>([0]);
  // Still baru dirender saat panggung terlihat 35 %: di Keliling 1440 tepi atas panggung sudah di layar
  // pertama, dan still yang tiba belakangan mengambil alih LCP dari kepala (2,9 s lawan 1,9 s).
  const [inView, setInView] = useState(false);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>("pending");
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const leaveTimer = useRef(0);
  const swapTimer = useRef(0);
  /** Pilihan terbaru, ditulis langsung di `select` supaya pembuat panggung membaca nilai terkini. */
  const indexRef = useRef(0);
  useEffect(
    () => () => {
      window.clearTimeout(leaveTimer.current);
      window.clearTimeout(swapTimer.current);
    },
    [],
  );

  useAmbient(stageEl);

  const assets = items.map((i) => i.asset);
  const assetKey = assets.join(",");

  useEffect(() => {
    const el = stageEl.current!;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mode dan kedekatan.
  useEffect(() => {
    const el = root.current!;
    if (prefersStaticMotion()) {
      const t = window.setTimeout(() => setMode("static"), 0);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setMode("live"), 0);
    let isNear = false;
    const enter = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !isNear) {
        isNear = true;
        setNear(true);
      }
    }, { rootMargin: "200px 0px" });
    const leave = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && isNear) {
        isNear = false;
        setNear(false);
        setReady(false);
      }
    }, { rootMargin: "100% 0px" });
    enter.observe(el);
    leave.observe(el);
    return () => {
      window.clearTimeout(t);
      enter.disconnect();
      leave.disconnect();
    };
  }, []);

  // Kanvas: dibuat saat dekat, dilepas saat jauh. Impor dinamis supaya three tidak ada di chunk halaman.
  const live = mode === "live" && near;
  useEffect(() => {
    if (!live) return;
    const host = hostEl.current!;
    const stage = stageEl.current!;
    const phone = !window.matchMedia("(min-width: 1024px)").matches;
    const still = new URLSearchParams(window.location.search).get("still") === "1";
    let cancelled = false;
    let h: StageHandle | null = null;
    void import("./stage/BestStage").then(({ createBestStage }) => {
      if (cancelled) return;
      h = createBestStage({
        host,
        assets: assetKey.split(",") as BestSeller["asset"][],
        // Pilihan terbaru, bukan still: impor three bisa selesai sesudah pengunjung memilih.
        start: indexRef.current,
        phone,
        still,
        input,
        onReady: () => setReady(true),
        onError: (e) => {
          console.warn("[best] panggung jatuh ke still:", e instanceof Error ? e.message : e);
          setMode("static");
        },
      });
      handle.current = h;
    });

    // Idle loop: hanya saat terlihat, tab aktif, dan tidak dijeda (useAmbient menulis data-playing).
    const sync = () => {
      input.current.playing = stage.getAttribute("data-playing") === "true" && !pausedRef.current;
      handle.current?.wake();
    };
    const mo = new MutationObserver(sync);
    mo.observe(stage, { attributes: true, attributeFilter: ["data-playing", "data-paused"] });
    sync();

    // Kamera: mouse di desktop, ayunan pelan tanpa pointer halus.
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let swayRaf = 0;
    const t0 = performance.now();
    const swayTick = () => {
      input.current.cam = sway((performance.now() - t0) / 1000);
      swayRaf = input.current.playing && !fine.matches ? requestAnimationFrame(swayTick) : 0;
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      input.current.cam = pointerTarget({ x: e.clientX, y: e.clientY }, { x: r.left + r.width * 0.5, y: r.top + r.height / 2 }, { w: window.innerWidth, h: window.innerHeight });
      handle.current?.wake();
    };
    const onLeave = () => {
      input.current.cam = { x: 0, y: 0 };
      handle.current?.wake();
    };
    const swayWatch = new MutationObserver(() => {
      if (!fine.matches && !swayRaf && input.current.playing) swayRaf = requestAnimationFrame(swayTick);
    });
    swayWatch.observe(stage, { attributes: true, attributeFilter: ["data-playing", "data-paused"] });
    if (!fine.matches && input.current.playing) swayRaf = requestAnimationFrame(swayTick);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelled = true;
      mo.disconnect();
      swayWatch.disconnect();
      if (swayRaf) cancelAnimationFrame(swayRaf);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      h?.dispose();
      handle.current = null;
    };
  }, [live, assetKey]);

  const select = useCallback(
    (next: number, dir: 1 | -1) => {
      if (next === index) return;
      indexRef.current = next;
      setIndex(next);
      setSeen((s) => (s.includes(next) ? s : [...s, next]));
      window.clearTimeout(leaveTimer.current);
      setLeaving(index);
      leaveTimer.current = window.setTimeout(() => setLeaving(null), BEST_MOTION.transitionMs);
      // Panggung selalu diberi tahu bila sudah ada, juga sebelum siap: ia memainkannya begitu siap.
      handle.current?.setDrink(next, dir);
      if (mode === "live" && ready && handle.current) {
        // Still mengikuti setelah titik tukar, supaya bila kanvas dilepas posternya sudah benar.
        window.clearTimeout(swapTimer.current);
        swapTimer.current = window.setTimeout(() => setVisual(next), BEST_MOTION.transitionMs * BEST_MOTION.swapAt);
      } else {
        window.clearTimeout(swapTimer.current);
        setVisual(next);
      }
    },
    [index, mode, ready],
  );

  const step = (d: 1 | -1) => select(wrap(index + d, items.length), d);

  const onRadioKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    // Home dan End: pola radiogroup WAI-ARIA.
    const n = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : d ? wrap(index + d, items.length) : -1;
    if (n < 0) return;
    e.preventDefault();
    select(n, d === 1 || (d === 0 && n > index) ? 1 : -1);
    radios.current[n]?.focus();
  };

  const swipe = useRef<{ x: number; y: number; t: number } | null>(null);
  const onDown = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse") return;
    swipe.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  };
  const onUp = (e: ReactPointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const d = swipeIntent(e.clientX - s.x, e.clientY - s.y, e.timeStamp - s.t);
    if (d) step(d);
  };

  const togglePause = () => {
    const p = !paused;
    pausedRef.current = p;
    setPaused(p);
  };

  const item = items[index];
  const nameOf = (i: number) => items[i];
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section
      ref={root}
      className="aa-sec bs"
      aria-labelledby="bs-h"
      data-check="section"
      data-form="showcase"
      data-motion-mode="interactive"
      data-motion="scene"
      data-mode={mode}
    >
      <div
        ref={stageEl}
        className="bs-stage"
        data-motion="ambient"
        data-paused={paused ? "true" : "false"}
        data-ready={live && ready ? "true" : "false"}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (swipe.current = null)}
        data-asset={items.map((i) => `apps/web/public/menu/best/still-${i.asset}.webp`).join(" ")}
      >
        {items.map((it, i) => {
          if (!inView || !seen.includes(i)) return null;
          const f = bestFiles(it.asset);
          return (
            <picture key={it.slug} className="bs-still" data-on={i === visual ? "true" : "false"}>
              <source media="(min-width: 1024px)" srcSet={`${f.still1x} 1056w, ${f.still} 2112w`} sizes="(min-width: 1024px) min(1150px, 117vh)" />
              <img src={f.stillPhone} alt={i === visual ? copy.alt[it.key] : ""} aria-hidden={i === visual ? undefined : true} loading="lazy" decoding="async" width={1000} height={1120} />
            </picture>
          );
        })}
        <div ref={hostEl} className="bs-host" />
      </div>

      <div className="bs-head">
        <p className="aa-place">{copy.place}</p>
        <h2 id="bs-h" className="aa-display">
          <span>{copy.strong}</span>
          <span>{copy.light}</span>
        </h2>
        <p className="bs-lede">{copy.lede}</p>
      </div>

      <div className="bs-picker">
        <div role="radiogroup" aria-label={copy.pick} className="bs-thumbs">
          {items.map((it, i) => (
            <button
              key={it.slug}
              ref={(el) => {
                radios.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={i === index}
              tabIndex={i === index ? 0 : -1}
              aria-label={it.soldOut ? `${it.name}, ${soldOut}` : it.name}
              className="bs-thumb"
              onClick={() => select(i, i > index ? 1 : -1)}
              onKeyDown={onRadioKey}
            >
              <img src={bestFiles(it.asset).thumb} alt="" width={160} height={160} loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
        <div className="bs-arrows">
          <button type="button" className="bs-arrow" aria-label={copy.prev} onClick={() => step(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" className="bs-arrow" aria-label={copy.next} onClick={() => step(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
          {mode !== "static" ? (
            <button type="button" className="bs-arrow" aria-label={paused ? copy.play : copy.pause} aria-pressed={paused} onClick={togglePause}>
              {paused ? (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" className="fill" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14" /></svg>
              )}
            </button>
          ) : null}
        </div>
      </div>

      <p className="bs-count aa-mono" aria-hidden="true">
        {pad(index + 1)} / {pad(items.length)}
      </p>

      {/* Wilayah hidup mencakup harga dan ketersediaan, bukan nama saja; nama yang keluar aria-hidden. */}
      <div className="bs-now" aria-live="polite" aria-atomic="true">
        <p className="bs-meta">
          {item.price ? <span className="bs-price">Rp{item.price}</span> : null}
          <span>{copy.available}</span>
        </p>
        <div className="bs-name-wrap">
          {leaving !== null ? (
            <h3 key={`out-${leaving}-${index}`} className="bs-name aa-display" data-out="true" aria-hidden="true">
              <NameText item={nameOf(leaving)} soldOut={soldOut} />
            </h3>
          ) : null}
          <h3 key={`in-${index}`} className="bs-name aa-display" data-in={leaving !== null ? "true" : undefined}>
            <NameText item={item} soldOut={soldOut} />
          </h3>
        </div>
      </div>
    </section>
  );
}

function NameText({ item, soldOut }: { item: BestSeller; soldOut: string }) {
  return (
    <span className="bs-name-line">
      {item.soldOut ? <s>{item.name}</s> : item.name}
      {item.soldOut ? <span className="bs-sold">{soldOut}</span> : null}
    </span>
  );
}
