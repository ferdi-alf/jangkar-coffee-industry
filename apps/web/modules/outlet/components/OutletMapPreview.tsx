"use client";

import { useWatch, type Control } from "react-hook-form";

import { LazyMap } from "@/modules/contact/components/LazyMap";
import { useDebounce } from "@/shared/hooks/useDebounce";

import type { OutletValues } from "./OutletForm";

/**
 * Pratinjau peta di form outlet (T29, K30): komponen peta situs yang sama (`LazyMap` lalu `OutletMap`), tanpa
 * salinan. Lat dan lng dibaca dari form dan ditunda 600 ms, jadi peta baru dibangun sesudah ketikan berhenti.
 * Kotaknya bertinggi tetap dengan `isolation: isolate`: z-index Leaflet terkurung, laci sidebar dan overlay tetap
 * di atas, dan ubin yang gagal dimuat tidak menggeser form.
 */
export function OutletMapPreview({
  control,
  name,
}: {
  control: Control<OutletValues>;
  name: string;
}) {
  const [lat, lng, approximate, address, mapsQuery] = useWatch({
    control,
    name: ["lat", "lng", "coordsApproximate", "address", "mapsQuery"],
  });
  const point = useDebounce(`${lat}|${lng}`, 600);
  const [dLat, dLng] = point
    .split("|")
    .map((v) => (v.trim() === "" ? NaN : Number(v)));
  const valid =
    Number.isFinite(dLat) &&
    Number.isFinite(dLng) &&
    Math.abs(dLat!) <= 90 &&
    Math.abs(dLng!) <= 180;

  return (
    <div className="adm-map-preview">
      <p className="adm-map-preview-label">Pratinjau peta situs</p>
      {valid ? (
        <LazyMap
          key={point}
          label={`Peta ${name || "outlet"}`}
          outlet={{
            name,
            address,
            hours: null,
            mapsQuery,
            lat: dLat!,
            lng: dLng!,
            coordsApproximate: approximate,
          }}
        />
      ) : (
        <div className="ct-map adm-map-empty">
          <p>Isi lintang dan bujur untuk melihat titiknya di peta.</p>
        </div>
      )}
    </div>
  );
}
