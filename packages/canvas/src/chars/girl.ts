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

export type GirlHairStyle = 'ponytail' | 'twintails' | 'bob';

export interface GirlOptions extends BaseCharOptions {
  /** Modern hairstyle silhouette: single ponytail, twin tails, or short bob. Default 'ponytail'. */
  hairStyle?: GirlHairStyle;
  /** Optional classic headscarf/veil drape intensity in [0, 1]. Default 0 (off). */
  headscarf?: number;
}

const GIRL_PROPS: RigProportions = {
  hipStandY: -29.5,
  hipSitY: -13.5,
  torsoLen: 24.5,
  headOffset: 13.2,
  headR: 12.4,
  legL1: 15.0,
  legL2: 15.0,
  thighWidth: 3.6,
  shinWidth: 2.2,
  footRx: 4.0,
  footRy: 1.7,
  hipHalfGap: 2.0,
  standFootX: 3.6,
  armWidth: 2.9,
  armUpperLen: 10.6,
  armLowerLen: 9.6,
  shadowRx: 21,
  shadowRy: 4.4,
  strideBase: 9.8,
  strideRun: 13.8,
};

function drawGirlShoe(ctx: CanvasRenderingContext2D, fx: number, fy: number, tilt: number): void {
  ctx.save();
  ctx.translate(fx + 1.5, fy - 0.7);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.moveTo(-3.0, 0.7);
  ctx.quadraticCurveTo(-3.3, -1.3, -0.8, -1.5);
  ctx.quadraticCurveTo(2.1, -1.6, 4.1, -0.2);
  ctx.quadraticCurveTo(4.4, 1.2, 2.6, 1.3);
  ctx.lineTo(-2.1, 1.3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGirlLegSegment(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  kx: number,
  ky: number,
  fx: number,
  fy: number,
  shoeTilt: number,
): void {
  ctx.lineWidth = GIRL_PROPS.thighWidth;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(lerp(hx, kx, 0.56), lerp(hy, ky, 0.56));
  ctx.stroke();

  ctx.lineWidth = GIRL_PROPS.shinWidth;
  ctx.beginPath();
  ctx.moveTo(lerp(hx, kx, 0.4), lerp(hy, ky, 0.4));
  ctx.lineTo(kx, ky);
  ctx.lineTo(fx, fy - 0.9);
  ctx.stroke();

  drawGirlShoe(ctx, fx, fy, shoeTilt);
}

function drawGirlLegs(ctx: CanvasRenderingContext2D, rig: ComputedRig, opts: GirlOptions): void {
  const { phase = 0, crouch = 0, sit = 0, push = 0, jump = 0 } = opts;
  const { hip, props, effSlope, strideX, liftH, w } = rig;
  const { legL1, legL2, hipHalfGap, standFootX } = props;

  if (jump > 0.3) {
    for (let idx = 0; idx < 2; idx++) {
      const fx = hip.x + (idx === 0 ? -12 : 6);
      const fy = hip.y + (idx === 0 ? 14 : 9);
      const hx = hip.x + (idx === 0 ? -hipHalfGap : hipHalfGap);
      const [kx, ky] = solveKnee(hx, hip.y, fx, fy, legL1, legL2);
      drawGirlLegSegment(ctx, hx, hip.y, kx, ky, fx, fy, idx === 0 ? 0.28 : -0.15);
    }
    return;
  }

  if (crouch > 0.5) {
    for (let k = 0; k < 2; k++) {
      const kx = hip.x + 10.5 + k * 2.1;
      const ky = hip.y - 6;
      const fx = hip.x + 8.5 + k * 2.1;
      drawGirlLegSegment(ctx, hip.x, hip.y, kx, ky, fx, 0, 0);
    }
    return;
  }

  if (sit > 0.5) {
    const swing = Math.sin(phase) * 0.14;
    for (let k = 0; k < 2; k++) {
      const kx = hip.x + 9.5 + k * 2.8;
      const ky = hip.y + 2;
      const fx = kx + 3.2 + Math.sin(swing + k * 0.7) * 4.0;
      const fy = ky + 11.5;
      drawGirlLegSegment(ctx, hip.x, hip.y, kx, ky, fx, fy, 0.18);
    }
    return;
  }

  const u0 = (((phase / TAU) % 1) + 1) % 1;
  const groundTilt = Math.atan(effSlope);
  const footBiasX = -push * 3.4;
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
    drawGirlLegSegment(ctx, hx, hip.y, kx, ky, fx, fy, groundTilt - g.swing * 0.25 * w);
  }
}

function drawGirlPonytail(ctx: CanvasRenderingContext2D, sway: number, outlineGlow: number): void {
  // Hair tie & subtle ribbon bow behind the crown, keeping crown clear for attachments
  ctx.beginPath();
  ctx.arc(-10.4, -6.0, 2.1, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-10.0, -7.8, 1.9, 0.95, -0.55, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-11.4, -4.6, 1.6, 0.85, 0.7, 0, TAU);
  ctx.fill();

  // Lively S-curved single ponytail with clear mist gap from neck/back
  ctx.beginPath();
  ctx.moveTo(-10.2, -6.8);
  ctx.quadraticCurveTo(-16.2, -11.5, -21.8 - sway * 0.75, -2.5);
  ctx.quadraticCurveTo(-22.2 - sway * 1.1, 7.5, -18.8 - sway * 1.25, 16.5);
  ctx.quadraticCurveTo(-15.2 - sway * 0.7, 7.8, -15.0 - sway * 0.3, -1.5);
  ctx.quadraticCurveTo(-13.2, -4.8, -10.8, -4.6);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.0;
    ctx.stroke();
  }
}

