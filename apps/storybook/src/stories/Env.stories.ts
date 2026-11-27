import { drawLimboBoy } from '@limbo-kit/canvas/chars';
import {
  createDustField,
  createTerrainProfile,
  drawDustField,
  drawHistoryRiver,
  drawLimboAtmosphere,
  drawLimboLake,
  drawLimboRidges,
  drawLimboSea,
  drawLimboTerrain,
  drawTyndallRays,
  seaWaveSlope,
  seaWaveY,
  type TerrainPreset,
} from '@limbo-kit/canvas/env';
import { drawLimboBoat } from '@limbo-kit/canvas/props';
import { lerp, ramp, smooth } from '@limbo-kit/core';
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
  tyndallIntensity: number;
  tyndallAngle: number;
  tyndallSpread: number;
  tyndallRays: number;
  tyndallContrast: number;
  terrainPreset: TerrainPreset;
  ridgeLayers: number;
  waterMode: 'none' | 'lake' | 'sea';
  waterRipples: number;
  seaSwell: number;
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
    tyndallIntensity: {
      name: '丁达尔光强 (intensity)',
      control: { type: 'range', min: 0, max: 1.5, step: 0.05 },
      table: { category: '丁达尔体积光' },
    },
    tyndallAngle: {
      name: '丁达尔角度 (angle)',
      control: { type: 'range', min: -0.9, max: 0.9, step: 0.02 },
      table: { category: '丁达尔体积光' },
    },
    tyndallSpread: {
      name: '光束张角 (spread)',
      control: { type: 'range', min: 0.05, max: 0.9, step: 0.02 },
      table: { category: '丁达尔体积光' },
    },
    tyndallRays: {
      name: '光柱层数 (rayCount)',
      control: { type: 'range', min: 1, max: 9, step: 1 },
      table: { category: '丁达尔体积光' },
    },
    tyndallContrast: {
      name: '暗部压差 (shadowContrast)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '丁达尔体积光' },
    },
    terrainPreset: {
      name: '地形预设 (preset)',
      control: {
        type: 'select',
        labels: {
          plain: '荒原平地 (plain)',
          hills: '连绵丘陵 (hills)',
          cliff: '海岸悬崖 (cliff)',
          valley: '低洼山谷 (valley)',
          slopeUp: '上坡 (slopeUp)',
          slopeDown: '下坡 (slopeDown)',
        },
      },
      options: ['plain', 'hills', 'cliff', 'valley', 'slopeUp', 'slopeDown'],
      table: { category: '地形预设' },
    },
    ridgeLayers: {
      name: '远山层数 (ridgeLayers)',
      control: { type: 'range', min: 0, max: 4, step: 1 },
      table: { category: '地形预设' },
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
    waterMode: {
      name: '水域模式 (waterMode)',
      control: {
        type: 'select',
        labels: {
          none: '无水域 (none)',
          lake: '静谧湖泊 (lake)',
          sea: '起伏大海 (sea)',
        },
      },
      options: ['none', 'lake', 'sea'],
      table: { category: '海洋与湖泊' },
    },
    waterRipples: {
      name: '湖面波纹 (ripples)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '海洋与湖泊' },
    },
    seaSwell: {
      name: '海浪起伏 (swell)',
      control: { type: 'range', min: 2, max: 24, step: 1 },
      table: { category: '海洋与湖泊' },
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
    tyndallIntensity: 0,
    tyndallAngle: 0.48,
    tyndallSpread: 0.38,
    tyndallRays: 5,
    tyndallContrast: 0.55,
    terrainPreset: 'plain',
    ridgeLayers: 2,
    waterMode: 'none',
    waterRipples: 0.55,
    seaSwell: 11,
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
        if (args.tyndallIntensity > 0.01) {
          drawTyndallRays(ctx, t, {
            intensity: args.tyndallIntensity,
            angle: args.tyndallAngle,
            spread: args.tyndallSpread,
            rayCount: args.tyndallRays,
            shadowContrast: args.tyndallContrast,
            warm: args.warm,
            surfaceY: 640,
          });
        }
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

export const TyndallBoatOnLake: Story = {
  name: '丁达尔湖面孤舟',
  args: {
    warm: 0.06,
    tyndallIntensity: 1.05,
    tyndallAngle: 0.52,
    tyndallSpread: 0.34,
    tyndallRays: 5,
    tyndallContrast: 0.68,
    waterRipples: 0.55,
  },
  render: (args, context) =>
    createCanvasPreview({
      duration: 12,
      locale: resolveLocale(context.globals),
      draw: (ctx, t, width, height) => {
        const waterY = 710;

        // Pale Limbo misty sky backdrop (darker upper shadow framing luminous Tyndall corridor)
        const bg = ctx.createLinearGradient(0, 0, 0, waterY + 30);
        const topTone = Math.round(lerp(56, 78, args.warm));
        const midTone = Math.round(lerp(128, 146, args.warm));
        bg.addColorStop(0, `rgb(${topTone},${topTone + 2},${topTone + 4})`);
        bg.addColorStop(
          0.68,
          `rgb(${midTone},${Math.round(midTone - args.warm * 8)},${Math.round(midTone - args.warm * 18)})`,
        );
        bg.addColorStop(
          1,
          `rgb(${Math.round(midTone * 0.74)},${Math.round(midTone * 0.74)},${Math.round(midTone * 0.78)})`,
        );
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Tyndall volumetric light corridor cutting down from upper-left onto the water
        drawTyndallRays(ctx, t, {
          originX: 430,
          originY: -120,
          angle: args.tyndallAngle,
          spread: args.tyndallSpread,
          rayCount: args.tyndallRays,
          intensity: args.tyndallIntensity,
          softness: 0.78,
          warm: args.warm,
          shadowContrast: args.tyndallContrast,
          surfaceY: waterY,
          surfaceGlow: 0.75,
          dust: 0.45,
        });

        // Feathered glassy lake surface catching the light bounce
        drawLimboLake(ctx, t, {
          waterY,
          bottom: height,
          ripples: args.waterRipples,
          warm: args.warm,
          lightX: 730,
          lightStrength: 0.75 * Math.min(1.2, args.tyndallIntensity),
          shoreMist: 0.9,
          reeds: 0.4,
        });

        // Gently bobbing Limbo wooden boat with boy sitting in the stern looking up at the light
        const boatX = 950 + Math.sin(t * 0.35) * 28;
        const boatY = waterY + 8 + Math.sin(t * 1.35) * 3.5;
        const boatTilt = Math.sin(t * 1.15) * 0.022;
        drawLimboBoat(ctx, boatX, boatY, {
          scale: 2.15,
          tilt: boatTilt,
          reflection: 0.5,
          outlineGlow: 0.14,
        });

        ctx.save();
        ctx.translate(boatX, boatY);
        ctx.rotate(boatTilt);
        drawLimboBoy(ctx, 118, -27, 1.48, {
          sit: 1,
          dir: 1,
          lookUp: 0.55,
          rimGlow: 0.38 * Math.min(1.2, args.tyndallIntensity),
          breathT: t,
          shadow: 0,
        });
        ctx.restore();
      },
    }),
};

export const MistySeaAndCliff: Story = {
  name: '迷雾大海与悬崖',
  args: {
    warm: 0.14,
    tyndallIntensity: 0.9,
    tyndallAngle: 0.44,
    tyndallSpread: 0.42,
    tyndallRays: 5,
    tyndallContrast: 0.55,
    ridgeLayers: 3,
    seaSwell: 12,
  },
  render: (args, context) =>
    createCanvasPreview({
      duration: 12,
      locale: resolveLocale(context.globals),
      draw: (ctx, t, width, height) => {
        const seaY = 675;
        const cliffProfile = createTerrainProfile('cliff', {
          baseY: 545,
          edgeX: 760,
          drop: 420,
        });

        drawLimboAtmosphere(ctx, t, {
          warm: args.warm,
          fog: 0.92,
          trees: 0,
          shafts: 0,
          backlight: 0.6,
          fgSilhouette: 0.2,
        });

        drawLimboRidges(ctx, t, {
          baseY: 585,
          layers: args.ridgeLayers,
          amp: 115,
          warm: args.warm,
          mist: 0.82,
        });

        drawTyndallRays(ctx, t, {
          originX: 540,
          originY: -120,
          angle: args.tyndallAngle,
          spread: args.tyndallSpread,
          rayCount: args.tyndallRays,
          intensity: args.tyndallIntensity,
          warm: args.warm,
          shadowContrast: args.tyndallContrast,
          surfaceY: seaY,
          surfaceGlow: 0.6,
        });

        drawLimboSea(ctx, t, {
          waterY: seaY,
          bottom: height,
          swell: args.seaSwell,
          chop: 4.5,
          warm: args.warm,
          lightX: 1120,
          lightStrength: 0.7,
        });

        // Distant sailboat pitching naturally with ocean waves
        const boatX = 1280;
        const boatOpts = { waterY: seaY + 46, swell: args.seaSwell, chop: 4.5, speed: 1 };
        drawLimboBoat(ctx, boatX, seaWaveY(boatX, t, boatOpts) + 4, {
          scale: 1.35,
          tilt: Math.atan(seaWaveSlope(boatX, t, boatOpts)),
          reflection: 0.35,
        });

        // Cliff terrain on left overlooking the sea
        drawLimboTerrain(ctx, cliffProfile, t, {
          x0: 0,
          x1: 960,
          bottom: height,
          grass: 1.1,
          rimLight: 0.28,
        });

        drawLimboBoy(ctx, 670, cliffProfile(670), 1.45, {
          dir: 1,
          rimGlow: 0.65,
          breathT: t,
        });
        void width;
      },
    }),
};

export const TerrainAndRidges: Story = {
  name: '地形与远山预设',
  args: {
    terrainPreset: 'valley',
    ridgeLayers: 3,
    waterMode: 'lake',
    tyndallIntensity: 0.82,
    tyndallAngle: 0.38,
    warm: 0.25,
    grass: 1.0,
    rimLight: 0.26,
  },
  render: (args, context) =>
    createCanvasPreview({
      duration: 12,
      locale: resolveLocale(context.globals),
      draw: (ctx, t, _width, height) => {
        const yAt = createTerrainProfile(args.terrainPreset, {
          baseY: 615,
          edgeX: 860,
          drop: 185,
        });

        drawLimboAtmosphere(ctx, t, {
          warm: args.warm,
          fog: 0.9,
          trees: 0.35,
          shafts: 0,
          backlight: 0.65,
        });

        if (args.ridgeLayers > 0) {
          drawLimboRidges(ctx, t, {
            baseY: 575,
            layers: args.ridgeLayers,
            amp: 120,
            warm: args.warm,
            parallaxX: t * 25,
          });
        }

        if (args.tyndallIntensity > 0.01) {
          drawTyndallRays(ctx, t, {
            originX: 480,
            originY: -120,
            angle: args.tyndallAngle,
            spread: args.tyndallSpread,
            rayCount: args.tyndallRays,
            intensity: args.tyndallIntensity,
            warm: args.warm,
            shadowContrast: args.tyndallContrast,
            surfaceY: args.waterMode === 'none' ? 680 : 700,
          });
        }

        if (args.waterMode === 'lake') {
          drawLimboLake(ctx, t, {
            waterY: 700,
            bottom: height,
            ripples: args.waterRipples,
            warm: args.warm,
            lightX: 960,
            lightStrength: 0.68,
          });
        } else if (args.waterMode === 'sea') {
          drawLimboSea(ctx, t, {
            waterY: 685,
            bottom: height,
            swell: args.seaSwell,
            warm: args.warm,
            lightX: 960,
            lightStrength: 0.68,
          });
        }

        drawLimboTerrain(ctx, yAt, t, {
          bottom: height,
          grass: args.grass,
          rimLight: args.rimLight,
        });
      },
    }),
};

export const TyndallHangingPlatform: Story = {
  name: '丁达尔悬空平台',
  args: {
    warm: 0.04,
    tyndallIntensity: 1.15,
    tyndallAngle: 0.44,
    tyndallSpread: 0.36,
    tyndallRays: 6,
    tyndallContrast: 0.78,
    waterRipples: 0.45,
  },
  render: (args, context) =>
    createCanvasPreview({
      duration: 10,
      locale: resolveLocale(context.globals),
      draw: (ctx, t, width, height) => {
        const waterY = 890;

        // Smoky Limbo slate sky framing the luminous corridor
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, 'rgb(64,66,72)');
        sky.addColorStop(0.55, 'rgb(112,115,122)');
        sky.addColorStop(1, 'rgb(42,44,50)');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        // High-contrast diagonal Tyndall volumetric light + parallel shadow occluder band
        drawTyndallRays(ctx, t, {
          originX: 740,
          originY: -140,
          angle: args.tyndallAngle,
          spread: args.tyndallSpread,
          rayCount: args.tyndallRays,
          intensity: args.tyndallIntensity,
          softness: 0.76,
          warm: args.warm,
          shadowContrast: args.tyndallContrast,
          surfaceY: waterY,
          surfaceGlow: 0.55,
          dust: 0.42,
        });

        // Calm dark water basin along the bottom edge
        drawLimboLake(ctx, t, {
          waterY,
          bottom: height,
          ripples: args.waterRipples,
          warm: args.warm,
          lightX: 1080,
          lightStrength: 0.45,
          shoreMist: 0.75,
        });

        // Left overhanging rocky cliff + timber crane silhouette
        const leftCliff = createTerrainProfile('cliff', {
          baseY: 250,
          edgeX: 430,
          drop: 840,
        });
        drawLimboTerrain(ctx, leftCliff, t, {
          x0: 0,
          x1: 540,
          bottom: height,
          grass: 1.3,
          rimLight: 0.08,
        });

        // Timber frame overhang on cliff edge
        ctx.save();
        ctx.fillStyle = '#050608';
        ctx.strokeStyle = '#050608';
        ctx.fillRect(100, 34, 480, 22);
        ctx.fillRect(185, 0, 22, 260);
        ctx.fillRect(360, 0, 18, 250);
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(205, 210);
        ctx.lineTo(368, 56);
        ctx.moveTo(374, 56);
        ctx.lineTo(480, 195);
        ctx.stroke();
        ctx.restore();

        // Gently swaying hanging rope & wooden platform
        const ropeX = 780;
        const sway = Math.sin(t * 1.1) * 0.025;
        const platY = 815;
        ctx.save();
        ctx.translate(ropeX, 0);
        ctx.rotate(sway);
        ctx.strokeStyle = '#050608';
        ctx.fillStyle = '#050608';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, platY - 120);
        ctx.moveTo(0, platY - 120);
        ctx.lineTo(-145, platY);
        ctx.moveTo(0, platY - 120);
        ctx.lineTo(145, platY);
        ctx.stroke();

        // Wooden plank platform
        ctx.fillRect(-295, platY - 10, 590, 28);
        for (const px of [-240, -10, 215]) {
          ctx.fillRect(px - 22, platY + 18, 44, 18);
        }

        // Boy clinging / climbing on the rope inside the glowing Tyndall mist
        drawLimboBoy(ctx, -18, 520, 1.35, {
          dir: 1,
          armPose: 'reach',
          armAmount: 0.85,
          lean: -0.22,
          headBow: 0.15,
          rimGlow: 0.35,
          breathT: t,
          shadow: 0,
        });
        ctx.restore();
      },
    }),
};
