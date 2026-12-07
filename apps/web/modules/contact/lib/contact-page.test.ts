import { describe, expect, it } from "vitest";
import { directionsHref, faqItems, headActions, safeSocial, type FaqCopy } from "./contact-page";

const WA = "https://wa.me/628999993030";
const PHONE = "0899 999 3030";
const PHONE_HREF = "tel:+628999993030";
const MESSAGE = "Halo, saya ingin pesan grosir";

const copy: FaqCopy = {
  address: { q: "Di mana alamatnya?" },
  hours: { q: "Jam berapa buka?" },
  beans: { q: "Biji apa yang dijual?", a: "Robusta dan arabika." },
  wholesale: { q: "Bisa grosir?", a: "Bisa, hubungi kami." },
  delivery: { q: "Bisa dikirim?", a: "Bisa ke seluruh Indonesia." },
};

const outlet = {
  address: "Jln Siaran No 745B, Sako, Palembang",
  hours: "Buka Setiap Hari, 08.00 sampai 20.00" as string | null,
};

describe("headActions (V2)", () => {
  it("WhatsApp wa.me menjadi tombol utama dengan teks pesan, telepon menjadi kedua", () => {
    const r = headActions({ whatsapp: WA, phone: PHONE, phoneHref: PHONE_HREF }, MESSAGE);
    expect(r.primary?.kind).toBe("whatsapp");
    expect(r.primary?.href).toContain("text=");
    expect(decodeURIComponent(r.primary!.href.replace(/\+/g, " "))).toContain(MESSAGE);
    expect(r.phone).toEqual({ href: PHONE_HREF, label: PHONE });
  });

  it("tanpa WhatsApp, telepon menjadi tombol utama dan tombol kedua kosong", () => {
    const r = headActions({ whatsapp: "", phone: PHONE, phoneHref: PHONE_HREF }, MESSAGE);
    expect(r.primary).toEqual({ kind: "phone", href: PHONE_HREF, label: PHONE });
    expect(r.phone).toBeNull();
  });

  it("WhatsApp bukan alamat WhatsApp jatuh ke telepon", () => {
    const r = headActions({ whatsapp: "https://contoh.com", phone: PHONE, phoneHref: PHONE_HREF }, MESSAGE);
    expect(r.primary?.kind).toBe("phone");
    expect(r.primary?.href).toBe(PHONE_HREF);
    expect(r.phone).toBeNull();
  });

  it("tanpa keduanya, tidak ada tombol sama sekali", () => {
    const r = headActions({ whatsapp: "", phone: "", phoneHref: "" }, MESSAGE);
    expect(r.primary).toBeNull();
    expect(r.phone).toBeNull();
  });
});

describe("faqItems (V3)", () => {
  it("memberi lima pasangan berurutan dengan data hari ini", () => {
    const items = faqItems(copy, outlet);
    expect(items.map((i) => i.id)).toEqual(["address", "hours", "beans", "wholesale", "delivery"]);
    expect(items[0].a).toBe("Jln Siaran No 745B, Sako, Palembang");
  });

  it("jawaban jam tidak berawalan Buka atau Open dan tidak ada Buka Buka", () => {
    const id = faqItems(copy, outlet).find((i) => i.id === "hours")!;
    expect(id.a).not.toMatch(/^Buka/);
    expect(id.a).not.toContain("Buka Buka");
    expect(id.a).toBe("Setiap Hari, 08.00 sampai 20.00");

    const en = faqItems(copy, { ...outlet, hours: "Open Everyday, 07.00 to 20.00" }).find((i) => i.id === "hours")!;
    expect(en.a).not.toMatch(/^Open/);
    expect(en.a).toBe("Everyday, 07.00 to 20.00");
  });

  it("jam kosong membuang pasangan jam", () => {
    const items = faqItems(copy, { ...outlet, hours: null });
    expect(items.map((i) => i.id)).toEqual(["address", "beans", "wholesale", "delivery"]);
  });

  it("jawaban grosir kosong membuang pasangan grosir", () => {
    const items = faqItems({ ...copy, wholesale: { q: "Bisa grosir?", a: "" } }, outlet);
    expect(items.map((i) => i.id)).not.toContain("wholesale");
    expect(items).toHaveLength(4);
  });

  it("tidak mengubah masukan", () => {
    const before = JSON.stringify(copy);
    faqItems(copy, outlet);
    expect(JSON.stringify(copy)).toBe(before);
  });
});

describe("safeSocial (V3)", () => {
  it("membuang http, javascript, rusak, dan kosong; menjaga https dan urutan", () => {
    const input = [
      { platform: "a", url: "http://x" },
      { platform: "b", url: "javascript:alert(1)" },
      { platform: "c", url: "https://instagram.com/x" },
      { platform: "d", url: "" },
      { platform: "e", url: "bukan url" },
      { platform: "f", url: "https://facebook.com/y" },
    ];
    expect(safeSocial(input).map((s) => s.platform)).toEqual(["c", "f"]);
  });
});

describe("directionsHref", () => {
  const base = {
    mapsQuery: "Jangkar Coffee Industry, Jln Siaran No 745B, Sako, Palembang",
    address: "Jln Siaran No 745B, Sako, Palembang",
    lat: -2.9376,
    lng: 104.7754,
  };

  it("koordinat perkiraan memakai alamat teks, bukan koordinat", () => {
    const href = directionsHref({ ...base, coordsApproximate: true });
    expect(new URL(href).searchParams.get("query")).toBe(base.mapsQuery);
  });

  it("koordinat tepat memakai lat,lng", () => {
    const href = directionsHref({ ...base, coordsApproximate: false });
    expect(new URL(href).searchParams.get("query")).toBe("-2.9376,104.7754");
  });

  it("mapsQuery kosong jatuh ke alamat", () => {
    const href = directionsHref({ ...base, mapsQuery: " ", coordsApproximate: true });
    expect(new URL(href).searchParams.get("query")).toBe(base.address);
  });
});