function drawGirlTwinTails(ctx: CanvasRenderingContext2D, sway: number, outlineGlow: number): void {
  const strokeIfGlow = (): void => {
    if (outlineGlow > 0.02) {
      ctx.strokeStyle = cool(0.45 * outlineGlow);
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
  };

  // Upper / far twin tail (tied high-back, crown stays clear for attachments like crown)
  ctx.beginPath();
  ctx.arc(-7.2, -8.8, 1.9, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-6.2, -10.2, 1.6, 0.85, -0.45, 0, TAU);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-7.2, -8.8);
  ctx.quadraticCurveTo(-15.2, -14.8, -23.8 - sway * 1.0, -7.2);
  ctx.quadraticCurveTo(-24.8 - sway * 1.25, -2.0, -24.8 - sway * 1.25, 2.0);
  ctx.quadraticCurveTo(-19.8 - sway * 0.85, -4.4, -13.4, -9.0);
  ctx.quadraticCurveTo(-10.4, -8.4, -8.8, -7.2);
  ctx.closePath();
  ctx.fill();
  strokeIfGlow();

  // Lower / near twin tail (clear bright-mist gap below upper tail)
  ctx.beginPath();
  ctx.arc(-10.2, -1.2, 2.0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-11.4, -2.5, 1.65, 0.85, 0.52, 0, TAU);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-10.2, -1.2);
  ctx.bezierCurveTo(-17.8 - sway * 0.45, 2.2, -18.6 - sway * 0.85, 11.2, -14.4 - sway * 1.05, 19.0);
  ctx.quadraticCurveTo(-13.8 - sway * 0.55, 11.0, -12.4, 3.8);
  ctx.quadraticCurveTo(-10.8, 2.2, -9.5, 0.8);
  ctx.closePath();
  ctx.fill();
  strokeIfGlow();
}

function drawGirlBobHair(
  ctx: CanvasRenderingContext2D,
  headR: number,
  sway: number,
  outlineGlow: number,
): void {
  ctx.beginPath();
  ctx.moveTo(-2.5, -headR * 1.04);
  ctx.quadraticCurveTo(-headR * 1.26, -headR * 0.82, -headR * 1.28 - sway * 0.35, 3.5);
  ctx.quadraticCurveTo(
    -headR * 1.18 - sway * 0.65,
    headR * 0.92,
    -headR * 0.62 - sway * 0.45,
    headR * 0.82,
  );
  ctx.quadraticCurveTo(-headR * 0.32, headR * 0.48, -headR * 0.25, 2.0);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.0;
    ctx.stroke();
  }
}

function drawOptionalHeadscarf(
  ctx: CanvasRenderingContext2D,
  headR: number,
  sway: number,
  headscarf: number,
  outlineGlow: number,
): void {
  ctx.save();
  ctx.globalAlpha *= clamp(headscarf);
  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.moveTo(headR * 0.68, -headR * 0.86);
  ctx.quadraticCurveTo(0, -headR * 1.24, -headR * 1.02, -headR * 0.9);
  ctx.quadraticCurveTo(-headR * 1.38, -headR * 0.55, -headR * 1.38 - sway * 0.55, 11.5);
  ctx.quadraticCurveTo(-headR * 1.48 - sway * 0.85, 24.5, -headR * 0.92 - sway * 0.5, 32.0);
  ctx.quadraticCurveTo(-headR * 0.48, 20.5, -headR * 0.36, 9.2);
  ctx.quadraticCurveTo(-headR * 0.72, -headR * 0.1, -headR * 0.1, -headR * 0.98);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.0;
    ctx.stroke();
  }
  ctx.restore();
}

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

