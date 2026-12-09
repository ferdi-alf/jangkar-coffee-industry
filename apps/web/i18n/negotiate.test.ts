import { describe, expect, it } from "vitest";

import { pickLocale } from "./negotiate";

describe("pickLocale", () => {
  it("memilih bahasa dengan q tertinggi", () => {
    expect(pickLocale("en-US,en;q=0.9")).toBe("en");
    expect(pickLocale("fr, en;q=0.5")).toBe("en");
    expect(pickLocale("id;q=0.3, en;q=0.8")).toBe("en");
  });

  it("jatuh ke id saat header kosong atau tak dikenal", () => {
    expect(pickLocale(null)).toBe("id");
    expect(pickLocale("")).toBe("id");
    expect(pickLocale("fr")).toBe("id");
  });

  it("membuang entri q=0 dan q yang bukan angka sah", () => {
    expect(pickLocale("en;q=0, id")).toBe("id");
    expect(pickLocale("en;q=abc")).toBe("id");
    expect(pickLocale("en;q=1.5")).toBe("id");
  });

  it("mencocokkan bahasa dasar tanpa peduli huruf besar", () => {
    expect(pickLocale("ID-id")).toBe("id");
    expect(pickLocale("EN-GB")).toBe("en");
  });

  it("stabil untuk q yang sama", () => {
    expect(pickLocale("en, id")).toBe("en");
    expect(pickLocale("id, en")).toBe("id");
  });
});
