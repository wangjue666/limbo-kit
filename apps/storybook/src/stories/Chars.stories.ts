import {
  type ArmPose,
  type BackAttachmentType,
  drawLimboBoy,
  drawLimboElder,
  drawLimboGirl,
  type HandAttachmentType,
  type HeadAttachmentType,
} from '@limbo-kit/canvas/chars';
import { drawLimboAtmosphere, drawLimboTerrain } from '@limbo-kit/canvas/env';
import { motionProps, ramp, smooth } from '@limbo-kit/core';
import type { Meta, StoryObj } from 'storybook-html-rsbuild';
import { createCanvasPreview } from '../helpers/canvas-stage.js';

interface CharArgs {
  character: 'boy' | 'girl' | 'elder';
  walking: boolean;
  run: number;
  dir: 1 | -1;
  lean: number;
  headBow: number;
  lookUp: number;
  sit: number;
  crouch: number;
  push: number;
  jump: number;
  tired: number;
  eyeSmile: number;
  eyeWide: number;
  eyeBlink: number;
  eyeDim: number;
  eyeBeam: number;
  eyeAngry: number;
  rimGlow: number;
  outlineGlow: number;
  armPose: '' | ArmPose;
  hand: '' | HandAttachmentType;
  headWear: '' | HeadAttachmentType;
  backAura: '' | BackAttachmentType;
  debugAnchors: boolean;
}

const meta: Meta<CharArgs> = {
  title: 'Characters/Limbo Cast',
  argTypes: {
    character: { control: 'select', options: ['boy', 'girl', 'elder'] },
    walking: { control: 'boolean' },
    run: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    dir: { control: 'select', options: [1, -1] },
    lean: { control: { type: 'range', min: -0.4, max: 0.5, step: 0.02 } },
    headBow: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    lookUp: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    sit: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    crouch: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    push: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    jump: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    tired: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    eyeSmile: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    eyeWide: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    eyeBlink: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    eyeDim: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    eyeBeam: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    eyeAngry: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    rimGlow: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    outlineGlow: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    armPose: {
      control: 'select',
      options: [
        '',
        'swing',
        'push',
        'crouch',
        'jump',
        'reach',
        'openHands',
        'holdFront',
        'holdLow',
        'holdUp',
        'untie',
      ],
    },
    hand: {
      control: 'select',
      options: ['', 'orb', 'torch', 'knife', 'gold', 'lanternBook', 'satchel', 'chefPan'],
    },
    headWear: { control: 'select', options: ['', 'crown', 'parasite', 'chefHat'] },
    backAura: { control: 'select', options: ['', 'cloak', 'enemyAura', 'shadowDemon'] },
    debugAnchors: { control: 'boolean' },
  },
  args: {
    character: 'boy',
    walking: true,
    run: 0,
    dir: 1,
    lean: 0,
    headBow: 0,
    lookUp: 0,
    sit: 0,
    crouch: 0,
    push: 0,
    jump: 0,
    tired: 0,
    eyeSmile: 0,
    eyeWide: 0,
    eyeBlink: 0,
    eyeDim: 0,
    eyeBeam: 0,
    eyeAngry: 0,
    rimGlow: 0.45,
    outlineGlow: 0.2,
    armPose: '',
    hand: 'orb',
    headWear: '',
    backAura: '',
    debugAnchors: false,
  },
};

export default meta;
type Story = StoryObj<CharArgs>;

export const InteractiveCharacter: Story = {
  render: (args) => {
    const yAt = (x: number): number =>
      680 - smooth(ramp(x, 650, 1300)) * 55 + Math.sin(x * 0.01) * 5;
    const scale = 2.1;

    return createCanvasPreview({
      duration: 10,
      draw: (ctx, t) => {
        drawLimboAtmosphere(ctx, t, { warm: 0.32, fog: 0.85, shafts: 0.3, backlight: 0.8 });
        drawLimboTerrain(ctx, yAt, t, { bottom: 860, grass: 1.0 });

        const xAt = (tt: number): number => (args.walking ? 480 + ((tt * 95) % 960) : 960);
        const m = motionProps(xAt, yAt, t, 480, scale, 10.5);

        const common = {
          walk: args.walking ? m.walk : 0,
          run: args.run,
          phase: m.phase,
          slope: m.slope,
          dir: args.dir,
          lean: args.lean,
          headBow: args.headBow,
          lookUp: args.lookUp,
          sit: args.sit,
          crouch: args.crouch,
          push: args.push,
          jump: args.jump,
          eyeSmile: args.eyeSmile,
          eyeWide: args.eyeWide,
          eyeBlink: args.eyeBlink,
          eyeDim: args.eyeDim,
          eyeBeam: args.eyeBeam,
          eyeAngry: args.eyeAngry,
          rimGlow: args.rimGlow,
          outlineGlow: args.outlineGlow,
          breathT: t,
          armPose: args.armPose || undefined,
          hand: args.hand || null,
          headWear: args.headWear || null,
          backAura: args.backAura || null,
          debugAnchors: args.debugAnchors,
        };

        if (args.character === 'girl') {
          drawLimboGirl(ctx, m.x, m.y, scale, common);
        } else if (args.character === 'elder') {
          drawLimboElder(ctx, m.x, m.y, scale, { ...common, tired: args.tired });
        } else {
          drawLimboBoy(ctx, m.x, m.y, scale, common);
        }
      },
    });
  },
};

export const CastLineup: Story = {
  args: {
    character: 'boy',
  },

  render: () => {
    const yAt = (): number => 690;
    return createCanvasPreview({
      duration: 8,
      draw: (ctx, t) => {
        drawLimboAtmosphere(ctx, t, { warm: 0.45, fog: 0.88, shafts: 0.4, backlight: 0.85 });
        drawLimboTerrain(ctx, yAt, t, { bottom: 860, grass: 1.0 });

        const m = motionProps((tt) => tt * 65, yAt, t, 0, 1.9, 10.5);

        drawLimboBoy(ctx, 480, 690, 1.9, {
          walk: 1,
          phase: m.phase,
          hand: 'torch',
          rimGlow: 0.65,
          breathT: t,
        });

        drawLimboGirl(ctx, 840, 690, 1.9, {
          walk: 1,
          phase: m.phase + 0.6,
          armPose: 'openHands',
          eyeSmile: 1,
          rimGlow: 0.7,
          breathT: t,
        });

        drawLimboElder(ctx, 1220, 690, 1.85, {
          dir: -1,
          walk: 1,
          phase: m.phase,
          tired: 0.4,
          hand: 'lanternBook',
          rimGlow: 0.6,
          breathT: t,
        });

        drawLimboBoy(ctx, 1540, 690, 1.9, {
          dir: -1,
          headWear: 'crown',
          backAura: 'cloak',
          hand: 'knife',
          outlineGlow: 0.45,
          breathT: t,
        });
      },
    });
  },
};
