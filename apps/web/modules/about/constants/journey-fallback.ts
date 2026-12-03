import type { JourneyEntry } from "@/modules/about/lib/journey";

// Salinan tonggak milik owner dari /timeline (ditulis 2026-09-26), menggantikan
// lima tonggak karangan yang lama. Dipakai hanya saat API mati ketika build.
export const JOURNEY_FALLBACK: Record<"id" | "en", JourneyEntry[]> = {
  id: [
    {
      id: "01f0dc79-57de-4057-bdf8-c7315945629a",
      year: 2023,
      yearEnd: null,
      sortOrder: 0,
      title: "Langkah Pertama",
      subtitle: "Roastery",
      description:
        "Berawal dari satu mesin sangrai kapasitas kecil di Palembang. Kami fokus memahami hubungan variabel suhu, aliran udara (airflow), dan waktu pengembangan biji (development time) untuk menemukan profil sangrai (roast profile) yang stabil. Pesanan awal tumbuh secara alami dari mulut ke mulut.\nProduk utama Kopi Bubuk Kemasan dan Biji Kopi Sangrai.",
    },
    {
      id: "16cf7db9-7d6a-4f1b-b795-17f039231caa",
      year: 2025,
      yearEnd: null,
      sortOrder: 1,
      title: "Gerai Fisik Pertama Buka",
      subtitle: "Jln Siaran, Sako, Palembang",
      description:
        "Membuka gerai fisik pertama di Jl. RA Abusamah, lalu kami berpindah ke Jl Siaran, Sako untuk tempat yang lebih baik. Kami mengunci standar rasio ekstraksi espresso, suhu air seduhan, dan kehalusan gilingan (grind size) harian agar setiap cangkir yang disajikan memiliki keseimbangan rasa (flavor balance) yang konsisten setiap harinya.",
    },
    {
      id: "fe096cc7-99fb-4e10-989b-d291e11a4e61",
      year: 2024,
      yearEnd: null,
      sortOrder: 2,
      title: "Armada Keliling Bergerak",
      subtitle: "Kopi Jangkar Keliling",
      description:
        "Sebagai pelopor Kopi Keliling PERTAMA di kota Palembang. Kami meluncurkan armada Kopi Jangkar Keliling untuk membawa kopi langsung ke titik-titik kumpul kota. Kami merancang sistem termo-stabilitas dan efisiensi kerja di atas armada bergerak agar kualitas rasa kopi di jalanan memiliki standar presisi yang sama dengan gerai fisik.",
    },
  ],
  en: [
    {
      id: "01f0dc79-57de-4057-bdf8-c7315945629a",
      year: 2023,
      yearEnd: null,
      sortOrder: 0,
      title: "The First Steps",
      subtitle: "Roastery",
      description:
        "Started with a single small-batch roaster in Sako. We focused heavily on understanding the relationship between heat variables, airflow, and development time to establish a stable roast profile. Early orders grew organically through word of mouth.",
    },
    {
      id: "16cf7db9-7d6a-4f1b-b795-17f039231caa",
      year: 2025,
      yearEnd: null,
      sortOrder: 1,
      title: "First Flagship Store Opening",
      subtitle: "Jln Siaran, Sako, Palembang",
      description:
        "Opened our first brick-and-mortar store on Jl. Siaran, Sako. We standardized daily espresso extraction ratios, brew temperatures, and grind sizes to guarantee that every cup delivered a perfectly balanced flavor profile day in and day out.",
    },
    {
      id: "fe096cc7-99fb-4e10-989b-d291e11a4e61",
      year: 2024,
      yearEnd: null,
      sortOrder: 2,
      title: "Launch of the Mobile Fleet",
      subtitle: "Kopi Jangkar Keliling",
      description:
        "Launched our Jangkar Keliling mobile units to bring specialty coffee directly to the city's gathering hubs. We engineered thermo-stability and efficient workflows within our mobile setups so street-level coffee meets the exact precision standards of our store.",
    },
  ],
};
