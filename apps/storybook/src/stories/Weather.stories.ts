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
  title: 'Weather/Limbo Weather',
  argTypes: {
    rain: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    snow: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    blizzard: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    snowCover: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    wind: { control: { type: 'range', min: 0, max: 1.2, step: 0.05 } },
    windDir: { control: 'select', options: [-1, 1] },
    lightning: { control: 'boolean' },
    lightningInterval: { control: { type: 'range', min: 1.5, max: 8, step: 0.5 } },
    earthquake: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    groundCracks: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    warm: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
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
  render: (args) => {
    const yAt = (x: number): number =>
      680 - smooth(ramp(x, 650, 1450)) * 48 + Math.sin(x * 0.008) * 5;
    const scale = 1.65;

    return createCanvasPreview({
      duration: 14,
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
