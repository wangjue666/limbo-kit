---

name: limbo-kit
description: >-
Guides AI agents when first installing or authoring Limbo-style silhouette Canvas2D
scenes, character animations, weather, Tyndall volumetric light rays, terrain/water
presets, and 5-layer MotionHarness stages using the `limbo-kit` package. Use whenever
a project imports `limbo-kit` (or `limbo-kit/core`, `limbo-kit/env`, `limbo-kit/weather`,
`limbo-kit/chars`, `limbo-kit/props`, `limbo-kit/stage`).
---

# limbo-kit Quickstart & Conventions

`limbo-kit` provides deterministic Canvas2D Limbo-style silhouette artwork, IK walking rigs, volumetric lighting, weather systems, procedural terrain/water, and a 5-layer MotionHarness HTML5 stage.

## 1. Install & Import

If linking locally inside a pnpm workspace/monorepo, build `limbo-kit` first (`pnpm build`), then add it with subpath imports:

```sh
pnpm add file:../path/to/limbo-kit/packages/limbo-kit --ignore-workspace
```

Import by subpath (recommended for tree-shaking and clarity):

- `limbo-kit/core`: math, easing (`smooth`, `ramp`, `lerp`), palette (`C`, `amber`, `cool`), IK (`motionProps`), timeline (`buildRuns`, `runSpan`, `fadeIO`)
- `limbo-kit/env`: atmosphere, Tyndall rays, terrain presets, distant ridges, sea/lake/river, dust, static film grain
- `limbo-kit/weather`: rain, snow, wind, lightning, earthquake screen-shake & debris, unified `drawWeather`
- `limbo-kit/chars`: 5 characters (`Boy`, `Girl`, `TeenBoy`, `TeenGirl`, `Elder`) + pluggable attachments & custom callbacks
- `limbo-kit/props`: hazards, lights, objects (including `drawLimboBoat`), slash/ring FX
- `limbo-kit/stage`: `createLimboStage` 5-layer shell + standalone HUD/subtitle/label/end-card helpers

See [references/assets.md](./references/assets.md) for the complete symbol and option reference.

## 2. Six Rules That Prevent Visual Bugs

1. **Draw strictly back-to-front (Z-order)**:
   1. `drawLimboAtmosphere(ctx, t, ...)`
   2. `drawLimboRidges(ctx, t, ...)`
   3. `drawTyndallRays(ctx, t, ...)` (set `surfaceY` if water/ground bounce glow is desired)
   4. Water: `drawLimboSea` / `drawLimboLake` / `drawHistoryRiver`
   5. Ground: `drawLimboTerrain(ctx, yAt, t, ...)` (+ `drawSnowGroundRim(ctx, yAt, ...)` when snowy)
   6. Props (`drawLimboBoat`, crates, lanterns, hazards)
   7. Characters (`drawLimboBoy`, `drawLimboGirl`, `drawLimboTeenBoy`, `drawLimboTeenGirl`, `drawLimboElder`)
   8. Weather overlays (`drawWeather(ctx, t, ...)` — handles lightning -> wind -> snow -> rain -> earthquake debris)
2. **Prevent foot-sliding with `motionProps`**: Never increment a character's gait `phase` independently of `xAt(t)`. Always compute `const m = motionProps(xAt, yAt, t, x0, scale, strideX)` and pass `{ walk: m.walk, phase: m.phase, slope: m.slope, dir: m.dir }` at `(m.x, m.y, scale, ...)`.
3. **Character `(x, y)` is feet-on-ground**: Pass `y = yAt(x)` directly (or adjust for `drawLimboBoat` seat height on waves using `seaWaveY(x, t)`).
4. **Never generate grain per frame**: `createStaticGrainCanvas` creates an offscreen noise texture and must run once during initialization. When using `createLimboStage`, static grain (Layer 4) and dust motes are managed automatically.
5. **Wrap world drawing for earthquakes**: Call `withEarthquakeShake(ctx, t, { intensity }, () => { ... })` around background, terrain, props, and characters together so layers stay locked.
6. **Subtitles & HUD safe zones**: Wrap emphasized words in `[brackets]` inside `lines[].show` (e.g. `"Step into [dawn]."`), pass `clampLabelSafeZone: true` to `createLimboStage` so DOM labels stay clear of top chapter HUD and bottom subtitles, and drive scene beats with `runSpan(run, idxA, idxB)` + `fadeIO(t, a, b)`.

