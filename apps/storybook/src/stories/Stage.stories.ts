import { drawLimboBoy } from '@limbo-kit/canvas/chars';
import { drawLimboAtmosphere, drawLimboTerrain } from '@limbo-kit/canvas/env';
import { drawPorchLantern, drawWishEmber } from '@limbo-kit/canvas/props';
import { C, lerp, motionProps, ramp, smooth } from '@limbo-kit/core';
import { createLimboStage } from '@limbo-kit/stage';
import type { Meta, StoryObj } from 'storybook-html-rsbuild';

const meta: Meta = {
  title: 'Stage/FullStageDemo',
};

export default meta;
type Story = StoryObj;

export const MotionHarnessStage: Story = {
  render: () => {
    const W = 1920;
    const H = 1080;
    const DURATION = 14;

    const wrap = document.createElement('div');
    wrap.style.cssText = `
      min-height: 100vh;
      background: ${C.bg};
      color: ${C.text};
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px;
      gap: 12px;
      box-sizing: border-box;
      font-family: ui-sans-serif, system-ui, sans-serif;
    `;

    const viewport = document.createElement('div');
    viewport.style.cssText = `
      width: min(100%, 1160px);
      aspect-ratio: 16 / 9;
      position: relative;
      overflow: hidden;
      border: 1px solid rgba(236, 231, 221, 0.14);
      border-radius: 8px;
      background: ${C.bg};
    `;

    const stageHost = document.createElement('div');
    stageHost.style.cssText = 'position: absolute; left: 0; top: 0; transform-origin: top left;';
    viewport.append(stageHost);
    wrap.append(viewport);

    const lines = [
      { show: '不带要求的请求，[1.01]倍的温柔，\n“这已经近于[祈祷]了。”', section: 'prayer' },
      { show: '放下心魔与强求，\n走向微亮的前路。', section: 'dawn' },
    ];

    const timeline = {
      duration: DURATION,
      endCard: 9.2,
      items: [
        { i: 0, start: 0.6, duration: 4.0, section: 'prayer' },
        { i: 1, start: 5.0, duration: 3.8, section: 'dawn' },
      ],
    };

    const stage = createLimboStage({
      root: stageHost,
      width: W,
      height: H,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      timeline,
      lines,
      source: {
        tag: '#limbo-kit#',
        title: 'Monorepo 舞台壳与字幕系统演示',
        url: 'https://github.com/limbo-kit/stage',
      },
      chapterTitles: {
        prayer: '01 · 不带要求的请求',
        dawn: '02 · 解开绞索的轻松',
      },
      labels: [
        ['ask', '不带要求的请求', 'em'],
        ['grace', '允许被说出 · 已是恩德', 'em lg'],
      ],
      warmthAt: (t) => lerp(0.15, 0.88, smooth(ramp(t, 2, 8.5))),
      buildArts: (ctx, lbl) => ({
        prayer: (t, run, alpha) => {
          const yAt = (x: number): number => 650 - smooth(ramp(x, 850, 1500)) * 34;
          const m = motionProps(
            (tt) => lerp(480, 920, smooth(ramp(tt, 0.6, 4.2))),
            yAt,
            t,
            480,
            1.15,
          );
          ctx.save();
          ctx.globalAlpha = alpha;
          drawLimboAtmosphere(ctx, t, { warm: 0.35, fog: 0.9, shafts: 0.35, backlight: 0.72 });
          drawLimboTerrain(ctx, yAt, t, { bottom: 770 });
          drawPorchLantern(ctx, 1220, yAt(1220), 210, 0.9, t);
          drawLimboBoy(ctx, m.x, m.y, 1.15, {
            ...m,
            armPose: 'openHands',
            armAmount: smooth(ramp(t, 2.2, 3.8)),
            rimGlow: 0.75,
            breathT: t,
          });
          drawWishEmber(ctx, m.x + 28, m.y - 62, t, smooth(ramp(t, 2.0, 4.0)));
          ctx.restore();
          lbl('ask', m.x + 15, m.y - 165, smooth(ramp(t, 1.5, 2.6)) * alpha);
          void run;
        },
        dawn: (t, run, alpha) => {
          const yAt = (x: number): number => 645 - smooth(ramp(x, 600, 1550)) * 45;
          const m = motionProps(
            (tt) => lerp(820, 1180, smooth(ramp(tt, 5.0, 8.6))),
            yAt,
            t,
            820,
            1.18,
          );
          ctx.save();
          ctx.globalAlpha = alpha;
          drawLimboAtmosphere(ctx, t, { warm: 0.85, fog: 0.75, shafts: 0.68, backlight: 0.9 });
          drawLimboTerrain(ctx, yAt, t, { bottom: 770 });
          drawLimboBoy(ctx, m.x, m.y, 1.18, {
            ...m,
            hand: 'orb',
            eyeSmile: 1,
            rimGlow: 0.9,
            breathT: t,
          });
          ctx.restore();
          lbl('grace', 960, 260, smooth(ramp(t, 5.6, 6.8)) * alpha);
          void run;
        },
      }),
    });

    const syncScale = (): void => {
      const rect = viewport.getBoundingClientRect();
      const s = rect.width / W;
      stageHost.style.transform = `scale(${s})`;
    };

    const ro = new ResizeObserver(syncScale);
    ro.observe(viewport);

    const bar = document.createElement('div');
    bar.style.cssText = `
      width: min(100%, 1160px);
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      background: rgba(16, 18, 26, 0.9);
      border: 1px solid rgba(236, 231, 221, 0.14);
      border-radius: 8px;
      font-size: 13px;
    `;

    let t = 0;
    let playing = true;
    let lastTs = 0;

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.textContent = 'Pause';
    playBtn.style.cssText = `
      padding: 5px 12px;
      border-radius: 6px;
      border: 1px solid rgba(224, 182, 124, 0.45);
      background: rgba(224, 182, 124, 0.14);
      color: ${C.emBright};
      cursor: pointer;
    `;
    playBtn.onclick = () => {
      playing = !playing;
      playBtn.textContent = playing ? 'Pause' : 'Play';
      lastTs = 0;
    };

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = String(DURATION);
    slider.step = '0.02';
    slider.value = '0';
    slider.style.cssText = 'flex: 1; accent-color: #e0b67c; cursor: pointer;';

    const timeLabel = document.createElement('span');
    timeLabel.style.cssText =
      'min-width: 82px; text-align: right; font-variant-numeric: tabular-nums;';

    slider.oninput = () => {
      t = Number(slider.value);
      timeLabel.textContent = `t = ${t.toFixed(2)}s`;
      void stage.prepareFrame(t);
    };

    bar.append(playBtn, slider, timeLabel);
    wrap.append(bar);

    const tick = (ts: number): void => {
      if (!wrap.isConnected) {
        ro.disconnect();
        stage.dispose();
        return;
      }
      if (playing) {
        if (lastTs > 0) {
          t = (t + Math.min(0.05, (ts - lastTs) / 1000)) % DURATION;
        }
        lastTs = ts;
        slider.value = String(t);
        timeLabel.textContent = `t = ${t.toFixed(2)}s`;
        void stage.prepareFrame(t);
      }
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(() => {
      syncScale();
      void stage.prepareFrame(0);
      requestAnimationFrame(tick);
    });

    return wrap;
  },
};
