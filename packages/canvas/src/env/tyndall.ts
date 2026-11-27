import { clamp, lerp, mulberry32, softGlow, TAU } from '@limbo-kit/core';

export interface TyndallOptions {
  /** X origin of the light source (typically upper-left or top-center). Default 520. */
  originX?: number;
  /** Y origin above the frame. Default -120. */
  originY?: number;
  /** Beam tilt angle in radians from vertical (positive leans right). Default 0.48. */
  angle?: number;
  /** Angular spread across rays in radians. Default 0.38. */
  spread?: number;
  /** Number of layered volumetric shafts. Default 5. */
  rayCount?: number;
  /** Overall beam brightness in [0, 1.5]. Default 0.85. */
  intensity?: number;
  /** Feathering / silkiness in [0, 1]. Higher values soften beam edges. Default 0.85. */
  softness?: number;
  /** Warmth in [0, 1]: 0 = monochrome silver-white Limbo mist, 1 = golden amber beam. Default 0.1. */
  warm?: number;
  /** Cool cyan tint in [0, 1]. Default 0. */
  coolCyan?: number;
  /** Diagonal dark shadow occluder shafts & framing contrast in [0, 1]. Default 0.65. */
  shadowContrast?: number;
  /** Optional water/ground Y plane to cast a soft horizontal bounce glow where the cone lands. */
  surfaceY?: number;
  /** Surface bounce mist glow strength in [0, 1]. Default 0.55. */
  surfaceGlow?: number;
  /** Illuminated floating dust motes inside the beam corridor in [0, 1]. Default 0.5. */
  dust?: number;
  width?: number;
  height?: number;
  seed?: number;
  alpha?: number;
}

/**
 * Renders high-contrast Limbo Tyndall volumetric light rays:
 * - Parallel diagonal dark shadow occluder bands cutting through the mist
 * - Radiant `screen`-blended volumetric light corridor + distinct feathered sub-rays
 * - Mid-air mist bloom + floating dust motes + optional water/ground bounce glow
 */
