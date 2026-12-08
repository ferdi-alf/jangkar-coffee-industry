import { describe, expect, it } from "vitest";
import { ApiError } from "@/shared/lib/api-client";
import { countByLocale, errorSentence, fieldErrors, localeOfField } from "@/shared/lib/form-errors";

const SERVER_TEXT = "raw server text title.required";
const validation = (details: { field: string; message: string }[]) =>
  new ApiError(422, "VALIDATION_ERROR", SERVER_TEXT, details);
const MAP = { "title.required": "Judul wajib diisi." };

describe("fieldErrors", () => {
  it("memetakan kode ke kalimat dan menghitung per bahasa", () => {
    const err = validation([
      { field: "titleEn", message: "title.required" },
      { field: "nameId", message: "title.required" },
    ]);
    const out = fieldErrors(err, MAP);
    expect(out).toEqual([
      { field: "titleEn", message: "Judul wajib diisi." },
      { field: "nameId", message: "Judul wajib diisi." },
    ]);
    expect(countByLocale(out)).toEqual({ id: 1, en: 1 });
  });

  it("membaca jalur zod bertitik", () => {
    const out = fieldErrors(validation([{ field: "translations.en.title", message: "title.required" }]), MAP);
    expect(countByLocale(out)).toEqual({ id: 0, en: 1 });
  });

  it("memakai kalimat umum untuk kode yang tidak ada di peta", () => {
    const out = fieldErrors(validation([{ field: "year", message: "kode.aneh" }]), MAP);
    expect(out).toEqual([{ field: "year", message: "Isian ini belum benar." }]);
    expect(out[0].message).not.toContain("kode.aneh");
  });

  it("kosong untuk galat selain 422", () => {
    expect(fieldErrors(new ApiError(409, "CONFLICT", "x"), MAP)).toEqual([]);
    expect(fieldErrors(new TypeError("x"), MAP)).toEqual([]);
  });
});

describe("errorSentence", () => {
  const cases: [number, string, string][] = [
    [403, "FORBIDDEN", "Peran Anda tidak berwenang melakukan ini."],
    [409, "CONFLICT", "Data bentrok dengan data lain atau sedang dipakai, jadi tidak bisa diproses."],
    [429, "RATE_LIMITED", "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi."],
    [503, "NOT_CONFIGURED", "Server belum siap dipakai untuk ini. Hubungi pengelola situs."],
    [502, "STORAGE_ERROR", "Penyimpanan berkas gagal. Coba lagi sebentar lagi."],
    [404, "NOT_FOUND", "Data ini sudah tidak ada, mungkin sudah dihapus. Muat ulang halaman."],
    [401, "UNAUTHENTICATED", "Sesi Anda berakhir. Silakan masuk lagi."],
    [422, "VALIDATION_ERROR", "Ada isian yang belum benar."],
  ];
  it.each(cases)("status %i %s", (status, code, sentence) => {
    expect(errorSentence(new ApiError(status, code, SERVER_TEXT))).toBe(sentence);
  });

  it("kode tak dikenal memakai fallback atau kalimat bawaan", () => {
    expect(errorSentence(new ApiError(400, "ANEH", SERVER_TEXT))).toBe("Gagal menyimpan. Coba lagi.");
    expect(errorSentence(new ApiError(400, "ANEH", SERVER_TEXT), "Gagal menghapus.")).toBe("Gagal menghapus.");
  });

  it("5xx tanpa kode dikenal berarti server bermasalah", () => {
    expect(errorSentence(new ApiError(500, "INTERNAL", SERVER_TEXT))).toBe(
      "Server sedang bermasalah. Coba lagi sebentar lagi.",
    );
  });

  it("TypeError berarti koneksi terputus", () => {
    expect(errorSentence(new TypeError("Failed to fetch"))).toBe(
      "Koneksi terputus. Periksa internet Anda lalu coba lagi.",
    );
  });

  it("codes menimpa kalimat bawaan", () => {
    expect(errorSentence(new ApiError(409, "CONFLICT", "x"), undefined, { CONFLICT: "Pengguna terakhir tidak bisa dihapus." })).toBe(
      "Pengguna terakhir tidak bisa dihapus.",
    );
  });

  it("tidak pernah sama dengan pesan server", () => {
    const all = [
      ...cases.map(([s, c]) => new ApiError(s, c, SERVER_TEXT)),
      new ApiError(400, "ANEH", SERVER_TEXT),
      new ApiError(500, "INTERNAL", SERVER_TEXT),
    ];
    for (const e of all) expect(errorSentence(e)).not.toBe(e.message);
    expect(errorSentence(new ApiError(400, "ANEH", SERVER_TEXT), SERVER_TEXT)).toBe(SERVER_TEXT); // fallback dari pemanggil dihormati
  });
});

describe("localeOfField", () => {
  it("membaca akhiran dan segmen", () => {
    expect(localeOfField("titleEn")).toBe("en");
    expect(localeOfField("nameId")).toBe("id");
    expect(localeOfField("translations.en.title")).toBe("en");
    expect(localeOfField("title.id")).toBe("id");
    expect(localeOfField("year")).toBeNull();
    expect(localeOfField("id")).toBe("id");
    expect(localeOfField("slug")).toBeNull();
  });
});
