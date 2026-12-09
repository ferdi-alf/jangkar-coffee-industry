import { describe, expect, it } from "vitest";
import { hasNodes, serializeJsonLd } from "./JsonLd";

const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);

describe("serializeJsonLd (V5)", () => {
  const teks = "</script><script>alert(1)</script> <!-- a & b > c " + LS + " " + PS + " akhir";
  const graf = { "@context": "https://schema.org", "@graph": [{ "@type": "Thing", name: teks }] };

  it("tidak menyisakan karakter berbahaya mentah", () => {
    const keluaran = serializeJsonLd(graf);
    expect(keluaran).not.toContain("<");
    expect(keluaran).not.toContain(">");
    expect(keluaran).not.toContain("&");
    expect(keluaran).not.toContain(LS);
    expect(keluaran).not.toContain(PS);
  });

  it("dapat diurai kembali ke teks asli persis", () => {
    const hasil = JSON.parse(serializeJsonLd(graf));
    expect(hasil["@graph"][0].name).toBe(teks);
  });
});

describe("hasNodes", () => {
  it("false untuk null, tanpa @graph, atau @graph kosong", () => {
    expect(hasNodes(null)).toBe(false);
    expect(hasNodes({})).toBe(false);
    expect(hasNodes({ "@graph": [] })).toBe(false);
  });
  it("true bila @graph berisi simpul", () => {
    expect(hasNodes({ "@graph": [{ "@type": "Thing" }] })).toBe(true);
  });
});
