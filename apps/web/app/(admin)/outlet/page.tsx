"use client";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { OutletForm } from "@/modules/outlet/components/OutletForm";

/** Outlet (F-19): owner mengubah, staff melihat saja (`outlets.view`). */
export default function OutletPage() {
  return (
    <AdminShell width="form" permission="outlets.view">
      <OutletForm />
    </AdminShell>
  );
}
