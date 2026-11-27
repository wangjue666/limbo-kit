export const TAU = Math.PI * 2;

export type Rng = () => number;

export function clamp(v: number, a = 0, b = 1): number {
  return Math.min(b, Math.max(a, v));
}

export function smooth(p: number): number {
  const x = clamp(p);
  return x * x * (3 - 2 * x);
}

export function easeOut(p: number): number {
  return 1 - (1 - clamp(p)) ** 3;
}

export function easeIn(p: number): number {
  return clamp(p) ** 2;
}

export function ramp(t: number, a: number, b: number): number {
  return b <= a ? (t >= a ? 1 : 0) : clamp((t - a) / (b - a));
}

export function lerp(a: number, b: number, p: number): number {
  return a + (b - a) * p;
}

/** Deterministic seeded PRNG (Mulberry32) for seek-safe procedural rendering. */
export function mulberry32(seed: number): Rng {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
