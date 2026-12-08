"use client";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { ContactSettings } from "@/modules/settings/components/ContactSettings";

/** Kontak dan sosial (F-22): hanya owner (`site-contact.manage`). */
export default function KontakPage() {
  return (
    <AdminShell width="form" permission="site-contact.manage">
      <ContactSettings />
    </AdminShell>
  );
}
