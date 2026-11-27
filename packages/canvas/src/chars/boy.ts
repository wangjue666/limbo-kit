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
  type RigProportions,
} from './rig.js';

export type BoyOptions = BaseCharOptions;

const BOY_PROPS: RigProportions = {
  hipStandY: -29.0,
  hipSitY: -13.5,
  torsoLen: 24.5,
  headOffset: 13.0,
  headR: 12.2,
  legL1: 14.8,
  legL2: 14.8,
  thighWidth: 7.0,
  shinWidth: 2.3,
  footRx: 4.4,
  footRy: 1.9,
  hipHalfGap: 2.3,
  standFootX: 4.0,
  armWidth: 3.4,
  armUpperLen: 10.8,
  armLowerLen: 9.8,
  shadowRx: 22,
  shadowRy: 4.6,
  strideBase: 9.8,
  strideRun: 13.8,
};

function drawBoyShoe(ctx: CanvasRenderingContext2D, fx: number, fy: number, tilt: number): void {
  ctx.save();
  ctx.translate(fx + 1.8, fy - 0.8);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.moveTo(-3.4, 0.8);
  ctx.quadraticCurveTo(-3.8, -1.5, -1.0, -1.7);
  ctx.quadraticCurveTo(2.4, -1.8, 4.6, -0.3);
  ctx.quadraticCurveTo(5.0, 1.3, 3.0, 1.4);
  ctx.lineTo(-2.4, 1.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBoyLegSegment(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  kx: number,
  ky: number,
  fx: number,
  fy: number,
  shoeTilt: number,
): void {
  // Flared child shorts cuff covering upper 66% of thigh
  const sx = lerp(hx, kx, 0.66);
  const sy = lerp(hy, ky, 0.66);
  const ang = Math.atan2(ky - hy, kx - hx) + Math.PI * 0.5;
  const nx = Math.cos(ang);
  const ny = Math.sin(ang);
  const wTop = 3.5;
  const wHem = 4.5;

  ctx.beginPath();
  ctx.moveTo(hx - nx * wTop, hy - ny * wTop);
  ctx.lineTo(hx + nx * wTop, hy + ny * wTop);
  ctx.lineTo(sx + nx * wHem, sy + ny * wHem);
  ctx.lineTo(sx - nx * wHem, sy - ny * wHem);
  ctx.closePath();
  ctx.fill();

  // Thin spindly lower leg from inside shorts cuff down to ankle
  ctx.lineWidth = BOY_PROPS.shinWidth;
  ctx.beginPath();
  ctx.moveTo(lerp(hx, kx, 0.45), lerp(hy, ky, 0.45));
  ctx.lineTo(kx, ky);
  ctx.lineTo(fx, fy - 1.0);
  ctx.stroke();

  drawBoyShoe(ctx, fx, fy, shoeTilt);
}

function drawBoyLegs(ctx: CanvasRenderingContext2D, rig: ComputedRig, opts: BoyOptions): void {
  const { phase = 0, crouch = 0, sit = 0, push = 0, jump = 0 } = opts;
  const { hip, props, effSlope, strideX, liftH, w } = rig;
  const { legL1, legL2, hipHalfGap, standFootX } = props;

  if (jump > 0.3) {
    for (let idx = 0; idx < 2; idx++) {
      const fx = hip.x + (idx === 0 ? -13 : 6);
      const fy = hip.y + (idx === 0 ? 15 : 9);
      const hx = hip.x + (idx === 0 ? -hipHalfGap : hipHalfGap);
      const [kx, ky] = solveKnee(hx, hip.y, fx, fy, legL1, legL2);
      drawBoyLegSegment(ctx, hx, hip.y, kx, ky, fx, fy, idx === 0 ? 0.28 : -0.15);
    }
    return;
  }

  if (crouch > 0.5) {
    for (let k = 0; k < 2; k++) {
      const kx = hip.x + 11 + k * 2.2;
      const ky = hip.y - 6;
      const fx = hip.x + 9 + k * 2.2;
      drawBoyLegSegment(ctx, hip.x, hip.y, kx, ky, fx, 0, 0);
    }
    return;
  }

  if (sit > 0.5) {
    const swing = Math.sin(phase) * 0.14;
    for (let k = 0; k < 2; k++) {
      const kx = hip.x + 10 + k * 3.0;
      const ky = hip.y + 2;
      const fx = kx + 3.5 + Math.sin(swing + k * 0.7) * 4.2;
      const fy = ky + 12;
      drawBoyLegSegment(ctx, hip.x, hip.y, kx, ky, fx, fy, 0.18);
    }
    return;
  }

  const u0 = (((phase / TAU) % 1) + 1) % 1;
  const groundTilt = Math.atan(effSlope);
  const footBiasX = -push * 3.8;
  for (let idx = 0; idx < 2; idx++) {
    const sign = idx === 0 ? -1 : 1;
    const u = (u0 + idx * 0.5) % 1;
    const g = gaitFoot(u, strideX, liftH, effSlope, footBiasX);
    const standX = sign * standFootX + footBiasX;
    const standY = standX * effSlope;
    const fx = lerp(standX, g.fx, w);
    const fy = lerp(standY, g.fy, w);
    const hx = hip.x + sign * hipHalfGap;
    const [kx, ky] = solveKnee(hx, hip.y, fx, fy - 0.8, legL1, legL2);
    drawBoyLegSegment(ctx, hx, hip.y, kx, ky, fx, fy, groundTilt - g.swing * 0.25 * w);
  }
}

function resolveBoyArmPose(opts: BoyOptions, handType?: string): { pose: ArmPose; amount: number } {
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
  return { pose: 'swing', amount: 1 };
}

/** Draws the authentic Limbo Boy silhouette with tousled hair tufts, tapered jaw, flared shorts, and IK gait. */
export function drawLimboBoy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s = 1,
  opts: BoyOptions = {},
): CharacterAnchors | undefined {
  const {
    dir = 1,
    alpha = 1,
    shadow = 1,
    jump = 0,
    outlineGlow = 0,
    rimGlow = 0,
    breathT = 0,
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
  const effectiveOpts: BoyOptions =
    backSpec?.type === 'enemyAura' && opts.eyeAngry === undefined
      ? { ...opts, eyeAngry: backSpec.strength }
      : opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.globalAlpha *= clamp(alpha);

  const rig = computeRig(BOY_PROPS, effectiveOpts);
  const { shoulder, hip, head } = rig;
  const arm = resolveBoyArmPose(effectiveOpts, handSpec?.type);

  drawGroundShadow(ctx, rig, shadow, jump);

  // Ambient glows drawn strictly behind the silhouette so body remains pitch-black
  if (rimGlow > 0.01) {
    softGlow(ctx, head.x + 2, head.y - 2, 32, 0.22 * rimGlow, '246,214,162');
  }
  if (handSpec) {
    drawHandAmbientGlow(
      ctx,
      handSpec,
      estimateFrontHandAnchor(rig, effectiveOpts, arm.pose, arm.amount),
    );
  }

  if (backSpec) drawBackAttachment(ctx, backSpec, rig, breathT);
  if (onBack) onBack(ctx, rig.back, rig);

  ctx.fillStyle = '#050608';
  ctx.strokeStyle = '#050608';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  drawBoyLegs(ctx, rig, effectiveOpts);

  // Natural child jacket / sweater torso
  const midX = lerp(shoulder.x, hip.x, 0.54);
  const midY = lerp(shoulder.y, hip.y, 0.54);
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 5.8, shoulder.y + 0.5);
  ctx.quadraticCurveTo(shoulder.x, shoulder.y - 3.2, shoulder.x + 5.8, shoulder.y + 0.5);
  ctx.bezierCurveTo(midX + 8.6, midY - 1.5, hip.x + 8.8, hip.y + 0.5, hip.x + 7.2, hip.y + 3.2);
  ctx.quadraticCurveTo(hip.x, hip.y + 4.4, hip.x - 7.4, hip.y + 3.0);
  ctx.bezierCurveTo(
    hip.x - 8.8,
    hip.y + 0.2,
    midX - 8.8,
    midY - 1.5,
    shoulder.x - 5.8,
    shoulder.y + 0.5,
  );
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.05;
    ctx.stroke();
    ctx.strokeStyle = '#050608';
  }

  // Slender child neck
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(head.x - 0.5, head.y + 7.5);
  ctx.stroke();

  // Arms & crisp foreground hand attachments
  const { handFront, handBack } = drawRigArms(ctx, rig, effectiveOpts, arm.pose, arm.amount);

  if (handSpec) {
    drawHandAttachment(ctx, handSpec, handFront);
  }
  if (onHand) {
    onHand(ctx, handFront, rig);
  }

  // Nimble teardrop child head + tousled organic hair tufts (never a smooth helmet)
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(rig.headAngle - 0.05);
  const R = BOY_PROPS.headR;

  ctx.fillStyle = '#050608';
  ctx.beginPath();
  // Tapered chin / jaw base
  ctx.moveTo(-2.5, R * 0.86);
  // Nape curving up to rounded back skull
  ctx.quadraticCurveTo(-R * 0.62, R * 0.52, -R * 0.96, -R * 0.25);
  ctx.quadraticCurveTo(-R * 1.02, -R * 0.78, -R * 0.58, -R * 1.12);
  // Tousled crown spikes/tufts breaking up the silhouette
  ctx.lineTo(-R * 0.15, -R * 1.04);
  ctx.quadraticCurveTo(R * 0.12, -R * 1.24, R * 0.35, -R * 1.12);
  ctx.lineTo(R * 0.64, -R * 0.96);
  ctx.quadraticCurveTo(R * 0.92, -R * 1.04, R * 0.9, -R * 0.86);
  ctx.lineTo(R * 0.78, -R * 0.62);
  // Forward tousled fringe lock
  ctx.quadraticCurveTo(R * 1.08, -R * 0.54, R * 1.06, -R * 0.42);
  ctx.quadraticCurveTo(R * 0.84, -R * 0.34, R * 0.72, -R * 0.22);
  // Delicate forehead, small rounded cheek, and neat chin
  ctx.quadraticCurveTo(R * 0.82, R * 0.08, R * 0.76, R * 0.34);
  ctx.quadraticCurveTo(R * 0.64, R * 0.78, 2.8, R * 0.88);
  ctx.closePath();
  ctx.fill();

  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.05;
    ctx.stroke();
  }

  if (headSpec) drawHeadAttachment(ctx, headSpec, rig, breathT);
  if (onHead) onHead(ctx, { x: 0, y: 0 }, rig);

  drawRigEyes(ctx, effectiveOpts, {
    ex1: 2.4,
    ex2: 7.6,
    ey: 1.1,
    rx: 1.45,
    ry: 1.85,
    glowRadius: 5.5,
    glowAlpha: 0.48,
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
