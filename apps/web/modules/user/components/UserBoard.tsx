"use client";

import { useMemo } from "react";

import { useSession } from "@/modules/admin/hooks/useSession";
import { ListBoard, RowAction, RowActions, RowTitle, type ListColumn } from "@/shared/components/ListBoard";

import { ROLE_LABEL, type AdminUser } from "../contracts/user";
import { useUserList } from "../hooks/useUsers";
import { countActiveOwners, userActions } from "../lib/user-actions";

/**
 * Daftar akun panel (F-12, U15). Orang tampil dengan identitasnya: inisial, nama, surel, peran, status.
 *
 * Aksi yang dilarang R-084 (akun sendiri; owner aktif terakhir) tampil mati DENGAN alasan tertulis di baris, bukan
 * hanya `title` (K13). Pagarnya tetap di `user.service.ts`; ini kenyamanan.
 */
export function UserBoard({ onEdit, onDelete }: { onEdit: (user: AdminUser) => void; onDelete: (user: AdminUser) => void }) {
  const { user: me } = useSession();
  const list = useUserList();
  const users = useMemo(
    () => [...(list.data ?? [])].sort((a, b) => a.name.localeCompare(b.name, "id")),
    [list.data],
  );
  const owners = countActiveOwners(users);

  const columns: ListColumn<AdminUser>[] = [
    {
      key: "who",
      header: "Akun",
      cell: (u) => {
        const actions = userActions(u, { id: me?.id ?? "" }, owners);
        const reason = actions.delete.reason;
        return (
          <span className="adm-person">
            <span className="adm-initials" aria-hidden="true">
              {initials(u.name)}
            </span>
            <span>
              <RowTitle
                title={u.name}
                badges={
                  u.id === me?.id ? (
                    <span className="adm-badge" data-tone="muted">
                      Anda
                    </span>
                  ) : null
                }
                meta={
                  <>
                    <span>{u.email}</span>
                    {reason ? <span className="adm-list-guard">Dilindungi: {reason}</span> : null}
                  </>
                }
              />
            </span>
          </span>
        );
      },
    },
    {
      key: "role",
      header: "Peran",
      width: "110px",
      mobile: "side",
      cell: (u) => (
        <span className="adm-badge" data-tone={u.role === "owner" ? "accent" : "muted"}>
          {ROLE_LABEL[u.role]}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      width: "110px",
      mobile: "control",
      cell: (u) => (
        <span className="adm-badge" data-tone={u.isActive ? "ok" : "danger"}>
          {u.isActive ? "Aktif" : "Nonaktif"}
        </span>
      ),
    },
    {
      key: "actions",
      header: <span className="adm-sr">Aksi</span>,
      width: "100px",
      mobile: "hidden",
      cell: (u) => {
        const actions = userActions(u, { id: me?.id ?? "" }, owners);
        return (
          <RowActions>
            <RowAction kind="edit" label={`Ubah ${u.name}`} onClick={() => onEdit(u)} />
            <RowAction
              kind="delete"
              label={actions.delete.allowed ? `Hapus ${u.name}` : `Hapus ${u.name}: ${actions.delete.reason}`}
              disabled={!actions.delete.allowed}
              onClick={() => onDelete(u)}
            />
          </RowActions>
        );
      },
    },
  ];

  return (
    <ListBoard<AdminUser>
      caption="Akun panel"
      width="narrow"
      grouped={false}
      columns={columns}
      groups={[{ id: "all", name: "Akun", items: users }]}
      rowKey={(u) => u.id}
      rowAttrs={(u) => ({ "data-inactive": !u.isActive })}
      onRowClick={onEdit}
      loading={list.isLoading}
      error={Boolean(list.error)}
      onRetry={() => void list.refetch()}
      errorBody="Daftar akun belum bisa dimuat. Periksa koneksi, lalu coba lagi."
      empty={{ title: "Belum ada akun lain", body: "Tambah akun staff untuk orang yang menjaga menu harian." }}
      footer={
        <>
          {list.isLoading ? "Memuat..." : `${users.length} akun, ${owners} owner aktif.`} Owner boleh segalanya; staff
          hanya tanda habis, menu keliling, dan pesan.
          <span className="adm-board-tap"> Ketuk baris untuk mengubah akun.</span>
        </>
      }
    />
  );
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0]![0]! + (parts.length > 1 ? parts[parts.length - 1]![0]! : "")).toUpperCase();
}
