# limbo-kit

专注于 **Limbo（地狱边境）剪影视觉资产与 MotionHarness 舞台系统** 的 pnpm Monorepo，使用 TypeScript、Rslib、Biome、Vitest 与 Storybook（`storybook-html-rsbuild`）构建。

> 本仓库仅聚焦视觉绘制与舞台壳，不包含 TTS 配音或时间轴生成脚本。

---

## Monorepo 结构

| 目录                 | 包名                   | 职责                                                                                             |
| :------------------- | :--------------------- | :----------------------------------------------------------------------------------------------- |
| `packages/core`      | `@limbo-kit/core`      | 纯 TS 数学、缓动、种子随机、色板、IK 运动学与时间轴工具（零 DOM 依赖）                           |
| `packages/canvas`    | `@limbo-kit/canvas`    | 框架无关 Canvas2D 绘制：环境 `env`、天气 `weather`、角色与挂件 `chars`、积木道具 `props`         |
| `packages/stage`     | `@limbo-kit/stage`     | MotionHarness 5 层舞台壳、字幕断句揭示、安全区标签与结尾卡片                                     |
| `packages/limbo-kit` | `limbo-kit`            | 对外统一聚合包，提供 `.`、`./core`、`./env`、`./weather`、`./chars`、`./props`、`./stage` 子路径 |
| `apps/storybook`     | `@limbo-kit/storybook` | 基于 `storybook-html-rsbuild` 的交互式资产预览与实时调参工作台                                   |

---

## 常用命令

```sh
pnpm install          # 安装依赖
pnpm build            # Rslib 构建全部 packages/*（ESM + .d.ts）
pnpm dev              # 并行监听编译全部 packages/*
pnpm typecheck        # 全量 TypeScript 类型检查
pnpm test             # 运行 Vitest 单元测试
pnpm check            # Biome Lint + Format 检查
pnpm format           # Biome 自动格式化并修复
pnpm storybook        # 启动 Storybook 预览工作台 (http://localhost:6006)
pnpm build:storybook  # 构建静态 Storybook 产物
```

---

## 在视频工程中引入

先在 `limbo-kit` 根目录执行 `pnpm build`，然后在对应视频目录的 `video/` 下引入聚合包（无需改动历史视频）：

> `packages/limbo-kit` 已配置为**零运行时外部依赖的自包含构建**（内含 `@limbo-kit/core`、`@limbo-kit/canvas`、`@limbo-kit/stage`）。发布 npm 时只需发布 `packages/limbo-kit` 这一个包，三个内部 `@limbo-kit/*` 包保持 `"private": true` 即可；外部工程通过 `file:` 本地路径引入也不会出现 `workspace:*` 依赖解析错误。

```sh
pnpm add file:../../../limbo-kit/packages/limbo-kit --ignore-workspace
```

按子路径按需导入：

```js
import { createLimboStage } from 'limbo-kit/stage';
import { motionProps, runSpan, smooth, ramp, lerp } from 'limbo-kit/core';
import { drawLimboAtmosphere, drawLimboTerrain, drawHistoryRiver } from 'limbo-kit/env';
import {
  drawRain,
  drawSnow,
  drawLightning,
  drawWind,
  withEarthquakeShake,
} from 'limbo-kit/weather';
import { drawLimboBoy, drawLimboGirl, drawLimboElder } from 'limbo-kit/chars';
import { drawHangingNoose, drawHangingLantern, drawShadowTendrils } from 'limbo-kit/props';
```

---

## AI Agent Skill

本仓库内置并随 `limbo-kit` npm 包一同分发标准 Agent Skill（包含 1920×1080 分层绘制顺序、防滑步 IK、`createLimboStage` 最小骨架及全量资产速查）：

- 仓库工作区自动发现：[`.agents/skills/limbo-kit/SKILL.md`](./.agents/skills/limbo-kit/SKILL.md)（含 [`references/assets.md`](./.agents/skills/limbo-kit/references/assets.md)）
- 随 `limbo-kit` 包打包分发：[`packages/limbo-kit/skills/limbo-kit/SKILL.md`](./packages/limbo-kit/skills/limbo-kit/SKILL.md)（已列入 [`packages/limbo-kit/package.json`](./packages/limbo-kit/package.json) 的 `files`）
- 外部工程安装后一键写入 Skill（零依赖 CLI，[`bin/limbo-kit.mjs`](./packages/limbo-kit/bin/limbo-kit.mjs)）：

