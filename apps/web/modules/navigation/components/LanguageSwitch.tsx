/* eslint-disable @next/next/no-img-element -- bendera 16x12 berukuran tetap; next/image tidak menambah apa pun untuk SVG sekecil ini. */
import Link from "next/link";

import { LOCALES, LOCALE_META, type Locale } from "@/i18n/config";
import { pairOf } from "@/shared/constants/site-routes";

/**
 * Pengalih bahasa berbendera dengan kode bahasa (F-01, U4).
 *
 * Tautannya menuju PASANGAN halaman yang sedang dibuka, bukan beranda bahasa lain: `/id/produk`
 * berpasangan dengan `/en/products`. Alamat yang tidak dikenal jatuh ke beranda (`pairOf`).
 * Bendera tidak pernah sendirian: kode bahasa tertulis di sampingnya dan nama bahasanya dibawa
 * `aria-label`, jadi warna bendera bukan satu-satunya pembawa makna. Label memuat kode yang terlihat
 * ("EN, English") supaya perintah suara "klik EN" tetap cocok (WCAG 2.5.3).
 */
export function LanguageSwitch({
  locale,
  pathname,
  label,
  onNavigate,
}: {
  locale: Locale;
  pathname: string;
  label: string;
  onNavigate?: () => void;
}) {
  const { paths } = pairOf(pathname);

  return (
    <div className="aa-lang" data-check="lang-switch" role="group" aria-label={label}>
      {LOCALES.map((code) => {
        const meta = LOCALE_META[code];
        const current = code === locale;
        return (
          <Link
            key={code}
            href={paths[code]}
            hrefLang={code}
            lang={code}
            aria-current={current ? "true" : undefined}
            aria-label={`${meta.label}, ${meta.name}`}
            onClick={onNavigate}
          >
            <img src={meta.flag} alt="" width={16} height={12} />
            {meta.label}
          </Link>
        );
      })}
    </div>
  );
}
