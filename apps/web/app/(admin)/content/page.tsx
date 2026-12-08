"use client";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { ContentEditor } from "@/modules/content/components/ContentEditor";

/**
 * Isi situs (F-20): teks dua bahasa yang dibaca situs publik lewat `site-dictionary.ts`. Hanya owner
 * (`site-content.manage`); pagar sesungguhnya di router Express.
 */
export default function ContentPage() {
  return (
    <AdminShell permission="site-content.manage">
      <ContentEditor />
    </AdminShell>
  );
}
