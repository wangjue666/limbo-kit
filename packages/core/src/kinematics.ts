import { clamp, lerp, ramp, smooth } from './math.js';

export type HeightFn = (x: number) => number;
export type PositionFn = (t: number) => number;

export interface MotionState {
  x: number;
  y: number;
  dir: 1 | -1;
  walk: number;
  slope: number;
  phase: number;
  spd: number;
}

export interface GaitFoot {
  fx: number;
  fy: number;
  swing: number;
}

export function slopeAt(yAt: HeightFn, x: number): number {
  return (yAt(x + 8) - yAt(x - 8)) / 16;
}

export function arcDist(yAt: HeightFn, x0: number, x1: number, steps = 16): number {
  let d = 0;
  let px = x0;
  let py = yAt(x0);
  for (let i = 1; i <= steps; i++) {
    const nx = lerp(x0, x1, i / steps);
    const ny = yAt(nx);
    d += Math.hypot(nx - px, ny - py);
    px = nx;
    py = ny;
  }
  return d;
}

/** Computes anti-slip IK gait phase and terrain slope from x(t) and y(x). */
export function motionProps(
  xAt: PositionFn,
  yAt: HeightFn,
  t: number,
  x0: number,
  s = 1,
  strideX = 10.5,
): MotionState {
  const x = xAt(t);
  const dt = 0.05;
  const spd = (xAt(t + dt) - xAt(t - dt)) / (2 * dt);
  const dir: 1 | -1 = spd < -1 ? -1 : 1;
  const walk = smooth(ramp(Math.abs(spd), 3, 24));
  const slope = slopeAt(yAt, x);
  const dist = arcDist(yAt, x0, x);
  const phase = (dist / (2 * strideX * s)) * Math.PI;
  return { x, y: yAt(x), dir, walk, slope, phase, spd };
}

/** 2-bone analytical IK knee solver bending forward in facing direction. */
export function solveKnee(
  hx: number,
  hy: number,
  fx: number,
  fy: number,
  L1: number,
  L2: number,
): [number, number] {
  const dx = fx - hx;
  const dy = fy - hy;
  const d = clamp(Math.hypot(dx, dy), 2, L1 + L2 - 0.3);
  const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const angA = Math.acos(cosA);
  const kneeAng = Math.atan2(dy, dx) - angA;
  return [hx + Math.cos(kneeAng) * L1, hy + Math.sin(kneeAng) * L1];
}

export function gaitFoot(
  u: number,
  strideX: number,
  liftH: number,
  effSlope: number,
  biasX = 0,
): GaitFoot {
  if (u < 0.5) {
    const p = u / 0.5;
    const fx = lerp(strideX, -strideX, p) + biasX;
    return { fx, fy: fx * effSlope, swing: 0 };
  }
  const p = (u - 0.5) / 0.5;
  const fx = lerp(-strideX, strideX, smooth(p)) + biasX;
  const lift = Math.sin(p ** 0.72 * Math.PI) * liftH;
  return { fx, fy: fx * effSlope - lift, swing: Math.sin(p * Math.PI) };
}
