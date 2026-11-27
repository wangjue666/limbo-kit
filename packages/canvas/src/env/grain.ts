import { mulberry32 } from '@limbo-kit/core';

export interface StaticGrainOptions {
  width?: number;
  height?: number;
  seed?: number;
  opacity?: number;
  className?: string;
}

/**
 * Generates a static film-grain canvas once at initialization.
 * Never redraw per frame (redrawing per frame inflates video size ~10x).
 */
export function createStaticGrainCanvas({
  width = 640,
  height = 360,
  seed = 29,
  opacity = 0.14,
  className = 'layer',
}: StaticGrainOptions = {}): HTMLCanvasElement {
  const grain = document.createElement('canvas');
  grain.className = className;
  grain.width = width;
  grain.height = height;
  grain.style.cssText = `width:100%;height:100%;mix-blend-mode:overlay;opacity:${opacity}`;
  const gctx = grain.getContext('2d');
  if (gctx) {
    const gimg = gctx.createImageData(width, height);
    const rnd = mulberry32(seed);
    const d = gimg.data;
    for (let p = 0; p < d.length; p += 4) {
      const v = (rnd() * 255) | 0;
      d[p] = v;
      d[p + 1] = v;
      d[p + 2] = v;
      d[p + 3] = 255;
    }
    gctx.putImageData(gimg, 0, 0);
  }
  return grain;
}
