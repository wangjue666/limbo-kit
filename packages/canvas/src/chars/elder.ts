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

export interface ElderOptions extends BaseCharOptions {
  tired?: number;
}

const ELDER_PROPS: RigProportions = {
  hipStandY: -44.0,
  hipSitY: -20.0,
  torsoLen: 38.0,
  headOffset: 16.5,
  headR: 15.8,
  legL1: 22.0,
  legL2: 22.0,
  thighWidth: 7.4,
  shinWidth: 4.2,
  footRx: 4.8,
  footRy: 2.0,
  hipHalfGap: 3.0,
  standFootX: 6.5,
  armWidth: 3.8,
  armUpperLen: 15,
  armLowerLen: 14,
  shadowRx: 28,
  shadowRy: 5.5,
  strideBase: 13.0,
  strideRun: 17.0,
};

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
  return { pose: 'swing', amount: 1 };
}

/** Draws the taller Limbo Elder / Parent silhouette with long coat, IK gait, and pluggable attachments. */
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
  const arm = resolveElderArmPose(mergedOpts, handSpec?.type);
  drawGroundShadow(ctx, rig, shadow, jump);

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

  drawIkLegs(ctx, rig, mergedOpts);

  // Long coat / weary torso silhouette
  const { shoulder, hip, head } = rig;
  const midX = lerp(shoulder.x, hip.x, 0.55);
  const midY = lerp(shoulder.y, hip.y, 0.55);
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 7.5, shoulder.y - 2);
  ctx.quadraticCurveTo(midX - 11.5, midY, hip.x - 11, hip.y + 9);
  ctx.lineTo(hip.x + 11, hip.y + 9);
  ctx.quadraticCurveTo(midX + 11.5, midY, shoulder.x + 7.5, shoulder.y - 2);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.strokeStyle = '#050608';
  }

  // Arms
  const { handFront, handBack } = drawRigArms(ctx, rig, mergedOpts, arm.pose, arm.amount);

  if (handSpec) drawHandAttachment(ctx, handSpec, handFront);
  if (onHand) onHand(ctx, handFront, rig);

  // Neck & head
  ctx.lineWidth = 5.2;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(head.x, head.y + 9);
  ctx.stroke();

  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(rig.headAngle + tired * 0.12);
  if (rimGlow > 0.01) {
    softGlow(ctx, 2, -2, 42, 0.22 * rimGlow, '246,214,162');
  }
  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.ellipse(0, 0, ELDER_PROPS.headR, 16.5, 0, 0, TAU);
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  if (headSpec) drawHeadAttachment(ctx, headSpec, rig, breathT);
  if (onHead) onHead(ctx, { x: 0, y: 0 }, rig);

  drawRigEyes(ctx, mergedOpts, { ex1: 3.4, ex2: 10.2, ey: 2.6, rx: 2.1, ry: 2.6 });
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
