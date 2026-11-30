import type { Metadata, Viewport } from "next";
import { Archivo, Bricolage_Grotesque, Geist } from "next/font/google";

/**
 * Layout akar SLICE ARAH DESAIN tahap 5, sementara sampai Ferdi memilih.
 *
 * Group ketiga di samping `(site)` dan `(admin)`, dengan `<html>` sendiri, supaya kedua arah tidak
 * menyentuh situs yang berjalan. Setelah gate, arah yang kalah dihapus dan yang terpilih dilipat ke
 * situs dan panel (tahap 6), lalu group ini hilang.
 *
 * Font lewat next/font (self-host), tanpa serif, dua keluarga per arah: Archivo (display A) atau
 * Bricolage Grotesque (display B), ditambah Geist untuk body dan label kecil keduanya.
 */
const body = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const displayA = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display-a", display: "swap" });
const displayB = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--font-display-b", display: "swap" });

export const metadata: Metadata = {
  title: "Arah desain · Jangkar Coffee Industry",
  robots: { index: false, follow: false },
  icons: { icon: "/icon.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function ArahLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${body.variable} ${displayA.variable} ${displayB.variable}`}>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
