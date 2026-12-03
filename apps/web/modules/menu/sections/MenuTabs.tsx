import Link from "next/link";

export interface MenuTab {
  href: string;
  label: string;
  current: boolean;
}

/**
 * Tab Outlet dan Keliling (F-03 dan F-04 U3). Tiap tab adalah HALAMAN dengan alamatnya sendiri
 * (`/menu`, `/menu/keliling`), jadi ini navigasi tautan dengan `aria-current="page"`, bukan
 * `role="tablist"`: pola tablist ARIA untuk panel di halaman yang sama.
 */
export function MenuTabs({ label, tabs }: { label: string; tabs: MenuTab[] }) {
  return (
    <nav className="mn-tabs" aria-label={label}>
      <ul>
        {tabs.map((tab) => (
          <li key={tab.href}>
            {tab.current ? (
              <Link href={tab.href} aria-current="page">
                {tab.label}
              </Link>
            ) : (
              <Link href={tab.href}>{tab.label}</Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
