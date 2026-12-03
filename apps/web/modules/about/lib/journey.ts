// Fungsi murni untuk perjalanan (tonggak timeline) di halaman Tentang.
// Tanpa fetch, tanpa React, tanpa server-only, jadi teruji langsung.

export interface JourneyEntry {
  id: string;
  year: number;
  yearEnd: number | null;
  sortOrder: number;
  title: string;
  subtitle: string | null;
  description: string | null;
}

// Salinan baru, tidak mengubah array asal.
// "year": tahun naik, seri menurut sortOrder. "owner": sortOrder saja.
export function orderJourney(entries: JourneyEntry[], mode: "year" | "owner"): JourneyEntry[] {
  return [...entries].sort((x, y) =>
    mode === "year" ? x.year - y.year || x.sortOrder - y.sortOrder : x.sortOrder - y.sortOrder,
  );
}

// yearEnd kosong berarti satu tahun, bukan "sampai sekarang".
export function yearLabel(entry: JourneyEntry, show = true, rangeWord = "sampai"): string | null {
  if (!show) return null;
  if (entry.yearEnd === null || entry.yearEnd <= entry.year) return String(entry.year);
  return `${entry.year} ${rangeWord} ${entry.yearEnd}`;
}

const blankToNull = (value: string | null): string | null => {
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

// Teks kosong atau spasi saja menjadi null; baris baru di dalam teks dipertahankan.
export function cleanEntry(entry: JourneyEntry): JourneyEntry {
  return {
    ...entry,
    subtitle: blankToNull(entry.subtitle),
    description: blankToNull(entry.description),
  };
}
