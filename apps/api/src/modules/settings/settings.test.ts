import { describe, expect, it } from "vitest";

import { SOCIAL_PLATFORMS } from "./settings.contract.js";
import { SocialInput, SocialPatch } from "./settings.schema.js";

/**
 * Validasi tautan sosial (F-02 T14, K16). Daftar platform harus sama persis dengan constraint
 * `site_social_link_platform_check` (migrasi 20261203_0200): platform yang lolos di sini tetapi
 * ditolak basis data akan menjadi galat 500, bukan pesan validasi.
 */
describe("SocialInput", () => {
  it("menerima halaman toko Shopee dan Tokopedia", () => {
    for (const platform of ["shopee", "tokopedia"] as const) {
      const parsed = SocialInput.safeParse({ platform, url: `https://${platform}.co.id/jangkar` });
      expect(parsed.success).toBe(true);
    }
  });

  it("tetap menerima delapan platform sosial lama", () => {
    for (const platform of ["instagram", "facebook", "tiktok", "x", "youtube", "threads", "linkedin", "whatsapp"]) {
      expect(SocialInput.safeParse({ platform, url: "https://example.com/jangkar" }).success).toBe(true);
    }
  });

  it("menolak platform tak dikenal dengan galat di medan platform", () => {
    const parsed = SocialInput.safeParse({ platform: "lazada", url: "https://lazada.co.id/jangkar" });
    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues[0]?.path).toEqual(["platform"]);
  });

  it("menolak URL toko tanpa https", () => {
    const parsed = SocialInput.safeParse({ platform: "shopee", url: "http://shopee.co.id/jangkar" });
    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues[0]?.message).toBe("url.insecure");
  });

  it("SocialPatch menerima perubahan platform ke toko", () => {
    expect(SocialPatch.safeParse({ platform: "tokopedia" }).success).toBe(true);
  });

  it("daftar platform sama dengan constraint basis data", () => {
    expect([...SOCIAL_PLATFORMS].sort()).toEqual(
      ["facebook", "instagram", "linkedin", "shopee", "threads", "tiktok", "tokopedia", "whatsapp", "x", "youtube"],
    );
  });
});
