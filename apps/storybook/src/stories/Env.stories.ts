import {
  createDustField,
  drawDustField,
  drawHistoryRiver,
  drawLimboAtmosphere,
  drawLimboTerrain,
} from '@limbo-kit/canvas/env';
import { ramp, smooth } from '@limbo-kit/core';
import type { Meta, StoryObj } from 'storybook-html-rsbuild';
import { createCanvasPreview } from '../helpers/canvas-stage.js';

interface EnvArgs {
  warm: number;
  fog: number;
  shafts: number;
  rain: number;
  brightness: number;
  trees: number;
  backlight: number;
  fgSilhouette: number;
  coolCyan: number;
  grass: number;
  rimLight: number;
  showRiver: boolean;
}

const meta: Meta<EnvArgs> = {
  title: 'Env/Atmosphere & Terrain',
  argTypes: {
    warm: { control: { type: 'range', min: 0, max: 1, step: 0.02 } },
    fog: { control: { type: 'range', min: 0, max: 1, step: 0.02 } },
    shafts: { control: { type: 'range', min: 0, max: 1, step: 0.02 } },
    rain: { control: { type: 'range', min: 0, max: 1, step: 0.02 } },
    brightness: { control: { type: 'range', min: 0.3, max: 1.5, step: 0.05 } },
    trees: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    backlight: { control: { type: 'range', min: 0, max: 1.2, step: 0.05 } },
    fgSilhouette: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    coolCyan: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    grass: { control: { type: 'range', min: 0, max: 1.6, step: 0.05 } },
    rimLight: { control: { type: 'range', min: 0, max: 0.6, step: 0.02 } },
    showRiver: { control: 'boolean' },
  },
  args: {
    warm: 0.35,
    fog: 0.92,
    shafts: 0.45,
    rain: 0.2,
    brightness: 1,
    trees: 1,
    backlight: 0.72,
    fgSilhouette: 0.55,
    coolCyan: 0,
    grass: 1.05,
    rimLight: 0.24,
    showRiver: false,
  },
};

export default meta;
type Story = StoryObj<EnvArgs>;

export const AtmosphereAndTerrain: Story = {
  render: (args) => {
    const dust = createDustField(82, 19, 1920);
    const yAt = (x: number): number =>
      650 - smooth(ramp(x, 700, 1550)) * 55 + Math.sin(x * 0.008) * 6;
    return createCanvasPreview({
      duration: 16,
      draw: (ctx, t) => {
        drawLimboAtmosphere(ctx, t, {
          warm: args.warm,
          fog: args.fog,
          shafts: args.shafts,
          rain: args.rain,
          brightness: args.brightness,
          trees: args.trees,
          backlight: args.backlight,
          fgSilhouette: args.fgSilhouette,
          coolCyan: args.coolCyan,
          treeShift: t * 28,
        });
        drawDustField(ctx, dust, t, { warm: args.warm });
        if (args.showRiver) {
          drawHistoryRiver(ctx, 640, t, 0.9);
        }
        drawLimboTerrain(ctx, yAt, t, {
          bottom: 840,
          grass: args.grass,
          rimLight: args.rimLight,
        });
      },
    });
  },
};

export const HistoryRiverAndWarmDawn: Story = {
  args: {
    warm: 0.88,
    shafts: 0.7,
    rain: 0,
    showRiver: true,
    grass: 0.85,
  },
  render: AtmosphereAndTerrain.render,
};
