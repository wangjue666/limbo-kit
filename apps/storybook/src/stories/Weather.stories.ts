import { drawLimboBoy } from '@limbo-kit/canvas/chars';
import { drawLimboAtmosphere, drawLimboTerrain } from '@limbo-kit/canvas/env';
import {
  drawEarthquakeDebris,
  drawGroundCracks,
  drawLightning,
  drawRain,
  drawSnow,
  drawSnowGroundRim,
  drawWind,
  windSway,
  withEarthquakeShake,
} from '@limbo-kit/canvas/weather';
import { motionProps, ramp, smooth } from '@limbo-kit/core';
import type { Meta, StoryObj } from 'storybook-html-rsbuild';
import { createCanvasPreview } from '../helpers/canvas-stage.js';
import { resolveLocale } from '../i18n/locale.js';

interface WeatherArgs {
  rain: number;
  snow: number;
  blizzard: number;
  snowCover: number;
  wind: number;
  windDir: 1 | -1;
  lightning: boolean;
  lightningInterval: number;
  earthquake: number;
  groundCracks: number;
  warm: number;
}

const meta: Meta<WeatherArgs> = {
  title: '天气/天气系统',
  argTypes: {
    rain: {
      name: '降雨强度 (rain)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '雨雪降水' },
    },
    snow: {
      name: '降雪强度 (snow)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '雨雪降水' },
    },
    blizzard: {
      name: '暴风雪程度 (blizzard)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '雨雪降水' },
    },
    snowCover: {
      name: '地面积雪轮廓 (snowCover)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '雨雪降水' },
    },
    wind: {
      name: '风力强度 (wind)',
      control: { type: 'range', min: 0, max: 1.2, step: 0.05 },
      table: { category: '刮风与闪电' },
    },
    windDir: {
      name: '风向 (windDir)',
      control: { type: 'select', labels: { '-1': '向左吹 (-1)', '1': '向右吹 (1)' } },
      options: [-1, 1],
      table: { category: '刮风与闪电' },
    },
    lightning: {
      name: '开启闪电 (lightning)',
      control: 'boolean',
      table: { category: '刮风与闪电' },
    },
    lightningInterval: {
      name: '闪电间隔秒数 (interval)',
      control: { type: 'range', min: 1.5, max: 8, step: 0.5 },
      table: { category: '刮风与闪电' },
    },
    earthquake: {
      name: '地震烈度 (earthquake)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '地震特效' },
    },
    groundCracks: {
      name: '地面裂隙 (groundCracks)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '地震特效' },
    },
    warm: {
      name: '环境暖度 (warm)',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
      table: { category: '大气光影' },
    },
  },
  args: {
    rain: 0.65,
    snow: 0,
    blizzard: 0,
    snowCover: 0,
    wind: 0.45,
    windDir: -1,
    lightning: true,
    lightningInterval: 3.0,
    earthquake: 0,
    groundCracks: 0,
    warm: 0.1,
  },
};

export default meta;
type Story = StoryObj<WeatherArgs>;

export const AllWeatherPlayground: Story = {
  name: '全天气混合联调',
  render: (args, context) => {
    const yAt = (x: number): number =>
      680 - smooth(ramp(x, 650, 1450)) * 48 + Math.sin(x * 0.008) * 5;
    const scale = 1.65;

    return createCanvasPreview({
      duration: 14,
      locale: resolveLocale(context.globals),
      draw: (ctx, t) => {
        const effWind = args.wind * args.windDir;

        withEarthquakeShake(ctx, t, { intensity: args.earthquake }, () => {
          drawLimboAtmosphere(ctx, t, {
            warm: args.warm,
            fog: 0.9,
            rain: 0,
            shafts: args.warm * 0.4,
            backlight: 0.62,
          });

          const flashState = args.lightning
            ? drawLightning(ctx, t, { interval: args.lightningInterval, intensity: 1 })
            : { active: false, intensity: 0, strikeIndex: 0, age: 0 };

          drawLimboTerrain(ctx, yAt, t, {
            bottom: 860,
            grass: 1.15,
            rimLight: 0.24 + flashState.intensity * 0.35,
          });

          if (args.snowCover > 0.01) {
            drawSnowGroundRim(ctx, yAt, { snowCover: args.snowCover });
          }

          if (args.groundCracks > 0.01) {
            drawGroundCracks(ctx, 1120, yAt(1120), args.groundCracks, { scale: 1.5, glow: 0.65 });
          }

          const m = motionProps((tt) => 480 + ((tt * 72) % 920), yAt, t, 480, scale, 10.5);
          const sway = windSway(t, m.x, args.wind, args.windDir);
          drawLimboBoy(ctx, m.x, m.y, scale, {
            ...m,
            lean: -effWind * 0.16 + sway * 0.03,
            eyeWide: Math.max(flashState.intensity, args.earthquake * 0.8),
            rimGlow: 0.35 + flashState.intensity * 0.6,
            breathT: t,
          });

          if (args.wind > 0.02) {
            drawWind(ctx, t, { strength: args.wind, direction: args.windDir });
          }
          if (args.snow > 0.02) {
            drawSnow(ctx, t, { intensity: args.snow, wind: effWind, blizzard: args.blizzard });
          }
          if (args.rain > 0.02) {
            drawRain(ctx, t, { intensity: args.rain, wind: effWind, yAt });
          }
          if (args.earthquake > 0.02) {
            drawEarthquakeDebris(ctx, t, { intensity: args.earthquake, yAt });
          }
        });
      },
    });
  },
};

export const RainAndThunderstorm: Story = {
  name: '暴雨与雷电',
  args: {
    rain: 0.9,
    snow: 0,
    blizzard: 0,
    snowCover: 0,
    wind: 0.5,
    windDir: -1,
    lightning: true,
    lightningInterval: 2.5,
    earthquake: 0,
    groundCracks: 0,
    warm: 0.05,
  },
  render: AllWeatherPlayground.render,
};

export const SnowAndBlizzard: Story = {
  name: '大雪与暴风雪',
  args: {
    rain: 0,
    snow: 0.95,
    blizzard: 0.72,
    snowCover: 0.9,
    wind: 0.75,
    windDir: -1,
    lightning: false,
    earthquake: 0,
    groundCracks: 0,
    warm: 0.08,
  },
  render: AllWeatherPlayground.render,
};

export const GaleWind: Story = {
  name: '强风与落叶',
  args: {
    rain: 0,
    snow: 0,
    blizzard: 0,
    snowCover: 0,
    wind: 1.0,
    windDir: -1,
    lightning: false,
    earthquake: 0,
    groundCracks: 0,
    warm: 0.25,
  },
  render: AllWeatherPlayground.render,
};

export const EarthquakeTremor: Story = {
  name: '地震与裂隙',
  args: {
    rain: 0,
    snow: 0,
    blizzard: 0,
    snowCover: 0,
    wind: 0.15,
    windDir: -1,
    lightning: false,
    earthquake: 0.85,
    groundCracks: 0.95,
    warm: 0.12,
  },
  render: AllWeatherPlayground.render,
};
