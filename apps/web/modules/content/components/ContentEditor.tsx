"use client";

import { useCallback, useMemo, useState } from "react";

import { useDiscardConfirm } from "@/shared/components/SaveBar";
import { EmptyState, ErrorState } from "@/shared/components/States";

import { useContentSections } from "../hooks/useContent";
import { groupSections } from "../lib/content-groups";

import { SectionEditor } from "./SectionEditor";
import { SectionPicker } from "./SectionPicker";

import "./content-editor.css";

/**
 * Isi situs (U19): pemilih seksi di kiri, editor seksi di kanan; di ponsel pemilih menjadi `<select>` di atas.
 *
 * Pindah seksi dengan perubahan belum disimpan bertanya dulu ("Buang perubahan?", fokus di Batal, K17). Hanya
 * seksi aktif yang bisa kotor: editor di-`key` per seksi, jadi pindah berarti draft seksi lama dibuang.
 */
export function ContentEditor() {
  const { data, isLoading, error, refetch } = useContentSections();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const { guard, dialog } = useDiscardConfirm(dirty);

  const sections = useMemo(() => data ?? [], [data]);
  /* Seksi pertama menurut urutan kelompok (Beranda dulu), bukan urutan mentah API. */
  const first = useMemo(
    () => groupSections(sections)[0]?.sections[0],
    [sections],
  );
  const active = sections.find((s) => s.key === activeKey) ?? first;
  const dirtyKeys = useMemo(
    () => new Set(dirty && active ? [active.key] : []),
    [dirty, active],
  );
  const onDirtyChange = useCallback((value: boolean) => setDirty(value), []);

  if (error) {
    return (
      <ErrorState
        body="Isi situs belum bisa dimuat. Periksa koneksi, lalu coba lagi."
        onRetry={() => void refetch()}
      />
    );
  }
  if (isLoading) {
    return (
      <div className="adm-content" aria-busy="true">
        <div className="adm-card adm-content-skel">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="adm-skel" />
          ))}
        </div>
        <div className="adm-card adm-content-skel">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="adm-skel" style={{ height: 64 }} />
          ))}
        </div>
      </div>
    );
  }
  if (!active) {
    return (
      <EmptyState
        illustration="clipboard"
        title="Belum ada seksi isi"
        body="Seksi isi situs dibuat lewat migrasi basis data."
      />
    );
  }

  return (
    <div className="adm-content">
      <div className="adm-content-picker">
        <SectionPicker
          sections={sections}
          activeKey={active.key}
          dirtyKeys={dirtyKeys}
          onPick={(key) => {
            if (key === active.key) return;
            guard(() => {
              setDirty(false);
              setActiveKey(key);
            });
          }}
        />
      </div>
      <SectionEditor
        key={active.key}
        section={active}
        onDirtyChange={onDirtyChange}
      />
      {dialog}
    </div>
  );
}
