import "./state-illustration.css";

/**
 * Ilustrasi keadaan panel (kosong, tanpa hasil, tanpa akses, galat, dan adegan per halaman).
 *
 * Asal: port dari workbench Ferdi, `engineering-workbench/packages/ui-react/src/states/illustrations.tsx` dan
 * `scenes.tsx` (milik Ferdi sendiri, dibaca saja; workbench tidak diubah). Bentuk SVG dan gerak sama; kelas
 * Tailwind diganti CSS biasa berawalan `adm-ill-` di `state-illustration.css`, yang diimpor berkas ini, jadi hanya
 * rute panel yang memuatnya dan situs publik tetap nol aturan `.adm-` (K28). Tercatat di
 * `docs/design/asset-manifest.md`.
 *
 * Warna dari variabel `--ill-*` yang dipetakan ke token panel; emas hanya sekali per ilustrasi. Gerak: naik sekali
 * saat muncul, kertas mengipas dan adegan terangkat saat blok keadaan (`.adm-state`) disorot atau memegang fokus;
 * mati di `prefers-reduced-motion`. Dekoratif: teks di sebelahnya yang membawa makna.
 */
export type StateIllustrationKind =
  | "empty"
  | "search"
  | "locked"
  | "error"
  | "cart"
  | "chart"
  | "clipboard"
  | "calendar"
  | "users"
  | "inbox"
  | "upload";

type FolderKind = "empty" | "search" | "locked" | "error";
type SceneKind = Exclude<StateIllustrationKind, FolderKind>;

const FOLDER: FolderKind[] = ["empty", "search", "locked", "error"];

function Paper({ torn }: { torn: boolean }) {
  return (
    <span className="adm-ill-paper" data-torn={torn}>
      <span className="adm-ill-paper-head" />
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className="adm-ill-paper-line">
          <span />
          <span />
        </span>
      ))}
    </span>
  );
}

function Glyph({ kind }: { kind: FolderKind }) {
  if (kind === "search") {
    return (
      <svg viewBox="0 0 40 40" width="40" height="40" fill="none" strokeWidth={3} strokeLinecap="round">
        <circle cx="17" cy="17" r="10" className="adm-ill-s-primary" />
        <path d="M25 25l8 8" className="adm-ill-s-primary" />
        <path d="M13 17h8" className="adm-ill-s-muted" />
      </svg>
    );
  }
  if (kind === "locked") {
    return (
      <svg viewBox="0 0 40 40" width="40" height="40" fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 18v-4a7 7 0 0 1 14 0v4" className="adm-ill-s-muted" />
        <rect x="9" y="18" width="22" height="15" rx="4" className="adm-ill-f-page adm-ill-s-muted" />
        <path d="M20 24v3" className="adm-ill-s-primary" />
      </svg>
    );
  }
  if (kind === "error") {
    return (
      <svg viewBox="0 0 40 40" width="40" height="40" fill="none" strokeWidth={3} strokeLinecap="round">
        <circle cx="20" cy="20" r="13" className="adm-ill-s-danger" />
        <path d="M20 13v8" className="adm-ill-s-danger" />
        <path d="M20 27v.5" className="adm-ill-s-danger" />
      </svg>
    );
  }
  /* Kosong: wajah tenang, dua titik dan satu garis. */
  return (
    <svg viewBox="0 0 40 24" width="40" height="24" fill="none" strokeLinecap="round">
      <circle cx="10" cy="7" r="3" className="adm-ill-f-muted" />
      <circle cx="30" cy="7" r="3" className="adm-ill-f-muted" />
      <path d="M15 18h10" strokeWidth={3} className="adm-ill-s-muted" />
    </svg>
  );
}

function Folder({ kind }: { kind: FolderKind }) {
  return (
    <span aria-hidden="true" className="adm-ill" data-illustration={kind}>
      <svg viewBox="0 0 160 112" className="adm-ill-back" fill="none">
        <path
          d="M10 104V18a8 8 0 0 1 8-8h36a8 8 0 0 1 6.5 3.4l5 7.2A8 8 0 0 0 72 24h70a8 8 0 0 1 8 8v72Z"
          strokeWidth={1.5}
          className="adm-ill-f-back adm-ill-s-line"
        />
      </svg>
      <span className="adm-ill-papers">
        {[0, 1, 2].map((index) => (
          <span key={index} className="adm-ill-fan" data-i={index}>
            <span className="adm-ill-peek" style={{ animationDelay: `${150 + index * 90}ms` }}>
              <Paper torn={kind === "error" && index === 1} />
            </span>
          </span>
        ))}
      </span>
      <span className="adm-ill-flap">
        <svg viewBox="0 0 176 78" preserveAspectRatio="none" fill="none">
          <path
            d="M3 10a8 8 0 0 1 8-8h154a8 8 0 0 1 7.9 9.4l-10.4 58A8 8 0 0 1 154.6 76H21.4a8 8 0 0 1-7.9-6.6L3.1 11.4"
            strokeWidth={1.5}
            className="adm-ill-f-front adm-ill-s-line"
          />
        </svg>
        <span className="adm-ill-glyph">
          <Glyph kind={kind} />
        </span>
      </span>
    </span>
  );
}

const PAGE = "adm-ill-f-page adm-ill-s-line";
const LINE = "adm-ill-s-line";

