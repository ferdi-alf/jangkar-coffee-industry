import { SocialIcon } from "@/components/ui/social-icons";
import type { Dictionary } from "@/i18n/dictionaries/id";
import type { PublicSettings } from "@/modules/home/lib/site-settings";
import { SOCIAL_LABEL } from "@/modules/settings/contracts/settings";

/** Nama toko tanpa kata "Toko" (label panel), dipakai di templat "Kunjungi toko {toko}". */
const STORE_NAME: Record<PublicSettings["stores"][number]["platform"], string> = {
  shopee: "Shopee",
  tokopedia: "Tokopedia",
};

/** Teks handle: label bila ada, kalau tidak host dan path tanpa skema. */
function handle(label: string | null, url: string): string {
  if (label?.trim()) return label.trim();
  try {
    const parsed = new URL(url);
    return `${parsed.host}${parsed.pathname}`.replace(/\/$/, "");
  } catch {
    return url;
  }
}

function OutArrow() {
  return (
    <svg className="ct-out" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

/**
 * Kanal lain (F-06 U8), bentuk `band`, jangkar `#kanal`. Cetak biru kontak.md §4.5: sosial yang terisi
 * (hanya `https:`, disaring `safeSocial` oleh halaman) dan halaman toko yang terisi (`https:`, dipisah
 * `splitStores`). Ikon selalu `aria-hidden`; nama platform adalah teks terlihat (K13). Tanpa sosial dan
 * tanpa toko, seksi tidak dirender.
 */
export function ChannelsBand({
  copy,
  social,
  stores,
}: {
  copy: Dictionary["contacts"]["channels"];
  social: PublicSettings["social"];
  stores: PublicSettings["stores"];
}) {
  if (social.length === 0 && stores.length === 0) return null;
  return (
    <section
      id="kanal"
      className="aa-sec ct-channels"
      data-check="section"
      data-form="band"
      data-motion-mode="regular"
      data-enter="ct"
      aria-labelledby="contact-channels-h"
    >
      <div className="aa-sec-head ct-side">
        <p className="aa-place">{copy.place}</p>
        <h2 id="contact-channels-h" className="aa-display">
          <span className="aa-mline"><span>{copy.strong}</span></span>
          <span className="aa-mline"><span>{copy.light}</span></span>
        </h2>
      </div>
      <div className="ct-channel-groups ct-stagger">
        {social.length > 0 ? (
          <div className="ct-channel-group">
            <h3>{copy.social}</h3>
            <ul>
              {social.map((link) => (
                <li key={`${link.platform}-${link.url}`}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    <SocialIcon platform={link.platform} size={20} />
                    <span className="ct-channel-name">{SOCIAL_LABEL[link.platform]}</span>
                    <span className="ct-channel-handle">{handle(link.label, link.url)}</span>
                    <OutArrow />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {stores.length > 0 ? (
          <div className="ct-channel-group">
            <h3>{copy.stores}</h3>
            <ul>
              {stores.map((store) => (
                <li key={store.platform}>
                  <a href={store.url} target="_blank" rel="noopener noreferrer">
                    <SocialIcon platform={store.platform} size={20} />
                    <span className="ct-channel-name">
                      {copy.storeVisit.replace("{toko}", STORE_NAME[store.platform])}
                    </span>
                    <OutArrow />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
