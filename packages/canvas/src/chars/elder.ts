import { clamp, cool, gaitFoot, lerp, softGlow, solveKnee, TAU } from '@limbo-kit/core';
import {
  drawBackAttachment,
  drawHandAmbientGlow,
  drawHandAttachment,
  drawHeadAttachment,
  inferArmPoseForHand,
  normalizeAttachment,
} from './attachments.js';
import {
  type ArmPose,
  type BaseCharOptions,
  type CharacterAnchors,
  type ComputedRig,
  computeRig,
  drawDebugAnchors,
  drawGroundShadow,
  drawRigArms,
  drawRigEyes,
  estimateFrontHandAnchor,
  type Point2D,
  type RigProportions,
} from './rig.js';

export type ElderHairStyle = 'short' | 'swept' | 'hat';

export interface ElderOptions extends BaseCharOptions {
  /** Weary slouch and head-drop intensity in [0, 1]. Default 0. */
  tired?: number;
  /** Silhouette hairstyle: neat adult short cut, weathered swept hair, or classic fedora hat. Default 'short'. */
  hairStyle?: ElderHairStyle;
  /** Optional mature beard silhouette intensity in [0, 1]. Default 0. */
  beard?: number;
  /** Turned-up overcoat collar intensity in [0, 1]. Default 1. */
  coatCollar?: number;
  /** Optional walking cane intensity in [0, 1] (drawn in front hand when no `hand` attachment is set). Default 0. */
  cane?: number;
}

const ELDER_PROPS: RigProportions = {
  hipStandY: -45.5,
  hipSitY: -20.0,
  torsoLen: 39.5,
  headOffset: 14.8,
  headR: 12.8,
  legL1: 22.8,
  legL2: 22.8,
  thighWidth: 7.2,
  shinWidth: 4.4,
  footRx: 5.4,
  footRy: 2.1,
  hipHalfGap: 3.0,
  standFootX: 6.2,
  armWidth: 3.9,
  armUpperLen: 15.5,
  armLowerLen: 14.5,
  shadowRx: 28,
  shadowRy: 5.5,
  strideBase: 13.0,
  strideRun: 17.0,
};