## 3. Minimal 1920x1080 `createLimboStage` Skeleton

```ts
import { fadeIO, motionProps, ramp, runSpan, smooth } from 'limbo-kit/core';
import {
  createTerrainProfile,
  drawLimboAtmosphere,
  drawLimboRidges,
  drawLimboTerrain,
  drawTyndallRays,
} from 'limbo-kit/env';
import { drawLimboBoy } from 'limbo-kit/chars';
import { drawLimboBoat } from 'limbo-kit/props';
import { createLimboStage } from 'limbo-kit/stage';
import { drawWeather, withEarthquakeShake } from 'limbo-kit/weather';

const stage = createLimboStage({
  root: document.getElementById('app')!,
  width: 1920,
  height: 1080,
  pixelRatio: 1,
  clampLabelSafeZone: true,
  timeline: {
    duration: 12,
    endCard: 10,
    items: [
      { i: 0, start: 0, duration: 5, section: 'intro' },
      { i: 1, start: 5, duration: 5, section: 'dawn' },
    ],
  },
  lines: [
    { show: 'Walking through [silent] mist.', section: 'intro' },
    { show: 'Light breaks into [warm] dawn.', section: 'dawn' },
  ],
  chapterTitles: { intro: '01 · Mist', dawn: '02 · Dawn' },
  labels: [['boy', 'Traveler', 'em']],
  source: { tag: '#limbo-kit#', title: 'Demo Scene', url: 'https://example.com' },
  buildArts(ctx, lbl) {
    const yAt = createTerrainProfile('hills', { baseY: 700, amp: 24 });
    return {
      intro(t, run, alpha) {
        const [a, b] = runSpan(run, 0);
        const p = smooth(ramp(t, a, b));
        const m = motionProps((tt) => 420 + (tt - a) * 110, yAt, t, 420, 2.1, 10.5);

        ctx.save();
        ctx.globalAlpha *= alpha * fadeIO(t, a, b);
        withEarthquakeShake(ctx, t, { intensity: 0 }, () => {
          drawLimboAtmosphere(ctx, t, { warm: 0.2, fog: 0.9, backlight: 0.75 });
          drawLimboRidges(ctx, t, { baseY: 590, layers: 3, warm: 0.2 });
          drawTyndallRays(ctx, t, { originX: 520, angle: 0.45, intensity: 0.85, surfaceY: 700 });
          drawLimboTerrain(ctx, yAt, t, { bottom: 1080, grass: 1, rimLight: 0.6 });
          drawLimboBoy(ctx, m.x, m.y, 2.1, {
            walk: m.walk,
            phase: m.phase,
            slope: m.slope,
            dir: m.dir,
            hand: 'orb',
            breathT: t,
          });
          drawWeather(ctx, t, { rain: 0.25, wind: 0.2, yAt });
        });
        lbl('boy', m.x, m.y - 170, p, 'em');
        ctx.restore();
      },
      dawn(t, run, alpha) {
        ctx.save();
        ctx.globalAlpha *= alpha;
        drawLimboAtmosphere(ctx, t, { warm: 0.75, fog: 0.7, backlight: 0.9 });
        drawLimboBoat(ctx, 960, 740, { scale: 1.4, tilt: Math.sin(t) * 0.03 });
        ctx.restore();
      },
    };
  },
});

await stage.prepareFrame(2.5);
// Call stage.dispose() when tearing down.
```

## 4. Verification Checklist After Integrating

1. Verify TypeScript compilation (`tsc --noEmit`) against the `limbo-kit/*` subpath exports.
2. Render multiple timestamps across a walk/weather beat (`prepareFrame(t)`) to confirm feet stay planted on `yAt(x)` without sliding and subtitles/labels do not overlap.
