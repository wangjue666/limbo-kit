import { clamp, type HeightFn, mulberry32 } from '@limbo-kit/core';

export interface TerrainOptions {
  x0?: number;
  x1?: number;
  bottom?: number;
  grass?: number;
  step?: number;
  seed?: number;
  rimLight?: number;
}

/** Renders silhouette ground contour with optional subtle rim light and wind-swaying grass. */
export function drawLimboTerrain(
  ctx: CanvasRenderingContext2D,
  yAt: HeightFn,
  t: number,
  {
    x0 = 0,
    x1 = 1920,
    bottom = 770,
    grass = 1,
    step = 12,
    seed = 41,
    rimLight = 0.22,
  }: TerrainOptions = {},
): void {
  ctx.save();
  const g = ctx.createLinearGradient(0, 490, 0, bottom);
  g.addColorStop(0, '#050608');
  g.addColorStop(0.72, '#06070a');
  g.addColorStop(1, 'rgba(9,9,13,0)');

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x0, bottom);
  for (let x = x0; x <= x1; x += step) ctx.lineTo(x, yAt(x));
  ctx.lineTo(x1, yAt(x1));
  ctx.lineTo(x1, bottom);
  ctx.closePath();
  ctx.fill();

  if (rimLight > 0.01) {
    ctx.strokeStyle = `rgba(195,208,228,${clamp(rimLight).toFixed(3)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += step) {
      const y = yAt(x);
      if (x === x0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  if (grass > 0) {
    const rnd = mulberry32(seed);
    ctx.strokeStyle = '#050608';
    ctx.lineCap = 'round';
    for (let x = x0 + 4; x < x1 - 4; x += 2.8 + rnd() * 4.2) {
      const y = yAt(x);
      if (y > bottom - 28) continue;
      const h = (3.5 + rnd() * 12.5) * grass;
      const lean = (rnd() - 0.45) * 6.5 + Math.sin(t * 1.85 + x * 0.022) * 2.6;
      ctx.lineWidth = 0.8 + rnd() * 1.25;
      ctx.beginPath();
      ctx.moveTo(x, y + 2);
      ctx.quadraticCurveTo(x + lean * 0.38, y - h * 0.58, x + lean, y - h);
      ctx.stroke();
    }
  }
  ctx.restore();
}