function drawElderShoe(ctx: CanvasRenderingContext2D, fx: number, fy: number, tilt: number): void {
  ctx.save();
  ctx.translate(fx + 2.0, fy - 0.8);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.moveTo(-4.2, 1.0);
  ctx.lineTo(-4.2, -1.6);
  ctx.lineTo(-1.0, -2.0);
  ctx.quadraticCurveTo(2.4, -2.1, 5.4, -0.5);
  ctx.quadraticCurveTo(5.8, 1.1, 4.2, 1.3);
  ctx.lineTo(-0.8, 1.3);
  ctx.lineTo(-1.2, 0.9);
  ctx.lineTo(-2.5, 0.9);
  ctx.lineTo(-2.8, 1.3);
  ctx.lineTo(-4.2, 1.3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawElderLegSegment(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  kx: number,
  ky: number,
  fx: number,
  fy: number,
  shoeTilt: number,
): void {
  const ang = Math.atan2(ky - hy, kx - hx) + Math.PI * 0.5;
  const nx = Math.cos(ang);
  const ny = Math.sin(ang);
  const wTop = 3.8;
  const wHem = 2.6;

  // Tailored straight-leg trouser upper segment
  ctx.beginPath();
  ctx.moveTo(hx - nx * wTop, hy - ny * wTop);
  ctx.lineTo(hx + nx * wTop, hy + ny * wTop);
  ctx.lineTo(kx + nx * wHem, ky + ny * wHem);
  ctx.lineTo(kx - nx * wHem, ky - ny * wHem);
  ctx.closePath();
  ctx.fill();

  // Structured trouser lower leg down to ankle
  ctx.lineWidth = ELDER_PROPS.shinWidth;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(kx, ky);
  ctx.lineTo(fx, fy - 1.0);
  ctx.stroke();

  drawElderShoe(ctx, fx, fy, shoeTilt);
}

function drawElderLegs(ctx: CanvasRenderingContext2D, rig: ComputedRig, opts: ElderOptions): void {
  const { phase = 0, crouch = 0, sit = 0, push = 0, jump = 0 } = opts;
  const { hip, props, effSlope, strideX, liftH, w } = rig;
  const { legL1, legL2, hipHalfGap, standFootX } = props;

  if (jump > 0.3) {
    for (let idx = 0; idx < 2; idx++) {
      const fx = hip.x + (idx === 0 ? -15 : 8);
      const fy = hip.y + (idx === 0 ? 22 : 14);
      const hx = hip.x + (idx === 0 ? -hipHalfGap : hipHalfGap);
      const [kx, ky] = solveKnee(hx, hip.y, fx, fy, legL1, legL2);
      drawElderLegSegment(ctx, hx, hip.y, kx, ky, fx, fy, idx === 0 ? 0.25 : -0.14);
    }
    return;
  }

  if (crouch > 0.5) {
    for (let k = 0; k < 2; k++) {
      const kx = hip.x + 14 + k * 2.6;
      const ky = hip.y - 8;
      const fx = hip.x + 11 + k * 2.6;
      drawElderLegSegment(ctx, hip.x, hip.y, kx, ky, fx, 0, 0);
    }
    return;
  }

  if (sit > 0.5) {
    const swing = Math.sin(phase) * 0.14;
    for (let k = 0; k < 2; k++) {
      const kx = hip.x + 12 + k * 3.5;
      const ky = hip.y + 3;
      const fx = kx + 4 + Math.sin(swing + k * 0.7) * 5;
      const fy = ky + 16;
      drawElderLegSegment(ctx, hip.x, hip.y, kx, ky, fx, fy, 0.16);
    }
    return;
  }

  const u0 = (((phase / TAU) % 1) + 1) % 1;
  const groundTilt = Math.atan(effSlope);
  const footBiasX = -push * 4.5;
  for (let idx = 0; idx < 2; idx++) {
    const sign = idx === 0 ? -1 : 1;
    const u = (u0 + idx * 0.5) % 1;
    const g = gaitFoot(u, strideX, liftH, effSlope, footBiasX);
    const standX = sign * standFootX + footBiasX;
    const standY = standX * effSlope;
    const fx = lerp(standX, g.fx, w);
    const fy = lerp(standY, g.fy, w);
    const hx = hip.x + sign * hipHalfGap;
    const [kx, ky] = solveKnee(hx, hip.y, fx, fy - 0.9, legL1, legL2);
    drawElderLegSegment(ctx, hx, hip.y, kx, ky, fx, fy, groundTilt - g.swing * 0.22 * w);
  }
}

function drawElderCane(
  ctx: CanvasRenderingContext2D,
  handFront: Point2D,
  cane: number,
  outlineGlow: number,
): void {
  const tipY = handFront.y >= -4 ? handFront.y + 18 : 0;
  const tipX = handFront.x + 5.5;

  ctx.save();
  ctx.globalAlpha *= clamp(cane);
  ctx.strokeStyle = outlineGlow > 0.02 ? cool(0.28 * outlineGlow + 0.06) : '#050608';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Draw subtle inner black stroke over any rim glow so shaft stays crisp dark silhouette
  ctx.beginPath();
  ctx.arc(handFront.x - 2.2, handFront.y + 0.8, 3.2, Math.PI, TAU);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  ctx.strokeStyle = '#050608';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(handFront.x - 2.2, handFront.y + 0.8, 3.2, Math.PI, TAU);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.restore();
}

function drawElderHairOrHat(
  ctx: CanvasRenderingContext2D,
  R: number,
  hairStyle: ElderHairStyle,
  coatSway: number,
  outlineGlow: number,
): void {
  const strokeIfGlow = (): void => {
    if (outlineGlow > 0.02) {
      ctx.strokeStyle = cool(0.45 * outlineGlow);
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
  };

  if (hairStyle === 'hat') {
    // Classic low-crown fedora with pinched crown and angled brim leaving eyes clearly visible
    ctx.beginPath();
    ctx.moveTo(-R * 1.48, -R * 0.42);
    ctx.quadraticCurveTo(-R * 0.96, -R * 0.62, -R * 0.84, -R * 0.66);
    ctx.lineTo(-R * 0.64, -R * 1.38);
    ctx.quadraticCurveTo(-R * 0.15, -R * 1.3, 0.0, -R * 1.44);
    ctx.quadraticCurveTo(R * 0.46, -R * 1.36, R * 0.78, -R * 1.18);
    ctx.lineTo(R * 0.88, -R * 0.62);
    ctx.quadraticCurveTo(R * 1.18, -R * 0.58, R * 1.44, -R * 0.44);
    ctx.quadraticCurveTo(R * 0.1, -R * 0.48, -R * 1.48, -R * 0.42);
    ctx.closePath();
    ctx.fill();
    strokeIfGlow();
    return;
  }

  if (hairStyle === 'swept') {
    // Weathered swept-back hair with crown and nape locks responding to wind/gait
    ctx.beginPath();
    ctx.moveTo(-R * 0.86, R * 0.25);
    ctx.quadraticCurveTo(
      -R * 1.24 - coatSway * 0.35,
      -R * 0.1,
      -R * 1.12 - coatSway * 0.2,
      -R * 0.55,
    );
    ctx.quadraticCurveTo(-R * 1.02, -R * 1.12, -R * 0.32, -R * 1.22);
    ctx.lineTo(-R * 0.05, -R * 1.12);
    ctx.quadraticCurveTo(R * 0.42, -R * 1.24, R * 0.86, -R * 0.82);
    ctx.quadraticCurveTo(R * 1.02 + coatSway * 0.15, -R * 0.62, R * 0.72, -R * 0.48);
    ctx.quadraticCurveTo(0, -R * 0.65, -R * 0.68, -R * 0.22);
    ctx.closePath();
    ctx.fill();
    strokeIfGlow();
    return;
  }

  // Default 'short': neat brushed-back adult hair with clean forehead hairline and tapered nape
  ctx.beginPath();
  ctx.moveTo(-R * 0.84, R * 0.15);
  ctx.quadraticCurveTo(-R * 1.08, -R * 0.35, -R * 0.88, -R * 0.88);
  ctx.quadraticCurveTo(-R * 0.3, -R * 1.18, R * 0.42, -R * 1.06);
  ctx.quadraticCurveTo(R * 0.86, -R * 0.9, R * 0.88, -R * 0.56);
  ctx.quadraticCurveTo(R * 0.32, -R * 0.68, -R * 0.42, -R * 0.36);
  ctx.quadraticCurveTo(-R * 0.68, -R * 0.08, -R * 0.84, R * 0.15);
  ctx.closePath();
  ctx.fill();
  strokeIfGlow();
}

function drawElderBeard(
  ctx: CanvasRenderingContext2D,
  R: number,
  beard: number,
  outlineGlow: number,
): void {
  ctx.save();
  ctx.globalAlpha *= clamp(beard);
  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.moveTo(-R * 0.12, R * 0.58);
  ctx.quadraticCurveTo(R * 0.32, R * 0.48, R * 0.78, R * 0.44);
  ctx.quadraticCurveTo(R * 0.9, R * 0.76, R * 0.66, R * 1.06);
  ctx.quadraticCurveTo(R * 0.25, R * 1.18, -R * 0.18, R * 0.94);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 0.95;
    ctx.stroke();
  }
  ctx.restore();
}

function resolveElderArmPose(
  opts: ElderOptions,
  handType?: string,
): { pose: ArmPose; amount: number } {
  if (opts.armPose) {
    return { pose: opts.armPose, amount: opts.armAmount ?? 1 };
  }
  if ((opts.push ?? 0) > 0.2) return { pose: 'push', amount: opts.push ?? 1 };
  if ((opts.crouch ?? 0) > 0.5) return { pose: 'crouch', amount: 1 };
  if ((opts.jump ?? 0) > 0.3) return { pose: 'jump', amount: 1 };
  if (handType) {
    return {
      pose: inferArmPoseForHand(handType as Parameters<typeof inferArmPoseForHand>[0]),
      amount: opts.armAmount ?? 1,
    };
  }
  if (opts.onHand) return { pose: 'holdFront', amount: opts.armAmount ?? 1 };
  if ((opts.cane ?? 0) > 0.05) return { pose: 'holdLow', amount: 1 };
  return { pose: 'swing', amount: 1 };
}

/** Draws the dignified Limbo Elder / Father silhouette with tailored long coat, sculpted head, IK gait, and pluggable options. */
export function drawLimboElder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s = 1,
  opts: ElderOptions = {},
): CharacterAnchors | undefined {
  const {
    dir = 1,
    lean = 0.08,
    tired = 0,
    eyeDim = 0.15,
    alpha = 1,
    shadow = 1,
    jump = 0,
    outlineGlow = 0,
    rimGlow = 0,
    breathT = 0,
    hairStyle = 'short',
    beard = 0,
    coatCollar = 1,
    cane = 0,
    hand,
    headWear,
    backAura,
    onHand,
    onHead,
    onBack,
    debugAnchors = false,
  } = opts;

  if (alpha <= 0.005) return undefined;

  const handSpec = normalizeAttachment(hand);
  const headSpec = normalizeAttachment(headWear);
  const backSpec = normalizeAttachment(backAura);
  const mergedOpts: ElderOptions = {
    ...opts,
    lean,
    eyeDim,
    extraLean: tired * 0.14,
    extraHeadDrop: tired * 2.5,
  } as ElderOptions;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.globalAlpha *= clamp(alpha);

  const rig = computeRig(ELDER_PROPS, mergedOpts);
  const { shoulder, hip, head } = rig;
  const arm = resolveElderArmPose(mergedOpts, handSpec?.type);
  const coatSway = Math.sin(breathT * 1.6) * 1.4 + rig.w * Math.sin(opts.phase ?? 0) * 2.4;

  drawGroundShadow(ctx, rig, shadow, jump);

  // Ambient glows drawn strictly behind the silhouette so body & face stay pitch-black
  if (rimGlow > 0.01) {
    softGlow(ctx, head.x + 2, head.y - 2, 34, 0.22 * rimGlow, '246,214,162');
  }
  if (handSpec) {
    drawHandAmbientGlow(
      ctx,
      handSpec,
      estimateFrontHandAnchor(rig, mergedOpts, arm.pose, arm.amount),
    );
  }
  if (backSpec) drawBackAttachment(ctx, backSpec, rig, breathT);
  if (onBack) onBack(ctx, rig.back, rig);

  ctx.fillStyle = '#050608';
  ctx.strokeStyle = '#050608';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  drawElderLegs(ctx, rig, mergedOpts);

  // Tailored long overcoat with subtle weary shoulder arch & dynamic split coat hem
  const midX = lerp(shoulder.x, hip.x, 0.52);
  const midY = lerp(shoulder.y, hip.y, 0.52);
  const hemY = lerp(hip.y + 15.5, hip.y + 8.5, rig.sAmt) + rig.breath * 0.5;
  const hemBackX = hip.x - 13.4 - coatSway * 0.75;
  const hemFrontX = hip.x + 11.4 + coatSway * 0.45;
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 8.2, shoulder.y - 1.5);
  ctx.quadraticCurveTo(shoulder.x, shoulder.y - 4.4, shoulder.x + 8.0, shoulder.y - 1.0);
  ctx.bezierCurveTo(midX + 9.6, midY - 2, hip.x + 10.2, hip.y + 4, hemFrontX, hemY);
  ctx.quadraticCurveTo(lerp(hip.x, hemFrontX, 0.5), hemY + 1.2, hip.x + 1.8, hemY + 0.4);
  ctx.lineTo(hip.x - 0.8, hemY - 2.4);
  ctx.lineTo(hip.x - 2.8, hemY + 0.5);
  ctx.quadraticCurveTo(lerp(hip.x, hemBackX, 0.5), hemY + 1.6, hemBackX, hemY);
  ctx.bezierCurveTo(
    hip.x - 11.2,
    hip.y + 4,
    midX - 9.8,
    midY - 1,
    shoulder.x - 8.2,
    shoulder.y - 1.5,
  );
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.05;
    ctx.stroke();
    ctx.strokeStyle = '#050608';
  }

  // Optional turned-up overcoat collar framing neck & lapels
  if (coatCollar > 0.05) {
    ctx.save();
    ctx.globalAlpha *= clamp(coatCollar);
    ctx.fillStyle = '#050608';
    ctx.beginPath();
    ctx.moveTo(shoulder.x - 8.2, shoulder.y - 1.2);
    ctx.lineTo(shoulder.x - 10.2, shoulder.y - 7.5);
    ctx.quadraticCurveTo(shoulder.x - 5.5, shoulder.y - 8.0, shoulder.x - 1.5, shoulder.y - 6.6);
    ctx.lineTo(shoulder.x + 7.2, shoulder.y - 1.2);
    ctx.quadraticCurveTo(shoulder.x + 1.5, shoulder.y + 1.8, shoulder.x - 8.2, shoulder.y - 1.2);
    ctx.closePath();
    ctx.fill();
    if (outlineGlow > 0.02) {
      ctx.strokeStyle = cool(0.42 * outlineGlow);
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Neck
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(head.x - 0.5, head.y + 7.5);
  ctx.stroke();

  // Arms, walking cane & hand attachments
  const { handFront, handBack } = drawRigArms(ctx, rig, mergedOpts, arm.pose, arm.amount);

  if (cane > 0.05 && !handSpec) {
    drawElderCane(ctx, handFront, cane, outlineGlow);
  }
  if (handSpec) drawHandAttachment(ctx, handSpec, handFront);
  if (onHand) onHand(ctx, handFront, rig);

  // Sculpted adult head + hair/hat + optional beard + tight calm Limbo eyes
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(rig.headAngle + tired * 0.12);
  const R = ELDER_PROPS.headR;

  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.moveTo(-R * 0.24, R * 0.9);
  ctx.quadraticCurveTo(-R * 0.72, R * 0.56, -R * 0.94, -R * 0.18);
  ctx.quadraticCurveTo(-R * 0.96, -R * 0.9, -R * 0.25, -R * 1.04);
  ctx.quadraticCurveTo(R * 0.44, -R * 1.06, R * 0.84, -R * 0.58);
  ctx.lineTo(R * 0.88, -R * 0.18);
  ctx.quadraticCurveTo(R * 0.84, R * 0.28, R * 0.76, R * 0.68);
  ctx.quadraticCurveTo(R * 0.42, R * 0.96, -R * 0.24, R * 0.9);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.05;
    ctx.stroke();
  }

  drawElderHairOrHat(ctx, R, hairStyle, coatSway, outlineGlow);

  if (beard > 0.05) {
    drawElderBeard(ctx, R, beard, outlineGlow);
  }

  if (headSpec) drawHeadAttachment(ctx, headSpec, rig, breathT);
  if (onHead) onHead(ctx, { x: 0, y: 0 }, rig);

  drawRigEyes(ctx, mergedOpts, {
    ex1: 2.6,
    ex2: 8.0,
    ey: 0.9,
    rx: 1.65,
    ry: 1.85,
    glowRadius: 5.8,
    glowAlpha: 0.44,
  });
  ctx.restore();

  const anchors: CharacterAnchors = {
    hip,
    shoulder,
    head,
    handFront,
    handBack,
    back: rig.back,
  };

  if (debugAnchors) {
    drawDebugAnchors(ctx, anchors);
  }

  ctx.restore();
  return anchors;
}
