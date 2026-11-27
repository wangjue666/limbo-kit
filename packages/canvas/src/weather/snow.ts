import { clamp, type HeightFn, lerp, mulberry32, TAU } from '@limbo-kit/core';

export interface SnowOptions {
  /** Snowfall intensity in [0, 1]. Default 0.75. */
  intensity?: number;
  /** Horizontal wind bias in [-1, 1]. Default -0.25. */
  wind?: number;
  /** Blizzard factor in [0, 1]: 0 = gentle drifting flakes, 1 = fierce wind-whipped squall streaks. */
  blizzard?: number;
  /** Particle count at full intensity. Default 180. */
  density?: number;
  width?: number;
  height?: number;
  topY?: number;
  seed?: number;
  alpha?: number;
}

/**
 * Renders Limbo multi-depth snowfall. Smoothly morphs from gentle drifting flakes
 * into howling wind-whipped snow streaks & squall ribbons as `blizzard` increases.
 */
export function drawSnow(
  ctx: CanvasRenderingContext2D,
  t: number,
  {
    intensity = 0.75,
    wind = -0.25,
    blizzard = 0,
    density = 180,
    width = 1920,
    height = 780,
    topY = 0,
    seed = 617,
    alpha = 1,
  }: SnowOptions = {},
): void {
  const amt = clamp(intensity);
  const bliz = clamp(blizzard);
  if (amt <= 0.01 || alpha <= 0.005) return;

  const rnd = mulberry32(seed);
  const count = Math.max(1, Math.round(density * lerp(0.3, 1.2, amt)));
  const spanX = width + 260;
  const spanY = Math.max(120, height - topY + 80);
  const effWind = clamp(wind - bliz * 0.65, -1.5, 1.5);

  ctx.save();
  ctx.globalAlpha *= clamp(alpha);

  // Sweeping wind-shear snow squall ribbons during blizzard
  if (bliz > 0.05) {
    const squalls = 10;
    const squallSpanX = width + 700;
    for (let i = 0; i < squalls; i++) {
      const sx0 = rnd() * squallSpanX;
      const sy0 = topY + rnd() * (spanY - 80);
      const len = 240 + rnd() * 380;
      const thickness = 12 + rnd() * 24;
      const sp = 680 + rnd() * 440;
      const ph = rnd() * TAU;

      const dir = effWind >= 0 ? 1 : -1;
      const sx = ((((sx0 + dir * t * sp) % squallSpanX) + squallSpanX) % squallSpanX) - 350;
      const sy = ((((sy0 + t * 120) % spanY) + spanY) % spanY) + topY - 40;
      const ex = sx - dir * len;
      const ey = sy - len * 0.22;
      const sa = 0.11 * bliz * amt * (0.7 + 0.3 * Math.sin(t * 2.5 + ph));

      const sg = ctx.createLinearGradient(sx, sy, ex, ey);
      sg.addColorStop(0, 'rgba(225,232,240,0)');
      sg.addColorStop(0.5, `rgba(225,232,240,${sa.toFixed(3)})`);
      sg.addColorStop(1, 'rgba(225,232,240,0)');
      ctx.strokeStyle = sg;
      ctx.lineWidth = thickness;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
  }

  // Multi-depth snowflakes / blizzard streaks
  for (let i = 0; i < count; i++) {
    const depth = rnd();
    const x0 = rnd() * spanX;
    const y0 = rnd() * spanY;
    const r = lerp(1.1, 3.6, depth);
    const sp = lerp(0.55, 1.35, depth);
    const ph = rnd() * TAU;

    const windX = effWind * (60 + bliz * 580) * sp;
    const fallY = (68 + bliz * 220) * sp;
    const swayX = Math.sin(t * 1.6 + ph) * (18 * (1 - bliz * 0.75));
    const px = ((((x0 + t * windX + swayX) % spanX) + spanX) % spanX) - 130;
    const py = ((((y0 + t * fallY) % spanY) + spanY) % spanY) + topY - 40;
    const a = amt * lerp(0.24, 0.72, depth) * (0.85 + 0.15 * bliz);

    if (bliz > 0.25) {
      const stretch = bliz * (14 + depth * 24);
      const dx = effWind * stretch;
      const dy = stretch * 0.34;
      ctx.strokeStyle = `rgba(228,234,242,${a.toFixed(3)})`;
      ctx.lineWidth = lerp(0.9, 2.2, depth);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + dx, py + dy);
      ctx.stroke();
    } else {
      ctx.fillStyle = `rgba(232,238,246,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, r * lerp(0.65, 1.15, depth), 0, TAU);
      ctx.fill();
    }
  }

  ctx.restore();
}

/** Draws subtle snow-dusted terrain rim highlight along `yAt(x)`. */
export function drawSnowGroundRim(
  ctx: CanvasRenderingContext2D,
  yAt: HeightFn,
  {
    snowCover = 1,
    x0 = 0,
    x1 = 1920,
    step = 18,
  }: { snowCover?: number; x0?: number; x1?: number; step?: number } = {},
): void {
  const cover = clamp(snowCover);
  if (cover <= 0.01) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let x = x0; x <= x1; x += step) {
    const y = yAt(x) - 1;
    if (x === x0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineTo(x1, yAt(x1) - 1);

  ctx.strokeStyle = `rgba(196,204,216,${(0.34 * cover).toFixed(3)})`;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.strokeStyle = `rgba(228,234,242,${(0.28 * cover).toFixed(3)})`;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}
