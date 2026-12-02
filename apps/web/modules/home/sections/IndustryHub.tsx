"use client";

/* eslint-disable @next/next/no-img-element -- logo Keliling dan glyph marketplace berukuran tetap. */
import Link from "next/link";
import { useEffect, useRef } from "react";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/id";
import { ShopeeGlyph } from "@/components/ui/marketplace-icons";
import { hoursSentence, wholesaleHref } from "@/modules/home/lib/home-preview";
import type { OutletInfo } from "@/modules/home/lib/outlet";
import type { PublicSettings } from "@/modules/home/lib/site-settings";
import { useAmbient } from "@/shared/hooks/useAmbient";
import { pathFor } from "@/shared/constants/site-routes";

import { HubMachine } from "./hub-machine/HubMachine";

import "./industry-hub.css";

type HubKey = "outlet" | "keliling" | "wholesale" | "marketplace";

interface NodeAction {
  href: string;
  label: string;
  external?: boolean;
}

interface HubNode {
  key: HubKey;
  title: string;
  body: string;
  action: NodeAction | null;
}

/*
 * Geometri peta jalur dalam satuan viewBox 1200 x 580, berskala seragam (xMidYMid meet) supaya garis
 * yang digambar lewat stroke-dashoffset tidak tampil putus-putus (catatan F-01). Koordinat disetel di
 * slice H2 supaya teks tidak menimpa garis di 1280, 1440, dan 1920.
 */
const VB = { w: 1200, h: 580 };
const S = { x: 260, y: 300 };

const LINES: Record<HubKey, { d: string; end: [number, number]; text: { x: number; y: number; w: number } }> = {
  outlet: { d: `M${S.x} ${S.y} V350 L360 450`, end: [360, 450], text: { x: 386, y: 432, w: 250 } },
  // E2c tahap 4: berangkat sejajar di atas marketplace (14 satuan, seperti grosir di bawahnya), supaya tidak
  // naik di bawah badan mesin 2.5D yang kini berdiri di atas stasiun.
  keliling: { d: `M${S.x} ${S.y} L${S.x + 14} ${S.y - 14} H540 L600 ${S.y - 74} V140`, end: [600, 140], text: { x: 640, y: 92, w: 270 } },
  wholesale: { d: `M${S.x} ${S.y + 14} H640 L740 414 H800`, end: [800, 414], text: { x: 826, y: 396, w: 270 } },
  marketplace: { d: `M${S.x} ${S.y} H1080`, end: [1080, 300], text: { x: 952, y: 132, w: 240 } },
};

/** Urutan jangkauan dari roastery, dekat ke jauh; juga urutan baca di ponsel. */
const ORDER: HubKey[] = ["outlet", "keliling", "wholesale", "marketplace"];

function Action({ action }: { action: NodeAction | null }) {
  if (!action) return null;
  if (action.external)
    return (
      <a className="aa-link" href={action.href} target="_blank" rel="noopener noreferrer">
        {action.label}
      </a>
    );
  if (action.href.startsWith("/"))
    return (
      <Link className="aa-link" href={action.href}>
        {action.label}
      </Link>
    );
  return (
    <a className="aa-link" href={action.href}>
      {action.label}
    </a>
  );
}

/**
 * Seksi Coffee Industry beranda (F-01, U15 dan U16), revisi 2026-12-01 H2 "Peta jalur"
 * (`docs/design/revisi-beranda.md` §6.2, `docs/design/sections/beranda.md` seksi 5).
 *
 * Judulnya dibaca harfiah: Roastery Sako adalah stasiun pusat dengan still mesin, empat jalur keluar
 * dengan belokan 45 derajat, dan panjangnya menyandi jangkauan (outlet paling pendek, marketplace
 * keluar dari peta). Tanpa kotak. Di bawah 1100 px jalurnya dihitung ulang menjadi satu batang tegak
 * dengan cabang ke tiap simpul, karena relasinya yang membawa makna.
 *
 * Kosong yang aman (K10): jam buka kosong membuat kalimat jam hilang; WhatsApp kosong jatuh ke
 * telepon HQ dengan nomornya sebagai label; tanpa keduanya simpul grosir tanpa tautan. Outlet sengaja
 * tanpa tautan, karena seksi Kontak sudah membawa alamat dan jalannya.
 */
