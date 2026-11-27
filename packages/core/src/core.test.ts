import { describe, expect, it } from 'vitest';
import {
  arcDist,
  buildRuns,
  clamp,
  easeIn,
  easeOut,
  fadeIO,
  lerp,
  mixHex,
  motionProps,
  mulberry32,
  ramp,
  runSpan,
  sectionStart,
  slopeAt,
  smooth,
  solveKnee,
} from './index.js';

describe('@limbo-kit/core math & palette', () => {
  it('computes clamp, smooth, ease and ramp deterministically', () => {
    expect(clamp(1.5)).toBe(1);
    expect(clamp(-0.4)).toBe(0);
    expect(smooth(0)).toBe(0);
    expect(smooth(0.5)).toBe(0.5);
    expect(smooth(1)).toBe(1);
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(easeIn(0.5)).toBe(0.25);
    expect(ramp(5, 0, 10)).toBe(0.5);
    expect(ramp(5, 5, 5)).toBe(1);
    expect(ramp(4, 5, 5)).toBe(0);
    expect(lerp(10, 20, 0.25)).toBe(12.5);
  });

  it('produces identical sequences from mulberry32 for the same seed', () => {
    const r1 = mulberry32(42);
    const r2 = mulberry32(42);
    const seq1 = Array.from({ length: 6 }, () => r1());
    const seq2 = Array.from({ length: 6 }, () => r2());
    expect(seq1).toEqual(seq2);
    expect(seq1.every((v) => v >= 0 && v < 1)).toBe(true);
  });

  it('mixes hex colors cleanly', () => {
    expect(mixHex('#000000', '#ffffff', 0)).toBe('rgb(0,0,0)');
    expect(mixHex('#000000', '#ffffff', 1)).toBe('rgb(255,255,255)');
    expect(mixHex('#000000', '#646464', 0.5)).toBe('rgb(50,50,50)');
  });
});

describe('@limbo-kit/core kinematics', () => {
  it('computes slope, arcDist, motionProps, and bounded IK knees', () => {
    const flat = () => 600;
    const sloped = (x: number) => 600 - 0.5 * x;

    expect(slopeAt(flat, 100)).toBe(0);
    expect(slopeAt(sloped, 100)).toBeCloseTo(-0.5, 6);
    expect(arcDist(flat, 0, 100)).toBeCloseTo(100, 4);
    expect(arcDist(sloped, 0, 100)).toBeCloseTo(Math.hypot(100, -50), 4);

    const m = motionProps((t) => t * 100, flat, 2, 0, 1, 10.5);
    expect(m.x).toBe(200);
    expect(m.y).toBe(600);
    expect(m.dir).toBe(1);
    expect(m.walk).toBe(1);
    expect(m.spd).toBeCloseTo(100, 4);

    const [kx, ky] = solveKnee(0, -33, 4, 0, 16.5, 16.5);
    expect(Number.isFinite(kx)).toBe(true);
    expect(Number.isFinite(ky)).toBe(true);
    expect(Math.hypot(kx - 0, ky + 33)).toBeCloseTo(16.5, 4);
  });
});

describe('@limbo-kit/core timeline', () => {
  it('groups consecutive sections into runs and computes spans', () => {
    const runs = buildRuns(
      [
        { i: 0, start: 1, duration: 2, section: 'intro' },
        { i: 1, start: 3.5, duration: 2.5, section: 'intro' },
        { i: 2, start: 7, duration: 3, section: 'climax' },
      ],
      12,
    );
    expect(runs).toHaveLength(2);
    expect(runs[0].start).toBe(1);
    expect(runs[0].end).toBe(7);
    expect(runs[1].end).toBeCloseTo(12.1, 6);
    expect(runSpan(runs[0], 0, 1)).toEqual([1, 6]);
    expect(sectionStart(runs, 'climax')).toBe(7);
    expect(fadeIO(0, 0, 10)).toBe(0);
    expect(fadeIO(5, 0, 10)).toBe(1);
    expect(fadeIO(10, 0, 10)).toBe(0);
  });
});
