import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, TextureLoader, type Texture, type WebGLRenderer } from "three";

export { CUP_FILES, CUP_POSTER, STILL_REGION } from "./files";
import { CUP_FILES } from "./files";

export interface CupTip {
  x: number;
  y: number;
  dx: number;
  dy: number;
  depth: number;
}

export interface CupMeta {
  crop: [number, number, number, number];
  aspect: number;
  sizes: Record<string, [number, number]>;
  data: [number, number];
  tips: CupTip[];
}

export interface CupAssets {
  meta: CupMeta;
  color: Texture;
  data: Texture;
  depth: Texture;
  beans: Texture;
}

function prepare(tex: Texture, gl: WebGLRenderer, kind: "color" | "data") {
  tex.colorSpace = NoColorSpace;
  tex.flipY = true;
  if (kind === "color") {
    tex.premultiplyAlpha = true;
    tex.generateMipmaps = true;
    tex.minFilter = LinearMipmapLinearFilter;
    tex.magFilter = LinearFilter;
    tex.anisotropy = gl.capabilities.getMaxAnisotropy();
  } else {
    tex.premultiplyAlpha = false;
    tex.generateMipmaps = false;
    tex.minFilter = LinearFilter;
    tex.magFilter = LinearFilter;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Memuat semua tekstur. `colorUrl` adalah `currentSrc` poster, supaya tekstur cangkir datang dari
 * cache HTTP dan tidak diunduh dua kali.
 */
export async function loadCupAssets(colorUrl: string, gl: WebGLRenderer): Promise<CupAssets> {
  const loader = new TextureLoader();
  const [meta, color, data, depth, beans] = await Promise.all([
    fetch(CUP_FILES.meta).then((r) => {
      if (!r.ok) throw new Error(`cangkir.json ${r.status}`);
      return r.json() as Promise<CupMeta>;
    }),
    loader.loadAsync(colorUrl),
    loader.loadAsync(CUP_FILES.data),
    loader.loadAsync(CUP_FILES.depth),
    loader.loadAsync(CUP_FILES.beans),
  ]);
  return {
    meta,
    color: prepare(color, gl, "color"),
    data: prepare(data, gl, "data"),
    depth: prepare(depth, gl, "data"),
    beans: prepare(beans, gl, "color"),
  };
}
