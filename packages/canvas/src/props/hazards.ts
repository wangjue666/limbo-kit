import {
  amberB,
  clamp,
  cool,
  easeIn,
  lerp,
  mulberry32,
  ramp,
  smooth,
  softGlow,
  TAU,
  warnCol,
} from '@limbo-kit/core';

export function drawBearTrap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  open = 1,
  { alpha = 1 }: { alpha?: number } = {},
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha);
  ctx.fillStyle = '#050608';
  ctx.strokeStyle = 'rgba(195,208,228,0.52)';
  ctx.lineWidth = 1.6;
  const ang = lerp(0.12, 0.92, clamp(open));
  ctx.fillRect(-18, -3, 36, 4);
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.rotate(-ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(18, -3);
    ctx.lineTo(14, -9);
    ctx.lineTo(10, -4);
    ctx.lineTo(6, -10);
    ctx.lineTo(2, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

const BOULDER_SPIKES = (() => {
  const rnd = mulberry32(77);
  const arr = [];
  for (let i = 0; i < 86; i++) {
    arr.push({
      ang: (i / 86) * TAU + (rnd() - 0.5) * 0.09,
      len: 4 + rnd() * 14,
      tilt: (rnd() - 0.5) * 0.65,
      w: 0.9 + rnd() * 1.4,
    });
  }
  return arr;
})();

export function drawLimboBoulder(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rot = 0,
  { alpha = 1 }: { alpha?: number } = {},
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.globalAlpha *= clamp(alpha);
  softGlow(ctx, 0, 0, r * 1.32, 0.18, '180,190,210');

  ctx.fillStyle = '#050608';
  ctx.beginPath();
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * TAU;
    const rr = r * (0.97 + 0.022 * Math.sin(a * 3) + 0.015 * Math.cos(a * 5));
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#050608';
  ctx.lineCap = 'round';
  for (const sp of BOULDER_SPIKES) {
    const sx = Math.cos(sp.ang) * (r * 0.96);
    const sy = Math.sin(sp.ang) * (r * 0.96);
    const mx = Math.cos(sp.ang + sp.tilt * 0.4) * (r + sp.len * 0.55 * (r / 120));
    const my = Math.sin(sp.ang + sp.tilt * 0.4) * (r + sp.len * 0.55 * (r / 120));
    const ex = Math.cos(sp.ang + sp.tilt) * (r + sp.len * (r / 120));
    const ey = Math.sin(sp.ang + sp.tilt) * (r + sp.len * (r / 120));
    ctx.lineWidth = sp.w * (r / 120);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, ex, ey);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGiantBoulder(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha *= clamp(alpha);
  ctx.fillStyle = '#050608';
  ctx.strokeStyle = cool(0.38);
  ctx.lineWidth = 2;
  ctx.beginPath();
  const pts: Array<[number, number]> = [
    [-0.95, 0.72],
    [-1.02, 0.15],
    [-0.76, -0.64],
    [-0.22, -0.98],
    [0.36, -0.88],
    [0.85, -0.45],
    [1.0, 0.25],
    [0.92, 0.72],
  ];
  pts.forEach(([px, py], idx) => {
    if (idx === 0) ctx.moveTo(px * r, py * r);
    else ctx.lineTo(px * r, py * r);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawGear(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  teeth: number,
  rot: number,
  stroke = 'rgba(141,166,196,0.35)',
  alpha = 1,
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= clamp(alpha);
  ctx.strokeStyle = stroke;
  ctx.fillStyle = 'rgba(10,12,18,0.68)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * TAU;
    const da = TAU / teeth;
    ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    ctx.lineTo(Math.cos(a0 + da * 0.2) * (r + 6), Math.sin(a0 + da * 0.2) * (r + 6));
    ctx.lineTo(Math.cos(a0 + da * 0.5) * (r + 6), Math.sin(a0 + da * 0.5) * (r + 6));
    ctx.lineTo(Math.cos(a0 + da * 0.7) * r, Math.sin(a0 + da * 0.7) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.34, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

export function drawSpiderLeg(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  kx: number,
  ky: number,
  tx: number,
  ty: number,
  a = 1,
): void {
  if (a <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.strokeStyle = '#050608';
  ctx.fillStyle = '#050608';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(kx, ky);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(kx - 4.5, ky);
  ctx.lineTo(tx, ty);
  ctx.lineTo(kx + 4.5, ky);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawObserverEyes(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s = 1,
  a = 1,
  { warm = 0, predatory = 0 }: { warm?: number; predatory?: number } = {},
): void {
  if (a <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(a);
  const glowRgb = predatory > 0.5 ? '220,120,90' : warm > 0.4 ? '246,214,162' : '230,238,250';
  softGlow(ctx, 0, 0, 22, 0.4 * (1 - predatory * 0.3), glowRgb);
  ctx.fillStyle = predatory > 0.5 ? 'rgba(235,175,140,0.92)' : warm > 0.4 ? '#fff4dc' : '#ffffff';
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(side * 5.2, 0);
    ctx.rotate(predatory * side * -0.32);
    ctx.beginPath();
    ctx.ellipse(0, 0, predatory > 0.5 ? 3.5 : 2.3, predatory > 0.5 ? 1.5 : 3.0, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawIronCage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w = 112,
  h = 136,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha);
  const hw = w / 2;
  ctx.strokeStyle = cool(0.55);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -h - 10, 8, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -h - 18);
  ctx.lineTo(0, -h - 120);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(205,215,232,0.68)';
  ctx.fillStyle = 'rgba(6,8,12,0.34)';
  ctx.lineWidth = 3.2;
  ctx.fillRect(-hw, -h, w, h);
  ctx.strokeRect(-hw, -h, w, h);
  ctx.lineWidth = 2.2;
  const bars = 5;
  for (let i = 1; i < bars; i++) {
    const bx = lerp(-hw, hw, i / bars);
    ctx.beginPath();
    ctx.moveTo(bx, -h);
    ctx.lineTo(bx, 0);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-hw, -h * 0.5);
  ctx.lineTo(hw, -h * 0.5);
  ctx.stroke();
  ctx.restore();
}

export function drawIronGate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h = 210,
  closeP = 1,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha);
  const drop = lerp(-h * 0.9, 0, clamp(closeP));
  ctx.strokeStyle = cool(0.45);
  ctx.fillStyle = '#050608';
  ctx.lineWidth = 4;
  ctx.fillRect(-42, -h - 24, 8, h + 24);
  ctx.fillRect(34, -h - 24, 8, h + 24);
  ctx.save();
  ctx.translate(0, drop);
  ctx.strokeStyle = 'rgba(185,200,224,0.65)';
  ctx.lineWidth = 3.2;
  ctx.strokeRect(-34, -h, 68, h);
  for (let bx = -22; bx <= 22; bx += 11) {
    ctx.beginPath();
    ctx.moveTo(bx, -h);
    ctx.lineTo(bx, 6);
    ctx.stroke();
  }
  for (let by = -h + 34; by <= -20; by += 42) {
    ctx.beginPath();
    ctx.moveTo(-34, by);
    ctx.lineTo(34, by);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

export function drawSpikeBarricade(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  riseP: number,
  alpha = 1,
): void {
  const p = smooth(riseP);
  if (p <= 0.01 || alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha) * p;
  const stakes = [
    { dx: -14, h: 74, ang: 0.36 },
    { dx: 0, h: 98, ang: 0.46 },
    { dx: 14, h: 64, ang: 0.28 },
  ];
  for (const st of stakes) {
    ctx.save();
    ctx.translate(st.dx, 4);
    ctx.rotate(st.ang);
    const curH = st.h * p;
    ctx.fillStyle = '#050608';
    ctx.strokeStyle = cool(0.62);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(-2.5, -curH * 0.82);
    ctx.lineTo(0, -curH);
    ctx.lineTo(2.5, -curH * 0.82);
    ctx.lineTo(5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawTangledBrambles(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  yMid: number,
  tangleP: number,
  t: number,
  alpha = 1,
): void {
  if (tangleP <= 0.01 || alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha) * clamp(tangleP);
  const cx = (x1 + x2) / 2;
  const span = (x2 - x1) * 0.5;
  for (let i = 0; i < 5; i++) {
    const off = (i - 2) * 15;
    const wave = Math.sin(t * 2.4 + i * 1.3) * 11 * tangleP;
    ctx.strokeStyle = '#050608';
    ctx.lineWidth = 3.2 - (i % 2) * 0.8;
    ctx.beginPath();
    ctx.moveTo(x1, yMid + off * 0.6);
    ctx.bezierCurveTo(
      cx - span * 0.4,
      yMid - off - wave,
      cx + span * 0.4,
      yMid + off + wave,
      x2,
      yMid - off * 0.5,
    );
    ctx.stroke();
    ctx.strokeStyle = warnCol(0.45 * tangleP);
    ctx.lineWidth = 1.1;
    ctx.stroke();

    for (let k = 1; k <= 3; k++) {
      const u = k / 4;
      const bx = lerp(x1, x2, u);
      const by = yMid + Math.sin(u * Math.PI + i) * 14 + wave * 0.3;
      const dirY = (k + i) % 2 === 0 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 5, by + dirY * 10 * tangleP);
      ctx.strokeStyle = warnCol(0.65 * tangleP);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawShadowTendrils(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  growP: number,
  cleanseP: number,
  t: number,
  alpha = 1,
): void {
  const vis = clamp(growP) * (1 - smooth(ramp(cleanseP, 0.65, 1.0)));
  if (vis <= 0.01 || alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha) * vis;
  const reach = lerp(1.0, 0.25, smooth(cleanseP));
  const tendrils = [
    { dx: -38, h: 66, c1: -14, c2: -44, w: 4.4 },
    { dx: -20, h: 86, c1: 10, c2: -28, w: 5.0 },
    { dx: 0, h: 74, c1: -16, c2: 14, w: 4.2 },
    { dx: 18, h: 58, c1: 12, c2: 28, w: 3.6 },
    { dx: 34, h: 44, c1: 8, c2: 40, w: 3.0 },
  ];
  ctx.lineCap = 'round';
  for (let i = 0; i < tendrils.length; i++) {
    const tr = tendrils[i];
    const sway = Math.sin(t * 2.8 + i * 1.4) * 7 * reach;
    const tipX = tr.dx + sway;
    const tipY = -tr.h * clamp(growP) * reach;
    ctx.strokeStyle = '#050608';
    ctx.lineWidth = tr.w;
    ctx.beginPath();
    ctx.moveTo(tr.dx * 0.35, 3);
    ctx.bezierCurveTo(tr.c1, tipY * 0.45, tr.c2, tipY * 0.78, tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = warnCol(0.52 * (1 - cleanseP * 0.7));
    ctx.lineWidth = 1.2;
    ctx.stroke();

    if (i === 1 || i === 2) {
      ctx.fillStyle = warnCol(0.8 * (1 - cleanseP * 0.8));
      ctx.beginPath();
      ctx.arc(tipX, tipY, 2.2, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawHangingNoose(
  ctx: CanvasRenderingContext2D,
  x: number,
  topY: number,
  loopY: number,
  untieP = 0,
  t = 0,
  alpha = 1,
): void {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  const p = smooth(untieP);
  const sway = Math.sin(t * 1.35) * lerp(5.0, 1.8, p);
  const rimCol = p < 0.35 ? cool(0.45) : amberB(0.58 * (1 - p * 0.25));
  const knotTopY = loopY - 58 + easeIn(p) * 38;
  const endX = x + sway;

  const strokeRope = (drawFn: () => void, width = 4.8): void => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#050608';
    ctx.lineWidth = width;
    drawFn();
    ctx.stroke();
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 1.4;
    drawFn();
    ctx.stroke();
  };

  for (const dx of [-4, 3] as const) {
    ctx.fillStyle = '#050608';
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x + dx - 3, topY - 10, 6, 20, 3);
    ctx.fill();
    ctx.stroke();
  }

  strokeRope(() => {
    ctx.beginPath();
    ctx.moveTo(x, topY + 6);
    ctx.quadraticCurveTo(x + sway * 0.45, lerp(topY, knotTopY, 0.5), endX, knotTopY);
  }, 4.8);

  const knotSpread = lerp(5.2, 6.6, smooth(ramp(p, 0.15, 0.85)));
  for (let k = 0; k < 5; k++) {
    const ky = knotTopY + k * knotSpread;
    const kw = 14 + Math.sin(k * 0.6) * 1.4;
    ctx.fillStyle = '#050608';
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(endX - kw / 2, ky, kw, 4.8, 2.4);
    ctx.fill();
    ctx.stroke();
  }

  const loopStartY = knotTopY + 5 * knotSpread - 2;
  const openBreak = smooth(ramp(p, 0.35, 0.9));
  if (openBreak < 0.08) {
    strokeRope(() => {
      ctx.beginPath();
      ctx.moveTo(endX - 2, loopStartY);
      ctx.bezierCurveTo(
        endX - 36,
        loopStartY + 34,
        endX - 32,
        loopStartY + 74,
        endX,
        loopStartY + 74,
      );
      ctx.bezierCurveTo(
        endX + 32,
        loopStartY + 74,
        endX + 36,
        loopStartY + 34,
        endX + 2,
        loopStartY,
      );
    }, 4.6);
  } else {
    const spread = lerp(18, 40, openBreak);
    const dropLen = lerp(66, 86, openBreak);
    for (const side of [-1, 1] as const) {
      strokeRope(() => {
        ctx.beginPath();
        ctx.moveTo(endX + side * 2, loopStartY);
        ctx.bezierCurveTo(
          endX + side * (26 + openBreak * 12),
          loopStartY + 26,
          endX + side * (spread + sway * 0.4),
          loopStartY + dropLen * 0.72,
          endX + side * (spread * 0.75 + sway),
          loopStartY + dropLen,
        );
      }, 4.2);
    }
  }

  if (p > 0.15 && p < 0.98) {
    const burst = Math.sin(p * Math.PI);
    softGlow(ctx, endX, loopStartY + 20, 68 * burst, 0.48 * burst, '246,214,162');
  }
  ctx.restore();
}
