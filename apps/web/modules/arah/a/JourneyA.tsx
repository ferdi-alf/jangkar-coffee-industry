"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { HERO, ORIGINS, PART_LABEL, STEPS } from "../shared/content";
import type { Journey } from "../shared/machine/MachineStage";
import { CHAPTERS, labelAlphaA, POSTER_A } from "../shared/machine/scene";

const MachineStage = dynamic(() => import("../shared/machine/MachineStage"), {
  ssr: false,
});

/**
 * Pembuka dan anatomi mesin arah A. Sinematik hanya di sini, lalu beranda berlanjut ke seksi biasa
 * (SectionsA): keputusan Ferdi 2026-11-27, "jangan halaman utamanya cinematic semua".
 *
 * Desktop: panggung 3D melekat sejak pembuka. Mesin di kanan saat pembuka, lalu pindah ke kiri dan
 * terurai per bagian; kartu teks di kanan tidak pernah menumpang mesin.
 *
 * Ponsel: mesin 3D di tengah layar sejak awal dan animasinya menyambung tanpa jeda. Pembuka tertahan
 * sebentar: judul keluar ke atas dan teks bawah keluar ke bawah, menjauh dari mesin, jadi tidak pernah
 * melintasinya. Selama animasi hanya keterangan pendek di kanan bawah (Ferdi, 2026-11-27).
 */
const STEPS_A = STEPS.filter((s) => s.part !== "grinder");

const LABELS: { id: string; text: string }[] = [
  { id: "corong", text: PART_LABEL.corong },
  { id: "drum", text: PART_LABEL.drum },
  { id: "panel", text: "Panel kendali" },
  { id: "bak", text: PART_LABEL.bak },
  { id: "siklon", text: PART_LABEL.siklon },
];

const ROASTER_ALT =
  "Mesin sangrai Jangkar: badan hitam, corong kerucut di atas, emblem jangkar emas dan tulisan JANGKAR di pelat depan, bak pendingin stainless di depannya";

