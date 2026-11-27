import { describe, expect, it } from 'vitest';
import { createTerrainProfile, seaWaveSlope, seaWaveY, type TerrainPreset } from './index.js';

describe('@limbo-kit/canvas env', () => {
  it('generates deterministic terrain presets with expected elevation geometry', () => {
    const presets: TerrainPreset[] = ['plain', 'hills', 'cliff', 'valley', 'slopeUp', 'slopeDown'];
    for (const preset of presets) {
      const fn = createTerrainProfile(preset, { baseY: 640, edgeX: 860, drop: 180 });
      expect(Number.isFinite(fn(0))).toBe(true);
      expect(Number.isFinite(fn(960))).toBe(true);
      expect(Number.isFinite(fn(1920))).toBe(true);
    }

    const cliff = createTerrainProfile('cliff', { baseY: 600, edgeX: 860, drop: 200 });
    expect(cliff(1400)).toBeGreaterThan(cliff(400) + 150);

    const valley = createTerrainProfile('valley', { baseY: 600, drop: 160, width: 1920 });
    expect(valley(960)).toBeGreaterThan(valley(100) + 90);

    const slopeUp = createTerrainProfile('slopeUp', { baseY: 640, drop: 180, width: 1920 });
    expect(slopeUp(1800)).toBeLessThan(slopeUp(120) - 100);
  });

  it('computes deterministic ocean wave height and slope', () => {
    const y1 = seaWaveY(640, 2.5, { waterY: 660, swell: 12, chop: 4 });
    const y2 = seaWaveY(640, 2.5, { waterY: 660, swell: 12, chop: 4 });
    expect(y1).toBe(y2);
    expect(Math.abs(y1 - 660)).toBeLessThanOrEqual(20);

    const slope = seaWaveSlope(640, 2.5, { waterY: 660, swell: 12, chop: 4 });
    expect(Number.isFinite(slope)).toBe(true);
    expect(Math.abs(slope)).toBeLessThan(0.5);
  });
});
