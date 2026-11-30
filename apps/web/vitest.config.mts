import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

/**
 * Uji unit untuk logika murni di apps/web (konfigurasi menu, pemformat, pengurai). Halaman dan
 * alur pengguna diuji Playwright terhadap app yang berjalan, bukan di sini.
 */
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**", "components/lightswind/**", "components/reactbits/**"],
  },
});
