import type { HeightFn } from '@limbo-kit/core';
import { drawEarthquakeDebris, type EarthquakeDebrisOptions } from './earthquake.js';
import { drawLightning, type LightningOptions } from './lightning.js';
import { drawRain, type RainOptions } from './rain.js';
import { drawSnow, type SnowOptions } from './snow.js';
import { drawWind, type WindOptions } from './wind.js';

export * from './earthquake.js';
export * from './lightning.js';
export * from './rain.js';
export * from './snow.js';
export * from './wind.js';

export interface WeatherOptions {
  rain?: number | RainOptions;
  snow?: number | SnowOptions;
  wind?: number | WindOptions;
  lightning?: number | LightningOptions;
  quakeDebris?: number | EarthquakeDebrisOptions;
  yAt?: HeightFn;
  groundY?: number;
  width?: number;
  height?: number;
  alpha?: number;
}

/** Convenience orchestrator drawing active weather layers in natural Limbo depth order. */
export function drawWeather(ctx: CanvasRenderingContext2D, t: number, opts: WeatherOptions): void {
  const { rain, snow, wind, lightning, quakeDebris, yAt, groundY, width, height, alpha = 1 } = opts;

  const sharedWind =
    typeof wind === 'number'
      ? wind * -1
      : wind?.strength !== undefined
        ? (wind.direction ?? -1) * wind.strength
        : undefined;

  if (lightning !== undefined) {
    const lOpts: LightningOptions =
      typeof lightning === 'number' ? { intensity: lightning } : lightning;
    drawLightning(ctx, t, { width, height, alpha, ...lOpts });
  }

  if (wind !== undefined) {
    const wOpts: WindOptions =
      typeof wind === 'number' ? { strength: Math.abs(wind), direction: wind > 0 ? 1 : -1 } : wind;
    drawWind(ctx, t, { width, height, alpha, ...wOpts });
  }

  if (snow !== undefined) {
    const sOpts: SnowOptions = typeof snow === 'number' ? { intensity: snow } : snow;
    drawSnow(ctx, t, { width, height, wind: sharedWind, alpha, ...sOpts });
  }

  if (rain !== undefined) {
    const rOpts: RainOptions = typeof rain === 'number' ? { intensity: rain } : rain;
    drawRain(ctx, t, { width, height, yAt, groundY, wind: sharedWind, alpha, ...rOpts });
  }

  if (quakeDebris !== undefined) {
    const qOpts: EarthquakeDebrisOptions =
      typeof quakeDebris === 'number' ? { intensity: quakeDebris } : quakeDebris;
    drawEarthquakeDebris(ctx, t, { width, height, yAt, groundY, alpha, ...qOpts });
  }
}
