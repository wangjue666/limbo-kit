# limbo-kit

Limbo-style silhouette Canvas2D assets, weather/environment systems, IK characters, props, and MotionHarness 5-layer stage.

## Subpath Imports

```ts
import { createLimboStage } from 'limbo-kit/stage';
import { motionProps, runSpan, smooth, ramp } from 'limbo-kit/core';
import {
  drawLimboAtmosphere,
  createTerrainProfile,
  drawLimboTerrain,
  drawTyndallRays,
} from 'limbo-kit/env';
import { drawWeather, withEarthquakeShake } from 'limbo-kit/weather';
import { drawLimboBoy, drawLimboGirl, drawLimboElder } from 'limbo-kit/chars';
import { drawLimboBoat, drawHangingLantern } from 'limbo-kit/props';
```

## AI Agent Skill

This package ships a built-in Agent Skill in [`./skills/limbo-kit/SKILL.md`](./skills/limbo-kit/SKILL.md) (with API cheatsheets in [`./skills/limbo-kit/references/assets.md`](./skills/limbo-kit/references/assets.md)) so AI coding agents can immediately learn the Z-order, anti-slip `motionProps` gait, and `createLimboStage` conventions.

Install the Skill into your project (or globally) with the zero-dependency CLI:

```sh
npx limbo-kit init-skill           # installs to .agents/skills/limbo-kit
npx limbo-kit init-skill --global  # installs to ~/.gemini/config/skills/limbo-kit
npx limbo-kit init-skill --dir custom/path/limbo-kit --force
```
