"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";

import { HERO, ORIGINS, PART_LABEL, STEPS } from "../shared/content";
import type { StageJourney } from "./stage/StageA";
import { FOV_TAN, LAST, SHOTS } from "./stage/timeline";

const StageA = dynamic(() => import("./stage/StageA"), { ssr: false });

/**
 * Pembuka dan anatomi mesin arah A. Sinematik hanya di sini, lalu beranda berlanjut ke seksi biasa
 * (SectionsA): keputusan Ferdi 2026-11-27, "jangan halaman utamanya cinematic semua".
 *
 * Kecepatan terkunci (Ferdi, 2026-12-01: "seberapa cepat orang scroll, jalannya animasi tetap sama"): di dalam
 * perjalanan, satu gerakan gulir (roda, usapan, atau tombol panah, PageDown, spasi) memutar SATU babak dengan
 * durasi tetap. Gulir yang datang selama babak berputar ditelan, dan sisa inersia trackpad diabaikan. Di ujung
 * babak terakhir gulir dilepas ke gulir biasa dan halaman berlanjut ke seksi berikutnya. Gulir yang tidak bisa
 * dicegat (menyeret bilah gulir, kembali dari bawah dengan momentum) disejajarkan ke babak terdekat begitu diam.
 * Reduced motion: tanpa pemutar, gulir biasa, poster diam.
 *
 * Panggung setinggi layar BESAR (100lvh): bilah alamat ponsel yang menyusut saat digulir tidak lagi membuka pita
 * latar di bawah panggung (Ferdi, 2026-12-01: "batas warna yang bergetar" di bawah layar ponsel).
 *
 * Poster adalah tangkapan render 3D ini sendiri pada bidikan pembuka (tools/web/capture-poster.mjs), transparan
 * seperti kanvasnya, jadi saat kanvas siap dan menggantikannya tidak ada yang melompat.
 *
 * Ponsel: mesin 3D di tengah sejak awal. Saat digulir judul keluar ke atas dan teks bawah keluar ke bawah,
 * menjauh dari mesin; selama animasi hanya keterangan pendek di kanan bawah (Ferdi, 2026-11-27).
 */
const STEPS_A = STEPS.filter((s) => s.part !== "grinder");

const LABELS: { id: string; text: string }[] = [
  { id: "corong", text: PART_LABEL.corong },
  { id: "drum", text: PART_LABEL.drum },
  { id: "panel", text: "Panel kendali" },
  { id: "bak", text: PART_LABEL.bak },
  { id: "siklon", text: PART_LABEL.siklon },
];

/** Poster: render pembuka tanpa geser pada zoom tetap, persis seperti kanvasnya (lihat capture-poster.mjs). */
export const POSTERS = {
  desktop: { src: "/arah/a-pembuka.webp", width: 3120, height: 1200, zoom: 1 },
  phone: { src: "/arah/a-pembuka-ponsel.webp", width: 1050, height: 1400, zoom: 0.7 },
} as const;

const ROASTER_ALT =
  "Mesin sangrai Jangkar dilihat dari bawah sisi kanan, di ruang terang bercahaya studio: badan hitam, corong kerucut di atas, emblem jangkar emas di pelat depan, bak pendingin stainless di depannya";

