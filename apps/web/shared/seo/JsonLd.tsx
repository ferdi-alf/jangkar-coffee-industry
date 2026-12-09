// Komponen server: tidak ada JS klien. Menulis satu <script type="application/ld+json">.

const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);
const BS = String.fromCharCode(0x5c);

/** Ganti karakter yang bisa menutup tag script atau memutus string JS. */
const ESCAPES: Record<string, string> = {
  "<": BS + "u003c",
  ">": BS + "u003e",
  "&": BS + "u0026",
  [LS]: BS + "u2028",
  [PS]: BS + "u2029",
};

const BERBAHAYA = new RegExp("[<>&" + LS + PS + "]", "g");

export function serializeJsonLd(graph: unknown): string {
  return JSON.stringify(graph).replace(BERBAHAYA, (ch) => ESCAPES[ch]);
}

/** Benar hanya bila graf punya `@graph` berisi minimal satu simpul. */
export function hasNodes(graph: unknown): boolean {
  if (typeof graph !== "object" || graph === null) return false;
  const nodes = (graph as { "@graph"?: unknown })["@graph"];
  return Array.isArray(nodes) && nodes.length > 0;
}

export function JsonLd({ graph }: { graph: unknown }) {
  if (!hasNodes(graph)) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(graph) }}
    />
  );
}
