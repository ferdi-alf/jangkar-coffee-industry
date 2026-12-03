import { SocialIcon } from "@/components/ui/social-icons";
import { fillTemplate } from "@/modules/home/lib/home-preview";
import type { StoreButton } from "@/modules/products/lib/catalog";

/**
 * Dua tombol toko per kemasan (F-02 U6, R-082): Shopee lalu Tokopedia.
 *
 * Tautan https menjadi `<a>` bertab baru dengan `rel="noopener noreferrer"`. Nama aksesibelnya
 * memuat teks yang terlihat lebih dulu ("Beli di Shopee, Kopi Bubuk 80gr"), supaya pengguna
 * kendali suara bisa menyebut apa yang ia lihat. Tautan kosong atau bukan https menjadi `<span>`
 * tidak aktif bertuliskan "Belum ada di Tokopedia": tidak bisa difokus, tidak tampil sebagai
 * tautan, dan maknanya dibawa teks, bukan warna. Glif selalu `aria-hidden`.
 */
export function StoreButtons({
  productName,
  buttons,
  copy,
  primary = false,
}: {
  /** Tombol toko aktif pertama menjadi aksi utama halaman (data-check, unggulan saja). */
  primary?: boolean;
  productName: string;
  buttons: readonly StoreButton[];
  copy: { buyAt: string; unavailable: string };
}) {
  const firstLinked = buttons.findIndex((button) => button.href !== null);
  return (
    <div className="pp-stores">
      {buttons.map((button, index) => {
        const glyph = (
          <span className="pp-store-glyph" aria-hidden="true">
            <SocialIcon platform={button.store} size={18} />
          </span>
        );

        if (!button.href) {
          return (
            <span key={button.store} className="pp-store" data-linked="false" aria-disabled="true">
              {glyph}
              <span>{fillTemplate(copy.unavailable, { store: button.storeName })}</span>
            </span>
          );
        }

        const text = fillTemplate(copy.buyAt, { store: button.storeName });
        return (
          <a
            key={button.store}
            className="pp-store"
            data-linked="true"
            data-check={primary && index === firstLinked ? "primary-action" : undefined}
            href={button.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${text}, ${productName}`}
          >
            {glyph}
            <span>{text}</span>
          </a>
        );
      })}
    </div>
  );
}
