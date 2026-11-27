import { drawLimboAtmosphere, drawLimboTerrain } from '@limbo-kit/canvas/env';
import {
  drawAbacus,
  drawBalanceScale,
  drawBellTower,
  drawBladeSlash,
  drawCodeRings,
  drawCrate,
  drawDosageVial,
  drawGoldPile,
  drawHangingLantern,
  drawHealingBloom,
  drawKnifeSilhouette,
  drawLanternPost,
  drawLimboBed,
  drawNeedleSyringe,
  drawOpenBook,
  drawPlayingCard,
  drawPorchLantern,
  drawStimulantIcon,
  drawStudyDesk,
  drawToySilhouette,
  drawWishEmber,
} from '@limbo-kit/canvas/props';
import type { Meta, StoryObj } from 'storybook-html-rsbuild';
import { createCanvasPreview } from '../helpers/canvas-stage.js';
import { resolveLocale } from '../i18n/locale.js';

const meta: Meta = {
  title: '道具/光源、器物与特效',
};

export default meta;
type Story = StoryObj;

export const LightsAndHope: Story = {
  name: '光源与希望',
  render: (_args, context) =>
    createCanvasPreview({
      duration: 8,
      locale: resolveLocale(context.globals),
      draw: (ctx, t) => {
        drawLimboAtmosphere(ctx, t, { warm: 0.78, fog: 0.85, shafts: 0.55, backlight: 0.88 });
        drawLimboTerrain(ctx, () => 710, t, { bottom: 880, grass: 1.0 });

        drawPorchLantern(ctx, 280, 710, 220, 0.95, t);
        drawLanternPost(ctx, 560, 710, 0.95);
        drawHangingLantern(ctx, 880, 44, 240, Math.sin(t * 1.8) * 0.18, 0.88, t);
        drawWishEmber(ctx, 1180, 680, t, 1.2);
        drawHealingBloom(ctx, 1490, 710, (Math.sin(t * 0.8) + 1) * 0.5);
      },
    }),
};

export const ObjectsAndMetaphors: Story = {
  name: '器物与隐喻',
  render: (_args, context) =>
    createCanvasPreview({
      duration: 8,
      locale: resolveLocale(context.globals),
      draw: (ctx, t) => {
        drawLimboAtmosphere(ctx, t, { warm: 0.4, fog: 0.82, backlight: 0.72 });
        drawLimboTerrain(ctx, () => 740, t, { bottom: 900, grass: 0.7 });

        drawCrate(ctx, 180, 740, 84, { warmEdge: 0.6 });
        drawStudyDesk(ctx, 380, 740, 0.85);
        drawOpenBook(ctx, 570, 710, 1);
        drawBalanceScale(ctx, 760, 680, Math.sin(t * 1.4) * 0.16);
        drawBellTower(ctx, 970, 740, Math.sin(t * 2) * 0.12, (t * 0.35) % 1);
        drawAbacus(ctx, 1210, 660, t);
        drawLimboBed(ctx, 1480, 740, 0.8);
        drawToySilhouette(ctx, 1710, 740, 1.4, 0.9);

        drawKnifeSilhouette(ctx, 240, 260, -0.35, 1.2, 1);
        drawGoldPile(ctx, 430, 280, 1.5, 1);
        drawPlayingCard(ctx, 610, 260, 'A', Math.sin(t) * 0.08);
        drawNeedleSyringe(ctx, 820, 260, 0.35, 1);
        drawDosageVial(ctx, 1020, 310, 48, 120, 0.68, 0.82, 1, t);
        drawStimulantIcon(ctx, 'dumbbell', 1200, 250, 1.2, 1);
        drawStimulantIcon(ctx, 'gamepad', 1320, 250, 1.2, 1);
        drawStimulantIcon(ctx, 'hearts', 1440, 250, 1.2, 1);
        drawStimulantIcon(ctx, 'trophy', 1560, 250, 1.2, 1);
      },
    }),
};

export const FxShowcase: Story = {
  name: '动态特效',
  render: (_args, context) =>
    createCanvasPreview({
      duration: 6,
      locale: resolveLocale(context.globals),
      draw: (ctx, t) => {
        drawLimboAtmosphere(ctx, t, { warm: 0.6, fog: 0.8, shafts: 0.45, backlight: 0.8 });
        drawCodeRings(ctx, 640, 440, 190, t, 1);
        drawBladeSlash(ctx, 1280, 440, (t * 0.6) % 1);
      },
    }),
};
