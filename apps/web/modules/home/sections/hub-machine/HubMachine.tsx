"use client";

/* eslint-disable @next/next/no-img-element -- poster berukuran dari CSS dan dipakai ulang sebagai tekstur kanvas lewat currentSrc; next/image akan mengganti URL-nya. */
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from "react";

import { prefersStaticMotion } from "@/modules/home/lib/static-mode";
import { useAmbient } from "@/shared/hooks/useAmbient";

import type { MachineHandle, MachineInput } from "./MachineDepthStage";
import { pointerTarget } from "./motion";

// React.lazy (pola HomeOpening): chunk three diminta hanya saat panggung benar-benar dirender, jadi mode
// statis tidak pernah memintanya.
const MachineDepthStage = lazy(() => import("./MachineDepthStage"));

const FILES = {
  poster: "/kopi/roaster-hub.webp",
  large: "/kopi/roaster-hub-1400.webp",
  depth: "/kopi/roaster-hub-depth.webp",
};

/**
 * Mesin roaster stasiun peta jalur, 2.5D (E2c tahap 4; keputusan Ferdi 2026-12-02: peta kedalaman,
 * ponsel ayunan pelan). Poster selalu dirender lebih dulu dengan ukuran eksplisit (tanpa CLS). Saat
 * seksi mendekati layar (200 px) kanvas dibuat di atasnya; saat jauh (satu layar) kanvas dilepas.
 * Desktop: kamera mengikuti mouse relatif pusat mesin. Tanpa pointer halus: ayunan pelan. Loop berhenti
 * di luar layar dan di tab tersembunyi lewat useAmbient. Mode statis (gerak dikurangi, Save-Data, tanpa
 * WebGL2, galat tekstur atau konteks): poster saja.
 */
export function HubMachine({ className, style }: { className?: string; style?: CSSProperties }) {
  const root = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const stage = useRef<MachineHandle>(null);
  const input = useRef<MachineInput>({ pointer: null, sway: false, playing: false });
  const [mode, setMode] = useState<"pending" | "static" | "live">("pending");
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [colorUrl, setColorUrl] = useState(FILES.large);

  useAmbient(root);

  useEffect(() => {
    const el = root.current!;
    if (prefersStaticMotion()) {
      const t = window.setTimeout(() => setMode("static"), 0);
      return () => window.clearTimeout(t);
    }
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    input.current.sway = !fine.matches;
    const t = window.setTimeout(() => setMode("live"), 0);

    // Dibuat saat 200 px dari layar, dilepas saat lebih dari satu layar jauhnya.
    let isNear = false;
    const enter = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !isNear) {
        isNear = true;
        setColorUrl(poster.current?.currentSrc || FILES.large);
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

    // data-playing dari useAmbient menyalakan dan mematikan loop panggung.
    const syncPlaying = () => {
      input.current.playing = el.getAttribute("data-playing") === "true";
      if (input.current.playing) stage.current?.wake();
    };
    const mo = new MutationObserver(syncPlaying);
    mo.observe(el, { attributes: true, attributeFilter: ["data-playing"] });
    syncPlaying();

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !isNear) return;
      const r = el.getBoundingClientRect();
      input.current.pointer = pointerTarget(
        { x: e.clientX, y: e.clientY },
        { x: r.left + r.width / 2, y: r.top + r.height / 2 },
        { w: window.innerWidth, h: window.innerHeight },
      );
      stage.current?.wake();
    };
    const onLeave = () => {
      input.current.pointer = null;
      stage.current?.wake();
    };
    const onFine = () => {
      input.current.sway = !fine.matches;
      stage.current?.wake();
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    fine.addEventListener("change", onFine);

    return () => {
      window.clearTimeout(t);
      enter.disconnect();
      leave.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      fine.removeEventListener("change", onFine);
    };
  }, []);

  const live = mode === "live" && near;
  return (
    <div
      ref={root}
      className={`aa-hub-machine-wrap ${className ?? ""}`}
      style={style}
      data-motion="ambient"
      data-mode={mode}
      data-ready={live && ready ? "true" : "false"}
      data-asset="apps/web/public/kopi/roaster-hub.webp apps/web/public/kopi/roaster-hub-1400.webp apps/web/public/kopi/roaster-hub-depth.webp"
    >
      <img
        ref={poster}
        className="aa-hub-machine-poster"
        src={FILES.poster}
        srcSet={`${FILES.poster} 840w, ${FILES.large} 1400w`}
        // Lebar kotak dari industry-hub.css: desktop clamp(360px, 43% peta, 520px), di bawah 1100 px 1,45 kali lebar peta (paling banyak 720 px).
        sizes="(max-width: 1099px) min(145vw, 720px), clamp(360px, 36vw, 520px)"
        width={840}
        height={800}
        alt=""
        loading="lazy"
        decoding="async"
      />
      {live ? (
        <Suspense fallback={null}>
          <MachineDepthStage
            ref={stage}
            colorUrl={colorUrl}
            depthUrl={FILES.depth}
            input={input}
            onReady={() => setReady(true)}
            onError={() => setMode("static")}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
