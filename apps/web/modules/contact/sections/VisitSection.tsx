import type { Dictionary } from "@/i18n/dictionaries/id";
import type { OutletInfo } from "@/modules/home/lib/outlet";

import { LazyMap } from "../components/LazyMap";
import { directionsHref } from "../lib/contact-page";

/**
 * Kunjungi HQ (F-06 U3), bentuk `split`, jangkar `#lokasi`. Cetak biru kontak.md §4.2: fakta alamat
 * dan jam di kiri dengan tombol arah, peta malas bertinggi tetap di kanan.
 *
 * Jam ditulis apa adanya dari `/outlet` (Q-081). Tombol arah memakai alamat teks selama koordinat masih
 * perkiraan, koordinat sesudahnya (R-083, K4, K5); catatan perkiraan hanya tampil selama itu.
 */
export function VisitSection({ copy, outlet }: { copy: Dictionary["contacts"]["visit"]; outlet: OutletInfo }) {
  const hours = outlet.hours?.trim() ?? "";
  return (
    <section
      id="lokasi"
      className="aa-sec ct-visit"
      data-check="section"
      data-form="split"
      data-motion-mode="regular"
      data-enter="ct"
      aria-labelledby="contact-visit-h"
    >
      <div className="ct-visit-copy">
        <div className="aa-sec-head">
          <p className="aa-place">{copy.place}</p>
          <h2 id="contact-visit-h" className="aa-display">
            <span className="aa-mline"><span>{copy.strong}</span></span>
            <span className="aa-mline"><span>{copy.light}</span></span>
          </h2>
        </div>
        <dl className="ct-facts">
          <div>
            <dt>{copy.address}</dt>
            <dd>{outlet.address}</dd>
          </div>
          {hours ? (
            <div>
              <dt>{copy.hours}</dt>
              <dd>{hours}</dd>
            </div>
          ) : null}
        </dl>
        <a
          className="aa-btn ct-directions"
          href={directionsHref(outlet)}
          target="_blank"
          rel="noopener noreferrer"
        >
          {copy.directions}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </a>
      </div>
      <div className="ct-visit-map">
        <LazyMap label={copy.mapLabel} outlet={outlet} />
        {outlet.coordsApproximate ? <p className="ct-map-note">{copy.mapPending}</p> : null}
      </div>
    </section>
  );
}
