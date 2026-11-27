import { clamp, lerp, mulberry32, TAU } from '@limbo-kit/core';

export interface WindOptions {
  /** Wind intensity in [0, 1]. Default 0.65. */
  strength?: number;
  /** Horizontal wind direction: 1 (left-to-right) or -1 (right-to-left). Default -1. */
  direction?: 1 | -1;
  /** Number of gust ribbons. Default 12. */
  gusts?: number;
  /** Number of tumbling silhouette leaves/chaff. Default 22. */
  leaves?: number;
  width?: number;
  height?: number;
  topY?: number;
  seed?: number;
  alpha?: number;
}

/**
 * Deterministic wind sway helper for grass blades, hanging props, or character lean.
 * Returns signed lateral displacement/angle proportional to `strength` and `direction`.
 */
export function windSway(t: number, x: number, strength = 0.5, direction: 1 | -1 = -1): number {
  const s = clamp(strength, 0, 1.5);
  const steady = direction * s * 0.65;
  const gust = Math.sin(t * (2.4 + s * 2.8) + x * 0.015) * (0.25 + s * 0.55);
  const flutter = Math.cos(t * 5.7 + x * 0.041) * 0.14 * s;
  return steady + gust + flutter;
}

/** Renders sweeping Limbo wind gust ribbons and tumbling silhouette leaves. */
export function drawWind(
  ctx: CanvasRenderingContext2D,
  t: number,
  {
    strength = 0.65,
    direction = -1,
    gusts = 12,
    leaves = 22,
    width = 1920,
    height = 760,
    topY = 40,
    seed = 509,
    alpha = 1,
  }: WindOptions = {},
): void {
  const str = clamp(strength, 0, 1.5);
  if (str <= 0.01 || alpha <= 0.005) return;

  const rnd = mulberry32(seed);
  const spanX = width + 700;
  const spanY = Math.max(120, height - topY);

  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  ctx.lineCap = 'round';

  // 1. Translucent curved wind gust streaks
  for (let i = 0; i < gusts; i++) {
    const x0 = rnd() * spanX;
    const y0 = topY + 24 + rnd() * (spanY - 80);
    const len = lerp(160, 420, rnd()) * (0.65 + str * 0.55);
    const spd = lerp(340, 760, rnd()) * (0.4 + str * 0.9);
    const arc = (rnd() - 0.5) * 38;
    const ph = rnd() * TAU;
    const lw = lerp(1.2, 3.2, rnd());

    const headX = ((((x0 + direction * t * spd) % spanX) + spanX) % spanX) - 350;
    const tailX = headX - direction * len;
    const midX = (headX + tailX) * 0.5;
    const wy = y0 + Math.sin(t * 1.9 + ph) * 14;
    const a = lerp(0.05, 0.16, str) * (0.65 + 0.35 * Math.sin(t * 2.3 + ph));

    const grad = ctx.createLinearGradient(tailX, wy, headX, wy);
    grad.addColorStop(0, 'rgba(205,216,232,0)');
    grad.addColorStop(0.5, `rgba(205,216,232,${a.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(205,216,232,0)');

    ctx.strokeStyle = grad;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(tailX, wy);
    ctx.quadraticCurveTo(midX, wy + arc, headX, wy + arc * 0.25);
    ctx.stroke();
  }

  // 2. Tumbling silhouette dry leaves / ash chaff
  for (let i = 0; i < leaves; i++) {
    const x0 = rnd() * spanX;
    const y0 = topY + 30 + rnd() * (spanY - 60);
    const spdX = lerp(220, 560, rnd()) * (0.35 + str * 0.95);
    const spdY = lerp(16, 54, rnd());
    const ph = rnd() * TAU;
    const sz = lerp(3.0, 6.2, rnd());
    const spin = t * (3.2 + rnd() * 3.5) * direction + ph;

    const lx = ((((x0 + direction * t * spdX) % spanX) + spanX) % spanX) - 200;
    const ly = ((((y0 + t * spdY + Math.sin(t * 2.6 + ph) * 28) % spanY) + spanY) % spanY) + topY;

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(spin);
    ctx.fillStyle = '#050608';
    ctx.strokeStyle = `rgba(185,200,222,${(0.26 * Math.min(1, str)).toFixed(3)})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, sz, sz * 0.44, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}
