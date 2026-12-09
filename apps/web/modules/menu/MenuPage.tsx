import type { Metadata } from "next";

import type { Locale } from "@/i18n/config";
import { getSiteDictionary } from "@/i18n/site-dictionary";
import { getSiteSettings } from "@/modules/home/lib/site-settings";
import { JsonLd } from "@/shared/seo/JsonLd";
import { navLabels } from "@/shared/seo/nav-labels";
import { pageMetadata, siteOrigin } from "@/shared/seo/page-metadata";
import { breadcrumbNode, graph, menuNode } from "@/shared/seo/structured-data";
import { getKelilingMenu } from "@/modules/home/lib/keliling-menu";
import { getHeadquarters } from "@/modules/home/lib/outlet";
import { getOutletMenu } from "@/modules/home/lib/outlet-menu";
import { OUTLET_MENU, type MenuCategory } from "@/modules/home/constants/menu-data";
import { HomeReveal } from "@/modules/home/sections/HomeReveal";
import { BestSellerStage } from "@/modules/menu/best/BestSellerStage";
import { pickBestSellers } from "@/modules/menu/best/lib/best-sellers";
import { NON_COFFEE, countMenuItems, splitRoasteryCorner } from "@/modules/menu/lib/menu";
import { pathFor } from "@/shared/constants/site-routes";

import { KelilingBoard } from "./sections/KelilingBoard";
import { MenuHead } from "./sections/MenuHead";
import type { MenuTab } from "./sections/MenuTabs";
import { OutletBand } from "./sections/OutletBand";
import { OutletBoard } from "./sections/OutletBoard";
import { ScheduleNote } from "./sections/ScheduleNote";

export type MenuTabKey = "outlet" | "keliling";

/**
 * Halaman Menu (F-03 tab Outlet, F-04 tab Keliling), dipakai `/{locale}/menu` dan
 * `/{locale}/menu/keliling`. Susunan dari docs/design/sections/menu.md.
 *
 * Teks dari seksi isi `menus` yang menimpa kamus; menu dari loader beranda (`getOutletMenu`,
 * `getKelilingMenu`) dengan cadangan konstanta bila API mati saat build; alamat dan jam dari outlet
 * HQ. Hanya data tab yang terbuka yang diambil. ISR 300 detik lewat cache fetch tiap loader.
 *
 * Roastery Corner dipisah dari papan dan tampil sebagai jalan ke Produk (gate spec 2026-12-03);
 * jumlah di lede dihitung tanpa kelompok itu, sama dengan lede seksi menu beranda.
 */
