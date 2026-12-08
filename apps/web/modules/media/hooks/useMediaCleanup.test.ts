import { describe, expect, it, vi } from "vitest";

import { createMediaCleanup, isStorageUrl } from "./useMediaCleanup";

const S = (name: string) =>
  `https://x.supabase.co/storage/v1/object/public/public-media/${name}.webp`;

function setup() {
  const remove = vi.fn(async (url: string) => ({ deleted: Boolean(url) }));
  return { remove, cleanup: createMediaCleanup(remove) };
}

describe("useMediaCleanup (K21, V21)", () => {
  it("hanya URL storage", () => {
    expect(isStorageUrl(S("a"))).toBe(true);
    expect(isStorageUrl("/roastery/kopi.webp")).toBe(false);
    expect(isStorageUrl(null)).toBe(false);
  });

  it("tutup tanpa simpan: DELETE hanya unggahan sesi, berkas lama tetap", async () => {
    const { remove, cleanup } = setup();
    cleanup.track(S("lama"), S("baru1"));
    cleanup.track(S("baru1"), S("baru2"));
    await cleanup.discard();
    expect(remove.mock.calls.map((c) => c[0]).sort()).toEqual([
      S("baru1"),
      S("baru2"),
    ]);
  });

  it("simpan berhasil: DELETE berkas lama dan unggahan yang tidak dipakai", async () => {
    const { remove, cleanup } = setup();
    cleanup.track(S("lama"), S("baru1"));
    cleanup.track(S("baru1"), S("baru2"));
    await cleanup.commit([S("baru2")]);
    expect(remove.mock.calls.map((c) => c[0]).sort()).toEqual([
      S("baru1"),
      S("lama"),
    ]);
  });

  it("simpan gagal (commit tidak dipanggil): tidak ada DELETE", () => {
    const { remove, cleanup } = setup();
    cleanup.track(S("lama"), S("baru"));
    expect(remove).not.toHaveBeenCalled();
  });

  it("mengosongkan gambar lalu simpan: berkas lama dihapus; jalur statis tidak pernah", async () => {
    const { remove, cleanup } = setup();
    cleanup.track(S("lama"), null);
    cleanup.track("/roastery/kopi.webp", null);
    await cleanup.commit([null]);
    expect(remove.mock.calls.map((c) => c[0])).toEqual([S("lama")]);
  });

  it("DELETE yang gagal ditelan, sesudahnya bersih", async () => {
    const remove = vi.fn(async () => {
      throw new Error("503");
    });
    const cleanup = createMediaCleanup(remove);
    cleanup.track(null, S("baru"));
    await expect(cleanup.discard()).resolves.toBeUndefined();
    await cleanup.discard();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
