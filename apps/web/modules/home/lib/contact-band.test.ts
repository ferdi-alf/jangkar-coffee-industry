import { describe, expect, it } from "vitest";

import { pickInstagram } from "./contact-band";

const entry = (platform: string, url: string) => ({ platform, url, label: null });

describe("pickInstagram", () => {
  it("menolak skema javascript:", () => {
    expect(pickInstagram([entry("instagram", "javascript:alert(1)")])).toBeNull();
  });

  it("menolak http://", () => {
    expect(pickInstagram([entry("instagram", "http://instagram.com/x")])).toBeNull();
  });

  it("memakai https://", () => {
    const ig = entry("instagram", "https://instagram.com/x");
    expect(pickInstagram([entry("tiktok", "https://tiktok.com/@x"), ig])).toBe(ig);
  });

  it("menolak url kosong", () => {
    expect(pickInstagram([entry("instagram", "  ")])).toBeNull();
  });

  it("memilih instagram https pertama", () => {
    const a = entry("instagram", "https://instagram.com/a");
    const b = entry("instagram", "https://instagram.com/b");
    expect(pickInstagram([entry("instagram", "http://x.com"), a, b])).toBe(a);
  });
});
