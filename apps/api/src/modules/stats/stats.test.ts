import { describe, expect, it } from "vitest";

import { contentTranslation, timelineTranslation } from "./stats.repository.js";

describe("kesiapan English isi situs dan timeline (K29, V29)", () => {
  it("medan image tidak dihitung; nilai kosong atau spasi bukan terisi", () => {
    const r = contentTranslation([
      { kind: "text", page_content_translation: [{ locale: "id", value: "Halo" }, { locale: "en", value: "Hello" }] },
      { kind: "longtext", page_content_translation: [{ locale: "id", value: "Isi" }, { locale: "en", value: "  " }] },
      { kind: "list", page_content_translation: [{ locale: "id", value: "a\nb" }] },
      { kind: "image", page_content_translation: [{ locale: "id", value: "/x.webp" }, { locale: "en", value: "" }] },
    ]);
    expect(r).toEqual({ entity: "page_content", total: 3, id: 3, en: 1 });
  });

  it("tonggak berjudul per bahasa", () => {
    const r = timelineTranslation([
      { timeline_entry_translation: [{ locale: "id", title: "Langkah" }, { locale: "en", title: "Steps" }] },
      { timeline_entry_translation: [{ locale: "id", title: "Armada" }] },
      { timeline_entry_translation: null },
    ]);
    expect(r).toEqual({ entity: "timeline_entry", total: 3, id: 2, en: 1 });
  });
});
