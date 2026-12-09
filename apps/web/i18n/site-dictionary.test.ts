import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { Locale } from "./config";
import idDictionary from "./dictionaries/id";
import enDictionary from "./dictionaries/en";
import { getSiteDictionary } from "./site-dictionary";

function stubApi(data: Record<string, string>) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => ({ success: true, data }) })),
  );
}

async function home(locale: Locale, data: Record<string, string>) {
  stubApi(data);
  const dict = await getSiteDictionary(locale);
  return dict.home;
}

describe("getSiteDictionary", () => {
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("menimpa teks dangkal dan teks bersarang dengan nilai dari basis data", async () => {
    const result = await home("id", {
      "home.hero.lede": "Lede baru dari panel",
    });

    expect(result.hero.lede).toBe("Lede baru dari panel");
  });

  it("memecah medan daftar per baris, memangkas spasi, dan membuang baris kosong", async () => {
    const result = await home("id", {
      "home.products.arabika": "A\nB\n\nC ",
      "home.products.robusta": "Pagar Alam\nKerinci",
    });

    expect(result.products.arabika).toEqual(["A", "B", "C"]);
    expect(result.products.robusta).toEqual(["Pagar Alam", "Kerinci"]);
  });

  it("mengabaikan jalur yang tidak ada di kamus dan tidak membuatnya", async () => {
    stubApi({
      "home.hero.unknown": "x",
      "home.nope.deep": "y",
      "nothing.at.all": "z",
    });
    const dict = (await getSiteDictionary("id")) as unknown as Record<string, Record<string, unknown>>;

    expect(dict.home).toBeDefined();
    expect(dict.home?.hero).not.toHaveProperty("unknown");
    expect(dict.home).not.toHaveProperty("nope");
    expect(dict).not.toHaveProperty("nothing");
  });

  it("tidak menghancurkan cabang objek ketika jalur berhenti di sebuah objek", async () => {
    const result = await home("id", { "home.hero.facts": "teks salah tempat" });

    expect(result.hero.facts).toEqual(idDictionary.home.hero.facts);
  });

  it("memakai teks kamus ketika nilai dari basis data kosong atau hanya spasi", async () => {
    const result = await home("id", { "home.hero.strong": "  ", "home.hero.light": "" });

    expect(result.hero.strong).toBe(idDictionary.home.hero.strong);
    expect(result.hero.light).toBe(idDictionary.home.hero.light);
  });

  it("tidak membocorkan timpaan ke permintaan berikutnya maupun ke locale lain", async () => {
    const first = await home("id", { "home.hero.lede": "Timpaan satu permintaan" });
    expect(first.hero.lede).toBe("Timpaan satu permintaan");

    const second = await home("id", {});
    expect(second.hero.lede).toBe(idDictionary.home.hero.lede);

    const english = await home("en", {});
    expect(english.hero.lede).toBe(enDictionary.home.hero.lede);

    expect(idDictionary.home.hero.lede).not.toBe("Timpaan satu permintaan");
  });

  it("menimpa kunci halaman Produk dan menjatuhkan medan kosong ke kamus", async () => {
    stubApi({
      "products.head.lede": "Lede produk dari panel",
      "products.buy.wholesale.cta": "",
    });
    const dict = await getSiteDictionary("en");

    expect(dict.products.head.lede).toBe("Lede produk dari panel");
    expect(dict.products.buy.wholesale.cta).toBe(enDictionary.products.buy.wholesale.cta);
    expect(dict.products.beans.arabikaLabel).toBe("Arabica");
  });

  it("menimpa kunci halaman Menu, memecah catatan per baris, dan menjatuhkan medan kosong", async () => {
    stubApi({
      "menus.outlet.lede": "Lede menu dari panel",
      "menus.outlet.notes": "Gratis extra shot\nUpgrade ke Oatside +4k",
      "menus.keliling.schedule.body": "",
    });
    const dict = await getSiteDictionary("id");

    expect(dict.menus.outlet.lede).toBe("Lede menu dari panel");
    expect(dict.menus.outlet.notes).toEqual(["Gratis extra shot", "Upgrade ke Oatside +4k"]);
    expect(dict.menus.keliling.schedule.body).toBe(idDictionary.menus.keliling.schedule.body);
  });

  it("menimpa kunci halaman Tentang, termasuk proses yang dipindah dari beranda", async () => {
    stubApi({
      "company.head.lede": "Lede tentang dari panel",
      "company.process.steps.drum.body": "Isi drum baru",
      "company.craft.body": "Paragraf satu.\n\nParagraf dua.",
      "company.chain.grosir.cta": "",
      "home.process.strong": "jalur lama",
    });
    const dict = await getSiteDictionary("id");

    expect(dict.company.head.lede).toBe("Lede tentang dari panel");
    expect(dict.company.process.steps.drum.body).toBe("Isi drum baru");
    expect(dict.company.process.steps.drum.title).toBe(idDictionary.company.process.steps.drum.title);
    // Medan longtext tetap string berparagraf, tidak dipecah jadi daftar.
    expect(dict.company.craft.body).toBe("Paragraf satu.\n\nParagraf dua.");
    expect(dict.company.chain.grosir.cta).toBe(idDictionary.company.chain.grosir.cta);
    expect(dict.home).not.toHaveProperty("process");
  });

  it("menimpa kunci halaman Kontak, termasuk form yang dipindah dari seksi lama", async () => {
    stubApi({
      "contacts.head.lede": "Lede kontak dari panel",
      "contacts.form.submit": "Kirim sekarang",
      "contacts.faq.wholesale.a": "",
      "contacts.visit.mapPending": "Titik perkiraan",
      "contact.form.submit": "jalur lama",
    });
    const dict = await getSiteDictionary("id");

    expect(dict.contacts.head.lede).toBe("Lede kontak dari panel");
    expect(dict.contacts.form.submit).toBe("Kirim sekarang");
    expect(dict.contacts.faq.wholesale.a).toBe(idDictionary.contacts.faq.wholesale.a);
    expect(dict.contacts.visit.mapPending).toBe("Titik perkiraan");
    // Seksi lama `contact` sudah dihapus dari basis data dan kamus (hari rilis); jalurnya tidak boleh dibuat ulang.
    expect(dict).not.toHaveProperty("contact");
  });

  it("memakai kamus statis dan mencatat peringatan ketika fetch ditolak", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("jaringan mati"); }));

    const dict = await getSiteDictionary("id");

    expect(dict.home.hero.lede).toBe(idDictionary.home.hero.lede);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain("[content]");
  });

  it("memakai kamus statis dan mencatat peringatan ketika respons tidak ok", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) })));

    const dict = await getSiteDictionary("en");

    expect(dict.home.hero.lede).toBe(enDictionary.home.hero.lede);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain("[content]");
  });
});
