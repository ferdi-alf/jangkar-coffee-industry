import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";

/**
 * Memilih bahasa dari header Accept-Language. Murni, tanpa Next, supaya bisa diuji.
 *
 * Contoh: "en-GB,en;q=0.9,id;q=0.8" diurut menurut q (stabil untuk q sama).
 * Entri ber-q=0 berarti "jangan pakai bahasa ini" dan dibuang. Entri yang q-nya
 * bukan angka di rentang 0 sampai 1 dianggap rusak dan dibuang juga.
 */
export function pickLocale(header: string | null): Locale {
  if (!header) return DEFAULT_LOCALE;

  const ranked: { tag: string; q: number }[] = [];
  for (const part of header.split(",")) {
    const [tag, ...params] = part.trim().split(";");
    const base = tag.trim().toLowerCase();
    if (!base) continue;

    let q = 1;
    const qParam = params.find((p) => p.trim().toLowerCase().startsWith("q="));
    if (qParam) {
      const raw = qParam.trim().slice(2).trim();
      q = raw === "" ? Number.NaN : Number(raw);
    }
    if (!Number.isFinite(q) || q <= 0 || q > 1) continue;
    ranked.push({ tag: base, q });
  }

  /* Array.prototype.sort stabil, jadi urutan tulis menang saat q sama. */
  ranked.sort((a, b) => b.q - a.q);

  for (const { tag } of ranked) {
    const lang = tag.split("-")[0];
    if (isLocale(lang)) return lang;
  }
  return DEFAULT_LOCALE;
}
