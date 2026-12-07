import { hoursSentence, wholesaleHref, type WholesaleLink } from "@/modules/home/lib/home-preview";
import type { OutletInfo } from "@/modules/home/lib/outlet";
import type { PublicSettings } from "@/modules/home/lib/site-settings";

// Fungsi murni untuk halaman Kontak: tanpa React, tanpa fetch.

export interface FaqCopy {
  address: { q: string };
  hours: { q: string };
  beans: { q: string; a: string };
  wholesale: { q: string; a: string };
  delivery: { q: string; a: string };
}

export type FaqId = "address" | "hours" | "beans" | "wholesale" | "delivery";

export interface FaqItem {
  id: FaqId;
  q: string;
  a: string;
}

/**
 * Pertanyaan umum berurutan. Jawaban alamat dan jam datang dari data outlet,
 * sisanya dari teks. Pasangan yang pertanyaan atau jawabannya kosong dibuang.
 */
export function faqItems(copy: FaqCopy, outlet: Pick<OutletInfo, "address" | "hours">): FaqItem[] {
  const hours = (outlet.hours ?? "").trim();
  // hoursSentence membuang awalan "Buka"/"Open", jadi tidak pernah "Buka Buka".
  const hoursAnswer = hours ? hoursSentence("{hours}", hours).trim() : "";

  const all: FaqItem[] = [
    { id: "address", q: copy.address.q, a: (outlet.address ?? "").trim() },
    { id: "hours", q: copy.hours.q, a: hoursAnswer },
    { id: "beans", q: copy.beans.q, a: copy.beans.a },
    { id: "wholesale", q: copy.wholesale.q, a: copy.wholesale.a },
    { id: "delivery", q: copy.delivery.q, a: copy.delivery.a },
  ];

  return all
    .map((item) => ({ ...item, q: item.q.trim(), a: item.a.trim() }))
    .filter((item) => item.q !== "" && item.a !== "");
}

export interface HeadActions {
  primary: WholesaleLink | null;
  phone: { href: string; label: string } | null;
}

/** Tombol kepala: WhatsApp utama bila ada, telepon menyusul sebagai tombol kedua. */
export function headActions(
  contact: Pick<PublicSettings["contact"], "whatsapp" | "phoneHref" | "phone">,
  message: string,
): HeadActions {
  const primary = wholesaleHref({
    whatsapp: contact.whatsapp,
    phoneHref: contact.phoneHref,
    phone: contact.phone,
    message,
  });

  const phoneHref = (contact.phoneHref ?? "").trim();
  if (primary?.kind === "whatsapp" && phoneHref) {
    const label = (contact.phone ?? "").trim() || phoneHref.replace(/^tel:/, "");
    return { primary, phone: { href: phoneHref, label } };
  }
  return { primary, phone: null };
}

/** Hanya tautan https yang lolos; http, javascript, kosong, dan rusak dibuang. Urutan tetap. */
export function safeSocial<T extends { url: string }>(social: T[]): T[] {
  return social.filter((item) => {
    try {
      return new URL((item.url ?? "").trim()).protocol === "https:";
    } catch {
      return false;
    }
  });
}

/**
 * Tautan "Buka di Google Maps" (R-083). Selama koordinat masih perkiraan, tujuan memakai alamat teks
 * `mapsQuery` yang terverifikasi, supaya pengunjung tidak diantar ke titik yang salah; sesudah owner
 * memasang titik tepat di `/outlet`, tujuan memakai `lat,lng`. `mapsQuery` kosong jatuh ke alamat.
 */
export function directionsHref(
  outlet: Pick<OutletInfo, "mapsQuery" | "address" | "lat" | "lng" | "coordsApproximate">,
): string {
  const query = outlet.coordsApproximate
    ? (outlet.mapsQuery.trim() || outlet.address.trim())
    : `${outlet.lat},${outlet.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
