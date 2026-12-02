"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import type { Dictionary } from "@/i18n/dictionaries/id";

import "./origin-wheel.css";

interface Origin {
  id: string;
  name: string;
  kind: string;
  /** Pose biji di baris hijau atlas (0 sampai 3), supaya tiap asal tidak berbiji kembar. */
  pose: number;
  /** Urutan asal di dalam jenisnya (1 dasar) dan jumlah jenis itu, untuk penghitung "Robusta 3/6". */
  nth: number;
  of: number;
}

const VISIBLE = 7;
const HALF = Math.floor(VISIBLE / 2);
const STEP_MS = 2200;

function subscribeReduce(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function subscribeVisibility(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

/** Satu biji hijau dari atlas (`/kopi/biji-atlas.webp`, 4 x 3 sel, baris 0 hijau). */
function Bean({ pose, size, className }: { pose: number; size?: number; className?: string }) {
  // Tanpa size, ukurannya dari CSS (biji pusat berubah ukuran per lebar layar).
  return (
    <span
      className={className ? `aa-ow-bean ${className}` : "aa-ow-bean"}
      aria-hidden="true"
      style={{ ...(size ? { ["--s" as string]: `${size}px` } : {}), ["--pose" as string]: pose }}
    />
  );
}

function Wheel({ items, index, side }: { items: Origin[]; index: number; side: "left" | "right" }) {
  const rows = [];
  for (let d = -HALF; d <= HALF; d++) {
    const i = (index + d + items.length * 2) % items.length;
    rows.push({ ...items[i], d });
  }
  return (
    <div className="aa-ow-wheel" data-side={side} aria-hidden="true">
      {rows.map(({ id, name, kind, pose, d }) => {
        const dist = Math.abs(d);
        return (
          <motion.div
            key={id}
            className="aa-ow-row"
            initial={false}
            animate={{
              opacity: 1 - dist / 5,
              scale: 1 - dist * 0.1,
              y: d * 76,
              x: (side === "left" ? -1 : 1) * dist * 36,
            }}
            transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
          >
            <Bean pose={pose} size={40} />
            <span className="aa-ow-text">
              <span className="aa-ow-name">{name}</span>
              <span className="aa-ow-kind">{kind}</span>
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

/**
 * Seksi asal biji beranda (Ferdi 2026-12-01, sesudah Produk). Diadaptasi dari pola Chain Carousel
 * Lightswind (`components/lightswind/chain-carousel.tsx`) tanpa pencarian: dua roda cermin di kiri dan
 * kanan memutar sepuluh asal (enam robusta, empat arabika), dan asal yang sedang di tengah tampil besar
 * di antara keduanya. Daftarnya dari medan isi `home.products.robusta` dan `home.products.arabika`, sama
 * dengan sel asal di bento Produk, jadi owner menyuntingnya di satu tempat.
 *
 * Gerak hanya penguat. Pembaca layar mendapat daftar utuh sepuluh asal (roda dan panggung tengah
 * `aria-hidden`), dan gerak dikurangi menampilkan daftar dua kolom yang diam. Putaran berhenti saat seksi
 * di luar layar, tab tersembunyi, atau pointer
 * mouse berada di atas roda. Tidak ada tombol jeda (keputusan Ferdi, penyimpangan WCAG 2.2.2).
 */
export function OriginWheel({
  copy,
  products,
}: {
  copy: Dictionary["home"]["origins"];
  products: Pick<Dictionary["home"]["products"], "robusta" | "arabika" | "robustaLabel" | "arabikaLabel">;
}) {
  const items: Origin[] = [
    ...products.robusta.map((name, i, all) => ({
      id: `robusta-${i}-${name}`,
      name,
      kind: products.robustaLabel,
      pose: i % 4,
      nth: i + 1,
      of: all.length,
    })),
    ...products.arabika.map((name, i, all) => ({
      id: `arabika-${i}-${name}`,
      name,
      kind: products.arabikaLabel,
      pose: (i + 2) % 4,
      nth: i + 1,
      of: all.length,
    })),
  ];

  const root = useRef<HTMLElement>(null);
  const inView = useInView(root, { margin: "-15% 0px -15% 0px" });
  const reduce = useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const visible = useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === "visible",
    () => true,
  );
  // Tanpa tombol jeda atas keputusan Ferdi 2026-12-02 (penyimpangan WCAG 2.2.2 tercatat di gate-log).
  // Putaran tetap berhenti saat pointer mouse di atas roda, di luar layar, tab tersembunyi, gerak dikurangi.
  const [hover, setHover] = useState(false);
  const [index, setIndex] = useState(0);
  const playing = inView && visible && !hover && !reduce && items.length > 1;

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % items.length), STEP_MS);
    return () => window.clearInterval(t);
  }, [playing, items.length]);

  if (items.length === 0) return null;
  const current = items[index % items.length];

  return (
    <section
      ref={root}
      className="aa-sec aa-origins"
      data-check="section"
      data-form="wheel"
      data-motion-mode="regular"
      data-width="wide"
      data-enter="origins"
      aria-labelledby="home-origins-h"
    >
      {/* Desktop: lede di kolom kanan sejajar judul, jadi panggung roda mulai lebih tinggi. */}
      <div className="aa-sec-head aa-ow-head">
        <div>
          <p className="aa-place">{copy.place}</p>
          <h2 id="home-origins-h" className="aa-display">
            <span className="aa-mline">
              <span>{copy.strong}</span>
            </span>
            <span className="aa-mline">
              <span>{copy.light}</span>
            </span>
          </h2>
        </div>
        <p className="aa-sec-lede">{copy.lede}</p>
      </div>

      {/* Daftar utuh: untuk pembaca layar selalu, dan tampil sebagai daftar dua kolom saat gerak dikurangi.
          Pilihan tampil di CSS (media query), bukan state, supaya tidak ada tukar tata letak sesudah hidrasi. */}
      <div className="aa-ow-list">
        <div>
          <h3>{products.robustaLabel}</h3>
          <ul>
            {products.robusta.map((n, i) => (
              <li key={`${i}-${n}`}>{n}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>{products.arabikaLabel}</h3>
          <ul>
            {products.arabika.map((n, i) => (
              <li key={`${i}-${n}`}>{n}</li>
            ))}
          </ul>
        </div>
      </div>

      <div
          className="aa-ow-stage"
          data-motion="ambient"
          data-playing={playing ? "true" : "false"}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
          onPointerLeave={() => setHover(false)}
        >
          <Wheel items={items} index={index} side="left" />
          <div className="aa-ow-center" aria-hidden="true">
            <span className="aa-ow-glow">
              <Bean pose={current.pose} className="aa-ow-bean-lg" />
            </span>
            <motion.p
              key={current.id}
              className="aa-ow-current"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
            >
              <span className="aa-ow-current-name">{current.name}</span>
              <span className="aa-ow-current-kind">
                {current.kind} <span className="aa-ow-count">{current.nth}/{current.of}</span>
              </span>
            </motion.p>
          </div>
          <Wheel items={items} index={index} side="right" />
        </div>
    </section>
  );
}
