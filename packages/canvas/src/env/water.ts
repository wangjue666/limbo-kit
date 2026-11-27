import { amberB, clamp, cool } from '@limbo-kit/core';

/** Renders a flowing horizontal river of time / history with shimmering streaks. */
export function drawHistoryRiver(
  ctx: CanvasRenderingContext2D,
  yBase: number,
  t: number,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  const rg = ctx.createLinearGradient(0, yBase - 12, 0, 760);
  rg.addColorStop(0, 'rgba(130,152,185,0.18)');
  rg.addColorStop(0.35, 'rgba(224,182,124,0.14)');
  rg.addColorStop(1, 'rgba(9,9,13,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, yBase - 8, 1920, 140);

  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const lane = i % 4;
    const speed = 36 + lane * 14;
    const x = ((i * 155 + t * speed) % 2160) - 180;
    const y = yBase + 6 + lane * 16 + Math.sin(t * 1.4 + i) * 3;
    const len = 65 + (i % 3) * 42;
    ctx.strokeStyle = i % 3 === 0 ? amberB(0.36) : cool(0.28);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.restore();
}
