import {
  type AtmosphereOptions,
  createDustField,
  createStaticGrainCanvas,
  drawDustField,
  drawLimboAtmosphere,
} from '@limbo-kit/canvas/env';
import {
  buildRuns,
  fadeIO,
  lerp,
  ramp,
  type SectionRun,
  smooth,
  softGlow,
  type TimelineItem,
} from '@limbo-kit/core';
import { createChapterHud } from './chapter-hud.js';
import { createEndCard, type EndCardSource } from './end-card.js';
import { createLabelManager, type LabelFn, type LabelSpec } from './labels.js';
import { createStageCss } from './styles.js';
import { createSubtitleLayer, type ScriptLine } from './subtitles.js';

export type ArtRenderer = (t: number, run: SectionRun, alpha: number) => void;
export type ArtsMap = Record<string, ArtRenderer>;

export interface TimelineData {
  duration: number;
  endCard: number;
  items: TimelineItem[];
}

export interface WarmthContext {
  runs: SectionRun[];
  endCard: number;
  duration: number;
}

export interface LimboStageConfig {
  root: HTMLElement;
  width: number;
  height: number;
  pixelRatio: number;
  timeline: TimelineData;
  lines: readonly ScriptLine[];
  source: EndCardSource;
  logoUrl?: string;
  chapterTitles?: Record<string, string>;
  labels?: readonly LabelSpec[];
  clampLabelSafeZone?: boolean;
  dustCount?: number;
  warmthAt?: (t: number, ctx: WarmthContext) => number;
  endCardAtmosphere?: AtmosphereOptions | false;
  buildArts: (ctx: CanvasRenderingContext2D, lbl: LabelFn, runs: SectionRun[]) => ArtsMap;
}

export interface LimboStageInstance {
  prepareFrame(t: number): Promise<void>;
  dispose(): void;
}

/**
 * Assembles the standard 5-layer MotionHarness Limbo stage:
 * 1. Ambient glow div
 * 2. Illustration canvas (dust + end card atmosphere + active section art)
 * 3. Text & DOM labels layer (chapter HUD, scrim, subtitles, pill labels, end card)
 * 4. Static film-grain canvas (drawn once)
 * 5. Vignette div
 */
export function createLimboStage({
  root,
  width,
  height,
  pixelRatio,
  timeline,
  lines,
  source,
  logoUrl,
  chapterTitles = {},
  labels = [],
  clampLabelSafeZone = false,
  dustCount = 82,
  warmthAt,
  endCardAtmosphere,
  buildArts,
}: LimboStageConfig): LimboStageInstance {
  root.classList.add('mh-root');
  root.style.width = `${width}px`;
  root.style.height = `${height}px`;
  const style = document.createElement('style');
  style.textContent = createStageCss();
  document.head.append(style);

  // Layer 1: Ambient glow
  const glow = document.createElement('div');
  glow.className = 'layer';
  root.append(glow);

  // Layer 2: Illustration canvas
  const canvas = document.createElement('canvas');
  canvas.className = 'layer';
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  root.append(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to acquire 2D canvas context for Limbo stage');
  }

  // Layer 3: Text & DOM labels
  const textLayer = document.createElement('div');
  textLayer.className = 'layer';
  root.append(textLayer);

  const chapterHud = createChapterHud(textLayer, chapterTitles);

  const scrim = document.createElement('div');
  scrim.className = 'sub-scrim';
  textLayer.append(scrim);

  const endTime = timeline.endCard;
  const subtitles = createSubtitleLayer(textLayer, timeline.items, lines, endTime);

  const labelManager = createLabelManager(textLayer, { clampSafeZone: clampLabelSafeZone });
  labelManager.register(labels);

  const endCard = createEndCard(textLayer, source, logoUrl);

  // Layer 4: Static film grain (drawn once)
  const grain = createStaticGrainCanvas();
  root.append(grain);

  // Layer 5: Vignette
  const vignette = document.createElement('div');
  vignette.className = 'layer';
  vignette.style.background =
    'radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(0,0,0,.60) 100%)';
  root.append(vignette);

  const runs = buildRuns(timeline.items, endTime);
  const dust = createDustField(dustCount, 19, width);
  const arts = buildArts(ctx, labelManager.lbl, runs);
  const warmthCtx: WarmthContext = { runs, endCard: endTime, duration: timeline.duration };
  const resolveWarmth = warmthAt ?? (() => 0.25);
  const endCardAtmOpts: AtmosphereOptions =
    endCardAtmosphere === false
      ? {}
      : {
          fog: 0.65,
          warm: 0.88,
          shafts: 0.48,
          backlight: 0.78,
          trees: 0.3,
          fgSilhouette: 0.25,
          ...endCardAtmosphere,
        };

  let fontsReady: Promise<FontFaceSet> | null =
    typeof document !== 'undefined' && document.fonts ? document.fonts.ready : null;

  function drawArt(t: number, warm: number, cardOut: number): void {
    if (!ctx) return;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = 1;

    drawDustField(ctx, dust, t, { warm, alpha: 1 - cardOut });

    if (endCardAtmosphere !== false && t >= endTime - 0.6) {
      const ea = smooth(ramp(t, endTime - 0.5, endTime + 0.8)) * (1 - cardOut);
      if (ea > 0.01) {
        ctx.save();
        ctx.globalAlpha = ea;
        drawLimboAtmosphere(ctx, t, endCardAtmOpts);
        softGlow(ctx, 960, 520, 420, 0.2 * ea, '246,214,162');
        ctx.restore();
      }
    }

    for (const run of runs) {
      if (t < run.start - 0.6 || t > run.end + 0.1) continue;
      const a = fadeIO(t, run.start - 0.45, run.end, 0.6, 0.55);
      if (a <= 0) continue;
      ctx.save();
      arts[run.section]?.(t, run, a);
      ctx.restore();
    }
  }

  return {
    async prepareFrame(t: number) {
      if (fontsReady) {
        await fontsReady;
        fontsReady = null;
      }

      const cardOut = smooth(ramp(t, timeline.duration - 0.9, timeline.duration - 0.1));
      labelManager.beginFrame();

      const warm = resolveWarmth(t, warmthCtx);
      const gx = 50 + 14 * Math.sin(t * 0.06);
      const gy = 38 + 8 * Math.cos(t * 0.05);
      glow.style.background =
        `radial-gradient(circle at ${gx}% ${gy}%, rgba(224,182,124,${lerp(0.03, 0.18, warm).toFixed(3)}) 0%, rgba(224,182,124,0) 46%),` +
        `radial-gradient(circle at ${100 - gx}% ${100 - gy}%, rgba(110,126,155,${lerp(0.14, 0.04, warm).toFixed(3)}) 0%, rgba(110,126,155,0) 52%)`;
      glow.style.opacity = String(1 - cardOut);

      scrim.style.opacity = String(t < endTime ? 1 - cardOut : 0);

      let activeRun: SectionRun | null = null;
      for (const run of runs) {
        if (t >= run.start - 0.4 && t <= run.end) {
          activeRun = run;
          break;
        }
      }
      chapterHud.update(t, activeRun, endTime, cardOut);

      drawArt(t, warm, cardOut);
      subtitles.update(t, endTime);
      endCard.update(t, endTime, cardOut);
      labelManager.endFrame();
    },
    dispose() {
      root.replaceChildren();
      style.remove();
      root.classList.remove('mh-root');
    },
  };
}
