"use client";

import type { ContentSection } from "../hooks/useContent";
import { groupSections } from "../lib/content-groups";

/**
 * Daftar seksi isi (U20): berkelompok per halaman situs, seksi tanpa halaman di kelompok "Tidak tampil di situs". Desktop: daftar tombol;
 * ponsel: satu `<select>` di atas editor (CSS memilih salah satunya, yang lain `display: none`).
 * Titik di samping seksi berarti ada perubahan yang belum disimpan, dan selalu berpasangan dengan teks sr-only.
 */
export function SectionPicker({
  sections,
  activeKey,
  dirtyKeys,
  onPick,
}: {
  sections: ContentSection[];
  activeKey: string | null;
  dirtyKeys: Set<string>;
  onPick: (key: string) => void;
}) {
  const groups = groupSections(sections);

  return (
    <>
      <nav className="adm-sections" aria-label="Seksi isi situs">
        {groups.map((group) => (
          <div
            key={group.page}
            className="adm-sections-group"
            data-archive={group.page === "archive"}
          >
            <h2 className="adm-sections-name">{group.label}</h2>
            <ul>
              {group.sections.map((section) => {
                const active = section.key === activeKey;
                const dirty = dirtyKeys.has(section.key);
                return (
                  <li key={section.key}>
                    <button
                      type="button"
                      className="adm-sections-item"
                      aria-current={active ? "true" : undefined}
                      onClick={() => onPick(section.key)}
                    >
                      <span className="adm-sections-label">
                        {section.label}
                      </span>
                      {dirty ? (
                        <span className="adm-sections-dirty">
                          <span aria-hidden="true" />
                          <span className="adm-sr">, belum disimpan</span>
                        </span>
                      ) : null}
                      <span className="adm-sections-count">
                        {section.fields.length} medan
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="adm-sections-select adm-field">
        <label htmlFor="content-section">Seksi</label>
        <select
          id="content-section"
          className="adm-select"
          value={activeKey ?? ""}
          onChange={(event) => onPick(event.target.value)}
        >
          {groups.map((group) => (
            <optgroup key={group.page} label={group.label}>
              {group.sections.map((section) => (
                <option key={section.key} value={section.key}>
                  {section.label}
                  {dirtyKeys.has(section.key) ? " (belum disimpan)" : ""}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
    </>
  );
}
