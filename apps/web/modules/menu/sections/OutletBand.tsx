import Link from "next/link";

import type { Dictionary } from "@/i18n/dictionaries/id";
import { hoursSentence } from "@/modules/home/lib/home-preview";
import type { OutletInfo } from "@/modules/home/lib/outlet";
import { BuyWay } from "@/modules/products/sections/BuyWays";

import "./outlet-band.css";

/**
 * Pita penutup tab Outlet (F-03 U8, U9), bentuk `band`: dua penunjuk keluar yang setara. Roastery
 * Corner menaut ke papan biji halaman Produk, bukan daftar kedua (gate spec 2026-12-03); jalannya
 * hilang bila kategori itu kosong. Kunjungan memakai alamat dan jam HQ; kalimat jam hilang bila jam
 * kosong (K13), alamat kosong ikut membuang kalimatnya. Tanpa judul seksi: tiap jalan ber-h2, jadi
 * keduanya tidak terbaca sebagai anak judul kelompok terakhir papan.
 */
export function OutletBand({
  copy,
  roasteryCount,
  outlet,
  productsHref,
  contactHref,
}: {
  copy: Dictionary["menus"]["outlet"];
  roasteryCount: number;
  outlet: OutletInfo;
  productsHref: string;
  contactHref: string;
}) {
  const address = outlet.address.trim();
  const visitBody = hoursSentence(
    address ? copy.visit.body.replaceAll("{address}", address) : copy.visit.body,
    outlet.hours,
  );

  return (
    <section
      className="aa-sec mn-band"
      data-check="section"
      data-form="band"
      data-motion-mode="regular"
      data-enter="band"
    >
      <ul className="pp-ways">
        {roasteryCount > 0 ? (
          <BuyWay level="h2" title={copy.roastery.title} body={copy.roastery.body}>
            <Link className="aa-link" href={productsHref}>
              {copy.roastery.cta}
            </Link>
          </BuyWay>
        ) : null}
        <BuyWay level="h2" title={copy.visit.title} body={visitBody}>
          <Link className="aa-link" href={contactHref}>
            {copy.visit.cta}
          </Link>
        </BuyWay>
      </ul>
    </section>
  );
}
