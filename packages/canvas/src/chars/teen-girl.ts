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

export type TeenGirlHairStyle = 'long' | 'ponytail';

export interface TeenGirlOptions extends BaseCharOptions {
  /** Silhouette hairstyle: flowing long hair or tied ponytail. Default 'long'. */
  hairStyle?: TeenGirlHairStyle;
  /** Trailing neck scarf intensity in [0, 1]. Default 0. */
  scarf?: number;
}

const TEEN_GIRL_PROPS: RigProportions = {
  hipStandY: -39.0,
  hipSitY: -17.0,
  torsoLen: 32.5,
  headOffset: 15.5,
  headR: 14.4,
  legL1: 19.5,
  legL2: 19.5,
  thighWidth: 4.8,
  shinWidth: 3.0,
  footRx: 4.0,
  footRy: 1.7,
  hipHalfGap: 2.2,
  standFootX: 4.2,
  armWidth: 2.8,
  armUpperLen: 13.2,
  armLowerLen: 12.2,
  shadowRx: 23,
  shadowRy: 4.8,
  strideBase: 11.5,
  strideRun: 15.2,
};

function resolveTeenGirlArmPose(
  opts: TeenGirlOptions,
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

/** Draws the taller Limbo Teen Girl silhouette with long/ponytail hair, midi dress, optional scarf, and IK gait. */
export function drawLimboTeenGirl(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s = 1,
  opts: TeenGirlOptions = {},
): CharacterAnchors | undefined {
  const {
    dir = 1,
    alpha = 1,
    shadow = 1,
    jump = 0,
    outlineGlow = 0,
    rimGlow = 0,
    breathT = 0,
    hairStyle = 'long',
    scarf = 0,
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

  const rig = computeRig(TEEN_GIRL_PROPS, opts);
  const arm = resolveTeenGirlArmPose(opts, handSpec?.type);
  const sway = Math.sin(breathT * 1.9) * 2.0 + rig.w * Math.sin(opts.phase ?? 0) * 1.8;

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

  // Fitted slender waist + longer graceful midi dress silhouette
  const { shoulder, hip, head } = rig;
  const hemY = lerp(-14.5, -9.0, rig.sAmt) + rig.breath * 0.6;
  const waistX = lerp(shoulder.x, hip.x, 0.42);
  const waistY = lerp(shoulder.y, hip.y, 0.42);
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 4.8, shoulder.y - 1);
  ctx.quadraticCurveTo(waistX - 4.8, waistY, hip.x - 13.6 - sway * 0.5, hemY);
  ctx.quadraticCurveTo(hip.x, hemY + 2.4, hip.x + 12.2 + sway * 0.25, hemY);
  ctx.quadraticCurveTo(waistX + 4.8, waistY, shoulder.x + 4.8, shoulder.y - 1);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.strokeStyle = '#050608';
  }

  // Optional cozy neck scarf with trailing tail
  if (scarf > 0.05) {
    ctx.save();
    ctx.globalAlpha *= clamp(scarf);
    ctx.fillStyle = '#050608';
    ctx.beginPath();
    ctx.ellipse(shoulder.x, shoulder.y - 1.5, 7.6, 3.6, rig.bodyLean * 0.4, 0, TAU);
    ctx.fill();

    const tailSway = Math.sin(breathT * 2.5 + (opts.phase ?? 0)) * 2.6 + rig.w * 4.5;
    ctx.beginPath();
    ctx.moveTo(shoulder.x - 4.5, shoulder.y - 1);
    ctx.quadraticCurveTo(
      shoulder.x - 14 - tailSway * 0.5,
      shoulder.y + 8,
      shoulder.x - 19 - tailSway,
      shoulder.y + 20,
    );
    ctx.lineTo(shoulder.x - 14 - tailSway, shoulder.y + 22);
    ctx.quadraticCurveTo(
      shoulder.x - 9 - tailSway * 0.4,
      shoulder.y + 10,
      shoulder.x - 1.5,
      shoulder.y + 2,
    );
    ctx.closePath();
    ctx.fill();
    if (outlineGlow > 0.02) {
      ctx.strokeStyle = cool(0.45 * outlineGlow);
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Neck
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(head.x, head.y + 8.5);
  ctx.stroke();

  // Arms & hand attachments
  const { handFront, handBack } = drawRigArms(ctx, rig, opts, arm.pose, arm.amount);

  if (handSpec) drawHandAttachment(ctx, handSpec, handFront);
  if (onHand) onHand(ctx, handFront, rig);

  // Head + long flowing hair or iconic ponytail
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(rig.headAngle * 0.9);
  if (rimGlow > 0.01) {
    softGlow(ctx, 2, -2, 38, 0.24 * rimGlow, '246,214,162');
  }
  const headR = TEEN_GIRL_PROPS.headR;

  ctx.fillStyle = '#050608';
  if (hairStyle === 'ponytail') {
    // Tied high/mid ponytail arching down behind head
    ctx.beginPath();
    ctx.arc(-headR * 0.94, -4.5, 3.2, 0, TAU);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-headR * 0.92, -5.5);
    ctx.bezierCurveTo(
      -headR * 1.55 - sway * 0.4,
      -8,
      -headR * 1.65 - sway * 0.9,
      14,
      -headR * 1.12 - sway * 1.1,
      36,
    );
    ctx.quadraticCurveTo(-headR * 0.82 - sway * 0.6, 20, -headR * 0.85, -2.5);
    ctx.closePath();
    ctx.fill();
  } else {
    // Sleek long hair cascading past mid-back
    ctx.beginPath();
    ctx.moveTo(-2, -headR * 1.04);
    ctx.quadraticCurveTo(-headR * 1.24, -headR * 0.82, -headR * 1.3 - sway * 0.5, 18);
    ctx.quadraticCurveTo(-headR * 1.44 - sway * 0.95, 38, -headR * 0.78 - sway * 0.7, 48);
    ctx.quadraticCurveTo(-headR * 0.35, 30, -headR * 0.28, 12);
    ctx.closePath();
    ctx.fill();
  }
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.0;
    ctx.stroke();
  }

  // Smooth oval head + soft side-swept bangs
  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 0.93, headR * 1.02, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-headR * 0.58, -headR * 0.84);
  ctx.quadraticCurveTo(headR * 0.54, -headR * 1.16, headR * 0.94, -headR * 0.34);
  ctx.quadraticCurveTo(headR * 0.42, -headR * 0.6, -headR * 0.28, -headR * 0.18);
  ctx.closePath();
  ctx.fill();

  if (headSpec) drawHeadAttachment(ctx, headSpec, rig, breathT);
  if (onHead) onHead(ctx, { x: 0, y: 0 }, rig);

  drawRigEyes(ctx, opts, { ex1: 2.9, ex2: 9.4, ey: 2.4, rx: 2.0, ry: 2.6 });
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
