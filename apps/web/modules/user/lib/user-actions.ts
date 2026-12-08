import type { AdminUser } from "../contracts/user";

/** Aksi baris di halaman Pengguna. Sepadan dengan aturan R-084 di user.service.ts. */
export type UserAction = "changeRole" | "deactivate" | "delete" | "resetPassword";

export interface ActionState {
  allowed: boolean;
  reason: string | null;
}

const ALLOWED: ActionState = { allowed: true, reason: null };
const deny = (reason: string): ActionState => ({ allowed: false, reason });

const OWN_ACCOUNT = "Akun Anda sendiri";
const LAST_OWNER = "Owner aktif terakhir";
const OWN_PASSWORD = "Ganti kata sandi Anda sendiri lewat Profil.";

export function countActiveOwners(users: AdminUser[]): number {
  return users.filter((u) => u.role === "owner" && u.isActive).length;
}

export function userActions(
  target: AdminUser,
  me: { id: string },
  activeOwners: number,
): Record<UserAction, ActionState> {
  const isSelf = target.id === me.id;
  const isLastOwner = target.role === "owner" && target.isActive && activeOwners <= 1;

  // Alasan akun sendiri menang atas alasan owner terakhir.
  const guarded: ActionState = isSelf
    ? deny(OWN_ACCOUNT)
    : isLastOwner
      ? deny(LAST_OWNER)
      : ALLOWED;

  return {
    changeRole: guarded,
    deactivate: guarded,
    delete: guarded,
    resetPassword: isSelf ? deny(OWN_PASSWORD) : ALLOWED,
  };
}
