# limbo-kit Asset & API Reference

## 1. Characters (`limbo-kit/chars`)

All characters share signature `(ctx, x, y, scale?, opts?) => CharacterAnchors | undefined` where `(x, y)` is the ground contact point under the feet.

| Function            | Notes & Character-Specific Options                                                                                                                                                            |
| :------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `drawLimboBoy`      | Authentic Limbo child silhouette with tousled hair tufts and flared shorts (`BoyOptions = BaseCharOptions`).                                                                                  |
| `drawLimboGirl`     | Modern child silhouette with `hairStyle?: 'ponytail' \| 'twintails' \| 'bob'` (default `'ponytail'`) and `headscarf?: number` (`0..1`, default `0`).                                          |
| `drawLimboTeenBoy`  | Taller teen with `hoodie?: number` (default `1`) and `backpack?: number` (default `0`).                                                                                                       |
| `drawLimboTeenGirl` | Taller teen with `hairStyle?: 'long' \| 'ponytail'` (default `'long'`) and `scarf?: number` (default `0`).                                                                                    |
| `drawLimboElder`    | Tall adult/father with `tired?: number` (default `0`), `hairStyle?: 'short' \| 'swept' \| 'hat'` (default `'short'`), `beard?: number`, `coatCollar?: number` (default `1`), `cane?: number`. |

### Shared `BaseCharOptions`

- **Gait & posture**: `walk`, `run`, `phase`, `slope`, `dir` (`1 | -1`), `lean`, `sit`, `crouch`, `push`, `jump`, `lookUp`, `headBow`, `breathT`, `shadow`, `alpha`, `debugAnchors`
- **Eyes & rim**: `eyeSmile`, `eyeWide`, `eyeBlink`, `eyeDim`, `eyeBeam`, `eyeAngry`, `rimGlow`, `outlineGlow`
- **Arm pose override**: `armPose?: 'swing' | 'push' | 'crouch' | 'jump' | 'reach' | 'openHands' | 'holdFront' | 'holdLow' | 'holdUp' | 'untie'`, `armAmount`
- **Attachments** (string key or `{ type, strength?, alpha? }`):
  - `hand`: `'orb' | 'torch' | 'knife' | 'gold' | 'lanternBook' | 'satchel' | 'chefPan'`
  - `headWear`: `'crown' | 'parasite' | 'chefHat'`
  - `backAura`: `'cloak' | 'enemyAura' | 'shadowDemon'`
  - Custom hooks: `onHand(ctx, anchor, rig)`, `onHead(ctx, anchor, rig)`, `onBack(ctx, anchor, rig)`

---

## 2. Environment (`limbo-kit/env`)

- **`drawLimboAtmosphere(ctx, t, opts)`**: `{ warm, fog, shafts, rain, brightness, treeShift, trees, backlight, fgSilhouette, coolCyan }`
- **`drawTyndallRays(ctx, t, opts)`**: `{ originX, originY, angle, spread, rayCount, intensity, softness, warm, coolCyan, shadowContrast, surfaceY, surfaceGlow, dust, width, height, seed, alpha }`
- **Terrain & Ridges**:
  - `createTerrainProfile(preset, { baseY, amp, edgeX, drop, width })`: presets `'plain' | 'hills' | 'cliff' | 'valley' | 'slopeUp' | 'slopeDown'` returning `HeightFn` `(x) => y`
  - `drawLimboRidges(ctx, t, { baseY, layers, amp, warm, mist, parallaxX, width, height, seed, alpha })`
  - `drawLimboTerrain(ctx, yAt, t, { x0, x1, bottom, grass, step, seed, rimLight })`
- **Water**:
  - `drawLimboSea(ctx, t, { waterY, bottom, swell, chop, speed, warm, lightX, lightStrength, mist, width, seed, alpha })` + `seaWaveY(x, t, opts)` / `seaWaveSlope(x, t, opts)`
  - `drawLimboLake(ctx, t, { waterY, bottom, ripples, warm, lightX, lightStrength, shoreMist, reeds, width, seed, alpha })`
  - `drawHistoryRiver(ctx, yBase, t, alpha)`
- **Particles & Grain**: `createDustField(count?, seed?, width?)`, `drawDustField(ctx, motes, t, opts)`, `createStaticGrainCanvas({ width, height, seed, opacity })`

---

## 3. Weather (`limbo-kit/weather`)

- **`drawWeather(ctx, t, opts)`**: `{ rain, snow, wind, lightning, quakeDebris, yAt, groundY, width, height, alpha }` (each hazard accepts a `number` intensity or options object)
- **Granular helpers**: `drawRain`, `drawSnow`, `drawSnowGroundRim`, `drawWind`, `windSway`, `drawLightning`, `lightningFlashAt`, `withEarthquakeShake`, `computeEarthquakeOffset`, `drawEarthquakeDebris`, `drawGroundCracks`

---

## 4. Props & FX (`limbo-kit/props`)

- **Hazards**: `drawBearTrap`, `drawLimboBoulder`, `drawGiantBoulder`, `drawGear`, `drawSpiderLeg`, `drawObserverEyes`, `drawIronCage`, `drawIronGate`, `drawSpikeBarricade`, `drawTangledBrambles`, `drawShadowTendrils`, `drawHangingNoose`
- **Lights**: `drawPorchLantern`, `drawLanternPost`, `drawHangingLantern`, `drawWishEmber`, `drawHealingBloom`
- **Objects**: `drawCrate`, `drawStudyDesk`, `drawOpenBook`, `drawBalanceScale`, `drawBellTower`, `drawAbacus`, `drawLimboBed`, `drawLimboBoat` (`{ scale, tilt, mast, rigging, anchorCord, reflection, outlineGlow, alpha }`), `drawToySilhouette`, `drawKnifeSilhouette`, `drawGoldPile`, `drawPlayingCard`, `drawNeedleSyringe`, `drawDosageVial`, `drawStimulantIcon`
- **FX**: `drawBladeSlash`, `drawCodeRings`

---

## 5. Core & Stage (`limbo-kit/core`, `limbo-kit/stage`)

- **`limbo-kit/core`**: `TAU`, `clamp`, `smooth`, `easeOut`, `easeIn`, `ramp`, `lerp`, `mulberry32`, `C`, `cream`, `amber`, `amberB`, `cool`, `cyanGlow`, `warnCol`, `white`, `mixHex`, `slopeAt`, `arcDist`, `motionProps`, `solveKnee`, `gaitFoot`, `itemAt`, `runSpan`, `buildRuns`, `fadeIO`, `sectionStart`, `lineP`, `softGlow`
- **`limbo-kit/stage`**: `createLimboStage` (returns `{ prepareFrame(t), dispose() }`), plus `createStageCss`, `PUNCT`, `tokenizeSubtitle`, `makeLine`, `reveal`, `createSubtitleLayer`, `createLabelManager`, `createChapterHud`, `createEndCard`
