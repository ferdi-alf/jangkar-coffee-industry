"use client";

import { ChevronDown, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { toast } from "sonner";

import { ADMIN_PAGE_TITLE, navFor } from "@/modules/admin/constants/nav";
import { useOverview } from "@/modules/admin/hooks/useOverview";
import { useSession } from "@/modules/admin/hooks/useSession";
import { DiscardDialog, useHasUnsaved } from "@/shared/components/SaveBar";
import { ErrorState, NoAccessState } from "@/shared/components/States";
import { api } from "@/shared/lib/api-client";
import { initials } from "@/shared/lib/initials";

/** Kunci localStorage untuk grup sidebar yang sedang tertutup. */
const NAV_CLOSED_KEY = "jangkar.nav.closed";

/* Rujukan tetap untuk keadaan kosong. useSyncExternalStore membandingkan
   snapshot dengan Object.is, jadi mengembalikan array baru tiap panggilan akan
   membuat React menganggapnya selalu berubah dan render tanpa henti. */
const EMPTY: string[] = [];

/**
 * Store kecil di atas localStorage.
 *
 * Snapshotnya di-cache dan hanya dibuat ulang saat isinya benar-benar berubah,
 * karena `getSnapshot` dipanggil di setiap render dan harus stabil.
 */
const navClosedStore = {
  cache: EMPTY as string[],
  raw: null as string | null,
  listeners: new Set<() => void>(),

  subscribe(listener: () => void): () => void {
    navClosedStore.listeners.add(listener);
    return () => navClosedStore.listeners.delete(listener);
  },

  get(): string[] {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(NAV_CLOSED_KEY);
    } catch {
      /* Mode privat dan setelan yang memblokir penyimpanan situs melempar di
         sini. Sidebar yang selalu terbuka jauh lebih baik daripada panel yang
         gagal render. */
      return EMPTY;
    }
    if (raw === navClosedStore.raw) return navClosedStore.cache;
    navClosedStore.raw = raw;
    try {
      navClosedStore.cache = raw ? (JSON.parse(raw) as string[]) : EMPTY;
    } catch {
      navClosedStore.cache = EMPTY;
    }
    return navClosedStore.cache;
  },

  toggle(key: string): void {
    const current = navClosedStore.get();
    const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key];
    try {
      window.localStorage.setItem(NAV_CLOSED_KEY, JSON.stringify(next));
    } catch {
      /* Gagal menyimpan tidak boleh berarti gagal membuka. Keadaannya tetap
         diperbarui di memori, hanya tidak bertahan sampai muat berikutnya. */
    }
    navClosedStore.raw = JSON.stringify(next);
    navClosedStore.cache = next;
    for (const listener of navClosedStore.listeners) listener();
  },
};

/**
 * Lebar di bawah 1024 px, tempat sidebar menjadi laci. Dibaca lewat
 * `useSyncExternalStore` di atas `matchMedia`, bukan state di dalam effect:
 * server menganggap desktop (laci tidak `inert`), klien menyelaraskan sesudah hidrasi.
 */
const NARROW_QUERY = "(max-width: 1023px)";
const narrowStore = {
  subscribe(listener: () => void): () => void {
    const mq = window.matchMedia(NARROW_QUERY);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  },
  get: (): boolean => window.matchMedia(NARROW_QUERY).matches,
  server: (): boolean => false,
};

/**
 * Posisi terakhir penanda aktif sidebar, di luar komponen. Tiap halaman panel memasang AdminShell-nya sendiri, jadi
 * tanpa ingatan ini penanda selalu lahir di tempat barunya dan tidak pernah terlihat berpindah.
 */
let lastMarker: { top: number; height: number } | null = null;

