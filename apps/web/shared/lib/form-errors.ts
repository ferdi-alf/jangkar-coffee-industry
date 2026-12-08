import { ApiError } from "@/shared/lib/api-client";

export const GENERIC_FIELD_MESSAGE = "Isian ini belum benar.";
export const GENERIC_SAVE_MESSAGE = "Gagal menyimpan. Coba lagi.";

const CODE_SENTENCES: Record<string, string> = {
  UNAUTHENTICATED: "Sesi Anda berakhir. Silakan masuk lagi.",
  FORBIDDEN: "Peran Anda tidak berwenang melakukan ini.",
  CSRF_INVALID: "Sesi keamanan sudah kedaluwarsa. Muat ulang halaman lalu coba lagi.",
  NOT_FOUND: "Data ini sudah tidak ada, mungkin sudah dihapus. Muat ulang halaman.",
  CONFLICT: "Data bentrok dengan data lain atau sedang dipakai, jadi tidak bisa diproses.",
  VALIDATION_ERROR: "Ada isian yang belum benar.",
  RATE_LIMITED: "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.",
  STORAGE_ERROR: "Penyimpanan berkas gagal. Coba lagi sebentar lagi.",
  NOT_CONFIGURED: "Server belum siap dipakai untuk ini. Hubungi pengelola situs.",
};

const SERVER_PROBLEM = "Server sedang bermasalah. Coba lagi sebentar lagi.";
const OFFLINE = "Koneksi terputus. Periksa internet Anda lalu coba lagi.";

/**
 * Isian bermasalah dari respons 422 VALIDATION_ERROR, untuk ditaruh di bawah
 * medannya. Kalimat diambil dari `messages` (kode ke kalimat); kode yang tidak
 * ada di peta menjadi kalimat umum, tidak pernah teks mentah dari server.
 * Galat lain menghasilkan daftar kosong.
 */
export function fieldErrors(
  error: unknown,
  messages: Record<string, string>,
): { field: string; message: string }[] {
  if (!(error instanceof ApiError)) return [];
  if (error.status !== 422 || error.code !== "VALIDATION_ERROR") return [];
  return error.details.map((detail) => ({
    field: detail.field,
    message: Object.hasOwn(messages, detail.message)
      ? messages[detail.message]
      : GENERIC_FIELD_MESSAGE,
  }));
}

/**
 * Kalimat toast untuk galat apa pun. Tidak pernah memakai `error.message`
 * dari server.
 *
 * - `fallback`: kalimat untuk kode yang tidak dikenal.
 * - `codes`: penimpa per kode API (mis. `{ CONFLICT: "..." }`), menang atas
 *   kalimat bawaan.
 */
export function errorSentence(
  error: unknown,
  fallback?: string,
  codes?: Record<string, string>,
): string {
  if (error instanceof ApiError) {
    if (codes && Object.hasOwn(codes, error.code)) return codes[error.code];
    if (Object.hasOwn(CODE_SENTENCES, error.code)) return CODE_SENTENCES[error.code];
    if (error.status >= 500) return SERVER_PROBLEM;
    return fallback ?? GENERIC_SAVE_MESSAGE;
  }
  if (error instanceof TypeError) return OFFLINE;
  return fallback ?? GENERIC_SAVE_MESSAGE;
}

/**
 * Bahasa sebuah medan: akhiran camelCase `Id`/`En` (`titleEn`), atau segmen
 * `id`/`en` di mana pun dalam jalur bertitik (`translations.en.title`).
 */
export function localeOfField(field: string): "id" | "en" | null {
  for (const segment of field.split(".")) {
    if (segment === "id" || segment === "en") return segment;
  }
  const last = field.split(".").pop() ?? "";
  if (/[a-z0-9]Id$/.test(last)) return "id";
  if (/[a-z0-9]En$/.test(last)) return "en";
  return null;
}

/** Hitung medan bermasalah per bahasa, untuk lencana pada tab bahasa. */
export function countByLocale(errors: { field: string }[]): { id: number; en: number } {
  const count = { id: 0, en: 0 };
  for (const e of errors) {
    const locale = localeOfField(e.field);
    if (locale) count[locale] += 1;
  }
  return count;
}
