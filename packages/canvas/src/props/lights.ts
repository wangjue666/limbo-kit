import { amber, amberB, clamp, cool, lerp, ramp, smooth, softGlow, TAU } from '@limbo-kit/core';

export function drawPorchLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  lit = 1,
  t = 0,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#050608';
  ctx.fillStyle = '#050608';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, -h);
  ctx.lineTo(28, -h);
  ctx.stroke();
  const lx = 28;
  const ly = -h + 18;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx, -h);
  ctx.lineTo(lx, ly - 10);
  ctx.stroke();
  if (lit > 0.02) {
    const flk = 0.92 + 0.08 * Math.sin(t * 7.2);
    softGlow(ctx, lx, ly, 125 * lit * flk, 0.52 * lit, '246,214,162');
    softGlow(ctx, lx, ly, 36 * lit, 0.85 * lit, '255,244,214');
  }
  ctx.fillStyle = lit > 0.1 ? amberB(0.85 * lit) : 'rgba(18,22,30,0.85)';
  ctx.strokeStyle = lit > 0.1 ? amber(0.95) : cool(0.32);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(lx - 9, ly - 10, 18, 22, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawLanternPost(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  glowAmt = 1,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha);
  ctx.strokeStyle = '#050608';
  ctx.fillStyle = '#050608';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -175);
  ctx.quadraticCurveTo(0, -198, -26, -198);
  ctx.stroke();

  const lx = -26;
  const ly = -182;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx, -198);
  ctx.lineTo(lx, ly - 10);
  ctx.stroke();

  if (glowAmt > 0.02) {
    softGlow(ctx, lx, ly, 165 * glowAmt, 0.34 * glowAmt, '246,214,162');
    softGlow(ctx, lx, ly, 58 * glowAmt, 0.65 * glowAmt, '255,244,214');
  }
  ctx.fillStyle = glowAmt > 0.2 ? amberB(0.95 * glowAmt) : '#12151e';
  ctx.strokeStyle = '#050608';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(lx - 9, ly - 10, 18, 22, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawHangingLantern(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  topY: number,
  ropeLen: number,
  swingAng: number,
  warmP: number,
  t: number,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(anchorX, topY);
  ctx.rotate(swingAng);
  ctx.globalAlpha *= clamp(alpha);

  ctx.strokeStyle = '#050608';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, ropeLen);
  ctx.stroke();

  const ly = ropeLen + 14;
  const flicker = 0.94 + 0.06 * Math.sin(t * 6.5);
  if (warmP > 0.05) {
    softGlow(ctx, 0, ly, 128 * warmP * flicker, 0.56 * warmP, '246,214,162');
    softGlow(ctx, 0, ly, 36 * warmP, 0.85 * warmP, '255,244,214');
  }
  if (warmP < 0.95) {
    softGlow(ctx, 0, ly, 72 * (1 - warmP), 0.32 * (1 - warmP), '155,190,225');
  }

  ctx.fillStyle = warmP > 0.2 ? amberB(lerp(0.35, 0.9, warmP)) : 'rgba(130,165,205,0.45)';
  ctx.strokeStyle = '#050608';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-10, ropeLen, 20, 26, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.moveTo(-14, ropeLen);
  ctx.lineTo(0, ropeLen - 7);
  ctx.lineTo(14, ropeLen);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-12, ropeLen + 25, 24, 4);

  ctx.restore();
}

export function drawWishEmber(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  strength = 1,
  alpha = 1,
): void {
  if (alpha <= 0.005 || strength <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  softGlow(ctx, x, y - 16, 48 * strength, 0.55 * strength, '246,214,162');
  for (let k = 0; k < 5; k++) {
    const p = (t * 0.45 + k * 0.2) % 1;
    const px = x + Math.sin(t * 2.2 + k * 1.9) * (6 + p * 12);
    const py = y - p * 68 * strength;
    const r = (2.4 - p * 1.4) * strength;
    ctx.fillStyle = amberB((1 - p) * 0.9 * strength);
    ctx.beginPath();
    ctx.arc(px, py, Math.max(0.6, r), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHealingBloom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  p = 0,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha);
  const fadeThorns = 1 - smooth(ramp(p, 0.25, 0.85));
  if (fadeThorns > 0.02) {
    ctx.strokeStyle = `rgba(20,22,28,${(0.92 * fadeThorns).toFixed(3)})`;
    ctx.lineWidth = 3.2;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI + (i / 5) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 18, 0);
      ctx.quadraticCurveTo(Math.cos(a) * 42, -32, Math.cos(a) * 52, -52);
      ctx.stroke();
    }
  }
  const bloom = smooth(ramp(p, 0.2, 0.95));
  if (bloom > 0.02) {
    softGlow(ctx, 0, -34, 88 * bloom, 0.55 * bloom, '246,214,162');
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * TAU + p * 0.8;
      const dist = 16 + bloom * 56;
      const px = Math.cos(ang) * dist;
      const py = -34 + Math.sin(ang) * dist * 0.7;
      ctx.fillStyle = amberB(0.88 * bloom);
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}