/** Durasi satu babak, sama untuk siapa pun dan secepat apa pun menggulir. */
const PLAY_MS = { desktop: 1700, phone: 1350 };
/** Jeda sesudah babak tiba sebelum gulir berikutnya diterima; lebih lama di babak terakhir, pose tenangnya terbaca. */
const HOLD_MS = 280;
const HOLD_LAST_MS = 650;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function JourneyA() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const journey = useRef<StageJourney>({
    k: 0,
    px: 0,
    py: 0,
    phone: false,
    visible: true,
    invalidate: null,
    frameAt: 0,
    glOk: false,
    poster: null,
  });
  const [live, setLive] = useState(false);
  const [posterMode, setPosterMode] = useState<null | "desktop" | "phone">(null);

  useEffect(() => {
    const el = root.current!;
    const st = stage.current!;
    const glowEl = glow.current;
    const heroEl = hero.current!;
    const railEl = rail.current;
    const phoneQuery = window.matchMedia("(max-width: 1023px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const chapters = [...el.querySelectorAll<HTMLElement>(".aa-chapter")];
    const railItems = railEl ? [...railEl.querySelectorAll<HTMLElement>("li")] : [];
    const j = journey.current;
    el.dataset.js = "on";

    // Mode poster (hanya dev): panggung saja pada ukuran jendela, untuk tools/web/capture-poster.mjs.
    const posterParam =
      process.env.NODE_ENV !== "production" ? new URLSearchParams(window.location.search).get("poster") : null;
    if (posterParam === "desktop" || posterParam === "phone") {
      j.phone = posterParam === "phone";
      j.poster = { zoom: POSTERS[posterParam].zoom };
      document.documentElement.dataset.aaPoster = "loading";
      const t = window.setTimeout(() => {
        setPosterMode(posterParam);
        setLive(true);
      }, 0);
      return () => window.clearTimeout(t);
    }

    let marks: number[] = [];
    let top = 0;
    let vh = window.innerHeight;
    let lockedWidth = 0;
    const layout = () => {
      // Jarak babak dikunci dalam piksel per lebar layar, supaya bilah alamat ponsel tidak menggeser babak.
      if (window.innerWidth !== lockedWidth) {
        lockedWidth = window.innerWidth;
        vh = window.innerHeight;
        el.style.setProperty("--aa-vh", `${vh}px`);
      }
      const phone = phoneQuery.matches;
      j.phone = phone;
      const f = phone ? SHOTS[0].phone : SHOTS[0].desktop;
      const w = st.clientWidth || window.innerWidth;
      const h = st.clientHeight || vh;
      st.style.setProperty("--aa-zoom", String(f.zoom));
      st.style.setProperty("--aa-shift-x", `${f.sx * w}px`);
      st.style.setProperty("--aa-shift-y", `${f.sy * h}px`);
      // Kolam cahaya latar sebelum kanvas siap: di atas titik bidik pembuka, seperti yang nanti ditulis kanvas.
      if (glowEl && st.dataset.ready !== "true") {
        const seen = 2 * SHOTS[0].distance * (f.far ?? 1) * FOV_TAN / f.zoom;
        glowEl.style.transform = `translate3d(${(w * (0.5 + f.sx)).toFixed(1)}px, ${(h * (0.5 + f.sy) - (0.25 / seen) * h).toFixed(1)}px, 0)`;
      }
      // Titik babak dalam koordinat dokumen, dihitung sekali per tata letak.
      top = el.getBoundingClientRect().top + window.scrollY;
      const tops = chapters.map((c) => c.getBoundingClientRect().top + window.scrollY - top);
      marks = [0, ...tops, (tops[tops.length - 1] ?? 0) + vh];
      j.invalidate?.();
    };

    /** Posisi babak (pecahan) pada jarak gulir s dari awal perjalanan. */
    const kAt = (s: number) => {
      let k = 0;
      for (let n = 0; n < marks.length - 1; n++) {
        if (s >= marks[n]) k = n + Math.min(1, (s - marks[n]) / Math.max(1, marks[n + 1] - marks[n]));
      }
      return Math.min(marks.length - 1, Math.max(0, k));
    };

    let frame = 0;
    let lastActive = -1;
    let heroP = -1;
    const update = () => {
      frame = 0;
      const s = window.scrollY - top;
      const k = kAt(s);
      j.k = k;
      j.visible = s < (marks[marks.length - 1] ?? 0) + 2 && s > -vh;
      if (j.visible) j.invalidate?.();

      // Babak aktif: kartu tersusun saat tiba di tengah layar dan bubar saat pergi.
      const n = Math.round(k);
      const active = j.visible && n >= 1 && n <= LAST && Math.abs(k - n) < 0.42 ? n : -1;
      if (active !== lastActive) {
        lastActive = active;
        chapters.forEach((c, i) => (c.dataset.active = String(i + 1 === active)));
        el.dataset.chapter = active > 0 ? SHOTS[active].id : "";
      }

      // Rel babak: bagian yang sudah lewat, sedang, dan berikutnya, dan garis kemajuan dari corong ke siklon.
      if (railEl) {
        const progress = Math.min(1, Math.max(0, (k - 2) / 3));
        railEl.style.setProperty("--aa-rail", progress.toFixed(3));
        railEl.dataset.on = String(k > 1.5 && k < LAST - 0.45);
        railItems.forEach((li, i) => {
          const at = i + 2;
          const state = Math.abs(k - at) < 0.5 ? "now" : k > at ? "done" : "next";
          if (li.dataset.state !== state) li.dataset.state = state;
        });
      }

      // Ponsel: judul keluar ke atas dan teks bawah ke bawah sambil memudar, menjauh dari mesin.
      const p = Math.min(1, Math.max(0, s / vh));
      if (Math.abs(p - heroP) > 0.001 || (p === 0 && heroP !== 0)) {
        heroP = p;
        heroEl.style.setProperty("--aa-hero-p", p.toFixed(3));
        heroEl.style.setProperty("--aa-hero-s", `${(p * vh).toFixed(1)}px`);
      }
    };

    // ------------------------------------------------------------ pemutar babak berkecepatan tetap
    const player = !reduce;
    let index = 0;
    let playing = false;
    let holdUntil = 0;
    let anim = 0;
    let settle = 0;
    let lastY = window.scrollY;
    let lastDir = 1;
    let wheelAt = 0;
    let wheelAbs = 0;
    const engaged = () => {
      const s = window.scrollY - top;
      return s > -4 && s < (marks[LAST] ?? 0) + 4;
    };
    const go = (target: number) => {
      const n = Math.min(LAST, Math.max(0, target));
      const from = window.scrollY;
      const to = top + marks[n];
      const distance = Math.abs(to - from);
      index = n;
      if (distance < 1) return;
      const full = j.phone ? PLAY_MS.phone : PLAY_MS.desktop;
      // Satu babak penuh selalu memakai durasi penuh; penyejajaran pendek memakai bagiannya, tetap pada tempo yang sama.
      const duration = Math.max(380, Math.min(full, (full * distance) / Math.max(1, vh)));
      const t0 = performance.now();
      playing = true;
      cancelAnimationFrame(anim);
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / duration);
        window.scrollTo({ top: from + (to - from) * easeInOutCubic(t), behavior: "instant" });
        if (t < 1) {
          anim = requestAnimationFrame(step);
          return;
        }
        anim = 0;
        playing = false;
        lastY = window.scrollY;
        holdUntil = performance.now() + (n === LAST ? HOLD_LAST_MS : HOLD_MS);
      };
      anim = requestAnimationFrame(step);
    };
    /** Boleh dilepas ke gulir biasa: di ujung perjalanan, ke arah keluar, dan tidak sedang memutar atau menahan. */
    const releases = (dir: number) =>
      !playing && performance.now() >= holdUntil && ((dir > 0 && index >= LAST) || (dir < 0 && index <= 0));
    const ready = () => !playing && performance.now() >= holdUntil;

    const onWheel = (e: WheelEvent) => {
      if (!player || e.ctrlKey || !engaged()) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vh : 1;
      const dy = e.deltaY * unit;
      const dir = Math.sign(dy);
      if (!dir) return;
      const now = performance.now();
      const abs = Math.abs(dy);
      // Ekor inersia trackpad: aliran rapat yang terus mengecil. Roda tetikus berlangkah sama besar, tidak tertangkap.
      const tail = now - wheelAt < 70 && abs < wheelAbs * 0.9;
      wheelAt = now;
      wheelAbs = abs;
      if (releases(dir)) return;
      e.preventDefault();
      if (ready() && !tail && abs >= 4) go(index + dir);
    };

    let touch: null | { y: number; mode: "pending" | "step" | "native"; fired: boolean } = null;
    const onTouchStart = (e: TouchEvent) => {
      touch = player && e.touches.length === 1 && engaged() ? { y: e.touches[0].clientY, mode: "pending", fired: false } : null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touch || e.touches.length !== 1) return;
      const dy = touch.y - e.touches[0].clientY; // positif: jari naik, maju ke babak berikutnya
      const dir = Math.sign(dy);
      if (touch.mode === "pending") {
        if (!dir) return;
        touch.mode = releases(dir) ? "native" : "step";
      }
      if (touch.mode === "native") return;
      if (e.cancelable) e.preventDefault();
      if (!touch.fired && Math.abs(dy) > 26 && ready()) {
        touch.fired = true;
        go(index + dir);
      }
    };
    const onTouchEnd = () => {
      touch = null;
    };

    const onKey = (e: KeyboardEvent) => {
      if (!player || e.altKey || e.ctrlKey || e.metaKey || !engaged()) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === " " && t?.tagName === "BUTTON") return;
      const dir =
        e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)
          ? 1
          : e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey)
            ? -1
            : 0;
      if (!dir || releases(dir)) return;
      e.preventDefault();
      if (ready()) go(index + dir);
    };

    /** Gulir yang tidak dicegat (bilah gulir, momentum dari bawah, lompatan jangkar) disejajarkan begitu diam. */
    const align = () => {
      if (!player || playing || !engaged()) return;
      const s = window.scrollY - top;
      const k = kAt(s);
      const near = Math.round(k);
      if (Math.abs(s - marks[near]) < 3) {
        index = near;
        return;
      }
      go(lastDir < 0 ? Math.ceil(k - 0.15) : near);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
      if (!player || playing) return;
      const y = window.scrollY;
      if (y !== lastY) lastDir = y > lastY ? 1 : -1;
      lastY = y;
      window.clearTimeout(settle);
      settle = window.setTimeout(align, 140);
    };
    const onPointer = (e: PointerEvent) => {
      j.px = (e.clientX / window.innerWidth) * 2 - 1;
      j.py = -((e.clientY / window.innerHeight) * 2 - 1);
      if (j.k < 0.7) j.invalidate?.();
    };
    const onResize = () => {
      layout();
      // Tata letak berubah (putar layar, lebar jendela): babak yang sedang dibaca tetap di tempatnya.
      if (player && !playing && engaged() && Math.abs(window.scrollY - (top + marks[index])) > 2) {
        window.scrollTo({ top: top + marks[index], behavior: "instant" });
      }
      update();
    };

    layout();
    index = Math.round(kAt(window.scrollY - top));
    update();
    align();
    const ro = new ResizeObserver(onResize);
    ro.observe(el);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);

    const canWebGL = (() => {
      try {
        return !!document.createElement("canvas").getContext("webgl2");
      } catch {
        return false;
      }
    })();
    let idle = 0;
    if (!reduce && !saveData && canWebGL) {
      // Unduhan model dan dekoder dimulai sekarang, berprioritas rendah, supaya kanvas siap lebih cepat.
      preload("/arah/roaster.glb", { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
      preload("/arah/draco/draco_wasm_wrapper.js", { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
      preload("/arah/draco/draco_decoder.wasm", { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
      const start = () => setLive(true);
      idle =
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(start, { timeout: 1200 })
          : window.setTimeout(start, 700);
    }
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      if (frame) cancelAnimationFrame(frame);
      cancelAnimationFrame(anim);
      window.clearTimeout(settle);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, []);

  const stageEl = (
    <div ref={stage} className="aa-stage3d" data-journey="stage" data-ready="false">
      {/* Kolam cahaya di belakang mesin: posisinya ditulis kanvas tiap frame, hanya transform (tanpa repaint). */}
      <div ref={glow} className="aa-glow" aria-hidden="true" />
      <div className="aa-poster">
        <picture className="aa-poster-img" data-check="hero-subject" data-asset="apps/web/public/arah/a-pembuka.webp">
          <source media="(max-width: 1023px)" srcSet={POSTERS.phone.src} width={POSTERS.phone.width} height={POSTERS.phone.height} />
          {/* Poster harus berimpit piksel demi piksel dengan kanvas: posisinya dihitung CSS dari zoom kamera. */}
          <img src={POSTERS.desktop.src} alt={ROASTER_ALT} width={POSTERS.desktop.width} height={POSTERS.desktop.height} fetchPriority="high" decoding="async" />
        </picture>
      </div>
      {live ? (
        <StageA
          journey={journey}
          labels={posterMode ? null : labels}
          glow={posterMode ? null : glow}
          onReady={() => {
            stage.current!.dataset.ready = "true";
            if (posterMode) document.documentElement.dataset.aaPoster = "ready";
          }}
          onLost={() => {
            // Di dev, StrictMode bisa memaksa konteks pertama hilang; kanvas pengganti yang menggambar sehat
            // ditampilkan lagi. Kalau tidak ada, poster dipakai seterusnya.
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
      <div ref={labels} className="aa-tags" aria-hidden="true">
        {LABELS.map((l) => (
          <span key={l.id} className="aa-tag" data-label={l.id} data-side="right">
            <i />
            <b className="aa-mono">{l.text}</b>
          </span>
        ))}
      </div>
      <ol ref={rail} className="aa-rail" aria-hidden="true" data-on="false">
        {STEPS_A.map((s) => (
          <li key={s.part} data-state="next">
            <i />
            <span className="aa-mono">{PART_LABEL[s.part]}</span>
          </li>
        ))}
      </ol>
    </div>
  );

  if (posterMode) {
    return (
      <div ref={root} className="aa-journey aa-poster-mode" data-poster={posterMode}>
        {stageEl}
        <section ref={hero} hidden />
      </div>
    );
  }

  return (
    <div ref={root} className="aa-journey">
      {/* Jalur absolut selebar perjalanan: panggung melekat di dalamnya dan berhenti tepat di akhir babak utuh,
          lalu ikut tergulir ke atas bersama halaman. */}
      <div className="aa-stage-track">{stageEl}</div>

      <section ref={hero} className="aa-hero" data-check="hero" data-motion-mode="interactive" aria-labelledby="aa-h1">
        <div className="aa-copy">
          <p className="aa-place aa-mono">{HERO.place}</p>
          <h1 id="aa-h1" className="aa-h1 aa-display" data-check="hero-headline" aria-label={`${HERO.strong} ${HERO.light}`}>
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
              <Link className="aa-btn" href={HERO.primary.href} data-check="primary-action">
                {HERO.primary.label}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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

      <section className="aa-anatomy" data-check="section" data-form="annotated" data-motion-mode="sequence" aria-labelledby="aa-anatomy-h">
        <div className="aa-chapter" data-journey-step="uraian">
          <div className="aa-card" data-overlap>
            <h2 id="aa-anatomy-h" className="aa-display">
              <span>Satu batch,</span>
              <span>dari corong sampai siklon.</span>
            </h2>
            <p>Mesin sangrai kami di roastery Sako, kami telusuri per bagian mengikuti jalan biji.</p>
          </div>
        </div>
        {STEPS_A.map((s) => (
          <div key={s.part} className="aa-chapter" data-journey-step={s.part}>
            <article className="aa-card" data-overlap>
              <span className="aa-step-part aa-mono">{PART_LABEL[s.part]}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
              {s.part === "corong" ? (
                <ul className="aa-origins" aria-label="Sepuluh kopi dari sembilan daerah">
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
        <div className="aa-chapter" data-journey-step="utuh">
          <article className="aa-card" data-overlap>
            <span className="aa-step-part aa-mono">Sesudah sangrai</span>
            <h3>Lalu dikemas untuk dibawa pulang</h3>
            <p>Biji yang sudah dingin dan bersih dari sekam kami kemas utuh atau giling bubuk, untuk dibeli di outlet dan toko daring kami.</p>
            <Link className="aa-link aa-card-more" href="/id/produk">
              Lihat produk kemasan
            </Link>
          </article>
        </div>
      </section>
    </div>
  );
}
