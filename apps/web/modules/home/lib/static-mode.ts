/**
 * Mode statis beranda (K13): gerak dikurangi, Save-Data, tanpa WebGL2, atau `?static=1`. Dipakai pembuka
 * cangkir dan mesin 2.5D peta jalur; keduanya lalu menampilkan poster saja, tanpa kanvas dan tanpa chunk three.
 * Hanya dipanggil di peramban (di dalam effect).
 */
export function prefersStaticMotion(): boolean {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const forced = new URLSearchParams(window.location.search).get("static") === "1";
  return reduce || !!saveData || forced || !canWebGL2();
}

let webgl2: boolean | null = null;

/** Diuji sekali per halaman; konteks uji langsung dilepas supaya tidak memakan jatah konteks WebGL. */
export function canWebGL2(): boolean {
  if (webgl2 !== null) return webgl2;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    webgl2 = !!gl;
  } catch {
    webgl2 = false;
  }
  return webgl2;
}
