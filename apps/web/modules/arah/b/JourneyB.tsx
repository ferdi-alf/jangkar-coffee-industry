"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { HERO, ORIGINS, PART_LABEL, STEPS } from "../shared/content";
import type { Journey } from "../shared/machine/MachineStage";
import { CHAPTERS, POSTER_BOX_B as POSTER_BOX } from "../shared/machine/scene";

const MachineStage = dynamic(() => import("../shared/machine/MachineStage"), { ssr: false });

/**
 * Pembuka dan seksi babak arah B dalam satu perjalanan. Panggung (poster, kanvas 3D, bara) melekat di
 * belakang selama lima layar: pembuka lalu empat babak. Gulir hanya menulis angka babak ke ref dan ke
 * variabel CSS; kamera di MachineStage yang mengejarnya dengan peredam. Babak terakhir: grinder di bar outlet.
 *
 * Poster datang lebih dulu dan menjadi LCP. Kanvas dimuat saat peramban senggang, lalu memudar masuk
 * begitu frame kedua tergambar. Reduced motion, Save-Data, dan peramban tanpa WebGL tetap memakai poster.
 */
const PART: Record<(typeof STEPS)[number]["part"], string> = { ...PART_LABEL, drum: "Drum", siklon: "Siklon" };

export const CHAPTER_NAMES = ["Pembuka", ...STEPS.map((s) => PART[s.part])];

