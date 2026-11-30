/**
 * Tipe yang DIBAGI dengan apps/web. Kalau bentuk di sini berubah, typecheck di
 * sisi web ikut berteriak, dan itu memang tujuannya.
 */
import type { Permission, Role } from "../../shared/constants/permissions.js";

export type { Permission, Role };

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface LoginResult {
  user: SessionUser;
  accessToken: string;
  refreshToken: string;
  /** Detik sampai access token kedaluwarsa. */
  expiresIn: number;
}

/** Respons `GET /auth/me`. */
export interface MeResult {
  user: SessionUser;
  permissions: Permission[];
}
