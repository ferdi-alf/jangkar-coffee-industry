import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getJourney } from "./get-journey";

const entry = {
  id: "a",
  year: 2020,
  yearEnd: null,
  sortOrder: 0,
  title: "Judul",
  subtitle: "   ",
  description: "Isi",
};

let warn: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const respond = (body: unknown, ok = true, status = 200) =>
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok, status, json: async () => body }));

describe("getJourney", () => {
  it("API mati: cadangan tiga tonggak per bahasa dan peringatan", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("mati")));
    for (const locale of ["id", "en"] as const) {
      expect(await getJourney(locale)).toHaveLength(3);
    }
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[tentang]"), "mati");
  });

  it("status bukan ok: cadangan", async () => {
    respond({}, false, 500);
    const result = await getJourney("id");
    expect(result).toHaveLength(3);
    expect(result[0].title).toBe("Langkah Pertama");
    expect(warn).toHaveBeenCalled();
  });

  it("success false: cadangan", async () => {
    respond({ success: false, data: [] });
    expect(await getJourney("en")).toHaveLength(3);
  });

  it("daftar kosong: [] tanpa cadangan dan tanpa peringatan", async () => {
    respond({ success: true, data: [] });
    expect(await getJourney("id")).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
  });

  it("daftar berisi: dibersihkan, subtitle kosong jadi null", async () => {
    respond({ success: true, data: [entry] });
    const [result] = await getJourney("id");
    expect(result.subtitle).toBeNull();
    expect(result.description).toBe("Isi");
  });
});
