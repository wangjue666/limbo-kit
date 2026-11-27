import { amber, clamp, cool, type HeightFn, lerp, mulberry32, smooth, TAU } from '@limbo-kit/core';

export interface EarthquakeOptions {
  /** Tremor intensity in [0, 1]. Default 0.6. */
  intensity?: number;
  /** Primary vibration frequency multiplier. Default 1. */
  freq?: number;
  /** Max pixel displacement at intensity = 1. Default 18. */
  maxPx?: number;
  /** Max camera roll angle in radians at intensity = 1. Default 0.012. */
  maxRot?: number;
  seed?: number;
}

export interface EarthquakeOffset {
  dx: number;
  dy: number;
  rot: number;
}

export interface EarthquakeDebrisOptions {
  /** Intensity in [0, 1]. Default 0.7. */
  intensity?: number;
  /** Falling pebble count. Default 36. */
  density?: number;
  yAt?: HeightFn;
  groundY?: number;
  width?: number;
  height?: number;
  topY?: number;
  seed?: number;
  alpha?: number;
}

/** Pure deterministic multi-harmonic seismic camera shake offset. */
export function computeEarthquakeOffset(
  t: number,
  { intensity = 0.6, freq = 1, maxPx = 18, maxRot = 0.012, seed = 911 }: EarthquakeOptions = {},
): EarthquakeOffset {
  const amt = clamp(intensity);
  if (amt <= 0.001) return { dx: 0, dy: 0, rot: 0 };

  const f = Math.max(0.1, freq);
  const ph = (seed % 100) * 0.13;
  const dx =
    (Math.sin(t * 27.3 * f + ph) * 0.55 +
      Math.sin(t * 43.7 * f + ph * 1.7) * 0.3 +
      Math.cos(t * 67.1 * f) * 0.15) *
    maxPx *
    amt;
  const dy =
    (Math.cos(t * 31.1 * f + ph * 0.8) * 0.52 +
      Math.sin(t * 51.9 * f + ph * 2.1) * 0.33 +
      Math.cos(t * 73.4 * f) * 0.15) *
    maxPx *
    0.82 *
    amt;
  const rot = Math.sin(t * 22.4 * f + ph * 1.3) * maxRot * amt;

  return { dx, dy, rot };
}

/**
 * Wraps any Canvas2D draw callback inside a seismic camera shake transform with
 * automatic slight overscan compensation so frame borders never show black gaps.
 */
export function withEarthquakeShake(
  ctx: CanvasRenderingContext2D,
  t: number,
  opts: EarthquakeOptions,
  drawFn: () => void,
  pivotX = 960,
  pivotY = 540,
): EarthquakeOffset {
  const offset = computeEarthquakeOffset(t, opts);
  const amt = clamp(opts.intensity ?? 0.6);
  if (amt <= 0.001) {
    drawFn();
    return offset;
  }

  const overscan = 1 + amt * 0.022;
  ctx.save();
  try {
    ctx.translate(pivotX + offset.dx, pivotY + offset.dy);
    ctx.rotate(offset.rot);
    ctx.scale(overscan, overscan);
    ctx.translate(-pivotX, -pivotY);
    drawFn();
  } finally {
    ctx.restore();
  }
  return offset;
}

/** Renders falling ceiling stones and trembling ground grit/dust puffs during an earthquake. */
export function drawEarthquakeDebris(
  ctx: CanvasRenderingContext2D,
  t: number,
  {
    intensity = 0.7,
    density = 36,
    yAt,
    groundY = 700,
    width = 1920,
    height = 760,
    topY = 40,
    seed = 917,
    alpha = 1,
  }: EarthquakeDebrisOptions = {},
): void {
  const amt = clamp(intensity);
  if (amt <= 0.01 || alpha <= 0.005) return;

  const rnd = mulberry32(seed);
  const spanY = Math.max(120, height - topY);
  const count = Math.max(1, Math.round(density * lerp(0.3, 1.3, amt)));

  ctx.save();
  ctx.globalAlpha *= clamp(alpha);

  // 1. Falling silhouette pebbles & sharp shards from above
  for (let i = 0; i < count; i++) {
    const x0 = 40 + rnd() * (width - 80);
    const delay = rnd() * 3.0;
    const sp = lerp(260, 560, rnd()) * (0.65 + amt * 0.5);
    const sz = lerp(2.2, 6.8, rnd());
    const spin = t * (2.5 + rnd() * 4) * (i % 2 === 0 ? 1 : -1);
    const py = (((t + delay) * sp) % spanY) + topY;
    const px = x0 + Math.sin(t * 14 + i) * 4 * amt;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(spin);
    ctx.fillStyle = '#050608';
    ctx.strokeStyle = cool(0.32 * amt);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-sz, -sz * 0.5);
    ctx.lineTo(sz * 0.4, -sz);
    ctx.lineTo(sz, sz * 0.3);
    ctx.lineTo(-sz * 0.3, sz * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 2. Ground dust puffs & hopping pebbles along terrain
  const puffs = Math.round(lerp(8, 22, amt));
  for (let k = 0; k < puffs; k++) {
    const gx = 80 + rnd() * (width - 160);
    const gy = yAt ? yAt(gx) : groundY;
    const phase = (t * (1.2 + rnd() * 1.4) + rnd()) % 1;
    const rise = phase * (16 + amt * 26);
    const r = (6 + phase * 18) * (0.6 + amt * 0.6);
    const a = (1 - phase) * 0.22 * amt;

    ctx.fillStyle = `rgba(175,186,204,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(gx, gy - rise, r * 1.4, r * 0.72, 0, 0, TAU);
    ctx.fill();
  }

  ctx.restore();
}

/** Draws deterministic branching ground fissures radiating from `(x, y)`. */
export function drawGroundCracks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  progress = 1,
  {
    scale = 1,
    glow = 0.4,
    seed = 929,
    alpha = 1,
  }: { scale?: number; glow?: number; seed?: number; alpha?: number } = {},
): void {
  const p = smooth(progress);
  if (p <= 0.01 || alpha <= 0.005) return;

  const rnd = mulberry32(seed);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= clamp(alpha);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const branches = 5;
  for (let b = 0; b < branches; b++) {
    const dir = (b - 2) * 0.44 + (rnd() - 0.5) * 0.16;
    const len = lerp(42, 96, rnd()) * p;
    const steps = 5;
    const pts: Array<[number, number]> = [[0, 0]];
    let cx = 0;
    let cy = 0;
    for (let s = 1; s <= steps; s++) {
      const seg = len / steps;
      cx += Math.sin(dir) * seg + (rnd() - 0.5) * 14 * p;
      cy += Math.cos(dir) * seg * 0.68;
      pts.push([cx, cy]);
    }

    ctx.strokeStyle = '#030406';
    ctx.lineWidth = (4.2 - b * 0.45) * p;
    ctx.beginPath();
    pts.forEach(([px, py], idx) => {
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    if (glow > 0.02) {
      ctx.strokeStyle = b % 2 === 0 ? amber(0.42 * glow * p) : cool(0.38 * glow * p);
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
  }

  ctx.restore();
}
