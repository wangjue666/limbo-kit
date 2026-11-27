import { clamp, lerp, mulberry32, softGlow } from '@limbo-kit/core';

export interface LightningFlashState {
  active: boolean;
  intensity: number;
  strikeIndex: number;
  age: number;
}

export interface LightningOptions {
  /** Manual flash strength override in [0, 1]. If omitted, auto-scheduled by `interval`. */
  flash?: number;
  /** Seconds between automatic lightning strikes. Default 4.5. */
  interval?: number;
  /** Overall bolt & sky flash intensity multiplier. Default 1. */
  intensity?: number;
  /** Bolt X origin; if omitted, deterministically varies per strike inside the frame. */
  x?: number;
  topY?: number;
  bottomY?: number;
  /** Forked sub-branch count. Default 3. */
  branches?: number;
  /** Full-sky illumination flash strength in [0, 1]. Default 0.36. */
  skyFlash?: number;
  width?: number;
  height?: number;
  seed?: number;
  alpha?: number;
}

/**
 * Pure deterministic lightning scheduler.
 * Triggers a realistic double-flicker strike envelope every `interval` seconds.
 */
export function lightningFlashAt(t: number, interval = 4.5, seed = 733): LightningFlashState {
  if (interval <= 0 || t < 0) {
    return { active: false, intensity: 0, strikeIndex: 0, age: 0 };
  }
  const strikeIndex = Math.floor(t / interval);
  const rnd = mulberry32(seed + strikeIndex * 131);
  const offset = 0.35 + rnd() * Math.max(0.1, interval - 1.1);
  const age = t - (strikeIndex * interval + offset);

  if (age < 0 || age > 0.46) {
    return { active: false, intensity: 0, strikeIndex, age };
  }

  // Primary spike -> brief dip -> secondary re-strike -> exponential tail
  let env = 0;
  if (age < 0.09) {
    env = Math.sin((age / 0.09) * Math.PI);
  } else if (age < 0.16) {
    env = 0.22;
  } else {
    const tail = (age - 0.16) / 0.3;
    env = (1 - tail) * (1 - tail) * 0.85;
  }

  const inten = clamp(env);
  const active = inten > 0.01;
  return { active, intensity: active ? inten : 0, strikeIndex, age };
}

interface BoltSegment {
  points: Array<[number, number]>;
  widthScale: number;
}

function generateBolt(
  startX: number,
  topY: number,
  bottomY: number,
  branches: number,
  seed: number,
): BoltSegment[] {
  const rnd = mulberry32(seed);
  const segments = 14;
  const main: Array<[number, number]> = [[startX, topY]];
  let cx = startX;
  for (let i = 1; i <= segments; i++) {
    const u = i / segments;
    cx += (rnd() - 0.5) * 74;
    main.push([cx, lerp(topY, bottomY, u)]);
  }

  const out: BoltSegment[] = [{ points: main, widthScale: 1 }];
  for (let b = 0; b < branches; b++) {
    const startIdx = 2 + Math.floor(rnd() * Math.max(1, segments - 5));
    const [bx, by] = main[startIdx];
    const dir = rnd() < 0.5 ? -1 : 1;
    const subLen = 3 + Math.floor(rnd() * 4);
    const sub: Array<[number, number]> = [[bx, by]];
    let sx = bx;
    let sy = by;
    for (let s = 1; s <= subLen; s++) {
      sx += dir * (18 + rnd() * 28) + (rnd() - 0.5) * 18;
      sy += 26 + rnd() * 28;
      sub.push([sx, sy]);
    }
    out.push({ points: sub, widthScale: 0.52 });
  }
  return out;
}

/** Renders a Limbo lightning bolt with forked branches and cool sky illumination flash. */
export function drawLightning(
  ctx: CanvasRenderingContext2D,
  t: number,
  {
    flash,
    interval = 4.5,
    intensity = 1,
    x,
    topY = 40,
    bottomY = 640,
    branches = 3,
    skyFlash = 0.36,
    width = 1920,
    height = 760,
    seed = 733,
    alpha = 1,
  }: LightningOptions = {},
): LightningFlashState {
  const scheduled =
    flash !== undefined
      ? {
          active: flash > 0.01,
          intensity: clamp(flash),
          strikeIndex: Math.floor(t / interval),
          age: 0,
        }
      : lightningFlashAt(t, interval, seed);

  const eff = clamp(scheduled.intensity * intensity);
  if (eff <= 0.01 || alpha <= 0.005) {
    return { ...scheduled, intensity: eff, active: false };
  }

  const boltSeed = seed + scheduled.strikeIndex * 97;
  const rnd = mulberry32(boltSeed);
  const startX = x ?? lerp(width * 0.2, width * 0.82, rnd());
  const bolts = generateBolt(startX, topY, bottomY, branches, boltSeed + 19);

  ctx.save();
  ctx.globalAlpha *= clamp(alpha);

  // Full-sky atmospheric flash so Limbo silhouettes stand out sharply
  if (skyFlash > 0.005) {
    const sg = ctx.createRadialGradient(startX, topY + 120, 20, startX, topY + 260, width * 0.8);
    sg.addColorStop(0, `rgba(224,242,255,${(skyFlash * eff).toFixed(3)})`);
    sg.addColorStop(0.45, `rgba(175,205,235,${(skyFlash * 0.45 * eff).toFixed(3)})`);
    sg.addColorStop(1, 'rgba(175,205,235,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, width, height);
  }

  softGlow(ctx, startX, topY + 40, 180 * eff, 0.38 * eff, '186,232,252');

  const passes: Array<{ color: string; width: number }> = [
    { color: `rgba(162,226,245,${(0.32 * eff).toFixed(3)})`, width: 12 },
    { color: `rgba(218,242,255,${(0.65 * eff).toFixed(3)})`, width: 5.5 },
    { color: `rgba(255,255,255,${(0.96 * eff).toFixed(3)})`, width: 2.1 },
  ];

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const pass of passes) {
    ctx.strokeStyle = pass.color;
    for (const seg of bolts) {
      ctx.lineWidth = Math.max(0.8, pass.width * seg.widthScale);
      ctx.beginPath();
      seg.points.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }
  }

  ctx.restore();
  return { ...scheduled, intensity: eff };
}
