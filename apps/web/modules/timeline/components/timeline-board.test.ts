import { describe, expect, it } from "vitest";

import type { TimelineEntry } from "../contracts/timeline";

import { sortTimeline, yearLabel } from "./TimelineBoard";

const entry = (
  id: string,
  year: number,
  yearEnd: number | null,
  sortOrder = 0,
) =>
  ({
    id,
    year,
    yearEnd,
    sortOrder,
    status: "published",
    title: id,
    subtitle: null,
    description: null,
  }) as TimelineEntry;

describe("timeline (K20, V20)", () => {
  it("tahun tunggal tanpa 'sampai kini', rentang dengan kata", () => {
    expect(yearLabel(entry("a", 2024, null))).toBe("2024");
    expect(yearLabel(entry("a", 2024, 2024))).toBe("2024");
    expect(yearLabel(entry("a", 2023, 2025))).toBe("2023 sampai 2025");
  });

  it("urut tahun dari urutan owner 2023, 2025, 2024", () => {
    const sorted = sortTimeline([
      entry("a", 2023, null, 0),
      entry("b", 2025, null, 1),
      entry("c", 2024, null, 2),
    ]);
    expect(sorted.map((e) => e.year)).toEqual([2023, 2024, 2025]);
  });
});
