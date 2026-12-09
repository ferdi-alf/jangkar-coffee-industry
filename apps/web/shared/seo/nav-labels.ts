import type { Dictionary } from "@/i18n/dictionaries/id";
import type { SitePage } from "@/shared/constants/site-routes";

/** Nama pendek tiap halaman dari label navigasi: remah roti data terstruktur dan daftar halaman 404 (F-07, F-08). */
export function navLabels(nav: Dictionary["nav"]): Record<SitePage, string> {
  return {
    home: nav.homeLabel,
    products: nav.products,
    menu: nav.menu,
    keliling: nav.items.keliling,
    about: nav.about,
    contact: nav.contact,
  };
}