export function drawTyndallRays(
  ctx: CanvasRenderingContext2D,
  t: number,
  {
    originX = 520,
    originY = -120,
    angle = 0.48,
    spread = 0.38,
    rayCount = 5,
    intensity = 0.85,
    softness = 0.85,
    warm = 0.1,
    coolCyan = 0,
    shadowContrast = 0.65,
    surfaceY,
    surfaceGlow = 0.55,
    dust = 0.5,
    width = 1920,
    height = 1080,
    seed = 701,
    alpha = 1,
  }: TyndallOptions = {},
): void {
  const inten = clamp(intensity, 0, 1.5);
  if (inten <= 0.01 || alpha <= 0.005) return;

  const soft = clamp(softness);
  const rnd = mulberry32(seed);
  const beamLen = Math.hypot(width, height) * 1.3;

  const r = Math.round(lerp(lerp(236, 206, coolCyan), 252, warm));
  const g = Math.round(lerp(lerp(240, 238, coolCyan), 228, warm));
  const b = Math.round(lerp(lerp(246, 252, coolCyan), 186, warm));
  const rgb = `${r},${g},${b}`;

  ctx.save();
  ctx.globalAlpha *= clamp(alpha);

  // 1. Diagonal dark shadow occluder bands & corner framing (creates the signature Limbo light corridor)
  if (shadowContrast > 0.01) {
    const sc = clamp(shadowContrast) * Math.min(1.15, inten);
    const blurShadow = Math.round(lerp(8, 28, soft));

    // Peripheral frame vignette framing the luminous center
    const leftShadow = ctx.createLinearGradient(0, 0, width * 0.52, height * 0.72);
    leftShadow.addColorStop(0, `rgba(5,6,9,${(0.58 * sc).toFixed(3)})`);
    leftShadow.addColorStop(0.55, `rgba(7,8,12,${(0.24 * sc).toFixed(3)})`);
    leftShadow.addColorStop(1, 'rgba(9,9,13,0)');
    ctx.fillStyle = leftShadow;
    ctx.fillRect(0, 0, width, height);

    // Parallel diagonal shadow bands flanking & splitting the light corridor
    ctx.save();
    if (blurShadow > 0) ctx.filter = `blur(${blurShadow}px)`;

    const shadowSpecs = [
      { offsetAng: -spread * 0.78, w0: 150, w1: 380, a: 0.46 * sc },
      { offsetAng: spread * 0.72, w0: 170, w1: 440, a: 0.52 * sc },
      { offsetAng: spread * 0.18, w0: 46, w1: 120, a: 0.22 * sc },
    ];
    for (const sh of shadowSpecs) {
      ctx.save();
      ctx.translate(originX, originY);
      ctx.rotate(-(angle + sh.offsetAng));
      const sg = ctx.createLinearGradient(-sh.w1, 0, sh.w1, 0);
      sg.addColorStop(0, 'rgba(6,7,10,0)');
      sg.addColorStop(0.28, `rgba(6,7,10,${(sh.a * 0.45).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(6,7,10,${sh.a.toFixed(3)})`);
      sg.addColorStop(0.72, `rgba(6,7,10,${(sh.a * 0.45).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(6,7,10,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-sh.w0, 0);
      ctx.lineTo(sh.w0, 0);
      ctx.lineTo(sh.w1, beamLen);
      ctx.lineTo(-sh.w1, beamLen);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 2. Radiant volumetric light corridor + distinct crepuscular sub-shafts (screen blend)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const blurLight = Math.round(lerp(4, 22, soft));
  if (blurLight > 0) ctx.filter = `blur(${blurLight}px)`;

  // Broad luminous primary beam corridor (3 overlapping vertical slices for smooth length fade)
  ctx.save();
  ctx.translate(originX, originY);
  ctx.rotate(-angle);
  const coreTopW = lerp(150, 240, soft);
  const coreBotW = lerp(420, 620, soft);
  for (let s = 0; s < 3; s++) {
    const f0 = s / 3;
    const f1 = (s + 1.25) / 3;
    const y0 = f0 * beamLen;
    const y1 = Math.min(beamLen, f1 * beamLen);
    const hw0 = lerp(coreTopW, coreBotW, f0);
    const hw1 = lerp(coreTopW, coreBotW, Math.min(1, f1));
    const midW = (hw0 + hw1) * 0.5;
    const a = 0.36 * inten * (1 - f0 * 0.62);

    const maskGrad = ctx.createLinearGradient(-midW, 0, midW, 0);
    maskGrad.addColorStop(0, `rgba(${rgb},0)`);
    maskGrad.addColorStop(0.24, `rgba(${rgb},${(a * 0.36).toFixed(3)})`);
    maskGrad.addColorStop(0.5, `rgba(${rgb},${a.toFixed(3)})`);
    maskGrad.addColorStop(0.76, `rgba(${rgb},${(a * 0.36).toFixed(3)})`);
    maskGrad.addColorStop(1, `rgba(${rgb},0)`);

    ctx.fillStyle = maskGrad;
    ctx.beginPath();
    ctx.moveTo(-hw0, y0);
    ctx.lineTo(hw0, y0);
    ctx.lineTo(hw1, y1);
    ctx.lineTo(-hw1, y1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Distinct crepuscular sub-rays with clear shaft separation
  const count = Math.max(1, Math.round(rayCount));
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0.5 : i / (count - 1);
    const jitterAng = (rnd() - 0.5) * 0.08;
    const rayAng = angle + (u - 0.5) * spread + jitterAng;
    const wNear = lerp(38, 96, rnd()) * lerp(0.8, 1.2, soft);
    const wFar = wNear * lerp(2.4, 3.8, rnd());
    const ph = rnd() * TAU;
    const pulse = 0.85 + 0.15 * Math.sin(t * 0.3 + ph);
    const rayAlpha = lerp(0.12, 0.28, 1 - Math.abs(u - 0.5) * 1.2) * inten * pulse;

    ctx.save();
    ctx.translate(originX, originY);
    ctx.rotate(-rayAng);

    const slices = 3;
    for (let s = 0; s < slices; s++) {
      const f0 = s / slices;
      const f1 = (s + 1.2) / slices;
      const y0 = f0 * beamLen;
      const y1 = Math.min(beamLen, f1 * beamLen);
      const hw0 = lerp(wNear, wFar, f0);
      const hw1 = lerp(wNear, wFar, Math.min(1, f1));
      const midW = (hw0 + hw1) * 0.5;
      const a = rayAlpha * (1 - f0 * 0.58);

      const grad = ctx.createLinearGradient(-midW, 0, midW, 0);
      grad.addColorStop(0, `rgba(${rgb},0)`);
      grad.addColorStop(0.24, `rgba(${rgb},${(a * 0.32).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(${rgb},${a.toFixed(3)})`);
      grad.addColorStop(0.76, `rgba(${rgb},${(a * 0.32).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-hw0, y0);
      ctx.lineTo(hw0, y0);
      ctx.lineTo(hw1, y1);
      ctx.lineTo(-hw1, y1);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
  ctx.restore();

  // 3. Radiant mid-air atmospheric mist bloom inside the beam corridor
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const midY = (surfaceY ?? height * 0.72) * 0.56;
  const midX = originX + Math.tan(angle) * (midY - originY);
  ctx.translate(midX, midY);
  ctx.scale(1.15, 1.35);
  softGlow(ctx, 0, 0, 340, 0.34 * Math.min(1.2, inten), rgb);
  ctx.restore();

  // 4. Illuminated airborne dust motes drifting lazily through the Tyndall beam
  if (dust > 0.02) {
    const moteCount = Math.round(36 * clamp(dust));
    for (let k = 0; k < moteCount; k++) {
      const frac = rnd();
      const my = lerp(Math.max(40, originY + 80), surfaceY ?? height * 0.85, frac);
      const beamCenterX = originX + Math.tan(angle) * (my - originY);
      const halfCone = lerp(110, 400, frac);
      const mx = beamCenterX + (rnd() - 0.5) * halfCone * 1.35 + Math.sin(t * 0.35 + k) * 18;
      const dr = 0.8 + rnd() * 1.7;
      const tw = 0.5 + 0.5 * Math.sin(t * 1.4 + k * 1.7);
      const ma = 0.28 * clamp(dust) * Math.min(1.2, inten) * tw;
      ctx.fillStyle = `rgba(${rgb},${ma.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, dr, 0, TAU);
      ctx.fill();
    }
  }

  // 5. Horizontal surface bounce glow where the Tyndall cone hits water or ground
  if (surfaceY !== undefined && surfaceGlow > 0.01) {
    const hitX = clamp(originX + Math.tan(angle) * (surfaceY - originY), 120, width - 120);
    const sg = clamp(surfaceGlow) * Math.min(1.2, inten);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.translate(hitX, surfaceY + 8);
    ctx.scale(2.7, 0.36);
    softGlow(ctx, 0, 0, 270, 0.42 * sg, rgb);
    softGlow(ctx, 0, 0, 140, 0.28 * sg, '255,252,244');
    ctx.restore();
  }

  ctx.restore();
}
