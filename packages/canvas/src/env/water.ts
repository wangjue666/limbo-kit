import { amberB, clamp, cool, lerp, mulberry32, softGlow } from '@limbo-kit/core';

/** Renders a flowing horizontal river of time / history with shimmering streaks. */
export function drawHistoryRiver(
  ctx: CanvasRenderingContext2D,
  yBase: number,
  t: number,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  const rg = ctx.createLinearGradient(0, yBase - 12, 0, 760);
  rg.addColorStop(0, 'rgba(130,152,185,0.18)');
  rg.addColorStop(0.35, 'rgba(224,182,124,0.14)');
  rg.addColorStop(1, 'rgba(9,9,13,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, yBase - 8, 1920, 140);

  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const lane = i % 4;
    const speed = 36 + lane * 14;
    const x = ((i * 155 + t * speed) % 2160) - 180;
    const y = yBase + 6 + lane * 16 + Math.sin(t * 1.4 + i) * 3;
    const len = 65 + (i % 3) * 42;
    ctx.strokeStyle = i % 3 === 0 ? amberB(0.36) : cool(0.28);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.restore();
}

export interface SeaOptions {
  /** Base horizon/waterline Y coordinate. Default 640. */
  waterY?: number;
  /** Bottom fade boundary Y. Default 1080. */
  bottom?: number;
  /** Primary ocean swell amplitude in pixels. Default 10. */
  swell?: number;
  /** Secondary choppy wave amplitude in pixels. Default 4. */
  chop?: number;
  /** Wave propagation speed multiplier. Default 1. */
  speed?: number;
  /** Warmth tint in [0, 1]. Default 0.1. */
  warm?: number;
  /** Horizontal center of moonlight / Tyndall reflection shimmer. Default 860. */
  lightX?: number;
  /** Surface reflection shimmer strength in [0, 1]. Default 0.55. */
  lightStrength?: number;
  /** Horizon mist veil in [0, 1]. Default 0.75. */
  mist?: number;
  width?: number;
  seed?: number;
  alpha?: number;
}

/** Deterministic ocean surface wave Y elevation at `(x, t)` for syncing boats or floating props. */
export function seaWaveY(
  x: number,
  t: number,
  {
    waterY = 640,
    swell = 10,
    chop = 4,
    speed = 1,
  }: Pick<SeaOptions, 'waterY' | 'swell' | 'chop' | 'speed'> = {},
): number {
  const s = speed;
  return (
    waterY +
    Math.sin(x * 0.0045 - t * 1.15 * s) * swell +
    Math.cos(x * 0.0115 + t * 1.75 * s) * chop +
    Math.sin(x * 0.024 - t * 2.4 * s) * (chop * 0.38)
  );
}

/** Numerical wave slope at `(x, t)` for natural boat rocking/pitching. */
export function seaWaveSlope(
  x: number,
  t: number,
  opts?: Pick<SeaOptions, 'waterY' | 'swell' | 'chop' | 'speed'>,
): number {
  return (seaWaveY(x + 12, t, opts) - seaWaveY(x - 12, t, opts)) / 24;
}

/** Renders a multi-strata Limbo sea with horizon mist, rolling waves, and shimmering light glints. */
export function drawLimboSea(
  ctx: CanvasRenderingContext2D,
  t: number,
  {
    waterY = 640,
    bottom = 1080,
    swell = 10,
    chop = 4,
    speed = 1,
    warm = 0.1,
    lightX = 860,
    lightStrength = 0.55,
    mist = 0.75,
    width = 1920,
    seed = 521,
    alpha = 1,
  }: SeaOptions = {},
): void {
  if (alpha <= 0.005) return;
  const rnd = mulberry32(seed);
  const depth = Math.max(80, bottom - waterY);

  ctx.save();
  ctx.globalAlpha *= clamp(alpha);

  // Soft horizon atmospheric mist band
  if (mist > 0.01) {
    const mg = ctx.createLinearGradient(0, waterY - 46, 0, waterY + 56);
    const mr = Math.round(lerp(156, 212, warm));
    const mgc = Math.round(lerp(168, 192, warm));
    const mb = Math.round(lerp(186, 162, warm));
    mg.addColorStop(0, `rgba(${mr},${mgc},${mb},0)`);
    mg.addColorStop(0.5, `rgba(${mr},${mgc},${mb},${(0.26 * mist).toFixed(3)})`);
    mg.addColorStop(1, `rgba(${mr},${mgc},${mb},0)`);
    ctx.fillStyle = mg;
    ctx.fillRect(0, waterY - 46, width, 102);
  }

  // 3 layered parallax sea wave strata
  const strata = [
    { offsetY: -10, ampScale: 0.42, speedMul: 0.65, topCol: '#242934', rimA: 0.22 },
    { offsetY: 16, ampScale: 0.72, speedMul: 0.85, topCol: '#13161e', rimA: 0.28 },
    { offsetY: 46, ampScale: 1.0, speedMul: 1.0, topCol: '#07080c', rimA: 0.34 },
  ];

  const step = 18;
  for (let idx = 0; idx < strata.length; idx++) {
    const st = strata[idx];
    const base = waterY + st.offsetY;
    const wg = ctx.createLinearGradient(0, base - 16, 0, bottom);
    wg.addColorStop(0, st.topCol);
    wg.addColorStop(0.55, '#07080c');
    wg.addColorStop(1, '#09090d');

    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(0, bottom);
    for (let x = 0; x <= width; x += step) {
      const y = seaWaveY(x + idx * 140, t, {
        waterY: base,
        swell: swell * st.ampScale,
        chop: chop * st.ampScale,
        speed: speed * st.speedMul,
      });
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, bottom);
    ctx.closePath();
    ctx.fill();

    // Subtle crest rim light
    ctx.strokeStyle =
      warm > 0.4
        ? amberB(st.rimA * (0.6 + lightStrength * 0.4))
        : `rgba(202,214,230,${(st.rimA * (0.6 + lightStrength * 0.4)).toFixed(3)})`;
    ctx.lineWidth = idx === 2 ? 1.3 : 1.0;
    ctx.beginPath();
    for (let x = 0; x <= width; x += step) {
      const y = seaWaveY(x + idx * 140, t, {
        waterY: base,
        swell: swell * st.ampScale,
        chop: chop * st.ampScale,
        speed: speed * st.speedMul,
      });
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Shimmering light path across rolling waves
  if (lightStrength > 0.02) {
    const rgb = warm > 0.4 ? '246,214,162' : '220,232,246';
    ctx.save();
    ctx.translate(lightX, waterY + 26);
    ctx.scale(2.4, 0.45);
    softGlow(ctx, 0, 0, 180, 0.24 * lightStrength, rgb);
    ctx.restore();

    ctx.lineCap = 'round';
    for (let k = 0; k < 24; k++) {
      const fy = (k / 24) * Math.min(260, depth * 0.72);
      const spreadX = lerp(90, 290, fy / 260);
      const gx = lightX + (rnd() - 0.5) * spreadX + Math.sin(t * 1.4 + k) * 14;
      const gy = waterY + 8 + fy;
      const len = lerp(16, 62, 1 - fy / 280) * (0.6 + 0.4 * Math.sin(t * 2.1 + k * 1.3));
      const ga = (1 - fy / 290) * 0.36 * lightStrength;
      ctx.strokeStyle = `rgba(${rgb},${ga.toFixed(3)})`;
      ctx.lineWidth = lerp(2.2, 1.0, fy / 280);
      ctx.beginPath();
      ctx.moveTo(gx - len * 0.5, gy);
      ctx.lineTo(gx + len * 0.5, gy);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export interface LakeOptions {
  /** Calm lake waterline Y coordinate. Default 680. */
  waterY?: number;
  /** Bottom fade boundary Y. Default 1080. */
  bottom?: number;
  /** Subtle surface ripple shimmer intensity in [0, 1]. Default 0.55. */
  ripples?: number;
  /** Warmth tint in [0, 1]. Default 0.1. */
  warm?: number;
  /** Horizontal center of surface light reflection. Default 680. */
  lightX?: number;
  /** Surface reflection pool strength in [0, 1]. Default 0.65. */
  lightStrength?: number;
  /** Soft feathered mist blur across the far shoreline in [0, 1]. Default 0.85. */
  shoreMist?: number;
  /** Edge shoreline silhouette reeds in [0, 1]. Default 0. */
  reeds?: number;
  width?: number;
  seed?: number;
  alpha?: number;
}

/**
 * Renders a calm, misty Limbo lake surface with feathered shoreline fog,
 * broad luminous surface bounce glow, gentle ripples, and optional edge reeds.
 */
export function drawLimboLake(
  ctx: CanvasRenderingContext2D,
  t: number,
  {
    waterY = 680,
    bottom = 1080,
    ripples = 0.55,
    warm = 0.1,
    lightX = 680,
    lightStrength = 0.65,
    shoreMist = 0.85,
    reeds = 0,
    width = 1920,
    seed = 547,
    alpha = 1,
  }: LakeOptions = {},
): void {
  if (alpha <= 0.005) return;
  const rnd = mulberry32(seed);
  const depth = Math.max(80, bottom - waterY);

  ctx.save();
  ctx.globalAlpha *= clamp(alpha);

  // Softly feathered lake water body (transitions gently from horizon mist into deep water)
  const topR = Math.round(lerp(92, 118, warm));
  const topG = Math.round(lerp(98, 108, warm));
  const topB = Math.round(lerp(108, 96, warm));
  const midR = Math.round(lerp(48, 62, warm));
  const midG = Math.round(lerp(52, 56, warm));
  const midB = Math.round(lerp(60, 50, warm));

  const lakeG = ctx.createLinearGradient(0, waterY - 22, 0, bottom);
  lakeG.addColorStop(0, `rgba(${topR},${topG},${topB},0)`);
  lakeG.addColorStop(0.08, `rgba(${topR},${topG},${topB},0.72)`);
  lakeG.addColorStop(0.32, `rgba(${midR},${midG},${midB},0.88)`);
  lakeG.addColorStop(0.75, 'rgba(14,16,22,0.96)');
  lakeG.addColorStop(1, '#09090d');
  ctx.fillStyle = lakeG;
  ctx.fillRect(0, waterY - 22, width, depth + 22);

  // Feathered misty horizon veil (avoids harsh line, matching classic Limbo lake)
  if (shoreMist > 0.01) {
    const mr = Math.round(lerp(186, 224, warm));
    const mg = Math.round(lerp(192, 202, warm));
    const mb = Math.round(lerp(202, 174, warm));
    const hg = ctx.createLinearGradient(0, waterY - 38, 0, waterY + 42);
    hg.addColorStop(0, `rgba(${mr},${mg},${mb},0)`);
    hg.addColorStop(0.45, `rgba(${mr},${mg},${mb},${(0.32 * shoreMist).toFixed(3)})`);
    hg.addColorStop(1, `rgba(${mr},${mg},${mb},0)`);
    ctx.fillStyle = hg;
    ctx.fillRect(0, waterY - 38, width, 80);
  }

  // Broad luminous water reflection pool (Tyndall / moonlight bounce)
  if (lightStrength > 0.02) {
    const rgb = warm > 0.4 ? '246,214,162' : '226,234,244';
    ctx.save();
    ctx.translate(lightX, waterY + 24);
    ctx.scale(2.8, 0.36);
    softGlow(ctx, 0, 0, 260, 0.36 * lightStrength, rgb);
    softGlow(ctx, 0, 0, 120, 0.24 * lightStrength, '255,252,245');
    ctx.restore();
  }

  // Calm horizontal mirror ripples
  if (ripples > 0.01) {
    ctx.lineCap = 'round';
    const count = 26;
    const rgb = warm > 0.4 ? '246,214,162' : '212,224,238';
    for (let i = 0; i < count; i++) {
      const fy = (i / count) * Math.min(240, depth * 0.72);
      const rx = ((rnd() * width + t * (6 + rnd() * 10)) % (width + 180)) - 90;
      const ry = waterY + 10 + fy;
      const len = lerp(34, 130, rnd()) * (0.7 + 0.3 * Math.sin(t * 1.1 + i));
      const distFactor = Math.max(0.25, 1 - Math.abs(rx - lightX) / (width * 0.65));
      const a = (1 - fy / 260) * 0.2 * clamp(ripples) * distFactor;
      ctx.strokeStyle = `rgba(${rgb},${a.toFixed(3)})`;
      ctx.lineWidth = lerp(1.6, 0.8, fy / 260);
      ctx.beginPath();
      ctx.moveTo(rx - len * 0.5, ry);
      ctx.lineTo(rx + len * 0.5, ry);
      ctx.stroke();
    }
  }

  // Optional far shoreline reeds silhouette
  if (reeds > 0.01) {
    ctx.strokeStyle = `rgba(5,6,8,${(0.85 * clamp(reeds)).toFixed(3)})`;
    ctx.lineCap = 'round';
    for (let side = 0; side < 2; side++) {
      const baseX = side === 0 ? 48 : width - 170;
      for (let i = 0; i < 8; i++) {
        const rx = baseX + i * 16 + (rnd() - 0.5) * 6;
        const rh = 42 + rnd() * 48;
        const sway = Math.sin(t * 1.4 + i + side * 2) * 5;
        ctx.lineWidth = 2.4 - (i % 2) * 0.6;
        ctx.beginPath();
        ctx.moveTo(rx, waterY + 18);
        ctx.quadraticCurveTo(rx + sway * 0.4, waterY + 18 - rh * 0.55, rx + sway, waterY + 18 - rh);
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}
