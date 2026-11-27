import { drawLimboAtmosphere, drawLimboTerrain } from '@limbo-kit/canvas/env';
import {
  drawBearTrap,
  drawGear,
  drawGiantBoulder,
  drawHangingNoose,
  drawIronCage,
  drawIronGate,
  drawLimboBoulder,
  drawObserverEyes,
  drawShadowTendrils,
  drawSpiderLeg,
  drawSpikeBarricade,
  drawTangledBrambles,
} from '@limbo-kit/canvas/props';
import type { Meta, StoryObj } from 'storybook-html-rsbuild';
import { createCanvasPreview } from '../helpers/canvas-stage.js';
import { resolveLocale } from '../i18n/locale.js';

interface HazardArgs {
  untieP: number;
  trapOpen: number;
  gateCloseP: number;
  tendrilGrow: number;
  tendrilCleanse: number;
  spikeRise: number;
  brambleTangle: number;
  predatoryEyes: number;
}

const meta: Meta<HazardArgs> = {
  title: '道具/危机与机关',
  argTypes: {
    untieP: {
      name: '解开绞索进度 (untieP)',
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
      table: { category: '危机机关参数' },
    },
    trapOpen: {
      name: '捕兽夹张开度 (trapOpen)',
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
      table: { category: '危机机关参数' },
    },
    gateCloseP: {
      name: '铁闸下落度 (gateCloseP)',
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
      table: { category: '危机机关参数' },
    },
    tendrilGrow: {
      name: '暗影触须生长 (tendrilGrow)',
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
      table: { category: '危机机关参数' },
    },
    tendrilCleanse: {
      name: '触须净化消散 (tendrilCleanse)',
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
      table: { category: '危机机关参数' },
    },
    spikeRise: {
      name: '尖刺路障升起 (spikeRise)',
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
      table: { category: '危机机关参数' },
    },
    brambleTangle: {
      name: '荆棘纠缠度 (brambleTangle)',
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
      table: { category: '危机机关参数' },
    },
    predatoryEyes: {
      name: '监视眼敌意度 (predatoryEyes)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '危机机关参数' },
    },
  },
  args: {
    untieP: 0.25,
    trapOpen: 0.85,
    gateCloseP: 0.75,
    tendrilGrow: 0.9,
    tendrilCleanse: 0.1,
    spikeRise: 0.9,
    brambleTangle: 0.85,
    predatoryEyes: 0.8,
  },
};

export default meta;
type Story = StoryObj<HazardArgs>;

export const HazardsGallery: Story = {
  name: '危机机关图鉴',
  render: (args, context) =>
    createCanvasPreview({
      duration: 10,
      locale: resolveLocale(context.globals),
      draw: (ctx, t) => {
        drawLimboAtmosphere(ctx, t, { warm: 0.08, fog: 0.9, rain: 0.25, backlight: 0.55 });
        const yAt = (): number => 720;
        drawLimboTerrain(ctx, yAt, t, { bottom: 880, grass: 0.85 });

        drawGear(ctx, 220, 260, 74, 14, t * 0.4);
        drawGear(ctx, 345, 340, 48, 10, -t * 0.62);
        drawSpiderLeg(ctx, 420, 42, 320, 260, 390, 560);
        drawIronCage(ctx, 560, 430, 112, 136);
        drawIronGate(ctx, 810, 720, 210, args.gateCloseP);
        drawHangingNoose(ctx, 1050, 50, 360, args.untieP, t);
        drawLimboBoulder(ctx, 1310, 620, 96, t * 0.45);
        drawGiantBoulder(ctx, 1640, 650, 110);

        drawBearTrap(ctx, 260, 720, args.trapOpen);
        drawSpikeBarricade(ctx, 470, 720, args.spikeRise);
        drawTangledBrambles(ctx, 560, 740, 660, args.brambleTangle, t);
        drawShadowTendrils(ctx, 1060, 720, args.tendrilGrow, args.tendrilCleanse, t);
        drawObserverEyes(ctx, 1340, 320, 2.0, 1, { predatory: args.predatoryEyes });
      },
    }),
};
