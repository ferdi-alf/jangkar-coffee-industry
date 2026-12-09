import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/id";
import { pathFor, type SitePage } from "@/shared/constants/site-routes";
import { navLabels } from "@/shared/seo/nav-labels";

const PAGES: SitePage[] = ["home", "products", "menu", "about", "contact"];

/** Isi halaman tidak ditemukan: penanda, satu h1, satu kalimat, lima tautan kembali. Tanpa gambar dan tanpa gerak. */
export function NotFoundPage({
  locale,
  copy,
  nav,
}: {
  locale: Locale;
  copy: Dictionary["notFound"];
  nav: Dictionary["nav"];
}) {
  const labels = navLabels(nav);
  return (
    <main id="konten" className="aa-sec nf" data-page="not-found" data-style="minimalism">
      <div className="nf-copy">
        <p className="aa-place">{copy.code}</p>
        <h1 className="aa-display nf-title">{copy.title}</h1>
        <p className="nf-body">{copy.body}</p>
        <nav aria-label={copy.linksLabel}>
          <ul className="nf-links">
            {PAGES.map((page) => (
              <li key={page}>
                <a className="aa-link" href={pathFor(page, locale)}>
                  {labels[page]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