export function JourneyB() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const journey = useRef<Journey>({ k: 0, px: 0, py: 0, phone: false, frameAt: 0, glOk: false });
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const st = stage.current!;
    const phoneQuery = window.matchMedia("(max-width: 960px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const hud = [...document.querySelectorAll<HTMLElement>(".ab-hud li")];
    const hudRoot = document.querySelector<HTMLElement>(".ab-hud");
    const barName = document.getElementById("ab-bar-chapter");

    // Tinggi layar dikunci dalam piksel saat dimuat dan saat lebar berubah, bukan svh: bilah alamat ponsel
    // dan tangkapan halaman penuh mengubah svh dan menggeser panggung terhadap teks.
    let lockedWidth = 0;
    const layout = () => {
      if (window.innerWidth !== lockedWidth) {
        lockedWidth = window.innerWidth;
        el.style.setProperty("--ab-vh", `${window.innerHeight}px`);
      }
      const phone = phoneQuery.matches;
      journey.current.phone = phone;
      // Bingkai poster = bidikan pembuka kamera 3D (babak 0 di scene.ts).
      const w = window.innerWidth;
      const h = st.clientHeight;
      const f = phone ? CHAPTERS.b[0].phone : CHAPTERS.b[0].desktop;
      st.style.setProperty("--ab-zoom", String(f.zoom));
      st.style.setProperty("--ab-shift-x", `${f.sx * w}px`);
      st.style.setProperty("--ab-shift-y", `${f.sy * h}px`);
    };

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Babak dihitung dari posisi sungguhan pembuka dan tiap babak, jadi pembuka yang lebih tinggi dari
        // layar di ponsel tidak menggeser babak.
        // Posisi babak relatif terhadap awal perjalanan (offsetTop tidak bisa: induknya bisa berposisi).
        const top0 = el.getBoundingClientRect().top;
        const s = -top0;
        const marks = [0, ...[...el.querySelectorAll<HTMLElement>(".ab-chapter")].map((c) => c.getBoundingClientRect().top - top0)];
        let k = 0;
        for (let n = 0; n < marks.length - 1; n++) {
          if (s >= marks[n]) k = n + Math.min(1, (s - marks[n]) / Math.max(1, marks[n + 1] - marks[n]));
        }
        k = Math.min(marks.length - 1, Math.max(0, k));
        journey.current.k = k;
        const i = Math.round(k);
        document.documentElement.style.setProperty("--ab-journey", (k / (marks.length - 1)).toFixed(3));
        hud.forEach((li, n) => (li.dataset.active = String(n + 1 === i)));
        if (hudRoot) hudRoot.dataset.show = String(k > 0.6 && k < marks.length - 0.6);
        if (barName) barName.textContent = k > 0.6 ? CHAPTER_NAMES[i] : "Jangkar";
      });
    };
    const onPointer = (e: PointerEvent) => {
      journey.current.px = (e.clientX / window.innerWidth) * 2 - 1;
      journey.current.py = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    layout();
    onScroll();
    window.addEventListener("resize", layout);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });

    const canWebGL = (() => {
      try {
        return !!document.createElement("canvas").getContext("webgl2");
      } catch {
        return false;
      }
    })();
    let idle = 0;
    if (!reduce && !saveData && canWebGL) {
      const start = () => setLive(true);
      idle = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(start, { timeout: 1800 }) : window.setTimeout(start, 900);
    }
    return () => {
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      cancelAnimationFrame(frame);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, []);

  return (
    <div ref={root} className="ab-journey">
      <div ref={stage} className="ab-stage" data-journey="stage" data-ready="false">
        <div className="ab-poster">
          <Image
            src="/arah/roaster-dark.webp"
            alt="Mesin sangrai Jangkar berbadan hitam dengan emblem jangkar emas, disinari cahaya hangat"
            fill
            sizes="(max-width: 960px) 100vh, 100vh"
            loading="eager"
            fetchPriority="high"
            data-asset="apps/web/public/arah/roaster-dark.webp"
          />
          {/* Kotak badan mesin di dalam poster: subjek pembuka untuk pengukuran dan lapisan di atas judul. */}
          <span
            className="ab-subject-box"
            data-check="hero-subject"
            data-asset="apps/web/public/arah/roaster-dark.webp"
            style={{
              left: `${POSTER_BOX[0] * 100}%`,
              top: `${POSTER_BOX[1] * 100}%`,
              width: `${(POSTER_BOX[2] - POSTER_BOX[0]) * 100}%`,
              height: `${(POSTER_BOX[3] - POSTER_BOX[1]) * 100}%`,
              // Potongan poster yang sama, tepat di atasnya: tak terlihat sebagai duplikat, memudar bersama poster.
              backgroundImage: "url(/arah/roaster-dark.webp)",
              backgroundSize: `${100 / (POSTER_BOX[2] - POSTER_BOX[0])}% ${100 / (POSTER_BOX[3] - POSTER_BOX[1])}%`,
              backgroundPosition: `${(POSTER_BOX[0] / (1 - (POSTER_BOX[2] - POSTER_BOX[0]))) * 100}% ${(POSTER_BOX[1] / (1 - (POSTER_BOX[3] - POSTER_BOX[1]))) * 100}%`,
            }}
          />
        </div>
        {live ? (
          <MachineStage
            variant="b"
            journey={journey}
            onReady={() => (stage.current!.dataset.ready = "true")}
            onLost={() => {
              // Konteks hilang: sembunyikan kanvas dulu. Di dev, StrictMode melepas kanvas pertama dan R3F
              // memaksa konteksnya hilang; kanvas pengganti terus menggambar, jadi ia ditampilkan lagi.
              // Kalau tidak ada yang menggambar dengan konteks sehat, poster dipakai seterusnya.
              const st = stage.current!;
              st.dataset.ready = "false";
              window.setTimeout(() => {
                const j = journey.current;
                if (j.glOk && performance.now() - j.frameAt < 600) st.dataset.ready = "true";
                else setLive(false);
              }, 1500);
            }}
          />
        ) : null}
        <Embers />
      </div>

      <section className="ab-hero" data-check="hero" data-composition="type-behind" data-motion-mode="interactive" data-cinematic="scene" data-ground="field" aria-labelledby="ab-h1">
        <h1 id="ab-h1" className="ab-h1 ab-display" data-check="hero-headline" aria-label={`${HERO.strong} ${HERO.light}`}>
          <span className="ab-strong" aria-hidden="true">
            {HERO.strong.split(" ").map((w, i) => (
              <span key={w} className="ab-word" style={{ animationDelay: `${i * 90}ms` }}>
                {w}&nbsp;
              </span>
            ))}
          </span>
          <span className="ab-light" aria-hidden="true">
            <span className="ab-word" style={{ animationDelay: "320ms" }}>
              {HERO.light}
            </span>
          </span>
        </h1>
        <div className="ab-hero-foot">
          <p className="ab-lede">{HERO.lede}</p>
          <div className="ab-actions">
            <Link className="ab-btn" href={HERO.primary.href} data-check="primary-action">
              {HERO.primary.label}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link className="ab-link" href={HERO.secondary.href}>
              {HERO.secondary.label}
            </Link>
          </div>
          <ul className="ab-proof" data-mobile="condense">
            {HERO.facts.map((f) => (
              <li key={f.value}>
                <strong>{f.value}</strong>
                <span>{f.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <dl className="ab-origins ab-mono" data-mobile="hide" data-mobile-reason="Daftar sepuluh daerah asal pindah ke babak corong di ponsel, tidak hilang">
          <div>
            <dt>Robusta</dt>
            {ORIGINS.robusta.map((o) => (
              <dd key={o.name}>{o.name}</dd>
            ))}
          </div>
          <div>
            <dt>Arabika</dt>
            {ORIGINS.arabika.map((o) => (
              <dd key={o.name}>{o.name}</dd>
            ))}
          </div>
        </dl>
      </section>

      <section className="ab-chapters" data-check="section" data-form="stage" data-motion-mode="sequence" data-ground="field" aria-labelledby="ab-chapters-h">
        <h2 id="ab-chapters-h" className="ab-visually-hidden">
          Satu batch, empat babak
        </h2>
        {STEPS.map((s) => (
          <div key={s.part} className="ab-chapter" data-journey-step={s.part}>
            <article className="ab-card ab-glass">
              <span className="ab-card-part ab-mono">{PART[s.part]}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
              {s.part === "corong" ? (
                <p className="ab-mono" style={{ fontSize: 12, lineHeight: 1.7 }}>
                  Robusta: {ORIGINS.robusta.map((o) => o.name).join(", ")}. Arabika: {ORIGINS.arabika.map((o) => o.name).join(", ")}.
                </p>
              ) : null}
            </article>
          </div>
        ))}
      </section>

      <ol className="ab-hud ab-mono" aria-hidden="true" data-show="false">
        {STEPS.map((s) => (
          <li key={s.part}>{PART[s.part]}</li>
        ))}
      </ol>
    </div>
  );
}

/**
 * Bara: titik panas kecil yang naik pelan dari arah bak pendingin. Artinya panas biji yang baru keluar
 * dari drum. Sistem partikel tetap hidup selama terlihat, berhenti di luar layar, dan tidak ada sama
 * sekali di reduced motion (taste S-51, motion.md Ambient loops).
 */
function Embers() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d")!;
    const phone = window.matchMedia("(max-width: 960px)").matches;
    const count = phone ? 18 : 34;
    let w = 0;
    let h = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const spawn = (p: { x: number; y: number; v: number; r: number; life: number; age: number; seed: number }) => {
      // Asal: sekitar bak pendingin pada bidikan pembuka.
      p.x = w * (phone ? 0.5 : 0.62) + (Math.random() - 0.5) * w * (phone ? 0.5 : 0.22);
      p.y = h * (phone ? 0.55 : 0.68) + (Math.random() - 0.5) * h * 0.08;
      p.v = 14 + Math.random() * 22;
      p.r = 0.8 + Math.random() * 1.6;
      p.life = 4 + Math.random() * 4;
      p.age = Math.random() * p.life;
      p.seed = Math.random() * 10;
      return p;
    };
    const parts = Array.from({ length: count }, () => spawn({ x: 0, y: 0, v: 0, r: 0, life: 0, age: 0, seed: 0 }));
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      const k = Number(document.documentElement.style.getPropertyValue("--ab-journey") || 0);
      const fade = Math.max(0, 1 - k * 5);
      for (const p of parts) {
        p.age += dt;
        if (p.age > p.life) {
          spawn(p);
          p.age = 0;
        }
        p.y -= p.v * dt;
        p.x += Math.sin(now / 900 + p.seed) * 6 * dt;
        const t = p.age / p.life;
        const a = Math.sin(Math.PI * t) * (0.55 + 0.45 * Math.sin(now / 160 + p.seed * 3)) * fade;
        ctx.fillStyle = `rgba(255, ${170 + Math.round(60 * (1 - t))}, 90, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (visible) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else cancelAnimationFrame(raf);
    });
    io.observe(canvas);
    window.addEventListener("resize", resize);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={ref} className="ab-embers" aria-hidden="true" />;
}
