import { amber, amberB, clamp, cool, cream, cyanGlow, softGlow, TAU, white } from '@limbo-kit/core';

export type StimulantKind = 'dumbbell' | 'gamepad' | 'hearts' | 'trophy';

export function drawCrate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size = 76,
  { alpha = 1, warmEdge = 0 }: { alpha?: number; warmEdge?: number } = {},
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha);
  const hs = size / 2;
  ctx.fillStyle = '#07080c';
  ctx.fillRect(-hs, -size, size, size);
  ctx.strokeStyle = warmEdge > 0 ? amber(0.55 * warmEdge) : 'rgba(180,190,210,0.32)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-hs, -size, size, size);
  const pad = Math.max(6, size * 0.11);
  ctx.strokeStyle = 'rgba(180,190,210,0.18)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-hs + pad, -size + pad, size - pad * 2, size - pad * 2);
  ctx.beginPath();
  ctx.moveTo(-hs + pad, -size + pad);
  ctx.lineTo(hs - pad, -pad);
  ctx.moveTo(hs - pad, -size + pad);
  ctx.lineTo(-hs + pad, -pad);
  ctx.stroke();
  ctx.restore();
}

export function drawStudyDesk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  warmBook = 0,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha);
  ctx.fillStyle = '#050608';
  ctx.strokeStyle = warmBook > 0.2 ? amber(0.45 * warmBook) : cool(0.28);
  ctx.lineWidth = 1.6;
  ctx.fillRect(-38, -40, 76, 8);
  ctx.strokeRect(-38, -40, 76, 8);
  ctx.fillRect(-32, -32, 6, 34);
  ctx.fillRect(26, -32, 6, 34);

  if (warmBook > 0.05) {
    softGlow(ctx, 0, -48, 56 * warmBook, 0.45 * warmBook, '246,214,162');
  }
  ctx.fillStyle = '#0c0e14';
  ctx.strokeStyle = warmBook > 0.2 ? amberB(0.85 * warmBook) : cool(0.5);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.quadraticCurveTo(-14, -47, -26, -44);
  ctx.lineTo(-28, -56);
  ctx.quadraticCurveTo(-14, -59, 0, -52);
  ctx.quadraticCurveTo(14, -59, 28, -56);
  ctx.lineTo(26, -44);
  ctx.quadraticCurveTo(14, -47, 0, -40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawOpenBook(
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
  softGlow(ctx, 0, -8, 86, 0.45 * glowAmt, '246,214,162');
  ctx.fillStyle = '#121319';
  ctx.strokeStyle = amberB(0.9);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.quadraticCurveTo(-24, -4, -46, 2);
  ctx.lineTo(-50, -34);
  ctx.quadraticCurveTo(-24, -40, 0, -28);
  ctx.quadraticCurveTo(24, -40, 50, -34);
  ctx.lineTo(46, 2);
  ctx.quadraticCurveTo(24, -4, 0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, 6);
  ctx.stroke();
  ctx.strokeStyle = amberB(0.65 * glowAmt);
  ctx.lineWidth = 1.2;
  for (let r = 0; r < 3; r++) {
    const ly = -22 + r * 8;
    ctx.beginPath();
    ctx.moveTo(-36, ly);
    ctx.lineTo(-10, ly);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, ly);
    ctx.lineTo(36, ly);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBalanceScale(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tilt = 0,
  s = 1,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(alpha);
  ctx.strokeStyle = cool(0.75);
  ctx.fillStyle = '#08090e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(0, 48);
  ctx.moveTo(-30, 48);
  ctx.lineTo(30, 48);
  ctx.stroke();
  ctx.save();
  ctx.translate(0, -40);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.moveTo(-66, 0);
  ctx.lineTo(66, 0);
  ctx.stroke();
  for (const sx of [-60, 60] as const) {
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx - 13, 28);
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + 13, 28);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx, 28, 15, 0, Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

export function drawBellTower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  swing = 0,
  waveP = 0,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha);
  ctx.fillStyle = '#050608';
  ctx.strokeStyle = cool(0.28);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(-32, -210);
  ctx.lineTo(0, -255);
  ctx.lineTo(32, -210);
  ctx.lineTo(42, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(130,145,170,0.22)';
  ctx.beginPath();
  ctx.roundRect(-16, -195, 32, 46, [16, 16, 2, 2]);
  ctx.fill();
  ctx.save();
  ctx.translate(0, -188);
  ctx.rotate(swing);
  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.lineTo(-13, 24);
  ctx.lineTo(13, 24);
  ctx.lineTo(9, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (waveP > 0.02) {
    for (let k = 0; k < 3; k++) {
      const wp = (waveP + k * 0.33) % 1;
      ctx.strokeStyle = cream(0.45 * (1 - wp));
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -172, 24 + wp * 170, 0, TAU);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawAbacus(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha);
  softGlow(ctx, 0, 0, 95, 0.35, '224,182,124');
  ctx.fillStyle = 'rgba(12,14,20,0.82)';
  ctx.strokeStyle = amberB(0.85);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-78, -48, 156, 96, 6);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-78, -14);
  ctx.lineTo(78, -14);
  ctx.stroke();
  for (let r = 0; r < 3; r++) {
    const ry = r === 0 ? -31 : r === 1 ? 6 : 28;
    ctx.strokeStyle = cool(0.45);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-70, ry);
    ctx.lineTo(70, ry);
    ctx.stroke();
    for (let b = 0; b < 5; b++) {
      const slide = Math.sin(t * 2.6 + r * 1.4 + b * 0.7) * 14;
      const bx = -46 + b * 23 + slide;
      ctx.fillStyle = amberB(0.92);
      ctx.beginPath();
      ctx.ellipse(bx, ry, 5.5, 6.5, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawLimboBed(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sleepP: number,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha);
  if (sleepP > 0.05) {
    softGlow(ctx, 0, -24, 165, 0.24 * sleepP, '246,214,162');
  }

  ctx.fillStyle = '#050608';
  ctx.strokeStyle = amber(0.32 * sleepP + 0.14);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-84, -22, 168, 12, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-78, -54, 10, 54);
  ctx.fillRect(68, -36, 10, 36);
  ctx.fillStyle = '#12151f';
  ctx.beginPath();
  ctx.ellipse(-52, -26, 20, 8, -0.08, 0, TAU);
  ctx.fill();

  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.arc(-46, -34, 14.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = white(0.85);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-41, -33, 3.2, 0.15, Math.PI - 0.15);
  ctx.stroke();

  const br = Math.sin(sleepP * 14) * 1.4;
  ctx.fillStyle = '#080a10';
  ctx.strokeStyle = amber(0.4 * sleepP);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-34, -22);
  ctx.quadraticCurveTo(10, -40 - br, 62, -22);
  ctx.lineTo(62, -16);
  ctx.lineTo(-34, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawToySilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s = 1,
  glow = 1,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(alpha);
  softGlow(ctx, 0, -16, 48, 0.36 * glow, '246,214,162');
  ctx.fillStyle = '#0a0c12';
  ctx.strokeStyle = amberB(0.85 * glow);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-14, -28, 28, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-7, -6, 4.5, 0, TAU);
  ctx.arc(7, -6, 4.5, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = amberB(0.9 * glow);
  ctx.beginPath();
  ctx.arc(0, -18, 3, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawKnifeSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle = -0.35,
  s = 1,
  glint = 1,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(alpha);
  softGlow(ctx, 18, 0, 34, 0.22 * glint, '175,205,235');
  ctx.fillStyle = '#090b10';
  ctx.strokeStyle = cool(0.85 * glint);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(44, -6);
  ctx.lineTo(58, 0);
  ctx.lineTo(40, 5);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#050608';
  ctx.fillRect(-3, -10, 5, 20);
  ctx.strokeRect(-3, -10, 5, 20);
  ctx.fillRect(-22, -3.5, 19, 7);
  ctx.restore();
}

export function drawGoldPile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s = 1,
  glint = 1,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(alpha);
  softGlow(ctx, 0, -10, 44, 0.28 * glint, '246,214,162');
  const bars: Array<[number, number, number, number]> = [
    [-16, -6, 22, 10],
    [4, -6, 22, 10],
    [-6, -16, 22, 10],
  ];
  for (const [bx, by, bw, bh] of bars) {
    ctx.fillStyle = '#14110b';
    ctx.strokeStyle = amberB(0.82 * glint);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx + 3, by);
    ctx.lineTo(bx + bw - 3, by);
    ctx.lineTo(bx + bw, by + bh);
    ctx.lineTo(bx, by + bh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPlayingCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rank = '3',
  rot = 0,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= clamp(alpha);
  ctx.fillStyle = '#0c0e14';
  ctx.strokeStyle = amberB(0.8);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-24, -34, 48, 68, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = cream(0.92);
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(rank, 0, 0);
  ctx.restore();
}

export function drawNeedleSyringe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle = 0.55,
  glowAmt = 1,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha *= clamp(alpha);
  softGlow(ctx, 0, 0, 82, 0.42 * glowAmt, '162,226,245');
  ctx.fillStyle = 'rgba(18,28,38,0.82)';
  ctx.strokeStyle = cyanGlow(0.88);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-34, -10, 68, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = cyanGlow(0.55 * glowAmt);
  ctx.fillRect(-26, -7, 46, 14);
  ctx.strokeStyle = white(0.65);
  ctx.lineWidth = 1.2;
  for (let gx = -20; gx <= 20; gx += 10) {
    ctx.beginPath();
    ctx.moveTo(gx, -10);
    ctx.lineTo(gx, -3);
    ctx.stroke();
  }
  ctx.strokeStyle = cream(0.85);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-56, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-56, -9);
  ctx.lineTo(-56, 9);
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.lineTo(66, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawDosageVial(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fillLevel = 0.6,
  redLine = 0.85,
  activeGlow = 1,
  t = 0,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha);
  const hw = w / 2;
  if (activeGlow > 0.1) {
    softGlow(ctx, 0, -h * 0.5, Math.max(w, h) * 0.85, 0.38 * activeGlow, '162,226,245');
  }
  ctx.fillStyle = 'rgba(14,18,26,0.78)';
  ctx.strokeStyle = activeGlow > 0.15 ? cyanGlow(0.75 * activeGlow + 0.2) : cool(0.32);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-hw, -h, w, h, 4);
  ctx.fill();
  ctx.stroke();

  const fh = h * clamp(fillLevel);
  const lg = ctx.createLinearGradient(0, -fh, 0, 0);
  lg.addColorStop(0, activeGlow > 0.2 ? cyanGlow(0.78) : cool(0.28));
  lg.addColorStop(1, activeGlow > 0.2 ? 'rgba(85,175,215,0.28)' : 'rgba(60,75,95,0.12)');
  ctx.fillStyle = lg;
  ctx.fillRect(-hw + 3, -fh + 2, w - 6, Math.max(0, fh - 4));

  if (fh > 8) {
    ctx.strokeStyle = white(0.75 * activeGlow + 0.12);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-hw + 3, -fh + 2);
    ctx.lineTo(hw - 3, -fh + 2);
    ctx.stroke();
    if (activeGlow > 0.25) {
      for (let b = 0; b < 3; b++) {
        const bp = (t * 0.55 + b * 0.33) % 1;
        const by = -4 - bp * (fh - 10);
        const bx = Math.sin(t * 2 + b * 2.1) * (hw * 0.4);
        ctx.fillStyle = white(0.5 * activeGlow);
        ctx.beginPath();
        ctx.arc(bx, by, 1.8, 0, TAU);
        ctx.fill();
      }
    }
  }

  ctx.strokeStyle = cream(0.32);
  ctx.lineWidth = 1;
  for (let i = 1; i <= 4; i++) {
    const ty = -h * (i / 5);
    ctx.beginPath();
    ctx.moveTo(-hw + 3, ty);
    ctx.lineTo(-hw + 11, ty);
    ctx.stroke();
  }

  if (redLine > 0) {
    const ry = -h * redLine;
    ctx.strokeStyle = 'rgba(235,105,95,0.85)';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-hw - 6, ry);
    ctx.lineTo(hw + 6, ry);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export function drawStimulantIcon(
  ctx: CanvasRenderingContext2D,
  kind: StimulantKind,
  x: number,
  y: number,
  s = 1,
  glow = 1,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(alpha);
  softGlow(ctx, 0, 0, 36, 0.34 * glow, '246,214,162');
  ctx.fillStyle = '#090b10';
  ctx.strokeStyle = amberB(0.85 * glow + 0.15);
  ctx.lineWidth = 2;

  if (kind === 'dumbbell') {
    ctx.fillRect(-16, -2.5, 32, 5);
    ctx.strokeRect(-16, -2.5, 32, 5);
    for (const sx of [-20, -14, 14, 20] as const) {
      ctx.beginPath();
      ctx.roundRect(sx - 3, -12, 6, 24, 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (kind === 'gamepad') {
    ctx.beginPath();
    ctx.roundRect(-22, -11, 44, 22, 9);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = white(0.75);
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-8, 0);
    ctx.moveTo(-11, -3);
    ctx.lineTo(-11, 3);
    ctx.stroke();
    ctx.fillStyle = amberB(0.9);
    ctx.beginPath();
    ctx.arc(10, -2, 2.2, 0, TAU);
    ctx.arc(15, 2, 2.2, 0, TAU);
    ctx.fill();
  } else if (kind === 'hearts') {
    for (const [hx, hy, sc] of [
      [-7, 2, 0.85],
      [8, -4, 0.72],
    ] as const) {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(sc, sc);
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-16, -2, -14, -14, 0, -6);
      ctx.bezierCurveTo(14, -14, 16, -2, 0, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (kind === 'trophy') {
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.lineTo(14, -14);
    ctx.quadraticCurveTo(13, 4, 0, 7);
    ctx.quadraticCurveTo(-13, 4, -14, -14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.lineTo(0, 15);
    ctx.stroke();
    ctx.fillRect(-10, 14, 20, 4);
    ctx.strokeRect(-10, 14, 20, 4);
  }
  ctx.restore();
}

export interface BoatOptions {
  /** Uniform scale multiplier. Default 1. */
  scale?: number;
  /** Roll/pitch angle in radians (e.g. from `seaWaveSlope`). Default 0. */
  tilt?: number;
  /** Render wooden mast pole. Default true. */
  mast?: boolean;
  /** Render curved forestay rigging line from mast to bow. Default true. */
  rigging?: boolean;
  /** Render trailing stern tether/oar silhouette. Default true. */
  anchorCord?: boolean;
  /** Soft hull water-reflection opacity in [0, 1]. Default 0.45. */
  reflection?: number;
  /** Subtle silhouette rim highlight in [0, 1]. Default 0.18. */
  outlineGlow?: number;
  alpha?: number;
}

/**
 * Draws the classic Limbo wooden boat silhouette with upturned bow, notched stern,
 * slender mast & rigging, optional trailing stern line, and soft water reflection.
 * `(x, y)` anchors at the waterline center.
 */
export function drawLimboBoat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  {
    scale = 1,
    tilt = 0,
    mast = true,
    rigging = true,
    anchorCord = true,
    reflection = 0.45,
    outlineGlow = 0.18,
    alpha = 1,
  }: BoatOptions = {},
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= clamp(alpha);

  // Soft darkened water reflection beneath hull
  if (reflection > 0.02) {
    ctx.save();
    const rg = ctx.createLinearGradient(0, 0, 0, 34);
    rg.addColorStop(0, `rgba(4,5,8,${(0.46 * clamp(reflection)).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(4,5,8,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-112, 2);
    ctx.quadraticCurveTo(0, 42, 108, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Slender wooden mast & taut forestay rigging
  if (mast) {
    ctx.fillStyle = '#050608';
    ctx.strokeStyle = '#050608';
    ctx.beginPath();
    ctx.moveTo(-26, -12);
    ctx.lineTo(-22.5, -182);
    ctx.lineTo(-19.5, -182);
    ctx.lineTo(-17, -12);
    ctx.closePath();
    ctx.fill();

    if (rigging) {
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-21, -152);
      ctx.quadraticCurveTo(-56, -72, -104, -22);
      ctx.stroke();
    }
  }

  // Trailing stern cord / small rudder float
  if (anchorCord) {
    ctx.strokeStyle = '#050608';
    ctx.fillStyle = '#050608';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(106, -14);
    ctx.quadraticCurveTo(116, -2, 122, 8);
    ctx.moveTo(104, -12);
    ctx.lineTo(114, 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(118, 9.5, 8.5, 2.8, 0.08, 0, TAU);
    ctx.fill();
  }

  // Sleek curved Limbo boat hull with upturned bow (left) and notched stern (right)
  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.moveTo(-124, -27);
  ctx.lineTo(-116, -29);
  ctx.lineTo(-112, -21);
  ctx.quadraticCurveTo(-18, -16, 86, -20);
  ctx.lineTo(90, -29);
  ctx.lineTo(112, -29);
  ctx.quadraticCurveTo(108, -2, 92, 6);
  ctx.quadraticCurveTo(0, 14, -98, 4);
  ctx.quadraticCurveTo(-116, -6, -124, -27);
  ctx.closePath();
  ctx.fill();

  if (outlineGlow > 0.01) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  ctx.restore();
}
