import { clamp, cool, lerp, softGlow, TAU } from '@limbo-kit/core';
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
  computeRig,
  drawDebugAnchors,
  drawGroundShadow,
  drawIkLegs,
  drawRigArms,
  drawRigEyes,
  estimateFrontHandAnchor,
  type RigProportions,
} from './rig.js';

export interface TeenBoyOptions extends BaseCharOptions {
  /** Folded hoodie collar behind the neck in [0, 1]. Default 1. */
  hoodie?: number;
  /** Rounded school/travel backpack on the back in [0, 1]. Default 0. */
  backpack?: number;
}

const TEEN_BOY_PROPS: RigProportions = {
  hipStandY: -39.5,
  hipSitY: -17.5,
  torsoLen: 33.5,
  headOffset: 16.0,
  headR: 14.8,
  legL1: 19.8,
  legL2: 19.8,
  thighWidth: 6.4,
  shinWidth: 3.5,
  footRx: 4.4,
  footRy: 1.8,
  hipHalfGap: 2.5,
  standFootX: 5.0,
  armWidth: 3.3,
  armUpperLen: 13.8,
  armLowerLen: 12.8,
  shadowRx: 25,
  shadowRy: 5.0,
  strideBase: 12.0,
  strideRun: 16.0,
};

function resolveTeenBoyArmPose(
  opts: TeenBoyOptions,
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
  return { pose: 'swing', amount: 1 };
}

/** Draws the taller Limbo Teen Boy silhouette with hoodie collar, optional backpack, IK gait, and pluggable attachments. */
export function drawLimboTeenBoy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s = 1,
  opts: TeenBoyOptions = {},
): CharacterAnchors | undefined {
  const {
    dir = 1,
    alpha = 1,
    shadow = 1,
    jump = 0,
    outlineGlow = 0,
    rimGlow = 0,
    breathT = 0,
    hoodie = 1,
    backpack = 0,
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
  const effectiveOpts: TeenBoyOptions =
    backSpec?.type === 'enemyAura' && opts.eyeAngry === undefined
      ? { ...opts, eyeAngry: backSpec.strength }
      : opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.globalAlpha *= clamp(alpha);

  const rig = computeRig(TEEN_BOY_PROPS, effectiveOpts);
  const arm = resolveTeenBoyArmPose(effectiveOpts, handSpec?.type);
  drawGroundShadow(ctx, rig, shadow, jump);

  if (handSpec) {
    drawHandAmbientGlow(
      ctx,
      handSpec,
      estimateFrontHandAnchor(rig, effectiveOpts, arm.pose, arm.amount),
    );
  }
  if (backSpec) drawBackAttachment(ctx, backSpec, rig, breathT);
  if (onBack) onBack(ctx, rig.back, rig);

  const { shoulder, hip, head } = rig;

  // Optional silhouette backpack behind torso
  if (backpack > 0.05) {
    const bpAlpha = clamp(backpack);
    ctx.save();
    ctx.globalAlpha *= bpAlpha;
    ctx.translate(lerp(shoulder.x, hip.x, 0.42) - 9, lerp(shoulder.y, hip.y, 0.42));
    ctx.rotate(rig.bodyLean);
    ctx.fillStyle = '#050608';
    ctx.beginPath();
    ctx.roundRect(-8.5, -13, 13, 25, 5);
    ctx.fill();
    if (outlineGlow > 0.02) {
      ctx.strokeStyle = cool(0.45 * outlineGlow);
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.fillStyle = '#050608';
  ctx.strokeStyle = '#050608';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  drawIkLegs(ctx, rig, effectiveOpts);

  // Structured jacket / hoodie torso silhouette
  const midX = lerp(shoulder.x, hip.x, 0.55);
  const midY = lerp(shoulder.y, hip.y, 0.55);
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 6.6, shoulder.y - 1.5);
  ctx.quadraticCurveTo(midX - 9.0, midY, hip.x - 8.8, hip.y + 5.5);
  ctx.lineTo(hip.x + 8.8, hip.y + 5.5);
  ctx.quadraticCurveTo(midX + 9.0, midY, shoulder.x + 6.6, shoulder.y - 1.5);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.strokeStyle = '#050608';
  }

  // Optional folded hoodie collar behind the neck
  if (hoodie > 0.05) {
    ctx.save();
    ctx.globalAlpha *= clamp(hoodie);
    ctx.fillStyle = '#050608';
    ctx.beginPath();
    ctx.moveTo(shoulder.x - 7.5, shoulder.y);
    ctx.quadraticCurveTo(shoulder.x - 13.5, shoulder.y - 7.5, shoulder.x - 5.5, shoulder.y - 10.5);
    ctx.quadraticCurveTo(shoulder.x + 2, shoulder.y - 6, shoulder.x + 6.8, shoulder.y - 1);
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
  ctx.lineTo(head.x, head.y + 8.5);
  ctx.stroke();

  // Arms & hand attachments
  const { handFront, handBack } = drawRigArms(ctx, rig, effectiveOpts, arm.pose, arm.amount);

  if (handSpec) drawHandAttachment(ctx, handSpec, handFront);
  if (onHand) onHand(ctx, handFront, rig);

  // Head + windswept layered teen hair
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(rig.headAngle);
  if (rimGlow > 0.01) {
    softGlow(ctx, 2, -2, 40, 0.24 * rimGlow, '246,214,162');
  }
  const headR = TEEN_BOY_PROPS.headR;
  const hairSway = Math.sin(breathT * 2.1 + (opts.phase ?? 0)) * (0.8 + rig.w * 1.4);

  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 0.94, headR * 1.04, 0, 0, TAU);
  ctx.fill();

  // Layered windswept teen fringe + nape locks
  ctx.beginPath();
  ctx.moveTo(-headR * 0.95, 2);
  ctx.quadraticCurveTo(-headR * 1.24 - hairSway * 0.4, -4, -headR * 0.96, -headR * 0.86);
  ctx.quadraticCurveTo(-headR * 0.35, -headR * 1.38, headR * 0.45, -headR * 1.18);
  ctx.quadraticCurveTo(headR * 1.26 + hairSway * 0.3, -headR * 0.78, headR * 1.12, -headR * 0.22);
  ctx.quadraticCurveTo(headR * 0.55, -headR * 0.52, -headR * 0.2, -headR * 0.16);
  ctx.quadraticCurveTo(-headR * 0.65, 3, -headR * 0.92, 9 + hairSway * 0.25);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.48 * outlineGlow);
    ctx.lineWidth = 1.05;
    ctx.stroke();
  }

  if (headSpec) drawHeadAttachment(ctx, headSpec, rig, breathT);
  if (onHead) onHead(ctx, { x: 0, y: 0 }, rig);

  drawRigEyes(ctx, effectiveOpts, { ex1: 3.1, ex2: 9.9, ey: 2.4, rx: 2.1, ry: 2.7 });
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