```sh
npx limbo-kit init-skill           # 安装到当前工程 .agents/skills/limbo-kit
npx limbo-kit init-skill --global  # 安装到 ~/.gemini/config/skills/limbo-kit
npx limbo-kit init-skill --dir custom/path/limbo-kit --force
```

---

## 资产与 API 速查表

### 1. `limbo-kit/core`

- **数学 / 缓动**：`TAU`, `clamp`, `smooth`, `easeOut`, `easeIn`, `ramp`, `lerp`, `mulberry32(seed)`
- **色板**：`C`（`bg`, `text`, `em`, `emBright`, `cool`, `warn`, `dim`）、`cream`, `amber`, `amberB`, `cool`, `cyanGlow`, `warnCol`, `white`, `mixHex`
- **运动学**：`slopeAt(yAt, x)`, `arcDist(yAt, x0, x1)`, `motionProps(xAt, yAt, t, x0, s, strideX)`, `solveKnee`, `gaitFoot`
- **时间轴**：`itemAt(run, idx)`, `runSpan(run, idxA, idxB)`, `buildRuns(items, endCard)`, `fadeIO(t, a, b, inLen, outLen)`, `sectionStart(runs, section)`
- **笔刷**：`lineP(ctx, x1, y1, x2, y2, p)`, `softGlow(ctx, x, y, r, a, rgb)`

### 2. `limbo-kit/env`

- `drawLimboAtmosphere(ctx, t, { warm, fog, shafts, rain, brightness, treeShift, trees, backlight, fgSilhouette, coolCyan })`
- **丁达尔体积光**：`drawTyndallRays(ctx, t, { originX, originY, angle, spread, rayCount, intensity, softness, warm, shadowContrast, surfaceY, surfaceGlow, dust })`（多层羽化斜射光柱 + 暗部衬托 + 水面/地面反射辉光）
- **地形与远山**：`drawLimboTerrain(ctx, yAt, t, { x0, x1, bottom, grass, step, seed, rimLight })`、`createTerrainProfile(preset, { baseY, amp, edgeX, drop })`（`'plain' | 'hills' | 'cliff' | 'valley' | 'slopeUp' | 'slopeDown'`）、`drawLimboRidges(ctx, t, { baseY, layers, amp, warm, mist, parallaxX })`
- **大海 / 湖泊 / 长河**：`drawLimboSea(ctx, t, { waterY, bottom, swell, chop, speed, warm, lightX, lightStrength })`（含波面查询 `seaWaveY` / `seaWaveSlope`）、`drawLimboLake(ctx, t, { waterY, bottom, ripples, warm, lightX, lightStrength, shoreMist, reeds })`、`drawHistoryRiver(ctx, yBase, t, alpha)`
- `createDustField(count, seed, width)` / `drawDustField(ctx, motes, t, { warm, alpha })`
- `createStaticGrainCanvas({ width, height, seed, opacity })`（只绘制一次）

### 3. `limbo-kit/weather`

- **下雨**：`drawRain(ctx, t, { intensity, wind, density, splash, yAt, groundY })`（多景深斜雨线 + 地面涟漪水花）
- **下雪**：`drawSnow(ctx, t, { intensity, wind, blizzard, density })` + `drawSnowGroundRim(ctx, yAt, { snowCover })`（支持柔雪无缝渐变至暴风雪条纹与风切雪带）
- **刮风**：`drawWind(ctx, t, { strength, direction, gusts, leaves })` + `windSway(t, x, strength, direction)`（半透明弧形风带 + 翻滚落叶剪影）
- **闪电**：`drawLightning(ctx, t, { flash, interval, intensity, x, branches, skyFlash })` + `lightningFlashAt(t, interval)`（确定性双闪节奏、分叉电弧与全天逆光闪耀）
- **地震**：`withEarthquakeShake(ctx, t, opts, drawFn)`、`computeEarthquakeOffset(t, opts)`、`drawEarthquakeDebris(ctx, t, { intensity, yAt })`、`drawGroundCracks(ctx, x, y, progress)`（震屏偏移 + 滚落碎石 + 扬尘 + 地面裂隙）
- **组合入口**：`drawWeather(ctx, t, { rain, snow, wind, lightning, quakeDebris, yAt, groundY })`

