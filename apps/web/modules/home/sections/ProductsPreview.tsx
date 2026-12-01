import Image from "next/image";
import Link from "next/link";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/id";
import type { PreviewProduct } from "@/modules/home/lib/home-preview";
import { pathFor } from "@/shared/constants/site-routes";

import "./products-preview.css";

/**
 * Seksi 3 beranda, "Produk": bento kemasan (satu unggulan besar, dua kecil) dan daftar asal kopi.
 * Komponen server murni. Pemilihan produk (pickProducts) dan salinan kamus datang dari pemanggil,
 * jadi tidak ada fetch di sini dan seksi bisa dirender dari data apa pun.
 */

type ProductsCopy = Dictionary["home"]["products"];

interface ProductsPreviewProps {
  copy: ProductsCopy;
  products: { featured: PreviewProduct | null; others: PreviewProduct[] };
  locale: Locale;
}

/** Ukuran gambar menurut lebar kolom: unggulan 6 dari 12 kolom, kecil 3 dari 12; ponsel 92vw dan 44vw. */
const SIZES_MAIN = "(max-width: 1023px) 92vw, 44vw";
const SIZES_SMALL = "(max-width: 1023px) 44vw, 22vw";

function ProductTile({
  product,
  slot,
  locale,
  sizes,
}: {
  product: PreviewProduct;
  slot: "main" | "a" | "b";
  locale: Locale;
  sizes: string;
}) {
  // Teks alternatif mengikuti bahasa halaman, bukan kamus, karena hanya dua pola kalimat.
  const alt =
    locale === "id" ? `Kemasan ${product.name}` : `${product.name} pack`;

  return (
    <article className="aa-product" data-slot={slot}>
      <div className="aa-product-img">
        <Image src={product.image} alt={alt} fill sizes={sizes} />
      </div>
      <div className="aa-product-body">
        <h3>{product.name}</h3>
        {/* Harga kosong berarti belum diisi; jangan pernah menulis "Rp 0". */}
        {product.price ? <p className="aa-price">{product.price}</p> : null}
      </div>
    </article>
  );
}

function OriginList({
  copy,
  locale,
}: {
  copy: ProductsCopy;
  locale: Locale;
}) {
  return (
    <aside
      className="aa-origin-list"
      data-slot="origin"
      aria-label={copy.originsTitle}
    >
      <p className="aa-mono">{copy.originsTitle}</p>
      <dl>
        <dt>{copy.robustaLabel}</dt>
        <dd>{copy.robusta.join(", ")}</dd>
        <dt>{copy.arabikaLabel}</dt>
        <dd>{copy.arabika.join(", ")}</dd>
      </dl>
      {/* Aksi utama halaman dipegang hero, jadi tautan ini tanpa data-check="primary-action". */}
      <Link className="aa-btn" href={pathFor("products", locale)}>
        {copy.cta}
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </Link>
    </aside>
  );
}

export function ProductsPreview({ copy, products, locale }: ProductsPreviewProps) {
  const { featured, others } = products;
  const [second, third] = others;
  // Tanpa produk sama sekali: hanya sel asal pada lebar isi, tidak ada kartu kosong.
  const empty = featured === null && others.length === 0;

  return (
    <section
      className="aa-sec aa-products"
      id="produk"
      data-check="section"
      data-form="bento"
      data-motion-mode="regular"
      data-width="wide"
      data-enter="bento"
      aria-labelledby="home-products-h"
    >
      <header className="aa-sec-head">
        <p className="aa-place">{copy.place}</p>
        <h2 id="home-products-h" className="aa-display">
          <span className="aa-mline">
            <span>{copy.strong}</span>
          </span>
          <span className="aa-mline">
            <span>{copy.light}</span>
          </span>
        </h2>
      </header>
      <div className="aa-bento" data-empty={empty ? "true" : undefined}>
        {featured ? (
          <ProductTile product={featured} slot="main" locale={locale} sizes={SIZES_MAIN} />
        ) : null}
        {second ? (
          <ProductTile product={second} slot="a" locale={locale} sizes={SIZES_SMALL} />
        ) : null}
        {third ? (
          <ProductTile product={third} slot="b" locale={locale} sizes={SIZES_SMALL} />
        ) : null}
        <OriginList copy={copy} locale={locale} />
      </div>
    </section>
  );
}
