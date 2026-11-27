import { clamp, lerp, mulberry32, softGlow, TAU } from '@limbo-kit/core';

export interface AtmosphereOptions {
  warm?: number;
  fog?: number;
  shafts?: number;
  rain?: number;
  brightness?: number;
  treeShift?: number;
  trees?: number;
  backlight?: number;
  fgSilhouette?: number;
  coolCyan?: number;
}

const FOG_WISPS = (() => {
  const rnd = mulberry32(313);
  const arr = [];
  for (let i = 0; i < 16; i++) {
    arr.push({
      x: rnd() * 1920,
      y: 190 + rnd() * 470,
      rx: 260 + rnd() * 340,
      ry: 70 + rnd() * 115,
      sp: 12 + rnd() * 20,
      a: 0.06 + rnd() * 0.075,
      ph: rnd() * TAU,
    });
  }
  return arr;
})();

const RAIN_DROPS = (() => {
  const rnd = mulberry32(419);
  const arr = [];
  for (let i = 0; i < 140; i++) {
    arr.push({
      x: rnd() * 2100,
      y: rnd() * 760,
      len: 18 + rnd() * 28,
      sp: 560 + rnd() * 340,
      a: 0.14 + rnd() * 0.25,
    });
  }
  return arr;
})();

const BG_TREES = [
  { x: 240, w: 240, a: 0.56, drift: 0.4 },
  { x: 610, w: 115, a: 0.34, drift: 0.25 },
  { x: 1130, w: 92, a: 0.28, drift: 0.2 },
  { x: 1495, w: 200, a: 0.44, drift: 0.32 },
  { x: 1785, w: 145, a: 0.36, drift: 0.28 },
];

