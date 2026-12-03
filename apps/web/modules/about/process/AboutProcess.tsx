"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";

import type { Dictionary } from "@/i18n/dictionaries/id";

import { PROCESS_PARTS, ProcessChapters, type OriginsCopy } from "./ProcessChapters";
import type { StageJourney } from "./stage/HomeStage";
import { FOV_TAN, LAST, PART_CHAPTERS, SHOTS } from "./stage/timeline";
import "./journey.css";

const HomeStage = dynamic(() => import("./stage/HomeStage"), { ssr: false });

/**
 * Proses sangrai halaman Tentang (F-05 U5), diturunkan dari perjalanan beranda F-01 tanpa hero beranda.
 * Cetak biru: docs/design/sections/tentang.md §4.3.
 *
 * Kecepatan terkunci (Ferdi, 2026-12-01): satu gerakan gulir (roda, usapan, panah, PageDown, spasi) memutar SATU
 * babak dengan durasi tetap; gulir selama babak berputar ditelan, sisa inersia trackpad diabaikan.
 *
 * Bedanya dengan beranda: seksi ini berada DI TENGAH halaman, jadi pemutar hanya aktif selama seksi menempel di
 * atas viewport. Gulir biasa yang menyeberang masuk ditangkap dan disejajarkan ke babak pertama (dari atas) atau
 * terakhir (dari bawah); lompatan jauh (hash, pemulihan gulir) disejajarkan ke babak terdekat. Di babak terakhir
 * saat turun dan babak pertama saat naik, gulir dilepas ke gulir biasa. Lompatan yang mendarat di luar seksi
 * (tautan lewati, `#perjalanan`) tidak ditangkap sama sekali.
 *
 * Muat: poster lebih dulu; model, dekoder, dan three.js baru diminta ketika seksi berjarak satu layar dari viewport
 * (elemen LCP halaman ini adalah h1 di kepala, GLB tidak boleh bersaing dengannya). Mode statis (gerak dikurangi,
 * Save-Data, tanpa WebGL): poster diam, tanpa kanvas, babak terbaca sebagai artikel biasa, gulir tidak dikunci.
 *
 * Panggung setinggi layar BESAR (100lvh) supaya bilah alamat ponsel tidak membuka pita di bawahnya. Ponsel: mesin di
 * tengah atas, selama animasi hanya keterangan pendek di kanan bawah (Ferdi, 2026-11-27).
 */

/** Poster: render bidikan `uraian` tanpa geser pada zoom tetap, persis seperti kanvasnya (capture-poster.mjs, set
 *  `tentang`), rapat 2x di 1440x900 dan 390x844 (Ferdi, 2026-12-03). */
export const POSTERS = {
  desktop: { src: "/arah/tentang-proses.webp", width: 4680, height: 1800, zoom: 1 },
  phone: { src: "/arah/tentang-proses-ponsel.webp", width: 1838, height: 2450, zoom: 0.7 },
} as const;

/** Durasi satu babak, sama untuk siapa pun dan secepat apa pun menggulir (revisi gate 1: 1700 dan 1350 terasa tertahan). */
const PLAY_MS = { desktop: 1250, phone: 1050 };
/** Jeda sesudah babak tiba sebelum gulir berikutnya diterima; sedikit lebih lama di babak terakhir. */
const HOLD_MS = 240;
const HOLD_LAST_MS = 350;
/** Gerakan baru: jeda tanpa event roda sepanjang ini lalu delta yang tidak mengecil, atau delta yang membesar lebih dari GROW kali. */
const GAP_MS = 120;
/** Jeda selama ini selalu gerakan baru, juga bila delta-nya masih kecil. */
const GAP_LONG_MS = 300;
const GROW = 1.5;
/** Zona dekat di luar seksi (pecahan layar): gerakan menuju seksi dari sini ditangkap SEBELUM menyeberang. */
const NEAR = 0.6;
/** Toleransi sejajar dengan tanda babak (pecahan layar); geser tata letak satu dua piksel tidak menahan apa pun. */
const TOL = 0.05;

/** Tempo babak: separuh easeInOutSine, separuh easeOutCubic. Bergerak sejak bingkai pertama, berhenti lembut. */
const tempo = (t: number) => 0.5 * (0.5 - Math.cos(Math.PI * t) / 2) + 0.5 * (1 - (1 - t) ** 3);

