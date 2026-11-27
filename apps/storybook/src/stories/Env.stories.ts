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
import { resolveLocale } from '../i18n/locale.js';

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
  title: '环境/大气与地形',
  argTypes: {
    warm: {
      name: '暖色调 (warm)',
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
      table: { category: '大气光影' },
    },
    fog: {
      name: '雾气浓度 (fog)',
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
      table: { category: '大气光影' },
    },
    shafts: {
      name: '体积光束 (shafts)',
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
      table: { category: '大气光影' },
    },
    rain: {
      name: '内置细雨 (rain)',
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
      table: { category: '大气光影' },
    },
    brightness: {
      name: '整体亮度 (brightness)',
      control: { type: 'range', min: 0.3, max: 1.5, step: 0.05 },
      table: { category: '大气光影' },
    },
    trees: {
      name: '远景树柱 (trees)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '大气光影' },
    },
    backlight: {
      name: '中心逆光 (backlight)',
      control: { type: 'range', min: 0, max: 1.2, step: 0.05 },
      table: { category: '大气光影' },
    },
    fgSilhouette: {
      name: '前景剪影 (fgSilhouette)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '大气光影' },
    },
    coolCyan: {
      name: '冷青氛围 (coolCyan)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '大气光影' },
    },
    grass: {
      name: '地面草丛 (grass)',
      control: { type: 'range', min: 0, max: 1.6, step: 0.05 },
      table: { category: '地形与水面' },
    },
    rimLight: {
      name: '地平轮廓光 (rimLight)',
      control: { type: 'range', min: 0, max: 0.6, step: 0.02 },
      table: { category: '地形与水面' },
    },
    showRiver: {
      name: '显示历史长河 (showRiver)',
      control: 'boolean',
      table: { category: '地形与水面' },
    },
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
  name: '大气与地形',
  render: (args, context) => {
    const dust = createDustField(82, 19, 1920);
    const yAt = (x: number): number =>
      650 - smooth(ramp(x, 700, 1550)) * 55 + Math.sin(x * 0.008) * 6;
    return createCanvasPreview({
      duration: 16,
      locale: resolveLocale(context.globals),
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
  name: '历史长河与暖晨',
  args: {
    warm: 0.88,
    shafts: 0.7,
    rain: 0,
    showRiver: true,
    grass: 0.85,
  },
  render: AtmosphereAndTerrain.render,
};
