import {
  type ArmPose,
  type BackAttachmentType,
  drawLimboBoy,
  drawLimboElder,
  drawLimboGirl,
  drawLimboTeenBoy,
  drawLimboTeenGirl,
  type ElderHairStyle,
  type GirlHairStyle,
  type HandAttachmentType,
  type HeadAttachmentType,
  type TeenGirlHairStyle,
} from '@limbo-kit/canvas/chars';
import { drawLimboAtmosphere, drawLimboTerrain } from '@limbo-kit/canvas/env';
import { motionProps, ramp, smooth } from '@limbo-kit/core';
import type { Meta, StoryObj } from 'storybook-html-rsbuild';
import { createCanvasPreview } from '../helpers/canvas-stage.js';
import { resolveLocale } from '../i18n/locale.js';

interface CharArgs {
  character: 'boy' | 'girl' | 'teenBoy' | 'teenGirl' | 'elder';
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
  girlHairStyle: GirlHairStyle;
  headscarf: number;
  hoodie: number;
  backpack: number;
  hairStyle: TeenGirlHairStyle;
  scarf: number;
  elderHairStyle: ElderHairStyle;
  beard: number;
  coatCollar: number;
  cane: number;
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
  title: '角色/角色阵容',
  argTypes: {
    character: {
      name: '角色选择 (character)',
      control: {
        type: 'select',
        labels: {
          boy: '小男孩 (Boy)',
          girl: '小女孩 (Girl)',
          teenBoy: '大男孩 (TeenBoy)',
          teenGirl: '大女孩 (TeenGirl)',
          elder: '长辈 / 父亲 (Elder)',
        },
      },
      options: ['boy', 'girl', 'teenBoy', 'teenGirl', 'elder'],
      table: { category: '角色与外观' },
    },
    walking: {
      name: '自动行走 (walking)',
      control: 'boolean',
      table: { category: '步态与姿态' },
    },
    run: {
      name: '奔跑权重 (run)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '步态与姿态' },
    },
    dir: {
      name: '朝向 (dir)',
      control: { type: 'select', labels: { '1': '向右 (1)', '-1': '向左 (-1)' } },
      options: [1, -1],
      table: { category: '步态与姿态' },
    },
    lean: {
      name: '前倾角度 (lean)',
      control: { type: 'range', min: -0.4, max: 0.5, step: 0.02 },
      table: { category: '步态与姿态' },
    },
    headBow: {
      name: '低头 (headBow)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '步态与姿态' },
    },
    lookUp: {
      name: '抬头仰望 (lookUp)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '步态与姿态' },
    },
    sit: {
      name: '坐姿 (sit)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '步态与姿态' },
    },
    crouch: {
      name: '蹲伏 (crouch)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '步态与姿态' },
    },
    push: {
      name: '推箱子动作 (push)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '步态与姿态' },
    },
    jump: {
      name: '跳跃滞空 (jump)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '步态与姿态' },
    },
    tired: {
      name: '疲惫佝偻 [长辈] (tired)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '角色与外观' },
    },
    girlHairStyle: {
      name: '发型 [小女孩] (girlHairStyle)',
      control: {
        type: 'select',
        labels: {
          ponytail: '单马尾 (ponytail)',
          twintails: '双马尾 (twintails)',
          bob: '现代波波头 (bob)',
        },
      },
      options: ['ponytail', 'twintails', 'bob'],
      table: { category: '角色与外观' },
    },
    headscarf: {
      name: '头巾 [小女孩] (headscarf)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '角色与外观' },
    },
    hoodie: {
      name: '连帽领 [大男孩] (hoodie)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '角色与外观' },
    },
    backpack: {
      name: '双肩包 [大男孩] (backpack)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '角色与外观' },
    },
    hairStyle: {
      name: '发型 [大女孩] (hairStyle)',
      control: {
        type: 'select',
        labels: { long: '及腰长发 (long)', ponytail: '高马尾 (ponytail)' },
      },
      options: ['long', 'ponytail'],
      table: { category: '角色与外观' },
    },
    scarf: {
      name: '围巾 [大女孩] (scarf)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '角色与外观' },
    },
    elderHairStyle: {
      name: '发型 [长辈] (elderHairStyle)',
      control: {
        type: 'select',
        labels: {
          short: '沉稳短发 (short)',
          swept: '沧桑背头 (swept)',
          hat: '经典礼帽 (hat)',
        },
      },
      options: ['short', 'swept', 'hat'],
      table: { category: '角色与外观' },
    },
    beard: {
      name: '胡须 [长辈] (beard)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '角色与外观' },
    },
    coatCollar: {
      name: '风衣立领 [长辈] (coatCollar)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '角色与外观' },
    },
    cane: {
      name: '拐杖 [长辈] (cane)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '角色与外观' },
    },
    eyeSmile: {
      name: '微笑弯眼 (eyeSmile)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '眼神与轮廓' },
    },
    eyeWide: {
      name: '惊愕睁大 (eyeWide)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '眼神与轮廓' },
    },
    eyeBlink: {
      name: '眨眼 (eyeBlink)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '眼神与轮廓' },
    },
    eyeDim: {
      name: '眼神黯淡 (eyeDim)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '眼神与轮廓' },
    },
    eyeBeam: {
      name: '目光光束 (eyeBeam)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '眼神与轮廓' },
    },
    eyeAngry: {
      name: '敌意斜眼 (eyeAngry)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '眼神与轮廓' },
    },
    rimGlow: {
      name: '头部逆光 (rimGlow)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '眼神与轮廓' },
    },
    outlineGlow: {
      name: '轮廓描边光 (outlineGlow)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '眼神与轮廓' },
    },
    armPose: {
      name: '手臂姿态覆盖 (armPose)',
      control: {
        type: 'select',
        labels: {
          '': '自动推断 (auto)',
          swing: '自然摆臂 (swing)',
          push: '推物体 (push)',
          crouch: '抱膝蹲 (crouch)',
          jump: '跳跃举臂 (jump)',
          reach: '伸手够物 (reach)',
          openHands: '摊开双手 (openHands)',
          holdFront: '身前持物 (holdFront)',
          holdLow: '低垂拎物 (holdLow)',
          holdUp: '高举火把 (holdUp)',
          untie: '伸手解索 (untie)',
        },
      },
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
      table: { category: '可插拔挂件' },
    },
    hand: {
      name: '手持挂件 (hand)',
      control: {
        type: 'select',
        labels: {
          '': '无 (none)',
          orb: '微光球 (orb)',
          torch: '火把 (torch)',
          knife: '利刃 (knife)',
          gold: '金块 (gold)',
          lanternBook: '发光书 (lanternBook)',
          satchel: '提包 (satchel)',
          chefPan: '平底锅 (chefPan)',
        },
      },
      options: ['', 'orb', 'torch', 'knife', 'gold', 'lanternBook', 'satchel', 'chefPan'],
      table: { category: '可插拔挂件' },
    },
    headWear: {
      name: '头部穿戴 (headWear)',
      control: {
        type: 'select',
        labels: {
          '': '无 (none)',
          crown: '王冠 (crown)',
          parasite: '脑虫 (parasite)',
          chefHat: '厨师帽 (chefHat)',
        },
      },
      options: ['', 'crown', 'parasite', 'chefHat'],
      table: { category: '可插拔挂件' },
    },
    backAura: {
      name: '背部氛围 (backAura)',
      control: {
        type: 'select',
        labels: {
          '': '无 (none)',
          cloak: '重披风 (cloak)',
          enemyAura: '敌意尖刺 (enemyAura)',
          shadowDemon: '心魔触手 (shadowDemon)',
        },
      },
      options: ['', 'cloak', 'enemyAura', 'shadowDemon'],
      table: { category: '可插拔挂件' },
    },
    debugAnchors: {
      name: '显示骨骼锚点 (debugAnchors)',
      control: 'boolean',
      table: { category: '调试辅助' },
    },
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
    girlHairStyle: 'ponytail',
    headscarf: 0,
    hoodie: 1,
    backpack: 0,
    hairStyle: 'long',
    scarf: 0,
    elderHairStyle: 'short',
    beard: 0,
    coatCollar: 1,
    cane: 0,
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
  name: '交互式角色调参',
  render: (args, context) => {
    const yAt = (x: number): number =>
      680 - smooth(ramp(x, 650, 1300)) * 55 + Math.sin(x * 0.01) * 5;
    const scale = 2.1;

    return createCanvasPreview({
      duration: 10,
      locale: resolveLocale(context.globals),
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
          drawLimboGirl(ctx, m.x, m.y, scale, {
            ...common,
            hairStyle: args.girlHairStyle,
            headscarf: args.headscarf,
          });
        } else if (args.character === 'teenBoy') {
          drawLimboTeenBoy(ctx, m.x, m.y, scale, {
            ...common,
            hoodie: args.hoodie,
            backpack: args.backpack,
          });
        } else if (args.character === 'teenGirl') {
          drawLimboTeenGirl(ctx, m.x, m.y, scale, {
            ...common,
            hairStyle: args.hairStyle,
            scarf: args.scarf,
          });
        } else if (args.character === 'elder') {
          drawLimboElder(ctx, m.x, m.y, scale, {
            ...common,
            tired: args.tired,
            hairStyle: args.elderHairStyle,
            beard: args.beard,
            coatCollar: args.coatCollar,
            cane: args.cane,
          });
        } else {
          drawLimboBoy(ctx, m.x, m.y, scale, common);
        }
      },
    });
  },
};

