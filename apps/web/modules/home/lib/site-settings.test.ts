import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { splitStores } from "./site-settings";

describe("splitStores", () => {
  it("memisah toko dari sosial, toko berurutan Shopee lalu Tokopedia", () => {
    const { social, stores } = splitStores([
      { platform: "tokopedia", url: "https://www.tokopedia.com/jangkar", label: null },
      { platform: "instagram", url: "https://instagram.com/jangkar", label: "@jangkar" },
      { platform: "shopee", url: "https://shopee.co.id/jangkar", label: null },
    ]);

    expect(social.map((s) => s.platform)).toEqual(["instagram"]);
    expect(stores.map((s) => s.platform)).toEqual(["shopee", "tokopedia"]);
  });

  it("membuang toko yang bukan https dan tidak memasukkannya ke sosial", () => {
    const { social, stores } = splitStores([
      { platform: "shopee", url: "http://shopee.co.id/jangkar", label: null },
    ]);

    expect(stores).toEqual([]);
    expect(social).toEqual([]);
  });
});
