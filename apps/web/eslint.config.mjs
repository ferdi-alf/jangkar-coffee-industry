import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Kode vendor, kebijakan yang sama dengan `exclude` di tsconfig.json (CLAUDE.md, "Komponen vendor
    // berada di luar gerbang tipe"). Saat sebuah komponen diadopsi, pindahkan ke kode kita dan
    // perbaiki lint-nya per komponen; jangan buka seluruh folder.
    "components/lightswind/**",
    "components/reactbits/**",
    // Bawaan pemasangan lightswind, `@ts-nocheck`, tidak diimpor kode kita.
    "hooks/use-mobile.tsx",
    "hooks/use-toast.tsx",
    // Decoder Draco dari three.js, berkas pihak ketiga yang disalin apa adanya.
    "public/arah/draco/**",
  ]),
]);

export default eslintConfig;
