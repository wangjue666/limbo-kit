import { describe, expect, it } from 'vitest';
import { computeEarthquakeOffset, lightningFlashAt, windSway } from './index.js';

describe('@limbo-kit/canvas weather', () => {
  it('computes zero seismic offset when intensity is 0 and bounded deterministic offsets otherwise', () => {
    expect(computeEarthquakeOffset(3.2, { intensity: 0 })).toEqual({ dx: 0, dy: 0, rot: 0 });

    const a = computeEarthquakeOffset(4.5, { intensity: 1, maxPx: 18, maxRot: 0.012 });
    const b = computeEarthquakeOffset(4.5, { intensity: 1, maxPx: 18, maxRot: 0.012 });
    expect(a).toEqual(b);
    expect(Math.abs(a.dx)).toBeLessThanOrEqual(18);
    expect(Math.abs(a.dy)).toBeLessThanOrEqual(18);
    expect(Math.abs(a.rot)).toBeLessThanOrEqual(0.012);
  });

  it('schedules deterministic lightning strikes inside interval windows', () => {
    const interval = 4.0;
    let foundActive = false;
    let foundIdle = false;
    for (let t = 0; t < 4.0; t += 0.05) {
      const state = lightningFlashAt(t, interval, 733);
      expect(state).toEqual(lightningFlashAt(t, interval, 733));
      if (state.active) {
        foundActive = true;
        expect(state.intensity).toBeGreaterThan(0);
        expect(state.intensity).toBeLessThanOrEqual(1);
      } else {
        foundIdle = true;
        expect(state.intensity).toBe(0);
      }
    }
    expect(foundActive).toBe(true);
    expect(foundIdle).toBe(true);
  });

  it('computes deterministic windSway reflecting wind direction', () => {
    const left = windSway(2.1, 300, 0.9, -1);
    const right = windSway(2.1, 300, 0.9, 1);
    expect(left).toBe(windSway(2.1, 300, 0.9, -1));
    expect(right).toBeGreaterThan(left);
  });
});
