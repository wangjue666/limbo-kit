import { clamp, type HeightFn, lerp, mulberry32, TAU } from '@limbo-kit/core';

export interface RainOptions {
  /** Rain intensity in [0, 1]. Default 0.75. */
  intensity?: number;
  /** Horizontal wind slant in [-1, 1] (negative = blows left). Default -0.22. */
  wind?: number;
  /** Number of raindrops. Default 160. */
  density?: number;
  /** Whether to draw ground splash ripples. Default true. */
  splash?: boolean;
  /** Terrain height function for splash placement. */
  yAt?: HeightFn;
  /** Fallback flat ground Y when `yAt` is omitted. Default 700. */
  groundY?: number;
  width?: number;
  height?: number;
  topY?: number;
  seed?: number;
  alpha?: number;
}

/** Renders multi-depth slanted Limbo rain streaks and ground splash rings. */
export function drawRain(
  ctx: CanvasRenderingContext2D,
  t: number,
  {
    intensity = 0.75,
    wind = -0.22,
    density = 160,
    splash = true,
    yAt,
    groundY = 700,
    width = 1920,
    height = 760,
    topY = 40,
    seed = 419,
    alpha = 1,
  }: RainOptions = {},
): void {
  const amt = clamp(intensity);
  if (amt <= 0.01 || alpha <= 0.005) return;

  const rnd = mulberry32(seed);
  const count = Math.max(1, Math.round(density * lerp(0.3, 1.25, amt)));
  const spanX = width + 240;
  const spanY = Math.max(120, height - topY);
  const slant = clamp(wind, -1.2, 1.2);

  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  ctx.lineCap = 'round';

  for (let i = 0; i < count; i++) {
    const depth = rnd();
    const x0 = rnd() * spanX;
    const y0 = rnd() * spanY;
    const len = lerp(14, 34, depth) * (0.75 + amt * 0.45);
    const sp = lerp(480, 960, depth) * (0.75 + amt * 0.4);
    const a = lerp(0.11, 0.34, depth) * amt;

    const ry = ((((y0 + t * sp) % spanY) + spanY) % spanY) + topY;
    const rx = ((((x0 + t * sp * slant * 0.55) % spanX) + spanX) % spanX) - 120;

    ctx.strokeStyle = `rgba(214,224,238,${a.toFixed(3)})`;
    ctx.lineWidth = lerp(0.85, 1.55, depth);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + len * slant * 0.55, ry + len);
    ctx.stroke();
  }

  if (splash && amt > 0.15) {
    const splashCount = Math.round(lerp(8, 28, amt));
    for (let k = 0; k < splashCount; k++) {
      const sx = 60 + rnd() * (width - 120);
      const rate = 2.4 + rnd() * 2.2;
      const p = (t * rate + rnd()) % 1;
      const sy = yAt ? yAt(sx) : groundY;
      const sa = (1 - p) * 0.38 * amt;
      if (sa <= 0.01) continue;

      ctx.strokeStyle = `rgba(210,224,242,${sa.toFixed(3)})`;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 1, 2 + p * 9, 0.9 + p * 2.4, 0, 0, TAU);
      ctx.stroke();

      if (p < 0.55) {
        const arcP = p / 0.55;
        const dropY = sy - Math.sin(arcP * Math.PI) * (6 + amt * 6);
        ctx.fillStyle = `rgba(220,232,248,${(sa * 1.1).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx + (k % 2 === 0 ? 1 : -1) * arcP * 5, dropY, 1.1, 0, TAU);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}