### 4. `limbo-kit/chars`

- `drawLimboBoy(ctx, x, y, s, opts)`（小男孩）
- `drawLimboGirl(ctx, x, y, s, opts)`（小女孩，支持 `hairStyle: 'ponytail' | 'twintails' | 'bob'` 默认单马尾、可选 `headscarf` 头巾 `0..1` 与共享防滑步 IK 步态）
- `drawLimboTeenBoy(ctx, x, y, s, opts)`（大男孩，支持 `hoodie` 连帽领与 `backpack` 双肩包）
- `drawLimboTeenGirl(ctx, x, y, s, opts)`（大女孩，支持 `hairStyle: 'long' | 'ponytail'` 与 `scarf` 围巾）
- `drawLimboElder(ctx, x, y, s, opts)`（长辈/父亲，支持 `tired`、`hairStyle: 'short' | 'swept' | 'hat'`、`beard`、`coatCollar`、`cane` 与共享 IK 步态）
- **通用姿态参数**：`walk`, `run`, `phase`, `slope`, `dir`, `lean`, `sit`, `crouch`, `push`, `jump`, `headBow`, `lookUp`, `breathT`, `armPose`（`'swing' | 'push' | 'crouch' | 'jump' | 'reach' | 'openHands' | 'holdFront' | 'holdLow' | 'holdUp' | 'untie'`）, `armAmount`
- **表情与轮廓**：`eyeSmile`, `eyeWide`, `eyeBlink`, `eyeDim`, `eyeBeam`, `eyeAngry`, `rimGlow`, `outlineGlow`, `debugAnchors`
- **可插拔挂件（全角色通用）**：
  - `hand`: `'orb' | 'torch' | 'knife' | 'gold' | 'lanternBook' | 'satchel' | 'chefPan'` 或 `{ type, strength, alpha }`
  - `headWear`: `'crown' | 'parasite' | 'chefHat'` 或 `{ type, strength, alpha }`
  - `backAura`: `'cloak' | 'enemyAura' | 'shadowDemon'` 或 `{ type, strength, alpha }`
  - 自定义回调：`onHand(ctx, anchor, rig)`、`onHead(ctx, anchor, rig)`、`onBack(ctx, anchor, rig)`

### 5. `limbo-kit/props`

- **危机 / 压迫（hazards）**：`drawBearTrap`, `drawLimboBoulder`, `drawGiantBoulder`, `drawGear`, `drawSpiderLeg`, `drawObserverEyes`, `drawIronCage`, `drawIronGate`, `drawSpikeBarricade`, `drawTangledBrambles`, `drawShadowTendrils`, `drawHangingNoose`
- **光源 / 希望（lights）**：`drawPorchLantern`, `drawLanternPost`, `drawHangingLantern`, `drawWishEmber`, `drawHealingBloom`
- **器物 / 隐喻（objects）**：`drawCrate`, `drawStudyDesk`, `drawOpenBook`, `drawBalanceScale`, `drawBellTower`, `drawAbacus`, `drawLimboBed`, `drawLimboBoat`, `drawToySilhouette`, `drawKnifeSilhouette`, `drawGoldPile`, `drawPlayingCard`, `drawNeedleSyringe`, `drawDosageVial`, `drawStimulantIcon`
- **特效（fx）**：`drawBladeSlash`, `drawCodeRings`

### 6. `limbo-kit/stage`

- `createLimboStage({ root, width, height, pixelRatio, timeline, lines, source, logoUrl, chapterTitles, labels, clampLabelSafeZone, warmthAt, buildArts })`
- 单件按需组合：`createStageCss`, `PUNCT`, `tokenizeSubtitle`, `makeLine`, `reveal`, `createSubtitleLayer`, `createLabelManager`, `createChapterHud`, `createEndCard`