function drawLimboTreePillar(
  ctx: CanvasRenderingContext2D,
  x: number,
  w: number,
  topY: number,
  botY: number,
  alpha: number,
  colorRgb = '16,18,24',
): void {
  if (alpha <= 0.005) return;
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, `rgba(${colorRgb},0)`);
  g.addColorStop(0.24, `rgba(${colorRgb},${(alpha * 0.72).toFixed(3)})`);
  g.addColorStop(0.5, `rgba(${colorRgb},${alpha.toFixed(3)})`);
  g.addColorStop(0.76, `rgba(${colorRgb},${(alpha * 0.72).toFixed(3)})`);
  g.addColorStop(1, `rgba(${colorRgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - w / 2, topY, w, botY - topY);
}

/** Renders Limbo atmospheric sky gradient, backlight, fog wisps, parallax tree pillars, shafts, and rain. */
export function drawLimboAtmosphere(
  ctx: CanvasRenderingContext2D,
  t: number,
  {
    warm = 0,
    fog = 1,
    shafts = 0,
    rain = 0,
    brightness = 1,
    treeShift = 0,
    trees = 1,
    backlight = 0.55,
    fgSilhouette = 0.55,
    coolCyan = 0,
  }: AtmosphereOptions = {},
): void {
  const sky = ctx.createLinearGradient(0, 40, 0, 770);
  const topR = Math.round(lerp(24, 38, warm) * brightness);
  const topG = Math.round(lerp(28, 35, warm) * brightness);
  const topB = Math.round(lerp(36, 33, warm) * brightness);
  const midR = Math.round(lerp(lerp(118, 126, coolCyan), 158, warm) * brightness);
  const midG = Math.round(lerp(lerp(126, 154, coolCyan), 138, warm) * brightness);
  const midB = Math.round(lerp(lerp(142, 174, coolCyan), 112, warm) * brightness);
  sky.addColorStop(0, `rgba(${topR},${topG},${topB},0.84)`);
  sky.addColorStop(0.46, `rgba(${midR},${midG},${midB},${clamp(0.62 * fog).toFixed(3)})`);
  sky.addColorStop(
    0.84,
    `rgba(${Math.round(midR * 0.6)},${Math.round(midG * 0.6)},${Math.round(midB * 0.6)},0.38)`,
  );
  sky.addColorStop(1, 'rgba(9,9,13,0)');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 40, 1920, 730);

  if (backlight > 0.01) {
    const bRgb = warm > 0.45 ? '242,206,154' : coolCyan > 0.35 ? '186,232,248' : '212,222,238';
    ctx.save();
    ctx.translate(960, 385);
    ctx.scale(1.65, 0.78);
    softGlow(ctx, 0, 0, 560, 0.34 * backlight * brightness, bRgb);
    ctx.restore();
  }

  if (trees > 0.01) {
    for (const tr of BG_TREES) {
      const px = ((((tr.x - treeShift * tr.drift) % 2100) + 2100) % 2100) - 90;
      drawLimboTreePillar(
        ctx,
        px,
        tr.w,
        40,
        735,
        tr.a * fog * trees,
        warm > 0.5 ? '20,18,18' : '15,17,22',
      );
    }
    ctx.save();
    ctx.strokeStyle = `rgba(12,13,18,${(0.45 * fog * trees).toFixed(3)})`;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 9; i++) {
      const vx = 140 + i * 210 + Math.sin(i * 2.1) * 45;
      const len = 80 + (i % 3) * 48;
      const sway = Math.sin(t * 0.7 + i) * 9;
      ctx.beginPath();
      ctx.moveTo(vx, 42);
      ctx.quadraticCurveTo(vx + sway * 0.5, 42 + len * 0.55, vx + sway, 42 + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (fog > 0.02) {
    const fRgb =
      warm > 0.35
        ? `${Math.round(lerp(186, 230, warm))},${Math.round(lerp(194, 200, warm))},${Math.round(lerp(212, 158, warm))}`
        : coolCyan > 0.3
          ? '176,222,238'
          : '192,202,218';
    for (const w of FOG_WISPS) {
      const wx = ((w.x + t * w.sp) % 2500) - 290;
      const wy = w.y + Math.sin(t * 0.35 + w.ph) * 14;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.scale(1, w.ry / w.rx);
      softGlow(ctx, 0, 0, w.rx, w.a * fog * brightness, fRgb);
      ctx.restore();
    }
  }

  if (shafts > 0.01) {
    ctx.save();
    const sRgb = warm > 0.4 ? '246,218,170' : coolCyan > 0.3 ? '194,238,252' : '225,232,244';
    for (let k = 0; k < 4; k++) {
      const x0 = 260 + k * 350 + Math.sin(t * 0.15 + k) * 20;
      const w0 = 95 + (k % 2) * 55;
      const sg = ctx.createLinearGradient(x0, 50, x0 + 280, 710);
      sg.addColorStop(0, `rgba(${sRgb},${(0.18 * shafts).toFixed(3)})`);
      sg.addColorStop(0.6, `rgba(${sRgb},${(0.08 * shafts).toFixed(3)})`);
      sg.addColorStop(1, `rgba(${sRgb},0)`);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(x0, 45);
      ctx.lineTo(x0 + w0, 45);
      ctx.lineTo(x0 + w0 + 340, 730);
      ctx.lineTo(x0 + 210, 730);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  if (rain > 0.01) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const r of RAIN_DROPS) {
      const ry = ((r.y + t * r.sp) % 720) + 40;
      const rx = ((((r.x - t * r.sp * 0.22) % 1980) + 1980) % 1980) - 30;
      ctx.strokeStyle = `rgba(214,224,238,${(r.a * rain).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - r.len * 0.22, ry + r.len);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (fgSilhouette > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(4,5,8,${(0.75 * fgSilhouette).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.quadraticCurveTo(110, 95, 165, 180);
    ctx.quadraticCurveTo(85, 130, 0, 125);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(4,5,8,${(0.75 * fgSilhouette).toFixed(3)})`;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const rx = 1795 + i * 22;
      const sway = Math.sin(t * 1.1 + i) * 7;
      ctx.lineWidth = 4 - (i % 2);
      ctx.beginPath();
      ctx.moveTo(rx, 745);
      ctx.quadraticCurveTo(rx - 14 + sway * 0.5, 650, rx - 26 + sway, 575 + (i % 3) * 28);
      ctx.stroke();
    }
    ctx.restore();
  }
}
