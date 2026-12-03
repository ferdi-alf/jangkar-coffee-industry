import "server-only";

import type { Locale } from "@/i18n/config";
import { JOURNEY_FALLBACK } from "@/modules/about/constants/journey-fallback";
import { cleanEntry, type JourneyEntry } from "./journey";

const API = process.env.API_ORIGIN ?? "http://localhost:4000";

// Tonggak halaman Tentang dari API saat build. Urutan diatur halaman, bukan di sini.
// Daftar kosong dari API sehat berarti semua tonggak diarsipkan: seksi disembunyikan, tanpa cadangan.
export async function getJourney(locale: Locale): Promise<JourneyEntry[]> {
  try {
    const res = await fetch(`${API}/timeline?locale=${locale}`, { next: { revalidate: 300 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const body = (await res.json()) as { success: boolean; data: JourneyEntry[] };
    if (!body.success) throw new Error("respons gagal");

    return body.data.map(cleanEntry);
  } catch (error) {
    console.warn(
      "[tentang] gagal membaca tonggak dari API, memakai cadangan:",
      error instanceof Error ? error.message : error,
    );
    return JOURNEY_FALLBACK[locale];
  }
}
