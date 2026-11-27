import { clamp, cool, lerp, softGlow, TAU } from '@limbo-kit/core';
import {
  drawBackAttachment,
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
  type RigProportions,
} from './rig.js';

export type BoyOptions = BaseCharOptions;

const BOY_PROPS: RigProportions = {
  hipStandY: -33.0,
  hipSitY: -14.5,
  torsoLen: 28.5,
  headOffset: 16.5,
  headR: 16.0,
  legL1: 16.5,
  legL2: 16.5,
  thighWidth: 6.4,
  shinWidth: 3.1,
  footRx: 3.8,
  footRy: 1.7,
  hipHalfGap: 2.1,
  standFootX: 3.8,
  armWidth: 3.0,
  armUpperLen: 12,
  armLowerLen: 11,
  shadowRx: 22,
  shadowRy: 4.8,
};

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

/** Draws the Limbo Boy silhouette with anti-slip IK gait and pluggable attachments. */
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
  drawGroundShadow(ctx, rig, shadow, jump);

  if (backSpec) drawBackAttachment(ctx, backSpec, rig, breathT);
  if (onBack) onBack(ctx, rig.back, rig);

  ctx.fillStyle = '#050608';
  ctx.strokeStyle = '#050608';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  drawIkLegs(ctx, rig, effectiveOpts);

  // Torso
  const { shoulder, hip, head } = rig;
  const midX = lerp(shoulder.x, hip.x, 0.55);
  const midY = lerp(shoulder.y, hip.y, 0.55);
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 5.2, shoulder.y - 1);
  ctx.quadraticCurveTo(midX - 8.5, midY, hip.x - 8.2, hip.y + 3);
  ctx.lineTo(hip.x + 8.2, hip.y + 3);
  ctx.quadraticCurveTo(midX + 8.5, midY, shoulder.x + 5.2, shoulder.y - 1);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.strokeStyle = '#050608';
  }

  // Neck
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(head.x, head.y + 9);
  ctx.stroke();

  // Arms & hand attachments
  const arm = resolveBoyArmPose(effectiveOpts, handSpec?.type);
  const { handFront, handBack } = drawRigArms(ctx, rig, effectiveOpts, arm.pose, arm.amount);

  if (handSpec) {
    drawHandAttachment(ctx, handSpec, handFront);
  }
  if (onHand) {
    onHand(ctx, handFront, rig);
  }

  // Head + messy hair crest
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(rig.headAngle);
  if (rimGlow > 0.01) {
    softGlow(ctx, 2, -2, 38, 0.24 * rimGlow, '246,214,162');
  }
  const headR = BOY_PROPS.headR;
  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 0.96, headR * 1.03, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-headR * 0.85, -4);
  ctx.quadraticCurveTo(-headR * 1.32, -16, -headR * 0.55, -headR * 1.25);
  ctx.quadraticCurveTo(2, -headR * 1.38, headR * 1.28, -headR * 0.72);
  ctx.quadraticCurveTo(headR * 1.05, -2, headR * 0.82, 2);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.5 * outlineGlow);
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  if (headSpec) drawHeadAttachment(ctx, headSpec, rig, breathT);
  if (onHead) onHead(ctx, { x: 0, y: 0 }, rig);

  drawRigEyes(ctx, effectiveOpts, { ex1: 3.2, ex2: 10.6, ey: 2.8, rx: 2.3, ry: 3.1 });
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