const SCENES: Record<SceneKind, React.ReactNode> = {
  cart: (
    <>
      <rect x="72" y="40" width="18" height="18" rx="3" className="adm-ill-f-primary" />
      <rect x="93" y="34" width="16" height="24" rx="3" className="adm-ill-f-secondary" />
      <rect x="112" y="44" width="14" height="14" rx="3" className="adm-ill-f-accent" />
      <path d="M44 34h11l7 18" className={LINE} />
      <path d="M62 52h76l-9 34H71Z" className={PAGE} />
      <path d="M78 64v12M92 64v12M106 64v12M120 64v12" className={LINE} />
      <circle cx="78" cy="98" r="6" className={PAGE} />
      <circle cx="122" cy="98" r="6" className={PAGE} />
    </>
  ),
  chart: (
    <>
      <rect x="46" y="26" width="84" height="72" rx="10" className={PAGE} />
      <path d="M58 84h60" className={LINE} />
      <rect x="62" y="62" width="10" height="22" rx="2" className="adm-ill-f-secondary" />
      <rect x="78" y="50" width="10" height="34" rx="2" className="adm-ill-f-primary" />
      <rect x="94" y="58" width="10" height="26" rx="2" className="adm-ill-f-accent" />
      <rect x="110" y="44" width="10" height="40" rx="2" className="adm-ill-f-secondary" />
      <path d="M58 38h22" strokeWidth="4" className="adm-ill-s-back" />
    </>
  ),
  clipboard: (
    <>
      <rect x="56" y="22" width="64" height="82" rx="9" className={PAGE} />
      <rect x="74" y="16" width="28" height="12" rx="4" className="adm-ill-f-primary" />
      {[44, 60, 76].map((y, index) => (
        <g key={y}>
          <rect x="66" y={y} width="10" height="10" rx="3" className={index === 2 ? PAGE : "adm-ill-f-accent"} />
          {index < 2 ? <path d={`M68.5 ${y + 5}l2 2 3.5-4`} strokeWidth="1.8" className="adm-ill-s-page" /> : null}
          <path d={`M82 ${y + 5}h${index === 1 ? 20 : 28}`} strokeWidth="4" className="adm-ill-s-back" />
        </g>
      ))}
    </>
  ),
  users: (
    <>
      <circle cx="106" cy="46" r="12" className="adm-ill-f-secondary" />
      <path d="M84 92c2-16 12-24 22-24s20 8 22 24Z" className="adm-ill-f-back adm-ill-s-line" />
      <circle cx="78" cy="52" r="14" className="adm-ill-f-primary" />
      <path d="M50 100c2-19 15-28 28-28s26 9 28 28Z" className={PAGE} />
      <circle cx="126" cy="34" r="5" className="adm-ill-f-accent" />
    </>
  ),
  inbox: (
    <>
      <rect x="64" y="22" width="48" height="36" rx="5" className={PAGE} />
      <path d="M64 26l24 16 24-16" className={LINE} />
      <circle cx="104" cy="28" r="5" className="adm-ill-f-primary" />
      <path d="M42 72l14-26h64l14 26v26H42Z" className={PAGE} />
      <path d="M42 72h26l6 10h28l6-10h26" className="adm-ill-f-back adm-ill-s-line" />
    </>
  ),
  calendar: (
    <>
      <rect x="46" y="28" width="84" height="72" rx="10" className={PAGE} />
      <path d="M46 38a10 10 0 0 1 10-10h64a10 10 0 0 1 10 10v8H46Z" className="adm-ill-f-primary" />
      <path d="M66 22v12M110 22v12" strokeWidth="4" className={LINE} />
      {[0, 1, 2, 3].flatMap((col) =>
        [0, 1, 2].map((row) => (
          <rect
            key={`${col}-${row}`}
            x={58 + col * 16}
            y={54 + row * 13}
            width="10"
            height="8"
            rx="2"
            className={col === 2 && row === 1 ? "adm-ill-f-accent" : "adm-ill-f-back"}
          />
        )),
      )}
    </>
  ),
  upload: (
    <>
      <path d="M60 78a18 18 0 0 1 4-35 24 24 0 0 1 46-4 18 18 0 0 1 6 39Z" className={PAGE} />
      <path d="M88 96V58M76 70l12-12 12 12" strokeWidth="5" className="adm-ill-s-primary" />
      <path d="M70 102h36" strokeWidth="4" className="adm-ill-s-back" />
    </>
  ),
};

function Scene({ kind }: { kind: SceneKind }) {
  return (
    <span aria-hidden="true" className="adm-ill" data-illustration={kind}>
      <svg viewBox="0 0 176 128" className="adm-ill-fill" fill="none">
        <ellipse cx="88" cy="118" rx="54" ry="5" className="adm-ill-f-shadow" />
        <rect x="30" y="10" width="116" height="100" rx="30" className="adm-ill-f-back" />
      </svg>
      <span className="adm-ill-lift">
        <span className="adm-ill-peek adm-ill-fill" style={{ animationDelay: "150ms" }}>
          <svg viewBox="0 0 176 128" className="adm-ill-fill" fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            {SCENES[kind]}
          </svg>
        </span>
      </span>
    </span>
  );
}

export function StateIllustration({ kind = "empty" }: { kind?: StateIllustrationKind }) {
  return (FOLDER as string[]).includes(kind) ? <Folder kind={kind as FolderKind} /> : <Scene kind={kind as SceneKind} />;
}