export const Girl: Story = {
  name: '小女孩',
  args: {
    character: 'girl',
    girlHairStyle: 'ponytail',
    headscarf: 0,
    hand: 'orb',
    outlineGlow: 0.25,
  },
  render: InteractiveCharacter.render,
};

export const TeenBoy: Story = {
  name: '大男孩',
  args: {
    character: 'teenBoy',
    hoodie: 1,
    backpack: 1,
    hand: 'lanternBook',
    outlineGlow: 0.35,
  },
  render: InteractiveCharacter.render,
};

export const TeenGirl: Story = {
  name: '大女孩',
  args: {
    character: 'teenGirl',
    hairStyle: 'ponytail',
    scarf: 1,
    hand: 'orb',
    eyeSmile: 1,
    outlineGlow: 0.35,
  },
  render: InteractiveCharacter.render,
};

export const Elder: Story = {
  name: '长辈 / 父亲',
  args: {
    character: 'elder',
    tired: 0.25,
    elderHairStyle: 'short',
    beard: 0.35,
    coatCollar: 1,
    cane: 0,
    hand: 'satchel',
    outlineGlow: 0.3,
  },
  render: InteractiveCharacter.render,
};

export const CastLineup: Story = {
  name: '全员五人阵容',
  render: (_args, context) => {
    const yAt = (): number => 690;
    return createCanvasPreview({
      duration: 8,
      locale: resolveLocale(context.globals),
      draw: (ctx, t) => {
        drawLimboAtmosphere(ctx, t, { warm: 0.45, fog: 0.88, shafts: 0.4, backlight: 0.85 });
        drawLimboTerrain(ctx, yAt, t, { bottom: 860, grass: 1.0 });

        const m = motionProps((tt) => tt * 65, yAt, t, 0, 1.9, 10.5);

        drawLimboBoy(ctx, 340, 690, 1.9, {
          walk: 1,
          phase: m.phase,
          hand: 'torch',
          rimGlow: 0.65,
          breathT: t,
        });

        drawLimboGirl(ctx, 640, 690, 1.9, {
          walk: 1,
          phase: m.phase + 0.5,
          armPose: 'openHands',
          eyeSmile: 1,
          rimGlow: 0.7,
          breathT: t,
        });

        drawLimboTeenBoy(ctx, 940, 690, 1.9, {
          walk: 1,
          phase: m.phase + 1.0,
          hoodie: 1,
          backpack: 1,
          hand: 'lanternBook',
          outlineGlow: 0.35,
          rimGlow: 0.6,
          breathT: t,
        });

        drawLimboTeenGirl(ctx, 1240, 690, 1.9, {
          walk: 1,
          phase: m.phase + 1.5,
          hairStyle: 'ponytail',
          scarf: 1,
          hand: 'orb',
          eyeSmile: 1,
          outlineGlow: 0.35,
          rimGlow: 0.7,
          breathT: t,
        });

        drawLimboElder(ctx, 1560, 690, 1.9, {
          dir: -1,
          walk: 1,
          phase: m.phase,
          tired: 0.35,
          hand: 'satchel',
          outlineGlow: 0.3,
          rimGlow: 0.6,
          breathT: t,
        });
      },
    });
  },
};
