import Image from "next/image";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/id";
import type { PackData } from "@/modules/products/lib/get-catalog";

import { StoreButtons } from "./StoreButtons";
import "./pack-shelf.css";

type PacksCopy = Dictionary["products"]["packs"];

/**
 * Seksi kopi kemasan (F-02 U4, U5), bentuk `bento` menurut docs/design/sections/produk.md: unggulan
 * persegi besar di kiri, anggota lain sebagai baris berfoto persegi kecil di kanan. Foto tidak pernah
 * dipotong (latar foto kemasan berbeda-beda dan Gold Series membawa tulisan di bawah), jadi bingkainya
 * selalu 1:1 seperti berkasnya.
 *
 * Setiap produk ber-`id` slug (Q-062) dengan `scroll-margin-top` setinggi header. Cadangan konstanta
 * tidak punya slug, jadi tanpa `id`. Tanpa kemasan, pemanggil tidak merender seksi ini.
 */
export function PackShelf({
  copy,
  soldOutLabel,
  packs,
  featured,
  locale,
}: {
  copy: PacksCopy;
  soldOutLabel: string;
  packs: PackData[];
  featured: number;
  locale: Locale;
}) {
  const main = packs[featured] ?? packs[0];
  const others = packs.filter((pack) => pack !== main);

  return (
    <section
      className="aa-sec pp-packs"
      id="kemasan"
      data-check="section"
      data-form="bento"
      data-motion-mode="regular"
      data-enter="packs"
      aria-labelledby="packs-h"
    >
      <header className="aa-sec-head">
        <h2 id="packs-h" className="aa-display">
          <span className="aa-mline">
            <span>{copy.title}</span>
          </span>
        </h2>
        <p className="aa-sec-lede">{copy.lede}</p>
      </header>
      <div className="pp-shelf" data-single={others.length === 0 ? "true" : undefined}>
        {main ? <Pack pack={main} slot="main" copy={copy} soldOutLabel={soldOutLabel} locale={locale} /> : null}
        {others.length > 0 ? (
          <ul
            className="pp-shelf-rows"
            data-deco-reason="baris daftar setara: foto di tempat yang sama supaya kemasan mudah dibandingkan"
          >
            {others.map((pack) => (
              <li key={pack.sku}>
                <Pack pack={pack} slot="row" copy={copy} soldOutLabel={soldOutLabel} locale={locale} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

function Pack({
  pack,
  slot,
  copy,
  soldOutLabel,
  locale,
}: {
  pack: PackData;
  slot: "main" | "row";
  copy: PacksCopy;
  soldOutLabel: string;
  locale: Locale;
}) {
  const alt = locale === "id" ? `Kemasan ${pack.name}` : `${pack.name} pack`;
  const hasStore = pack.stores.some((store) => store.href !== null);
  // Harga kosong berarti belum diisi: tidak pernah "Rp 0". Catatan hanya bila ada toko yang bisa dituju (K3).
  const priceLine = pack.price || (hasStore ? copy.noPrice : "");

  return (
    <article
      className="pp-pack"
      data-slot={slot}
      data-sold-out={pack.soldOut ? "true" : undefined}
      id={pack.id ?? undefined}
      aria-labelledby={`pack-${pack.sku}`}
    >
      <div className="pp-pack-img">
        <Image
          src={pack.image}
          alt={alt}
          fill
          sizes={slot === "main" ? "(max-width: 767px) 92vw, 44vw" : "(max-width: 767px) 112px, 160px"}
        />
        {pack.soldOut ? <span className="pp-soldout">{soldOutLabel}</span> : null}
      </div>
      <div className="pp-pack-body">
        <h3 id={`pack-${pack.sku}`}>{pack.name}</h3>
        {priceLine ? (
          <p className="pp-price" data-note={pack.price ? undefined : "true"}>
            {priceLine}
          </p>
        ) : null}
        {pack.description ? <p className="pp-desc">{pack.description}</p> : null}
        {pack.atOutlet ? <p className="pp-outlet">{copy.outlet}</p> : null}
      </div>
      {/* Di luar badan teks supaya di ponsel tombol bisa merentang di bawah foto dan teks. */}
      <StoreButtons productName={pack.name} buttons={pack.stores} copy={copy} primary={slot === "main"} />
    </article>
  );
}