/** Draws the modern Limbo Girl silhouette with single ponytail (or twin tails / bob), optional headscarf, IK gait, and pluggable attachments. */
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
    hairStyle = 'ponytail',
    headscarf = 0,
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
  const { shoulder, hip, head } = rig;
  const arm = resolveGirlArmPose(opts, handSpec?.type);
  const sway = Math.sin(breathT * 1.9) * 1.7 + rig.w * Math.sin(opts.phase ?? 0) * 1.5;

  drawGroundShadow(ctx, rig, shadow, jump);

  // Ambient glows drawn strictly behind the silhouette so character remains pitch-black
  if (rimGlow > 0.01) {
    softGlow(ctx, head.x + 2, head.y - 2, 32, 0.22 * rimGlow, '246,214,162');
  }
  if (handSpec) {
    drawHandAmbientGlow(ctx, handSpec, estimateFrontHandAnchor(rig, opts, arm.pose, arm.amount));
  }
  if (backSpec) drawBackAttachment(ctx, backSpec, rig, breathT);
  if (onBack) onBack(ctx, rig.back, rig);

  ctx.fillStyle = '#050608';
  ctx.strokeStyle = '#050608';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  drawGirlLegs(ctx, rig, opts);

  // Modern child top + flared pleated/skater skirt silhouette
  const hemY = lerp(-22.5, -11.5, rig.sAmt) + rig.breath * 0.5;
  const waistX = lerp(shoulder.x, hip.x, 0.56);
  const waistY = lerp(shoulder.y, hip.y, 0.56);
  const hemLeftX = hip.x - 11.2 - sway * 0.4;
  const hemRightX = hip.x + 10.4 + sway * 0.25;
  ctx.beginPath();
  ctx.moveTo(shoulder.x - 5.0, shoulder.y + 0.5);
  ctx.quadraticCurveTo(shoulder.x, shoulder.y - 2.6, shoulder.x + 5.0, shoulder.y + 0.5);
  ctx.quadraticCurveTo(waistX + 4.4, waistY, hemRightX, hemY);
  ctx.quadraticCurveTo(lerp(hip.x, hemRightX, 0.5), hemY + 2.0, hip.x, hemY + 0.6);
  ctx.quadraticCurveTo(lerp(hip.x, hemLeftX, 0.5), hemY + 2.2, hemLeftX, hemY);
  ctx.quadraticCurveTo(waistX - 4.4, waistY, shoulder.x - 5.0, shoulder.y + 0.5);
  ctx.closePath();
  ctx.fill();
  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.05;
    ctx.stroke();
    ctx.strokeStyle = '#050608';
  }

  // Slender child neck
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(shoulder.x, shoulder.y);
  ctx.lineTo(head.x - 0.3, head.y + 7.5);
  ctx.stroke();

  // Arms & hand attachments
  const { handFront, handBack } = drawRigArms(ctx, rig, opts, arm.pose, arm.amount);

  if (handSpec) drawHandAttachment(ctx, handSpec, handFront);
  if (onHand) onHand(ctx, handFront, rig);

  // Sculpted child head + modern ponytail / twin tails / bob + optional headscarf
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(rig.headAngle * 0.92 - 0.03);
  const R = GIRL_PROPS.headR;

  ctx.fillStyle = '#050608';
  if (headscarf <= 0.5) {
    if (hairStyle === 'bob') {
      drawGirlBobHair(ctx, R, sway, outlineGlow);
    } else if (hairStyle === 'twintails') {
      drawGirlTwinTails(ctx, sway, outlineGlow);
    } else {
      drawGirlPonytail(ctx, sway, outlineGlow);
    }
  }

  // Organic child cranium with wispy side-swept bangs, soft cheek, and neat chin
  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.moveTo(-2.4, R * 0.86);
  ctx.quadraticCurveTo(-R * 0.68, R * 0.56, -R * 0.96, -R * 0.22);
  ctx.quadraticCurveTo(-R * 0.98, -R * 0.88, -R * 0.32, -R * 1.04);
  ctx.quadraticCurveTo(R * 0.32, -R * 1.1, R * 0.78, -R * 0.68);
  ctx.quadraticCurveTo(R * 1.02, -R * 0.52, R * 1.02, -R * 0.42);
  ctx.quadraticCurveTo(R * 0.82, -R * 0.32, R * 0.72, -R * 0.2);
  ctx.quadraticCurveTo(R * 0.84, R * 0.1, R * 0.78, R * 0.36);
  ctx.quadraticCurveTo(R * 0.62, R * 0.78, 2.4, R * 0.88);
  ctx.closePath();
  ctx.fill();

  if (outlineGlow > 0.02) {
    ctx.strokeStyle = cool(0.45 * outlineGlow);
    ctx.lineWidth = 1.05;
    ctx.stroke();
  }

  if (headscarf > 0.05) {
    drawOptionalHeadscarf(ctx, R, sway, headscarf, outlineGlow);
  }

  if (headSpec) drawHeadAttachment(ctx, headSpec, rig, breathT);
  if (onHead) onHead(ctx, { x: 0, y: 0 }, rig);

  drawRigEyes(ctx, opts, {
    ex1: 2.3,
    ex2: 7.7,
    ey: 1.4,
    rx: 1.55,
    ry: 2.05,
    glowRadius: 5.5,
    glowAlpha: 0.46,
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