/** Pil hitungan hidup di tautan sidebar (P5): dari ringkasan bersama, angka nol tidak tampil. */
function navCount(href: string, data: ReturnType<typeof useOverview>["data"]): { value: number; label: string } | null {
  if (!data) return null;
  if (href === "/pesan" && data.counts.contactNew > 0) return { value: data.counts.contactNew, label: "belum dibaca" };
  if (href === "/menu" && data.counts.soldOutProducts > 0) return { value: data.counts.soldOutProducts, label: "habis" };
  return null;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Kerangka panel: sidebar, topbar, dan penjaga sesi di sisi klien.
 *
 * DUA LAPIS PENJAGA, dan keduanya perlu.
 *
 *   1. `proxy.ts` menolak lebih awal, sebelum halaman dirender, hanya
 *      dengan melihat ADA atau TIDAKNYA cookie sesi. Murah, tapi ia tidak
 *      memverifikasi apa pun: cookie basi tetap lolos.
 *   2. Komponen ini menanyakan GET /auth/me ke server. Inilah yang benar-benar
 *      memverifikasi, dan yang menangkap sesi yang sudah dicabut atau akun yang
 *      baru dinonaktifkan.
 *
 * Lapis pertama tanpa lapis kedua akan menampilkan panel kepada siapa pun yang
 * mengarang cookie. Lapis kedua tanpa lapis pertama membuat setiap navigasi
 * berkedip di halaman kosong lebih dulu.
 */
export function AdminShell({
  children,
  actions,
  permission,
  page: pageType = "app",
  width = "wide",
}: {
  children: ReactNode;
  /** Aksi utama halaman di kanan kepala (docs/design/panel.md 2.2). Satu per halaman, hanya bila peran boleh. */
  actions?: ReactNode;
  /** Izin melihat halaman. Tanpa izin, badan diganti keadaan tanpa akses dan isi halaman tidak dirender. */
  permission?: string;
  /** Jenis halaman untuk check-layout (`data-page`). */
  page?: "dashboard" | "app";
  /**
   * Lebar bingkai halaman (polish putaran 1, P2). Kepala dan badan memakai bingkai yang SAMA di tengah, jadi judul
   * selalu sejajar tepi kiri isinya: `wide` 1180 px (Ringkasan, daftar, Pesan, Isi situs), `form` 760 px (Outlet,
   * SEO, Kontak, Profil).
   */
  width?: "wide" | "form";
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, permissions, isLoading, unauthenticated, error, refetch } = useSession();
  const [open, setOpen] = useState(false);
  const navId = useId();
  /* Form halaman dengan perubahan belum disimpan: tautan sidebar bertanya dulu (K17). */
  const hasUnsaved = useHasUnsaved();
  const [leaveTo, setLeaveTo] = useState<string | null>(null);

  /* Laci ponsel (panel.md T8, K2): `inert` saat tertutup, fokus ke tautan pertama saat dibuka, Tab
     berputar di dalam laci, Escape menutup lalu fokus kembali ke tombol menu. */
  const burger = useRef<HTMLButtonElement>(null);
  const side = useRef<HTMLElement>(null);
  const narrow = useSyncExternalStore(narrowStore.subscribe, narrowStore.get, narrowStore.server);
  const drawerOpen = narrow && open;

  const closeDrawer = useCallback(() => {
    setOpen(false);
    burger.current?.focus();
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const panel = side.current;
    panel?.querySelector<HTMLElement>(".adm-nav-item")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        /* Overlay yang terbuka di atas laci menangani Escape-nya sendiri lebih dulu. */
        if (event.defaultPrevented) return;
        closeDrawer();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null,
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const inside = panel.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  /**
   * Grup sidebar yang sedang TERTUTUP.
   *
   * Yang disimpan adalah daftar tertutup, bukan terbuka, dan itu punya satu
   * sifat penting: grup baru yang ditambahkan nanti otomatis TERBUKA, karena
   * kuncinya belum pernah tercatat di mana pun. Kalau yang disimpan daftar
   * terbuka, tiap grup baru lahir tersembunyi bagi setiap pemakai lama dan
   * tidak ada yang tahu ia sudah ada.
   *
   * `useSyncExternalStore`, BUKAN useState plus useEffect. localStorage tidak
   * ada di server, jadi membacanya sebagai nilai awal useState akan membuat
   * markup server dan klien berbeda; membacanya di dalam effect lalu setState
   * memicu render bertingkat, yang memang ditolak lint proyek ini. Hook ini
   * dibuat persis untuk keadaan itu: ia punya snapshot server sendiri, dan
   * React yang mengurus penyelarasannya setelah hidrasi.
   */
  const closed = useSyncExternalStore(navClosedStore.subscribe, navClosedStore.get, () => EMPTY);

  const { data: overview } = useOverview(Boolean(user));

  /* Penanda aktif yang berpindah (P5): pil putih digeser dengan transform dari posisi halaman sebelumnya ke tautan
     aktif. Ditulis langsung ke DOM, bukan state. `data-marker`: off (sebelum terukur), moving (pil tampil dan
     bergeser), rest (pil disembunyikan, tautan aktif membawa pilnya sendiri). Gerak dikurangi: langsung rest. */
  const marker = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const panel = side.current;
    const pill = marker.current;
    if (!panel || !pill) return;
    let settle = 0;
    const link = panel.querySelector<HTMLElement>('.adm-nav-item[aria-current="page"]');
    if (!link || link.offsetParent === null) {
      panel.dataset.marker = "off";
      return;
    }
    const top = link.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
    const next = { top, height: link.offsetHeight };
    const from = lastMarker;
    lastMarker = next;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!from || reduce || Math.abs(from.top - next.top) < 1) {
      panel.dataset.marker = "rest";
      return;
    }
    pill.style.transition = "none";
    pill.style.transform = `translateY(${from.top}px)`;
    pill.style.height = `${from.height}px`;
    panel.dataset.marker = "moving";
    void pill.offsetHeight;
    pill.style.transition = "";
    pill.style.transform = `translateY(${next.top}px)`;
    pill.style.height = `${next.height}px`;
    settle = window.setTimeout(() => {
      panel.dataset.marker = "rest";
    }, 240);
    return () => window.clearTimeout(settle);
  }, [pathname, closed, user]);

  const toggleGroup = useCallback((key: string) => {
    navClosedStore.toggle(key);
  }, []);

  useEffect(() => {
    if (unauthenticated) router.replace("/login");
  }, [unauthenticated, router]);

  const page = ADMIN_PAGE_TITLE[pathname] ?? { title: "Panel", sub: "" };

  async function signOut() {
    try {
      await api.post("/auth/logout");
    } finally {
      /* Muat dokumen penuh, bukan router.push. Cache TanStack memuat data milik
         pengguna yang baru saja keluar, dan hanya muat ulang yang benar-benar
         membuangnya dari memori. */
      /* MUAT DOKUMEN PENUH, bukan router.push, dan ini disengaja meski Next
         menyarankan sebaliknya. Cache TanStack masih memuat data milik pengguna
         yang baru saja keluar; navigasi sisi klien mempertahankan proses yang
         sama sehingga data itu tetap ada di memori. Hanya muat ulang penuh yang
         benar-benar membuangnya. */
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/login";
    }
  }

  if (isLoading) {
    return (
      <div className="adm-shell">
        <aside className="adm-side" aria-label="Memuat" />
        <div className="adm-main">
          <div className="adm-body">
            <div className="adm-skel" style={{ height: 32, maxWidth: 220 }} />
            <div className="adm-skel" style={{ height: 180 }} />
          </div>
        </div>
      </div>
    );
  }

  /* Galat selain 401 dan 403 (API mati, jaringan putus) dulu menghasilkan layar kosong tanpa pesan (T7). */
  if (!user) {
    if (unauthenticated) return null;
    return (
      <div className="adm-shell" data-page={pageType} data-width={width}>
        <aside className="adm-side" aria-label="Navigasi panel" />
        <div className="adm-main">
          <main className="adm-body">
            {error ? (
              <ErrorState
                title="Panel belum bisa dimuat"
                body="Server panel tidak menjawab. Periksa koneksi, lalu coba lagi."
                onRetry={() => void refetch()}
              />
            ) : null}
          </main>
        </div>
      </div>
    );
  }

  const groups = navFor(permissions);
  const allowed = !permission || permissions.includes(permission);

  return (
    <div className="adm-shell" data-page={pageType} data-width={width}>
      {drawerOpen ? <div className="adm-scrim" onClick={closeDrawer} aria-hidden="true" /> : null}

      <aside
        ref={side}
        className="adm-side"
        data-open={drawerOpen}
        inert={narrow && !open}
        data-check="nav-menu"
        data-nav-pattern="drawer"
        data-marker="off"
        aria-label="Navigasi panel"
      >
        <span ref={marker} className="adm-nav-marker" aria-hidden="true" />
        <Link className="adm-brand" href="/dashboard">
          <span className="brand-mark" aria-hidden="true" />
          <span>
            <span className="adm-brand-name">Jangkar</span>
            <span className="adm-brand-sub">Panel Admin</span>
          </span>
        </Link>

        {groups.map((group) => {
          const holdsActive = group.items.some((item) => item.href === pathname);
          /* Grup yang memuat halaman aktif DIPAKSA TERBUKA, apa pun isi
             localStorage. Tanpa ini, membuka /menu lewat tautan langsung atau
             muat ulang akan menampilkan sidebar yang menyembunyikan halaman
             yang sedang dibaca, dan tidak ada satu pun petunjuk di layar bahwa
             ia ada di dalam grup yang tertutup. */
          const expanded = !group.collapsible || holdsActive || !closed.includes(group.key);
          const panelId = `${navId}-${group.key}`;

          return (
            <div key={group.key}>
              {group.collapsible ? (
                <button
                  type="button"
                  className="adm-nav-toggle"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => toggleGroup(group.key)}
                >
                  <span className="adm-nav-label">{group.label}</span>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className="adm-nav-chevron"
                    data-open={expanded}
                  />
                </button>
              ) : (
                <p className="adm-nav-label">{group.label}</p>
              )}

              {/* `hidden`, bukan dilepas dari DOM. Tautan yang tetap ada
                  membuat prefetch Next tetap bekerja, dan `hidden` sudah
                  mengeluarkannya dari urutan tab maupun dari pembaca layar. */}
              <nav id={panelId} hidden={!expanded}>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  const count = navCount(item.href, overview);
                  return (
                    <Link
                      key={item.href}
                      className="adm-nav-item"
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      /* Menu mobile ditutup DI SINI, bukan lewat efek yang
                         mengamati pathname. Efek itu adalah setState sinkron di
                         dalam efek, yang memicu render bertingkat setiap kali
                         halaman berpindah. Menutupnya di tempat kejadian lebih
                         murah dan lebih jelas sebabnya. */
                      onClick={(event) => {
                        if (drawerOpen) closeDrawer();
                        if (hasUnsaved && !active) {
                          event.preventDefault();
                          setLeaveTo(item.href);
                        }
                      }}
                    >
                      <span className="adm-nav-icon" aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <span className="adm-nav-text">{item.label}</span>
                      {count ? (
                        <span className="adm-nav-count">
                          <span className="adm-sr">, </span>
                          {count.value}
                          <span className="adm-sr"> {count.label}</span>
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </nav>
            </div>
          );
        })}

        <div className="adm-side-foot">
          <div className="adm-account">
            <span className="adm-account-initials" aria-hidden="true">
              {initials(user.name)}
            </span>
            <span className="adm-account-who">
              <b>{user.name}</b>
              <span>{user.email}</span>
            </span>
            <span className="adm-account-role">{user.role === "owner" ? "Owner" : "Staff"}</span>
            <button
              type="button"
              className="adm-account-out"
              onClick={() => {
                toast.info("Keluar dari panel.");
                void signOut();
              }}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-top">
          <div className="adm-frame adm-top-row">
          <button
            ref={burger}
            type="button"
            className="adm-burger"
            data-check="nav-toggle"
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? "Tutup navigasi" : "Buka navigasi"}
            onClick={() => (drawerOpen ? closeDrawer() : setOpen(true))}
          >
            {drawerOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
          <div className="adm-top-title">
            <h1>{page.title}</h1>
            {page.sub ? <p className="adm-top-sub">{page.sub}</p> : null}
          </div>
          {allowed && actions ? <div className="adm-top-actions">{actions}</div> : null}
          </div>
        </header>

        <main className="adm-body">
          {allowed ? (
            children
          ) : (
            <NoAccessState />
          )}
        </main>
      </div>

      <DiscardDialog
        open={leaveTo !== null}
        onCancel={() => setLeaveTo(null)}
        onDiscard={() => {
          const href = leaveTo;
          setLeaveTo(null);
          if (href) router.push(href);
        }}
      />
    </div>
  );
}
