import { C } from '@limbo-kit/core';
import { type Locale, PREVIEW_TEXT } from '../i18n/locale.js';

export interface CanvasPreviewOptions {
  width?: number;
  height?: number;
  duration?: number;
  initialTime?: number;
  autoplay?: boolean;
  showControls?: boolean;
  locale?: Locale;
  draw: (ctx: CanvasRenderingContext2D, t: number, width: number, height: number) => void;
}

/**
 * Creates a responsive 16:9 Limbo Canvas2D preview host with Play/Pause, time scrubber,
 * speed selector, and automatic RAF cleanup when Storybook unmounts the story node.
 */
export function createCanvasPreview({
  width = 1920,
  height = 1080,
  duration = 12,
  initialTime = 0,
  autoplay = true,
  showControls = true,
  locale = 'zh',
  draw,
}: CanvasPreviewOptions): HTMLElement {
  const i18n = PREVIEW_TEXT[locale];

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

  const frame = document.createElement('div');
  frame.style.cssText = `
    width: min(100%, 1160px);
    aspect-ratio: ${width} / ${height};
    position: relative;
    background: ${C.bg};
    border: 1px solid rgba(236, 231, 221, 0.12);
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
  `;

  const canvas = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.cssText = 'width: 100%; height: 100%; display: block;';
  frame.append(canvas);
  wrap.append(frame);

  const ctx = canvas.getContext('2d');
  if (!ctx) return wrap;

  let currentT = initialTime;
  let playing = autoplay;
  let speed = 1;
  let lastTs = 0;

  const timeLabel = document.createElement('span');
  const slider = document.createElement('input');
  const playBtn = document.createElement('button');

  const renderFrame = (t: number): void => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, width, height);
    draw(ctx, t, width, height);
    if (showControls) {
      slider.value = String(t % duration);
      timeLabel.textContent = `${i18n.timePrefix}${t.toFixed(2)}s`;
    }
  };

  if (showControls) {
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

    playBtn.type = 'button';
    playBtn.textContent = playing ? i18n.pause : i18n.play;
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
      playBtn.textContent = playing ? i18n.pause : i18n.play;
      lastTs = 0;
    };

    slider.type = 'range';
    slider.min = '0';
    slider.max = String(duration);
    slider.step = '0.02';
    slider.value = String(currentT);
    slider.style.cssText = 'flex: 1; accent-color: #e0b67c; cursor: pointer;';
    slider.oninput = () => {
      currentT = Number(slider.value);
      renderFrame(currentT);
    };

    const speedSel = document.createElement('select');
    speedSel.title = i18n.speedTitle;
    speedSel.style.cssText = `
      background: #0d0f16;
      color: ${C.text};
      border: 1px solid rgba(236, 231, 221, 0.2);
      border-radius: 6px;
      padding: 4px 8px;
    `;
    for (const val of [0.25, 0.5, 1, 2]) {
      const opt = document.createElement('option');
      opt.value = String(val);
      opt.textContent = `${val}x`;
      if (val === 1) opt.selected = true;
      speedSel.append(opt);
    }
    speedSel.onchange = () => {
      speed = Number(speedSel.value);
    };

    timeLabel.style.cssText =
      'min-width: 96px; text-align: right; font-variant-numeric: tabular-nums;';
    bar.append(playBtn, slider, speedSel, timeLabel);
    wrap.append(bar);
  }

  renderFrame(currentT);

  const tick = (ts: number): void => {
    if (!wrap.isConnected) return;
    if (playing) {
      if (lastTs > 0) {
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        currentT = (currentT + dt * speed) % duration;
      }
      lastTs = ts;
      renderFrame(currentT);
    }
    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
  return wrap;
}
