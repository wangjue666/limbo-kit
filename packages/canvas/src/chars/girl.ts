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

export type GirlOptions = BaseCharOptions;

const GIRL_PROPS: RigProportions = {
  hipStandY: -33.0,
  hipSitY: -14.5,
  torsoLen: 28.0,
  headOffset: 15.8,
  headR: 15.2,
  legL1: 16.5,
  legL2: 16.5,
  thighWidth: 4.4,
  shinWidth: 2.8,
  footRx: 3.6,
  footRy: 1.6,
  hipHalfGap: 2.0,
  standFootX: 3.3,
  armWidth: 2.6,
  armUpperLen: 11.5,
  armLowerLen: 10.5,
  shadowRx: 20,
  shadowRy: 4.4,
};

function resolveGirlArmPose(
  opts: GirlOptions,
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

/** Draws the Limbo Girl silhouette with A-line dress, flowing hair, IK gait, and pluggable attachments. */
export function drawLimboGirl(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s = 1,
  opts: GirlOptions = {},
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

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.globalAlpha *= clamp(alpha);

  const rig = computeRig(GIRL_PROPS, opts);
  const arm = resolveGirlArmPose(opts, handSpec?.type);
  const sway = Math.sin(breathT * 1.8) * 1.8 + rig.w * Math.sin(opts.phase ?? 0) * 1.5;

  drawGroundShadow(ctx, rig, shadow, jump);

  if (handSpec) {
    drawHandAmbientGlow(ctx, handSpec, estimateFrontHandAnchor(rig, opts, arm.pose, arm.amount));
  }
  if (backSpec) drawBackAttachment(ctx, backSpec, rig, breathT);
  if (onBack) onBack(ctx, rig.back, rig);

  ctx.fillStyle = '#050608';
  ctx.strokeStyle = '#050608';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  drawIkLegs(ctx, rig, opts);

  // A-line Limbo dress silhouette
  const { shoulder, hip, head } = rig;
  const hemY = lerp(-17.5, -10, rig.sAmt) + rig.breath * 0.6;
  const waistX = lerp(shoulder.x, hip.x, 0.45);
  const waistY = lerp(shoulder.y, hip.y, 0.45);
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 4.6, shoulder.y - 1);
  ctx.quadraticCurveTo(waistX - 5.4, waistY, hip.x - 12.8 - sway * 0.45, hemY);
  ctx.quadraticCurveTo(hip.x, hemY + 2.2, hip.x + 11.6 + sway * 0.2, hemY);
  ctx.quadraticCurveTo(waistX + 5.2, waistY, shoulder.x + 4.6, shoulder.y - 1);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.strokeStyle = '#050608';
  }

  // Neck
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(head.x, head.y + 8.5);
  ctx.stroke();

  // Arms & hand attachments
  const { handFront, handBack } = drawRigArms(ctx, rig, opts, arm.pose, arm.amount);

  if (handSpec) drawHandAttachment(ctx, handSpec, handFront);
  if (onHand) onHand(ctx, handFront, rig);

  // Head + flowing shoulder-length Limbo hair
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(rig.headAngle * 0.92);
  if (rimGlow > 0.01) {
    softGlow(ctx, 2, -2, 36, 0.24 * rimGlow, '246,214,162');
  }
  const headR = GIRL_PROPS.headR;

  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.moveTo(-2, -headR * 1.05);
  ctx.quadraticCurveTo(-headR * 1.28, -headR * 0.85, -headR * 1.32 - sway * 0.6, 12);
  ctx.quadraticCurveTo(-headR * 1.48 - sway * 0.9, 26, -headR * 0.88 - sway * 0.5, 34);
  ctx.quadraticCurveTo(-headR * 0.48, 22, -headR * 0.35, 10);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.0;
    ctx.stroke();
  }

  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 0.95, headR * 1.01, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-headR * 0.6, -headR * 0.85);
  ctx.quadraticCurveTo(headR * 0.55, -headR * 1.2, headR * 0.96, -headR * 0.32);
  ctx.quadraticCurveTo(headR * 0.45, -headR * 0.62, -headR * 0.3, -headR * 0.2);
  ctx.closePath();
  ctx.fill();

  if (headSpec) drawHeadAttachment(ctx, headSpec, rig, breathT);
  if (onHead) onHead(ctx, { x: 0, y: 0 }, rig);

  drawRigEyes(ctx, opts, { ex1: 3.0, ex2: 9.8, ey: 2.6, rx: 2.2, ry: 2.9 });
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
