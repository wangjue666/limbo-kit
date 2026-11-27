import { clamp, type HeightFn, lerp, mulberry32, ramp, smooth } from '@limbo-kit/core';

export interface TerrainOptions {
  x0?: number;
  x1?: number;
  bottom?: number;
  grass?: number;
  step?: number;
  seed?: number;
  rimLight?: number;
}

export type TerrainPreset = 'plain' | 'hills' | 'cliff' | 'valley' | 'slopeUp' | 'slopeDown';

export interface TerrainProfileOptions {
  /** Base ground Y coordinate. Default 640. */
  baseY?: number;
  /** Vertical undulation amplitude. Default 18. */
  amp?: number;
  /** Cliff edge X coordinate (for `cliff` preset). Default 860. */
  edgeX?: number;
  /** Elevation drop/rise magnitude (for `cliff`, `valley`, `slopeUp`, `slopeDown`). Default 190. */
  drop?: number;
  /** Reference horizontal span (for `valley`, `slopeUp`, `slopeDown`). Default 1920. */
  width?: number;
}

/** Generates deterministic Limbo terrain `HeightFn` curves for common scene layouts. */
export function createTerrainProfile(
  preset: TerrainPreset,
  { baseY = 640, amp = 18, edgeX = 860, drop = 190, width = 1920 }: TerrainProfileOptions = {},
): HeightFn {
  switch (preset) {
    case 'plain':
      return (x: number) =>
        baseY + Math.sin(x * 0.004) * amp * 0.55 + Math.cos(x * 0.011) * amp * 0.25;
    case 'hills':
      return (x: number) =>
        baseY -
        Math.sin(x * 0.0036) * amp * 1.9 +
        Math.cos(x * 0.0085) * amp * 0.75 +
        Math.sin(x * 0.02) * amp * 0.22;
    case 'cliff':
      return (x: number) =>
        baseY + Math.sin(x * 0.006) * amp * 0.45 + smooth(ramp(x, edgeX - 36, edgeX + 110)) * drop;
    case 'valley':
      return (x: number) => {
        const u = clamp(x / width);
        const basin = Math.sin(u * Math.PI);
        return baseY + basin * drop + Math.sin(x * 0.007) * amp * 0.4;
      };
    case 'slopeUp':
      return (x: number) =>
        baseY +
        drop * 0.35 -
        smooth(ramp(x, width * 0.08, width * 0.92)) * drop +
        Math.sin(x * 0.007) * amp * 0.45;
    case 'slopeDown':
      return (x: number) =>
        baseY -
        drop * 0.35 +
        smooth(ramp(x, width * 0.08, width * 0.92)) * drop +
        Math.sin(x * 0.007) * amp * 0.45;
  }
}

export interface RidgeOptions {
  /** Base horizon Y coordinate for the nearest ridge layer. Default 560. */
  baseY?: number;
  /** Number of layered distant ridges (1..4). Default 3. */
  layers?: number;
  /** Mountain height amplitude. Default 125. */
  amp?: number;
  /** Warmth tint in [0, 1]. Default 0.1. */
  warm?: number;
  /** Atmospheric aerial perspective lightness in [0, 1]. Default 0.75. */
  mist?: number;
  /** Horizontal camera parallax offset. Default 0. */
  parallaxX?: number;
  width?: number;
  height?: number;
  seed?: number;
  alpha?: number;
}

/** Renders 1–4 layered misty distant mountain/hill silhouettes with Limbo aerial perspective. */
export function drawLimboRidges(
  ctx: CanvasRenderingContext2D,
  _t: number,
  {
    baseY = 560,
    layers = 3,
    amp = 125,
    warm = 0.1,
    mist = 0.75,
    parallaxX = 0,
    width = 1920,
    height = 1080,
    seed = 383,
    alpha = 1,
  }: RidgeOptions = {},
): void {
  const count = Math.max(1, Math.min(4, Math.round(layers)));
  if (alpha <= 0.005) return;

  const rnd = mulberry32(seed);
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);

  for (let i = 0; i < count; i++) {
    // Draw furthest layer first (brighter haze, smaller parallax) -> nearest layer last (darker)
    const farFrac = count === 1 ? 0.5 : 1 - i / (count - 1);
    const layerY = baseY - farFrac * 68;
    const layerAmp = amp * lerp(0.55, 1.05, farFrac);
    const freqSeed = 1.2 + i * 2.1 + rnd() * 0.8;
    const camX = parallaxX * lerp(0.06, 0.24, 1 - farFrac);

    const tone = Math.round(lerp(18, 62, farFrac * clamp(mist)));
    const r = Math.round(tone + warm * lerp(6, 16, farFrac));
    const g = Math.round(tone + warm * lerp(2, 7, farFrac));
    const b = Math.round(tone + 3 - warm * lerp(2, 8, farFrac));
    ctx.fillStyle = `rgba(${r},${g},${b},${lerp(0.92, 0.52, farFrac).toFixed(3)})`;

    ctx.beginPath();
    ctx.moveTo(-24, height);
    for (let sx = -24; sx <= width + 24; sx += 24) {
      const wx = sx + camX;
      const h =
        Math.sin(wx * 0.0021 + freqSeed) * layerAmp * 0.52 +
        Math.cos(wx * 0.0049 - freqSeed * 1.3) * layerAmp * 0.28 +
        Math.sin(wx * 0.011 + freqSeed * 2.1) * layerAmp * 0.14 +
        Math.cos(wx * 0.023 + freqSeed) * layerAmp * 0.06;
      ctx.lineTo(sx, layerY - Math.max(-layerAmp * 0.25, h + layerAmp * 0.48));
    }
    ctx.lineTo(width + 24, height);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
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