export function AboutProcess({
  process: processCopy,
  origins,
}: {
  process: Dictionary["company"]["process"];
  origins: OriginsCopy;
}) {
  const steps = processCopy.steps;
  /* Label menempel di titik 3D mesin; urutannya mengikuti LABEL_POINTS di modules/machine/scene.ts. */
  const tagLabels: { id: string; text: string }[] = [
    { id: "corong", text: steps.corong.label },
    { id: "drum", text: steps.drum.label },
    { id: "panel", text: processCopy.panelLabel },
    { id: "bak", text: steps.bak.label },
    { id: "siklon", text: steps.siklon.label },
  ];

  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const journey = useRef<StageJourney>({
    k: 0,
    px: 0,
    py: 0,
    phone: false,
    visible: false,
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
    const railEl = rail.current;
    const phoneQuery = window.matchMedia("(max-width: 1023px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const chapters = [...el.querySelectorAll<HTMLElement>(".aa-chapter")];
    const railItems = railEl ? [...railEl.querySelectorAll<HTMLElement>("li")] : [];
    const j = journey.current;
    const canWebGL = () => {
      try {
        const gl = document.createElement("canvas").getContext("webgl2");
        // Konteks uji dilepas segera: peramban membatasi jumlah konteks WebGL yang hidup.
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        return !!gl;
      } catch {
        return false;
      }
    };
    /* Mode statis (K6): poster diam, gulir tidak pernah dikunci, semua kartu terbaca sebagai artikel biasa.
       `data-js` hanya dipasang saat pemutar benar-benar jalan, karena CSS kartu babak bergantung padanya. */
    const staticMode = reduce || !!saveData || !canWebGL();
    // `data-static` juga kait uji: tools/web/capture-tentang.mjs dan pemeriksaan V5 membacanya.
    if (staticMode) el.dataset.static = "on";
    else el.dataset.js = "on";

    // Mode poster (hanya dev): panggung saja pada ukuran jendela, untuk tools/web/capture-poster.mjs set `tentang`.
    const posterParam =
      process.env.NODE_ENV !== "production" ? new URLSearchParams(window.location.search).get("poster") : null;
    if (posterParam === "desktop" || posterParam === "phone") {
      j.phone = posterParam === "phone";
      j.visible = true;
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
      const w = st.clientWidth || window.innerWidth;
      const h = st.clientHeight || vh;
      const f = phone ? SHOTS[0].phone : SHOTS[0].desktop;
      st.style.setProperty("--aa-zoom", String(f.zoom));
      st.style.setProperty("--aa-shift-x", `${f.sx * w}px`);
      st.style.setProperty("--aa-shift-y", `${f.sy * h}px`);
      // Kolam cahaya latar sebelum kanvas siap: di atas titik bidik pertama, seperti yang nanti ditulis kanvas.
      if (glowEl && st.dataset.ready !== "true") {
        const seen = (2 * SHOTS[0].distance * (f.far ?? 1) * FOV_TAN) / f.zoom;
        glowEl.style.transform = `translate3d(${(w * (0.5 + f.sx)).toFixed(1)}px, ${(h * (0.5 + f.sy) - (0.25 / seen) * h).toFixed(1)}px, 0)`;
      }
      // Titik babak dalam koordinat dokumen: puncak tiap babak, lalu satu layar sesudah babak terakhir (babak keluar).
      top = el.getBoundingClientRect().top + window.scrollY;
      const tops = chapters.map((c) => c.getBoundingClientRect().top + window.scrollY - top);
      marks = [...tops, (tops[tops.length - 1] ?? 0) + vh];
      j.invalidate?.();
    };

    /** Posisi babak (pecahan) pada jarak gulir s dari puncak seksi. */
    const kAt = (s: number) => {
      let k = 0;
      for (let n = 0; n < marks.length - 1; n++) {
        if (s >= marks[n]) k = n + Math.min(1, (s - marks[n]) / Math.max(1, marks[n + 1] - marks[n]));
      }
      return Math.min(marks.length - 1, Math.max(0, k));
    };

    let frame = 0;
    let lastActive = -1;
    const update = () => {
      frame = 0;
      const s = window.scrollY - top;
      const k = kAt(s);
      j.k = k;
      j.visible = s < (marks[marks.length - 1] ?? 0) + 2 && s > -vh;
      if (j.visible) j.invalidate?.();

      // Babak aktif: kartu tersusun saat tiba dan bubar saat pergi; hanya selama panggung menempel.
      const n = Math.round(k);
      const active = j.visible && s > -vh * 0.42 && n <= LAST && Math.abs(k - n) < 0.42 ? n : -1;
      if (active !== lastActive) {
        lastActive = active;
        chapters.forEach((c, i) => (c.dataset.active = String(i === active)));
        el.dataset.chapter = active >= 0 ? SHOTS[active].id : "";
      }

      // Rel babak: bagian yang sudah lewat, sedang, dan berikutnya, dan garis kemajuan dari corong ke siklon.
      if (railEl) {
        const progress = Math.min(1, Math.max(0, k / PART_CHAPTERS[PART_CHAPTERS.length - 1].index));
        railEl.style.setProperty("--aa-rail", progress.toFixed(3));
        railEl.dataset.on = String(j.visible && s > -vh * 0.3 && k < LAST - 0.45);
        railItems.forEach((li, i) => {
          const at = PART_CHAPTERS[i]?.index ?? i;
          const state = Math.abs(k - at) < 0.5 ? "now" : k > at ? "done" : "next";
          if (li.dataset.state !== state) li.dataset.state = state;
        });
      }
    };

    // ------------------------------------------------------------ pemutar babak berkecepatan tetap
    /*
     * Revisi gate visual 1 (T14): "nyangkut, bolak balik, harus dipaksa" punya lima sebab, semuanya dibuktikan
     * dengan `capture-tentang.mjs --trace` sebelum dan sesudah:
     * 1. Gerakan menuju seksi ditangkap di zona dekat SEBELUM menyeberang (roda, sentuh, tombol), jadi halaman tidak
     *    pernah lewat puncak seksi lalu ditarik balik. Gulir yang tidak bisa dicegat ditangkap di zona yang sama oleh
     *    onScroll, selalu searah gerak.
     * 2. Penyejajaran sesudah diam selalu ke babak berikutnya searah gerak terakhir, bukan babak terdekat.
     * 3. Perubahan tinggi halaman hanya menghitung ulang tanda; lompat ke babak hanya saat lebar berubah.
     * 4. Sejajar dihitung dari posisi dengan toleransi TOL, dan gerakan baru dikenali dari jeda atau delta yang
     *    membesar, jadi ujung lepas pada gerakan baru pertama dan ekor inersia tetap ditelan.
     * 5. Tempo 1,25 s desktop dan 1,05 s ponsel dengan awal yang langsung bergerak.
     */
    const player = !staticMode;
    let index = 0;
    let playing = false;
    let holdUntil = 0;
    let anim = 0;
    let settle = 0;
    let lastY = window.scrollY;
    let lastDir = 1;
    let lastWidth = window.innerWidth;
    let wheelAt = 0;
    let wheelAbs = 0;
    let wheelDir = 0;
    let consumed = false;
    let wheelSum = 0;
    let touchEndAt = -1e9;
    let touch: null | { y: number; mode: "pending" | "native" | "released" | "step"; fired: boolean } = null;
    /* Momentum sentuh tidak bisa dicegat lewat preventDefault. Selama babak berputar sesudah masukan sentuh, akar
       dokumen dikunci (overflow hidden) supaya momentum berhenti dan tidak melawan pemutar. Hanya bila bilah gulirnya
       melayang (lebar jendela sama dengan lebar akar): bilah gulir klasik, misalnya laptop Windows bersentuh, akan
       hilang dan muncul lagi dan menggeser tata letak. Kunci milik menu ponsel tidak pernah disentuh: pemutar hanya
       melepas kunci yang ia pasang sendiri, dan tidak selama dialog terbuka. */
    const html = document.documentElement;
    let lockedByPlayer = false;
    const touchRecent = () => touch !== null || performance.now() - touchEndAt < 2500;
    const lock = () => {
      if (!touchRecent() || html.style.overflow || window.innerWidth !== html.clientWidth) return;
      html.style.overflow = "hidden";
      lockedByPlayer = true;
    };
    const unlock = () => {
      if (!lockedByPlayer) return;
      lockedByPlayer = false;
      if (html.style.overflow === "hidden" && !menuOpen()) html.style.overflow = "";
    };
    const tol = () => vh * TOL;
    const clamp = (n: number) => Math.min(LAST, Math.max(0, n));
    const sNow = () => window.scrollY - top;
    const inside = (s: number) => s > -tol() && s < (marks[LAST] ?? 0) + tol();
    /** Zona dekat di luar seksi, hanya untuk gerakan yang menuju ke dalamnya. */
    const nearZone = (s: number, dir: number) => {
      const end = marks[LAST] ?? 0;
      if (dir > 0) return s >= -vh * NEAR && s <= -tol();
      return dir < 0 && s >= end + tol() && s <= end + vh * NEAR;
    };
    const engagedFor = (dir: number) => {
      const s = sNow();
      return inside(s) || nearZone(s, dir);
    };
    /** Babak yang sejajar dengan posisi sekarang, atau -1. */
    const at = (s: number) => {
      for (let n = 0; n <= LAST; n++) if (Math.abs(s - marks[n]) <= tol()) return n;
      return -1;
    };
    /** Babak berikutnya searah gerak dari posisi sebenarnya; dari luar seksi selalu babak masuk. */
    const next = (dir: number) => {
      const s = sNow();
      const n = at(s);
      if (n >= 0) return clamp(n + dir);
      if (s < 0) return 0;
      if (s > marks[LAST]) return LAST;
      const k = kAt(s);
      return clamp(dir > 0 ? Math.ceil(k) : Math.floor(k));
    };
    const go = (target: number) => {
      const n = clamp(target);
      let from = window.scrollY;
      const to = top + marks[n];
      const distance = Math.abs(to - from);
      index = n;
      window.clearTimeout(settle);
      if (distance < 1) return;
      const full = j.phone ? PLAY_MS.phone : PLAY_MS.desktop;
      // Satu babak penuh selalu memakai durasi penuh; penyejajaran pendek memakai bagiannya, pada tempo yang sama.
      const duration = Math.max(380, Math.min(full, (full * distance) / Math.max(1, vh)));
      const t0 = performance.now();
      playing = true;
      lock();
      cancelAnimationFrame(anim);
      let first = true;
      const step = (now: number) => {
        // Usapan yang diambil alih di tengah jalan: scrollY utas utama bisa tertinggal dari gulir kompositor. Posisi
        // dibaca lagi di bingkai pertama dan dipakai bila lebih dekat ke tujuan, jadi awal babak tidak mundur.
        if (first) {
          first = false;
          const y = window.scrollY;
          if ((to - y) * (to - from) > 0 && Math.abs(to - y) < Math.abs(to - from)) from = y;
        }
        // Cap waktu rAF adalah awal bingkai dan bisa lebih awal dari t0; t negatif menggeser halaman mundur.
        const t = Math.min(1, Math.max(0, (now - t0) / duration));
        let e = tempo(t);
        // Gulir sentuh asli yang terlambat tiba (sesudah bingkai pertama) bisa sudah lebih maju dari kurva. Kurva
        // dipindah ke posisi itu, jadi halaman tidak pernah ditarik mundur ke belakang jari.
        const y = window.scrollY;
        if (e < 1 && (y - (from + (to - from) * e)) * (to - from) > 0 && (to - y) * (to - from) > 0) {
          from = (y - to * e) / (1 - e);
          e = tempo(t);
        }
        window.scrollTo({ top: from + (to - from) * e, behavior: "instant" });
        if (t < 1) {
          anim = requestAnimationFrame(step);
          return;
        }
        anim = 0;
        playing = false;
        unlock();
        lastY = window.scrollY;
        holdUntil = performance.now() + (n === LAST ? HOLD_LAST_MS : HOLD_MS);
      };
      anim = requestAnimationFrame(step);
    };
    const ready = () => !playing && performance.now() >= holdUntil;
    /** Boleh dilepas ke gulir biasa: sejajar di ujung seksi, ke arah keluar, tidak sedang memutar atau menahan. */
    const releases = (dir: number) => ready() && at(sNow()) === (dir > 0 ? LAST : 0);
    /* Menu ponsel terbuka (dialog modal): gulir, usapan, dan tombol milik dialog, bukan pemutar. */
    const menuOpen = () => document.querySelector('[role="dialog"]:not([hidden])') !== null;

    const onWheel = (e: WheelEvent) => {
      if (!player || e.ctrlKey || menuOpen()) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vh : 1;
      const dy = e.deltaY * unit;
      const dir = Math.sign(dy);
      if (!dir) return;
      // Cap waktu pembuatan event, bukan saat ditangani: event OS yang tertahan bingkai berat tetap berjarak 16 ms.
      const now = e.timeStamp;
      const abs = Math.abs(dy);
      // Gerakan baru: arah berbalik, delta yang jelas membesar, jeda panjang, atau jeda pendek yang tidak diikuti delta
      // yang terus mengecil. Ekor inersia (mengecil, rapat) bukan, juga bila satu dua event-nya terlambat tiba.
      const gap = now - wheelAt;
      const fresh =
        dir !== wheelDir ||
        (abs >= 8 && abs > wheelAbs * GROW) ||
        gap > GAP_LONG_MS ||
        (gap > GAP_MS && abs > wheelAbs);
      wheelAt = now;
      wheelAbs = abs;
      wheelDir = dir;
      if (fresh) {
        consumed = false;
        wheelSum = 0;
      }
      if (!engagedFor(dir)) return;
      if (!consumed && releases(dir)) return;
      e.preventDefault();
      if (consumed) return;
      // Gerakan yang dimulai selama babak berputar atau menahan ditelan seluruhnya, termasuk ekornya.
      if (!ready()) {
        consumed = true;
        return;
      }
      // Roda trackpad pelan (delta 1 sampai 3 px yang rata) dijumlahkan: babak mulai begitu gerakan itu menempuh 6 px.
      wheelSum += abs;
      if (wheelSum < 6) return;
      consumed = true;
      go(next(dir));
    };

    const onTouchStart = (e: TouchEvent) => {
      touch =
        player && e.touches.length === 1 && !menuOpen()
          ? { y: e.touches[0].clientY, mode: "pending", fired: false }
          : null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touch || e.touches.length !== 1 || touch.mode === "released") return;
      const dy = touch.y - e.touches[0].clientY; // positif: jari naik, maju ke babak berikutnya
      const dir = Math.sign(dy);
      if (touch.mode !== "step") {
        if (!dir) return;
        if (touch.mode === "pending" && releases(dir)) {
          touch.mode = "released";
          return;
        }
        // Usapan biasa yang masuk zona dekat diambil alih di tengah jalan, sebelum menyeberang.
        if (!engagedFor(dir)) {
          touch.mode = "native";
          return;
        }
        touch.mode = "step";
      }
      if (e.cancelable) e.preventDefault();
      if (!touch.fired && Math.abs(dy) > 26) {
        touch.fired = true;
        if (ready()) go(next(dir));
      }
    };
    const onTouchEnd = () => {
      touch = null;
      touchEndAt = performance.now();
    };

    const onKey = (e: KeyboardEvent) => {
      if (!player || e.altKey || e.ctrlKey || e.metaKey || menuOpen()) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === " " && (t?.tagName === "BUTTON" || t?.tagName === "A")) return;
      const dir =
        e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)
          ? 1
          : e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey)
            ? -1
            : 0;
      if (!dir || !engagedFor(dir)) return;
      if (!e.repeat && releases(dir)) return;
      e.preventDefault();
      if (!e.repeat && ready()) go(next(dir));
    };

    /** Gulir yang tidak dicegat (bilah gulir, momentum sesudah jari lepas) dan berhenti di antara babak. */
    const align = () => {
      if (!player || playing || touch || menuOpen()) return;
      const s = sNow();
      if (!inside(s)) return;
      const n = at(s);
      if (n >= 0) {
        index = n;
        return;
      }
      go(next(lastDir));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
      if (!player || playing) return;
      const y = window.scrollY;
      const was = lastY;
      if (y !== was) lastDir = y > was ? 1 : -1;
      lastY = y;
      window.clearTimeout(settle);
      if (touch || menuOpen()) return;
      // Gulir biasa yang tidak bisa dicegat menuju seksi: diambil di zona dekat, searah gerak. Lompatan lebih dari
      // satu layar (hash, tautan lewati, pemulihan) tidak ditangkap di sini.
      // Momentum sentuh yang sudah menyeberang masuk juga diambil segera, searah gerak (bilah gulir menunggu diam).
      const s = y - top;
      const caught = nearZone(s, lastDir) || (touchRecent() && inside(s) && at(s) < 0);
      if (Math.abs(y - was) < vh && caught && ready()) {
        go(next(lastDir));
        return;
      }
      settle = window.setTimeout(align, 140);
    };
    const onPointer = (e: PointerEvent) => {
      j.px = (e.clientX / window.innerWidth) * 2 - 1;
      j.py = -((e.clientY / window.innerHeight) * 2 - 1);
      if (j.visible) j.invalidate?.();
    };
    const onResize = () => {
      const widthChanged = window.innerWidth !== lastWidth;
      lastWidth = window.innerWidth;
      layout();
      // Putar layar atau lebar jendela berubah: babak yang sedang dibaca tetap di tempatnya. Perubahan tinggi isi
      // (gambar malas, reveal) hanya menghitung ulang tanda, tidak pernah menarik halaman di tengah gulir.
      if (widthChanged && player && !playing && inside(sNow())) {
        window.scrollTo({ top: top + marks[index], behavior: "instant" });
      }
      update();
    };

    layout();
    {
      const n = at(sNow());
      index = n >= 0 ? n : clamp(Math.round(kAt(sNow())));
    }
    update();
    align();
    const ro = new ResizeObserver(onResize);
    ro.observe(el);
    // Seksi di atasnya bisa berubah tinggi (font, gambar), dan itu menggeser puncak seksi ini.
    ro.observe(document.body);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    /* Pendengar yang bisa mencegat gulir (tidak pasif) hanya dipasang saat pemutar jalan. */
    if (player) {
      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("touchend", onTouchEnd, { passive: true });
      window.addEventListener("touchcancel", onTouchEnd, { passive: true });
      window.addEventListener("keydown", onKey);
    }

    // Muat malas (K2): model, dekoder, dan chunk three.js baru diminta saat seksi berjarak satu layar, dan tidak
    // pernah saat halaman dibuka. Di 1440 seksi ini sudah kurang dari satu layar di bawah kepala, jadi pengamat baru
    // dipasang sesudah gulir pertama (atau langsung bila halaman dibuka sudah tergulir: hash, pemulihan gulir).
    let io: IntersectionObserver | null = null;
    const watch = () => {
      window.removeEventListener("scroll", watch);
      if (io || staticMode) return;
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((en) => en.isIntersecting)) return;
          io?.disconnect();
          io = null;
          preload("/arah/roaster.glb", { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
          preload("/arah/draco/draco_wasm_wrapper.js", { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
          preload("/arah/draco/draco_decoder.wasm", { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
          setLive(true);
        },
        { rootMargin: "100% 0px" },
      );
      io.observe(el);
    };
    if (!staticMode) {
      if (window.scrollY > 0) watch();
      else window.addEventListener("scroll", watch, { passive: true });
    }
    return () => {
      window.removeEventListener("scroll", watch);
      io?.disconnect();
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
      unlock();
      window.clearTimeout(settle);
    };
  }, []);

  const stageEl = (
    <div ref={stage} className="aa-stage3d" data-journey="stage" data-ready="false">
      {/* Kolam cahaya di belakang mesin: posisinya ditulis kanvas tiap frame, hanya transform (tanpa repaint). */}
      <div ref={glow} className="aa-glow" aria-hidden="true" />
      <div className="aa-poster">
        <picture className="aa-poster-img" data-asset="apps/web/public/arah/tentang-proses.webp">
          <source
            media="(max-width: 1023px)"
            srcSet={POSTERS.phone.src}
            width={POSTERS.phone.width}
            height={POSTERS.phone.height}
          />
          {/* Poster berimpit piksel demi piksel dengan kanvas: posisinya dihitung CSS dari zoom kamera. Di bawah
              lipatan, jadi dimuat malas dan tidak pernah bersaing dengan h1. */}
          <img
            src={POSTERS.desktop.src}
            alt={processCopy.machineAlt}
            width={POSTERS.desktop.width}
            height={POSTERS.desktop.height}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </div>
      {live ? (
        <HomeStage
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
        {tagLabels.map((l) => (
          <span key={l.id} className="aa-tag" data-label={l.id} data-side="right">
            <i />
            <b className="aa-mono">{l.text}</b>
          </span>
        ))}
      </div>
      <ol ref={rail} className="aa-rail" aria-hidden="true" data-on="false">
        {PROCESS_PARTS.map((part) => (
          <li key={part} data-state="next">
            <i />
            <span className="aa-mono">{steps[part].label}</span>
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <section
      ref={root}
      id="proses"
      className={posterMode ? "aa-journey ab-process aa-poster-mode" : "aa-journey ab-process"}
      data-poster={posterMode ?? undefined}
      data-check="section"
      data-form="annotated"
      data-motion-mode="sequence"
      data-width="bleed"
      aria-labelledby="about-process-h"
    >
      {/* Jalur absolut setinggi seksi: panggung melekat di dalamnya dan berhenti tepat di akhir babak utuh. */}
      <div className="aa-stage-track">{stageEl}</div>
      <ProcessChapters process={processCopy} origins={origins} />
    </section>
  );
}
