import { describe, expect, it } from "vitest";
import type { AdminUser, Role } from "../contracts/user";
import { countActiveOwners, userActions } from "./user-actions";

function user(id: string, role: Role, isActive = true): AdminUser {
  return {
    id,
    email: `${id}@example.test`,
    name: id,
    role,
    isActive,
    lastLoginAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

const ME = { id: "me" };
const OWN_REASON = "Akun Anda sendiri";
const LAST_REASON = "Owner aktif terakhir";

describe("countActiveOwners", () => {
  it("hanya menghitung owner yang aktif", () => {
    expect(
      countActiveOwners([
        user("a", "owner"),
        user("b", "owner", false),
        user("c", "staff"),
        user("d", "owner"),
      ]),
    ).toBe(2);
  });

  it("daftar kosong menghasilkan nol", () => {
    expect(countActiveOwners([])).toBe(0);
  });
});

describe("userActions", () => {
  it("akun sendiri (owner tunggal): peran, nonaktif, hapus ditolak dengan alasan akun sendiri", () => {
    const a = userActions(user("me", "owner"), ME, 1);
    for (const k of ["changeRole", "deactivate", "delete"] as const) {
      expect(a[k]).toEqual({ allowed: false, reason: OWN_REASON });
    }
  });

  it("akun sendiri dengan dua owner: alasan akun sendiri tetap menang", () => {
    const a = userActions(user("me", "owner"), ME, 2);
    expect(a.changeRole.reason).toBe(OWN_REASON);
    expect(a.deactivate.reason).toBe(OWN_REASON);
    expect(a.delete.reason).toBe(OWN_REASON);
  });

  it("setel ulang kata sandi akun sendiri diarahkan ke Profil", () => {
    const a = userActions(user("me", "owner"), ME, 2);
    expect(a.resetPassword).toEqual({
      allowed: false,
      reason: "Ganti kata sandi Anda sendiri lewat Profil.",
    });
  });

  it("owner aktif terakhir yang bukan diri sendiri tidak boleh diturunkan, dinonaktifkan, atau dihapus", () => {
    const a = userActions(user("x", "owner"), ME, 1);
    for (const k of ["changeRole", "deactivate", "delete"] as const) {
      expect(a[k]).toEqual({ allowed: false, reason: LAST_REASON });
    }
    expect(a.resetPassword).toEqual({ allowed: true, reason: null });
  });

  it("owner lain dengan dua owner aktif boleh semuanya", () => {
    const a = userActions(user("x", "owner"), ME, 2);
    for (const k of ["changeRole", "deactivate", "delete", "resetPassword"] as const) {
      expect(a[k]).toEqual({ allowed: true, reason: null });
    }
  });

  it("staff aktif boleh semuanya", () => {
    const a = userActions(user("s", "staff"), ME, 1);
    for (const k of ["changeRole", "deactivate", "delete", "resetPassword"] as const) {
      expect(a[k]).toEqual({ allowed: true, reason: null });
    }
  });

  it("staff nonaktif boleh semuanya (termasuk mengaktifkan kembali)", () => {
    const a = userActions(user("s", "staff", false), ME, 1);
    for (const k of ["changeRole", "deactivate", "delete", "resetPassword"] as const) {
      expect(a[k]).toEqual({ allowed: true, reason: null });
    }
  });

  it("owner nonaktif tidak dihitung owner aktif, jadi tidak terkunci walau hanya satu owner aktif", () => {
    const a = userActions(user("o", "owner", false), ME, 1);
    for (const k of ["changeRole", "deactivate", "delete", "resetPassword"] as const) {
      expect(a[k]).toEqual({ allowed: true, reason: null });
    }
  });
});
