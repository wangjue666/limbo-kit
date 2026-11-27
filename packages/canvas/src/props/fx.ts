import { amberB, clamp, cool, easeOut, lerp, softGlow, TAU, white } from '@limbo-kit/core';

export function drawBladeSlash(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  slashP: number,
  alpha = 1,
): void {
  const p = clamp(slashP);
  if (p <= 0.02 || p >= 0.98 || alpha <= 0.005) return;
  const env = Math.sin(p * Math.PI);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha) * env;
  softGlow(ctx, 18, -8, 64, 0.32 * env, '185,220,248');
  ctx.strokeStyle = white(0.9 * env);
  ctx.lineWidth = 3.2 * env + 1.0;
  ctx.lineCap = 'round';
  const a0 = -Math.PI * 0.42;
  const a1 = lerp(a0 + 0.25, Math.PI * 0.28, easeOut(p));
  ctx.beginPath();
  ctx.arc(0, 0, 56, a0, a1);
  ctx.stroke();

  ctx.strokeStyle = cool(0.65 * env);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-4, 2, 48, a0 + 0.12, a1);
  ctx.stroke();
  ctx.restore();
}

export function drawCodeRings(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  t: number,
  progress = 1,
  alpha = 1,
): void {
  if (alpha <= 0.005 || progress <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha *= clamp(alpha);
  softGlow(ctx, 0, 0, r * 1.45, 0.24 * progress, '246,214,162');

  const rings = [
    { rad: r, spd: 0.14, dash: [14, 10], lw: 1.8, a: 0.68 },
    { rad: r * 0.74, spd: -0.22, dash: [6, 8], lw: 1.5, a: 0.55 },
    { rad: r * 0.48, spd: 0.32, dash: [], lw: 1.4, a: 0.72 },
  ];
  for (const rg of rings) {
    ctx.save();
    ctx.rotate(t * rg.spd);
    ctx.strokeStyle = amberB(rg.a * progress);
    ctx.lineWidth = rg.lw;
    ctx.setLineDash(rg.dash);
    ctx.beginPath();
    ctx.arc(0, 0, rg.rad, 0, TAU * clamp(progress * 1.15));
    ctx.stroke();
    ctx.setLineDash([]);
    const ticks = 12;
    for (let k = 0; k < ticks; k++) {
      const a = (k / ticks) * TAU;
      if (a > TAU * clamp(progress * 1.15)) break;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (rg.rad - 5), Math.sin(a) * (rg.rad - 5));
      ctx.lineTo(Math.cos(a) * (rg.rad + 5), Math.sin(a) * (rg.rad + 5));
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