export function IndustryHub({
  copy,
  outlet,
  contact,
  locale,
}: {
  copy: Dictionary["home"]["industry"];
  outlet: Pick<OutletInfo, "hours">;
  contact: PublicSettings["contact"];
  locale: Locale;
}) {
  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  useAmbient(root);

  useEffect(() => {
    // Panjang tiap jalur dalam satuan viewBox, untuk stroke-dasharray L L dan dashoffset L ke 0.
    svg.current?.querySelectorAll<SVGPathElement>("path[data-line]").forEach((p) => {
      p.style.setProperty("--len", `${Math.ceil(p.getTotalLength()) + 1}`);
    });
  }, []);

  const wholesale = wholesaleHref({
    whatsapp: contact.whatsapp,
    phoneHref: contact.phoneHref,
    phone: contact.phone,
    message: copy.wholesale.message,
  });

  const nodes: Record<HubKey, HubNode> = {
    outlet: { key: "outlet", title: copy.outlet.title, body: hoursSentence(copy.outlet.body, outlet.hours), action: null },
    keliling: {
      key: "keliling",
      title: copy.keliling.title,
      body: copy.keliling.body,
      action: { href: pathFor("keliling", locale), label: copy.keliling.cta },
    },
    wholesale: {
      key: "wholesale",
      title: copy.wholesale.title,
      body: copy.wholesale.body,
      action:
        wholesale === null
          ? null
          : wholesale.kind === "whatsapp"
            ? { href: wholesale.href, label: copy.wholesale.cta, external: true }
            : { href: wholesale.href, label: wholesale.label },
    },
    marketplace: {
      key: "marketplace",
      title: copy.marketplace.title,
      body: copy.marketplace.body,
      action: { href: pathFor("products", locale, "cara-membeli"), label: copy.marketplace.cta },
    },
  };

  return (
    <section
      ref={root}
      className="aa-sec aa-industry"
      data-check="section"
      data-form="graph"
      data-motion-mode="regular"
      data-width="wide"
      data-enter="graph"
      aria-labelledby="home-industry-h"
    >
      <div className="aa-sec-head">
        <p className="aa-place">{copy.place}</p>
        <h2 id="home-industry-h" className="aa-display">
          <span className="aa-mline">
            <span>{copy.strong}</span>
          </span>
          <span className="aa-mline">
            <span>{copy.light}</span>
          </span>
        </h2>
      </div>

      <div className="aa-hub-map">
        <svg
          ref={svg}
          className="aa-hub-svg"
          viewBox={`0 0 ${VB.w} ${VB.h}`}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id="aa-hub-fade" x1="1080" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#7f630e" stopOpacity="1" />
              <stop offset="1" stopColor="#7f630e" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ORDER.map((k, i) => (
            <path key={k} data-line={k} d={LINES[k].d} style={{ ["--i" as string]: i }} />
          ))}
          {/* Marketplace keluar dari peta: putus-putus memudar (daring). */}
          <path className="aa-hub-exit" d="M1080 300 H1200" stroke="url(#aa-hub-fade)" />
          {(["outlet", "wholesale"] as const).map((k, i) => (
            <circle key={k} className="aa-hub-term" cx={LINES[k].end[0]} cy={LINES[k].end[1]} r="8" style={{ ["--i" as string]: i }} />
          ))}
          <circle className="aa-hub-station-halo" cx={S.x} cy={S.y + 7} r="24" />
          <circle className="aa-hub-station" cx={S.x} cy={S.y + 7} r="14" />
          {/* Biji berjalan: satu titik per jalur lewat offset-path dengan data path yang sama. Tiap titik
              diamati sendiri oleh useAmbient, jadi loop berhenti di luar layar. */}
          {ORDER.map((k, i) => (
            <circle
              key={`dot-${k}`}
              className="aa-hub-dot"
              data-motion="ambient"
              r="4"
              style={{
                offsetPath: `path("${k === "marketplace" ? `${LINES[k].d} H1200` : LINES[k].d}")`,
                ["--i" as string]: i,
              }}
            />
          ))}
        </svg>

        {/* Terminal Keliling memakai logonya, 40 px, tepat di ujung jalur. */}
        <img
          className="aa-hub-kterm"
          src="/brand/keliling-mark.webp"
          alt=""
          width={40}
          height={40}
          style={{ ["--x" as string]: LINES.keliling.end[0], ["--y" as string]: LINES.keliling.end[1] }}
        />

        {/* Mesin berdiri di atas stasiun: roda (88,5 persen tinggi still) di atas jalur paling atas. Di bawah
            1100 px ia butir kisi pertama, di atas judul stasiun. */}
        <HubMachine className="aa-hub-machine" style={{ ["--x" as string]: S.x, ["--y" as string]: S.y - 22 }} />
        <div className="aa-hub-station-label" style={{ ["--x" as string]: S.x, ["--y" as string]: S.y }}>
          <p className="aa-hub-station-title">{copy.hubTitle}</p>
          <p className="aa-hub-station-body">{copy.hubBody}</p>
        </div>

        {ORDER.map((k, i) => {
          const n = nodes[k];
          const t = LINES[k].text;
          return (
            <article
              key={k}
              className="aa-hub-node"
              data-node={k}
              style={{ ["--x" as string]: t.x, ["--y" as string]: t.y, ["--w" as string]: t.w, ["--i" as string]: i }}
            >
              {/* Ponsel: cabang dari batang kiri ke simpul ini. */}
              <svg className="aa-hub-branch" viewBox="0 0 40 44" aria-hidden="true" focusable="false">
                <path d="M0 0 V10 L24 34 H32" />
                <circle cx="32" cy="34" r="5" />
              </svg>
              {k === "keliling" ? <img className="aa-hub-mark" src="/brand/keliling-mark.webp" alt="" width={40} height={40} /> : null}
              {k === "marketplace" ? (
                <span className="aa-hub-glyphs" aria-hidden="true">
                  <ShopeeGlyph width={20} height={20} />
                  <img src="/marketplace/tokopedia.webp" alt="" width={20} height={20} />
                </span>
              ) : null}
              <h3>{n.title}</h3>
              {n.body ? <p>{n.body}</p> : null}
              <Action action={n.action} />
            </article>
          );
        })}
      </div>
    </section>
  );
}
