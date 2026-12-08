"use client";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { SeoForm } from "@/modules/settings/components/SeoForm";

/** SEO (F-21): hanya owner (`seo.manage`). */
export default function SeoPage() {
  return (
    <AdminShell width="form" permission="seo.manage">
      <SeoForm />
    </AdminShell>
  );
}
