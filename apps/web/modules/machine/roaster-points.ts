/**
 * Posisi bagian mesin pada still terang `public/arah/roaster-34.webp`, 0..1 dari kiri atas.
 * DIHASILKAN tools/blender/export_stills.py dari proyeksi kamera Blender; jangan disunting tangan.
 */
export const ROASTER_LIGHT = {
  "corong": {
    "x": 0.4457,
    "y": 0.0955
  },
  "drum": {
    "x": 0.4903,
    "y": 0.4893
  },
  "emblem": {
    "x": 0.4911,
    "y": 0.3791
  },
  "panel": {
    "x": 0.2935,
    "y": 0.5038
  },
  "bak": {
    "x": 0.5984,
    "y": 0.6365
  },
  "siklon": {
    "x": 0.3172,
    "y": 0.3707
  },
  "motor": {
    "x": 0.3162,
    "y": 0.2246
  }
} as const;

export type PointName = keyof typeof ROASTER_LIGHT;