export function JourneyA() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const posterMark = useRef<HTMLSpanElement>(null);
  const journey = useRef<Journey>({
    k: 0,
    px: 0,
    py: 0,
    phone: false,
    frameAt: 0,
    glOk: false,
  });
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const st = stage.current!;
    const phoneQuery = window.matchMedia("(max-width: 1023px)");
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const saveData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    const steps = [...el.querySelectorAll<HTMLElement>(".aa-chapter")];

    let lockedWidth = 0;
    const layout = () => {
      // Tinggi layar dikunci dalam piksel (bukan svh) supaya bilah alamat ponsel tidak menggeser panggung.
      if (window.innerWidth !== lockedWidth) {
        lockedWidth = window.innerWidth;
        el.style.setProperty("--aa-vh", `${window.innerHeight}px`);
      }
      const phone = phoneQuery.matches;
      journey.current.phone = phone;
      const f = phone ? CHAPTERS.a[0].phone : CHAPTERS.a[0].desktop;
      st.style.setProperty("--aa-zoom", String(f.zoom));
      st.style.setProperty("--aa-shift-x", `${f.sx * window.innerWidth}px`);
      st.style.setProperty("--aa-shift-y", `${f.sy * st.clientHeight}px`);
    };

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Posisi babak relatif terhadap awal perjalanan (offsetTop tidak bisa: induknya berposisi).
        const top0 = el.getBoundingClientRect().top;
        const s = -top0;
        const marks = [
          0,
          ...steps.map((c) => c.getBoundingClientRect().top - top0),
        ];
        let k = 0;
        for (let n = 0; n < marks.length - 1; n++) {
          if (s >= marks[n])
            k =
              n +
              Math.min(
                1,
                (s - marks[n]) / Math.max(1, marks[n + 1] - marks[n]),
              );
        }
        k = Math.min(marks.length - 1, Math.max(0, k));
        journey.current.k = k;
        // Babak aktif hanya selama perjalanan masih menutupi layar; sesudahnya keterangan ponsel hilang.
        const inView =
          el.getBoundingClientRect().bottom > window.innerHeight * 0.6;
        steps.forEach(
          (c, n) =>
            (c.dataset.active = String(
              inView && k > 0.8 && n + 1 === Math.round(k),
            )),
        );
        // Ponsel: judul keluar ke atas dan teks bawah ke bawah sambil memudar, menjauh dari mesin.
        const hero = el.querySelector<HTMLElement>(".aa-hero")!.getBoundingClientRect();
        const scrolled = Math.min(window.innerHeight, Math.max(0, -hero.top));
        el.style.setProperty("--aa-hero-p", (scrolled / window.innerHeight).toFixed(3));
        el.style.setProperty("--aa-hero-s", `${scrolled.toFixed(1)}px`);
        // Panggung memudar keluar saat akhir anatomi mendekat, supaya mesin tidak terpotong garis datar.
        const bottom = el.getBoundingClientRect().bottom;
        el.style.setProperty(
          "--aa-stage-out",
          Math.min(1, Math.max(0, (bottom - window.innerHeight * 0.45) / (window.innerHeight * 0.45))).toFixed(3),
        );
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
      idle =
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(start, { timeout: 1800 })
          : window.setTimeout(start, 900);
    }
    return () => {
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      cancelAnimationFrame(frame);
      if (typeof window.cancelIdleCallback === "function")
        window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, []);

  return (
    <div ref={root} className="aa-journey">
      {/* Jalur absolut selebar perjalanan: panggung melekat di dalamnya dan berhenti tepat di akhir anatomi,
          tidak menumpang seksi berikutnya (margin negatif pada elemen sticky bisa keluar dari wadahnya). */}
      <div className="aa-stage-track">
        <div
          ref={stage}
          className="aa-stage3d"
          data-journey="stage"
          data-ready="false"
        >
          <div className="aa-poster">
            <span
              ref={posterMark}
              className="aa-poster-img"
              data-check="hero-subject"
              data-asset="apps/web/public/arah/roaster-34.webp"
              style={{
                left: `${POSTER_A.left * 100}%`,
                top: `${POSTER_A.top * 100}%`,
                width: `${POSTER_A.size * 100}%`,
                height: `${POSTER_A.size * 100}%`,
              }}
            >
              <Image
                src="/arah/roaster-34.webp"
                alt={ROASTER_ALT}
                fill
                sizes="(max-width: 1023px) 80vh, 90vh"
                loading="eager"
                fetchPriority="high"
              />
            </span>
          </div>
          {live ? (
            <MachineStage
              variant="a"
              journey={journey}
              labels={{ root: labels, alpha: labelAlphaA }}
              onReady={() => (stage.current!.dataset.ready = "true")}
              onLost={() => {
                // Di dev, StrictMode bisa memaksa konteks pertama hilang; kanvas pengganti yang menggambar sehat
                // ditampilkan lagi. Kalau tidak ada, poster dipakai seterusnya.
                const st = stage.current!;
                st.dataset.ready = "false";
                window.setTimeout(() => {
                  const j = journey.current;
                  if (j.glOk && performance.now() - j.frameAt < 600)
                    st.dataset.ready = "true";
                  else setLive(false);
                }, 1500);
              }}
            />
          ) : null}
          <div ref={labels} className="aa-tags" aria-hidden="true">
            {LABELS.map((l) => (
              <span
                key={l.id}
                className="aa-tag"
                data-label={l.id}
                data-side="right"
              >
                <i />
                <b className="aa-mono">{l.text}</b>
              </span>
            ))}
          </div>
        </div>
      </div>

      <section
        className="aa-hero"
        data-check="hero"
        data-motion-mode="interactive"
        aria-labelledby="aa-h1"
      >
        <div className="aa-panel" aria-hidden="true">
          {/* Panel plester bertingkat di belakang mesin: sisi kiri lebih rendah seperti anak tangga. */}
          <svg viewBox="0 0 700 520" preserveAspectRatio="none">
            <defs>
              <linearGradient id="aa-panel-g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ece4d7" />
                <stop offset="1" stopColor="#e2d8c8" />
              </linearGradient>
            </defs>
            <path
              d="M0 120 Q0 96 24 96 H170 Q196 96 196 70 V26 Q196 0 222 0 H676 Q700 0 700 24 V520 H0 Z"
              fill="url(#aa-panel-g)"
            />
          </svg>
        </div>
        <div className="aa-copy">
          <p className="aa-place aa-mono">{HERO.place}</p>
          <h1
            id="aa-h1"
            className="aa-h1 aa-display"
            data-check="hero-headline"
            aria-label={`${HERO.strong} ${HERO.light}`}
          >
            <span className="aa-line aa-strong" aria-hidden="true">
              <span>{HERO.strong}</span>
            </span>
            <span className="aa-line aa-light" aria-hidden="true">
              <span>{HERO.light}</span>
            </span>
          </h1>
          <div className="aa-foot">
            <p className="aa-lede">{HERO.lede}</p>
            <div className="aa-actions">
              <Link
                className="aa-btn"
                href={HERO.primary.href}
                data-check="primary-action"
              >
                {HERO.primary.label}
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M5 12h14M13 6l6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
              <Link className="aa-link" href={HERO.secondary.href}>
                {HERO.secondary.label}
              </Link>
            </div>
            <ul className="aa-facts" data-mobile="condense">
              {HERO.facts.map((f) => (
                <li key={f.value}>
                  <strong>{f.value}</strong>
                  <span>{f.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section
        className="aa-anatomy"
        data-check="section"
        data-form="annotated"
        data-motion-mode="sequence"
        aria-labelledby="aa-anatomy-h"
      >
        <div className="aa-chapter" data-journey-step="uraian">
          <div className="aa-card" data-overlap>
            <h2 id="aa-anatomy-h" className="aa-display">
              <span>Satu batch,</span>
              <span>dari corong sampai siklon.</span>
            </h2>
            <p>
              Mesin sangrai kami di roastery Sako, diurai per bagian mengikuti
              jalan biji.
            </p>
          </div>
        </div>
        {STEPS_A.map((s) => (
          <div key={s.part} className="aa-chapter" data-journey-step={s.part}>
            <article className="aa-card" data-overlap>
              <span className="aa-step-part aa-mono">{PART_LABEL[s.part]}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
              {s.part === "corong" ? (
                <ul
                  className="aa-origins"
                  aria-label="Sepuluh kopi dari sembilan daerah"
                >
                  <li>
                    <b className="aa-mono">Robusta</b>
                    {ORIGINS.robusta.map((o) => o.name).join(", ")}
                  </li>
                  <li>
                    <b className="aa-mono">Arabika</b>
                    {ORIGINS.arabika.map((o) => o.name).join(", ")}
                  </li>
                </ul>
              ) : null}
            </article>
          </div>
        ))}
      </section>
    </div>
  );
}
