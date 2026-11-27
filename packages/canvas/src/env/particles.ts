import { lerp, mulberry32, TAU } from '@limbo-kit/core';

export interface DustMote {
  x: number;
  y: number;
  v: number;
  f: number;
  ph: number;
  r: number;
  a: number;
}

export interface DustFieldOptions {
  warm?: number;
  alpha?: number;
}

export function createDustField(count = 82, seed = 19, width = 1920): DustMote[] {
  const rnd = mulberry32(seed);
  const out: DustMote[] = [];
  for (let k = 0; k < count; k++) {
    out.push({
      x: rnd() * width,
      y: 60 + rnd() * 680,
      v: 5 + rnd() * 13,
      f: 0.1 + rnd() * 0.28,
      ph: rnd() * TAU,
      r: 0.7 + rnd() * 1.9,
      a: 0.16 + rnd() * 0.38,
    });
  }
  return out;
}

export function drawDustField(
  ctx: CanvasRenderingContext2D,
  motes: readonly DustMote[],
  t: number,
  { warm = 0, alpha = 1 }: DustFieldOptions = {},
): void {
  if (alpha <= 0.005) return;
  const r = Math.round(lerp(185, 246, warm));
  const g = Math.round(lerp(195, 218, warm));
  const b = Math.round(lerp(215, 172, warm));

  for (const d of motes) {
    const y = ((((d.y - t * d.v) % 680) + 680) % 680) + 55;
    const x = d.x + Math.sin(t * d.f + d.ph) * 20;
    const tw = 0.6 + 0.4 * Math.sin(t * 1.3 + d.ph * 3);
    ctx.fillStyle = `rgba(${r},${g},${b},${(d.a * tw * alpha).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, d.r, 0, TAU);
    ctx.fill();
  }
}
