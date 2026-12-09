import type { SupabaseClient } from "@supabase/supabase-js";

/** Satu-satunya lapisan modul ini yang menyentuh Supabase. */

/** Batas tunggu: pemeriksaan kesiapan yang menggantung lebih buruk daripada yang gagal cepat. */
const PING_TIMEOUT_MS = 3000;

/**
 * Satu select paling ringan yang membuktikan basis data terjangkau DAN kunci server masih
 * berlaku: `head` membuat badan responsnya kosong, `site_seo` hanya punya satu baris.
 * Melempar bila kueri gagal; pemanggil yang memutuskan kodenya.
 */
export async function pingDatabase(supabase: SupabaseClient): Promise<void> {
  const { error } = await supabase
    .from("site_seo")
    .select("id", { head: true })
    .limit(1)
    .abortSignal(AbortSignal.timeout(PING_TIMEOUT_MS));
  if (error) throw new Error(error.message);
}