export async function MenuPage({ locale, tab }: { locale: Locale; tab: MenuTabKey }) {
  const [dict, settings] = await Promise.all([getSiteDictionary(locale), getSiteSettings(locale)]);
  const origin = siteOrigin(settings);
  const labels = navLabels(dict.nav);
  const copy = dict.menus;
  const rowCopy = { soldOut: copy.soldOut, favourite: copy.favourite };
  const tabs: MenuTab[] = [
    { href: pathFor("menu", locale), label: copy.tabs.outlet, current: tab === "outlet" },
    { href: pathFor("keliling", locale), label: copy.tabs.keliling, current: tab === "keliling" },
  ];

  if (tab === "keliling") {
    const groups = await getKelilingMenu(locale);
    return (
      <MenuMain>
        <MenuHead
          copy={copy.keliling}
          count={countMenuItems(groups)}
          tabs={tabs}
          tabsLabel={copy.tabs.label}
          stage={{ kind: "logo", src: copy.keliling.logo, alt: copy.keliling.logoAlt }}
        />
        <JsonLd
          graph={graph(
            breadcrumbNode({ origin, locale, page: "keliling", labels }),
            // Nama kelompok sama dengan judul di papan (label isi `menus.keliling.*Label`), bukan nama tetap dari loader.
            menuNode({
              groups: groups.map((g) => ({
                ...g,
                name: g.id === NON_COFFEE ? copy.keliling.nonCoffeeLabel : copy.keliling.coffeeLabel,
              })),
              title: copy.kelilingMeta.title,
              locale,
            }),
          )}
        />
        <HomeReveal />
        <BestSellers groups={groups} copy={copy} />
        {groups.length > 0 ? (
          <KelilingBoard
            heading={copy.tabs.keliling}
            groups={groups}
            labels={{ coffee: copy.keliling.coffeeLabel, nonCoffee: copy.keliling.nonCoffeeLabel }}
            rowCopy={rowCopy}
          />
        ) : null}
        <ScheduleNote copy={copy.keliling.schedule} />
      </MenuMain>
    );
  }

  const [groups, outlet] = await Promise.all([getOutletMenu(locale), getHeadquarters(locale)]);
  const { menu, roasteryCount } = splitRoasteryCorner(groups);
  return (
    <MenuMain>
      <MenuHead
        copy={copy.outlet}
        count={countMenuItems(menu)}
        tabs={tabs}
        tabsLabel={copy.tabs.label}
        stage={{ kind: "grinder", src: "/arah/grinder-kanan.webp", alt: copy.outlet.grinderAlt }}
      />
      {/* Kelompok yang tampil saja: Roastery Corner dipisah seperti di papan (K11). */}
      <JsonLd
        graph={graph(breadcrumbNode({ origin, locale, page: "menu", labels }), menuNode({ groups: menu, title: copy.meta.title, locale }))}
      />
      <HomeReveal />
      <BestSellers groups={groups} copy={copy} />
      {menu.length > 0 ? (
        <OutletBoard
          heading={copy.tabs.outlet}
          groups={menu}
          rowCopy={rowCopy}
          notesTitle={copy.outlet.notesTitle}
          notes={copy.outlet.notes}
        />
      ) : null}
      <OutletBand
        copy={copy.outlet}
        roasteryCount={roasteryCount}
        outlet={outlet}
        productsHref={pathFor("products", locale, "biji")}
        contactHref={pathFor("contact", locale, "lokasi")}
      />
    </MenuMain>
  );
}

/**
 * Panggung best seller di kedua tab (revisi 2026-12-04, docs/design/panggung-best-seller.md). Nama,
 * harga, dan habis dari menu tab yang terbuka menurut slug; yang tidak ada di tab itu disembunyikan dan
 * disebut di log build (Ferdi 2026-12-07). Konstanta outlet hanya saat API mati.
 */
function BestSellers({ groups, copy }: { groups: MenuCategory[]; copy: Awaited<ReturnType<typeof getSiteDictionary>>["menus"] }) {
  const { items, missing } = pickBestSellers(groups, OUTLET_MENU);
  if (missing.length > 0) {
    console.warn(`[best] ${missing.length} best seller tidak ada di menu tab ini, disembunyikan: ${missing.join(", ")}`);
  }
  if (items.length === 0) return null;
  return <BestSellerStage items={items} copy={copy.best} soldOut={copy.soldOut} />;
}

function MenuMain({ children }: { children: React.ReactNode }) {
  return (
    <main
      id="konten"
      data-page="menu"
      data-page-model="sections"
      data-motion-plan="interactive"
      data-style="minimalism"
      data-treatment="grain"
    >
      {children}
    </main>
  );
}

/** Metadata per tab: judul dan deskripsi dari `menus.meta` atau `menus.kelilingMeta`, kepala lengkap lewat `pageMetadata` (F-07). */
export async function menuMetadata(locale: Locale, tab: MenuTabKey): Promise<Metadata> {
  const [dict, settings] = await Promise.all([getSiteDictionary(locale), getSiteSettings(locale)]);
  const page = tab === "keliling" ? "keliling" : "menu";
  const { title, description } = tab === "keliling" ? dict.menus.kelilingMeta : dict.menus.meta;
  return pageMetadata({ page, locale, title, description, settings });
}
