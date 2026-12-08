"use client";

import { AdminShell } from "@/modules/admin/components/AdminShell";
import { ProfileForm } from "@/modules/user/components/ProfileForm";

/** Profil (F-25): akun sendiri, owner dan staff (`profile.update`). */
export default function ProfilPage() {
  return (
    <AdminShell width="form" permission="profile.update">
      <ProfileForm />
    </AdminShell>
  );
}
