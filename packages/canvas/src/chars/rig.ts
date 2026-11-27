import {
  clamp,
  gaitFoot,
  lerp,
  ramp,
  smooth,
  softGlow,
  solveKnee,
  TAU,
  white,
} from '@limbo-kit/core';

export interface Point2D {
  x: number;
  y: number;
}

export interface CharacterAnchors {
  hip: Point2D;
  shoulder: Point2D;
  head: Point2D;
  handFront: Point2D;
  handBack: Point2D;
  back: Point2D;
}

export type ArmPose =
  | 'swing'
  | 'push'
  | 'crouch'
  | 'jump'
  | 'reach'
  | 'openHands'
  | 'holdFront'
  | 'holdLow'
  | 'holdUp'
  | 'untie';

export type HandAttachmentType =
  | 'orb'
  | 'torch'
  | 'knife'
  | 'gold'
  | 'lanternBook'
  | 'satchel'
  | 'chefPan';

export type HeadAttachmentType = 'crown' | 'parasite' | 'chefHat';

export type BackAttachmentType = 'cloak' | 'enemyAura' | 'shadowDemon';

export interface AttachmentSpec<T extends string> {
  type: T;
  strength?: number;
  alpha?: number;
}

export type AttachmentInput<T extends string> = T | AttachmentSpec<T>;

export type AttachmentRenderer = (
  ctx: CanvasRenderingContext2D,
  anchor: Point2D,
  rig: ComputedRig,
) => void;

export interface RigProportions {
  hipStandY: number;
  hipSitY: number;
  torsoLen: number;
  headOffset: number;
  headR: number;
  legL1: number;
  legL2: number;
  thighWidth: number;
  shinWidth: number;
  footRx: number;
  footRy: number;
  hipHalfGap: number;
  standFootX: number;
  armWidth: number;
  armUpperLen: number;
  armLowerLen: number;
  shadowRx: number;
  shadowRy: number;
  strideBase?: number;
  strideRun?: number;
}

export interface BaseCharOptions {
  walk?: number;
  run?: number;
  phase?: number;
  lean?: number;
  sit?: number;
  crouch?: number;
  push?: number;
  jump?: number;
  slope?: number;
  dir?: 1 | -1;
  alpha?: number;
  eyeSmile?: number;
  eyeWide?: number;
  eyeBlink?: number;
  eyeDim?: number;
  eyeBeam?: number;
  eyeAngry?: number;
  rimGlow?: number;
  outlineGlow?: number;
  lookUp?: number;
  headBow?: number;
  breathT?: number;
  shadow?: number;
  armPose?: ArmPose;
  armAmount?: number;
  hand?: AttachmentInput<HandAttachmentType> | null;
  headWear?: AttachmentInput<HeadAttachmentType> | null;
  backAura?: AttachmentInput<BackAttachmentType> | null;
  onHand?: AttachmentRenderer;
  onHead?: AttachmentRenderer;
  onBack?: AttachmentRenderer;
  debugAnchors?: boolean;
}

export interface ComputedRig {
  props: RigProportions;
  hip: Point2D;
  shoulder: Point2D;
  head: Point2D;
  back: Point2D;
  bodyLean: number;
  headAngle: number;
  effSlope: number;
  strideX: number;
  liftH: number;
  w: number;
  sAmt: number;
  breath: number;
}

export function computeRig(
  props: RigProportions,
  opts: BaseCharOptions & { extraLean?: number; extraHeadDrop?: number },
): ComputedRig {
  const {
    walk = 0,
    run = 0,
    phase = 0,
    lean = 0,
    sit = 0,
    crouch = 0,
    push = 0,
    jump = 0,
    slope = 0,
    dir = 1,
    lookUp = 0,
    headBow = 0,
    breathT = 0,
    extraLean = 0,
    extraHeadDrop = 0,
  } = opts;

  const w = clamp(Math.max(walk, run));
  const effSlope = clamp(slope * dir, -0.55, 0.55);
  const sAmt = clamp(Math.max(sit, crouch));
  const strideX =
    lerp(props.strideBase ?? 10.5, props.strideRun ?? 14.5, run) * (1 - Math.abs(effSlope) * 0.34);
  const liftH = lerp(7.5, 12.0, run) + Math.max(0, -effSlope) * 6.5;
  const hipBob = Math.max(0, Math.cos(phase * 2)) * lerp(1.9, 3.0, run) * w * (1 - jump);
  const slopeSink = Math.min(3.4, Math.abs(effSlope) * 8) * (1 - sAmt) * (1 - jump);
  const breath = (1 - w) * Math.sin(breathT * 2.2) * 0.45;
  const slopeLean = clamp(-effSlope * 0.52, -0.1, 0.26);
  const bodyLean =
    lean +
    extraLean +
    slopeLean * (1 - sAmt) +
    push * 0.48 +
    run * 0.2 +
    walk * 0.05 +
    crouch * 0.35 +
    jump * 0.42 +
    headBow * 0.14;

  const hipX = lerp(0, -4, sAmt) - push * 5.0;
  const hipY = lerp(props.hipStandY, props.hipSitY, sAmt) + slopeSink + hipBob + breath;
  const shX = hipX + Math.sin(bodyLean) * props.torsoLen;
  const shY = hipY - Math.cos(bodyLean) * props.torsoLen;
  const headX = shX + Math.sin(bodyLean * 0.85) * props.headOffset;
  const headY =
    shY -
    Math.cos(bodyLean * 0.85) * props.headOffset -
    lookUp * 1.5 +
    headBow * 2.0 +
    extraHeadDrop;
  const headAngle = bodyLean * 0.45 - lookUp * 0.24 + headBow * 0.28 + extraLean * 0.3;

  return {
    props,
    hip: { x: hipX, y: hipY },
    shoulder: { x: shX, y: shY },
    head: { x: headX, y: headY },
    back: { x: lerp(shX, hipX, 0.45) - 6, y: lerp(shY, hipY, 0.45) },
    bodyLean,
    headAngle,
    effSlope,
    strideX,
    liftH,
    w,
    sAmt,
    breath,
  };
}

export function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  rig: ComputedRig,
  shadow = 1,
  jump = 0,
): void {
  if (shadow <= 0.05 || jump >= 0.8) return;
  const { shadowRx, shadowRy } = rig.props;
  ctx.save();
  ctx.rotate(Math.atan(rig.effSlope));
  const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, shadowRx);
  sg.addColorStop(0, `rgba(0,0,0,${(0.62 * shadow * (1 - jump)).toFixed(3)})`);
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.ellipse(0, 2, shadowRx, shadowRy, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawIkLegs(
  ctx: CanvasRenderingContext2D,
  rig: ComputedRig,
  opts: BaseCharOptions,
): void {
  const { phase = 0, crouch = 0, sit = 0, push = 0, jump = 0 } = opts;
  const { hip, props, effSlope, strideX, liftH, w } = rig;
  const { legL1, legL2, thighWidth, shinWidth, footRx, footRy, hipHalfGap, standFootX } = props;

  if (jump > 0.3) {
    for (let idx = 0; idx < 2; idx++) {
      const fx = hip.x + (idx === 0 ? -16 : 6);
      const fy = hip.y + (idx === 0 ? 18 : 11);
      const hx = hip.x + (idx === 0 ? -hipHalfGap : hipHalfGap);
      const [kx, ky] = solveKnee(hx, hip.y, fx, fy, legL1, legL2);
      ctx.lineWidth = thighWidth;
      ctx.beginPath();
      ctx.moveTo(hx, hip.y);
      ctx.lineTo(lerp(hx, kx, 0.62), lerp(hip.y, ky, 0.62));
      ctx.stroke();
      ctx.lineWidth = shinWidth;
      ctx.beginPath();
      ctx.moveTo(hx, hip.y);
      ctx.lineTo(kx, ky);
      ctx.lineTo(fx, fy);
      ctx.stroke();
    }
    return;
  }

  if (crouch > 0.5) {
    for (let k = 0; k < 2; k++) {
      const kx = hip.x + 13 + k * 2.5;
      const ky = hip.y - 8;
      const fx = hip.x + 10 + k * 2.5;
      ctx.lineWidth = thighWidth;
      ctx.beginPath();
      ctx.moveTo(hip.x, hip.y);
      ctx.lineTo(kx, ky);
      ctx.stroke();
      ctx.lineWidth = shinWidth;
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      ctx.lineTo(fx, 0);
      ctx.stroke();
    }
    return;
  }

  if (sit > 0.5) {
    const swing = Math.sin(phase) * 0.16;
    for (let k = 0; k < 2; k++) {
      const kx = hip.x + 12 + k * 3.5;
      const ky = hip.y + 3;
      const fx = kx + 4 + Math.sin(swing + k * 0.7) * 5;
      const fy = ky + 14;
      ctx.lineWidth = thighWidth;
      ctx.beginPath();
      ctx.moveTo(hip.x, hip.y);
      ctx.lineTo(kx, ky);
      ctx.stroke();
      ctx.lineWidth = shinWidth;
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      ctx.lineTo(fx, fy);
      ctx.stroke();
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
    const [kx, ky] = solveKnee(hx, hip.y, fx, fy - 0.8, legL1, legL2);

    ctx.lineWidth = thighWidth;
    ctx.beginPath();
    ctx.moveTo(hx, hip.y);
    ctx.lineTo(lerp(hx, kx, 0.62), lerp(hip.y, ky, 0.62));
    ctx.stroke();

    ctx.lineWidth = shinWidth;
    ctx.beginPath();
    ctx.moveTo(hx, hip.y);
    ctx.lineTo(kx, ky);
    ctx.lineTo(fx, fy - 0.8);
    ctx.stroke();

    ctx.save();
    ctx.translate(fx + 1.8, fy - 0.9);
    ctx.rotate(groundTilt - g.swing * 0.25 * w);
    ctx.beginPath();
    ctx.ellipse(0, 0, footRx, footRy, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

export function estimateFrontHandAnchor(
  rig: ComputedRig,
  opts: BaseCharOptions,
  resolvedPose: ArmPose,
  poseAmount = 1,
): Point2D {
  const { phase = 0, push = 0 } = opts;
  const { shoulder, hip, head, bodyLean, w, props } = rig;
  const shX = shoulder.x;
  const shY = shoulder.y;
  const p = clamp(poseAmount);

  switch (resolvedPose) {
    case 'push':
      return { x: lerp(shX + 15, 33, smooth(ramp(Math.max(push, p), 0.2, 0.6))), y: shY + 9 };
    case 'crouch':
      return { x: hip.x + 12, y: hip.y + 4 };
    case 'jump':
      return { x: shX + 28, y: shY - 9 };
    case 'untie':
      return { x: shX + 13, y: lerp(shY + 8, head.y - 14, p) + 2 };
    case 'openHands':
      return { x: lerp(shX + 8, shX + 22, p), y: lerp(shY + 14, shY + 8.2, p) };
    case 'reach':
      return { x: lerp(shX + 12, shX + 27, p), y: lerp(shY + 12, shY + 3, p) };
    case 'holdUp':
      return { x: shX + 18, y: shY - 12 };
    case 'holdLow':
      return { x: shX + 16, y: shY + 16 };
    case 'holdFront':
      return { x: shX + 21, y: shY + 4 };
    default: {
      const a = -w * Math.sin(phase) * 0.44 + bodyLean * 0.38;
      const elbowBend = Math.max(0.08, a * 0.35 + 0.14);
      const ex = shX + Math.sin(a) * props.armUpperLen;
      const ey = shY + 4 + Math.cos(a) * props.armUpperLen;
      return {
        x: ex + Math.sin(a + elbowBend) * props.armLowerLen,
        y: ey + Math.cos(a + elbowBend) * props.armLowerLen,
      };
    }
  }
}

export function drawRigArms(
  ctx: CanvasRenderingContext2D,
  rig: ComputedRig,
  opts: BaseCharOptions,
  resolvedPose: ArmPose,
  poseAmount = 1,
): { handFront: Point2D; handBack: Point2D } {
  const { phase = 0, push = 0 } = opts;
  const { shoulder, hip, head, bodyLean, w, props } = rig;
  const shX = shoulder.x;
  const shY = shoulder.y;
  const p = clamp(poseAmount);

  ctx.lineWidth = props.armWidth;

  if (resolvedPose === 'push') {
    const handX = lerp(shX + 15, 33, smooth(ramp(Math.max(push, p), 0.2, 0.6)));
    let front: Point2D = { x: handX, y: shY + 9 };
    let back: Point2D = front;
    for (const [idx, dy] of [-2.2, 2.8].entries()) {
      const sy = shY + 5 + dy;
      const hy = shY + 9 + dy * 0.6;
      const ex = lerp(shX + 2, handX, 0.5);
      const ey = lerp(sy, hy, 0.5) + 2.5;
      ctx.beginPath();
      ctx.moveTo(shX + 2, sy);
      ctx.lineTo(ex, ey);
      ctx.lineTo(handX, hy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(handX, hy, 2.0, 0, TAU);
      ctx.fill();
      if (idx === 0) back = { x: handX, y: hy };
      else front = { x: handX, y: hy };
    }
    return { handFront: front, handBack: back };
  }

  if (resolvedPose === 'crouch') {
    const fx = hip.x + 12;
    const fy = hip.y + 4;
    ctx.beginPath();
    ctx.moveTo(shX + 2, shY + 4);
    ctx.lineTo(hip.x + 14, hip.y - 4);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    return { handFront: { x: fx, y: fy }, handBack: { x: shX - 4, y: shY + 14 } };
  }

  if (resolvedPose === 'jump') {
    let front: Point2D = { x: shX + 28, y: shY - 11 };
    let back: Point2D = front;
    for (const [idx, dy] of [-2, 2].entries()) {
      const hx = shX + 28;
      const hy = shY - 11 + dy;
      ctx.beginPath();
      ctx.moveTo(shX + 2, shY + 4 + dy);
      ctx.lineTo(shX + 19, shY - 6 + dy);
      ctx.lineTo(hx, hy);
      ctx.stroke();
      if (idx === 0) back = { x: hx, y: hy };
      else front = { x: hx, y: hy };
    }
    return { handFront: front, handBack: back };
  }

  if (resolvedPose === 'untie') {
    let front: Point2D = { x: shX + 13, y: head.y - 14 };
    let back: Point2D = front;
    for (const [idx, dy] of [-2, 2].entries()) {
      const hx = shX + 13;
      const hy = lerp(shY + 8, head.y - 14, p) + dy;
      ctx.beginPath();
      ctx.moveTo(shX + 2, shY + 4);
      ctx.lineTo(shX + 12, shY - 6);
      ctx.lineTo(hx, hy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx, hy, 2.0, 0, TAU);
      ctx.fill();
      if (idx === 0) back = { x: hx, y: hy };
      else front = { x: hx, y: hy };
    }
    return { handFront: front, handBack: back };
  }

  if (resolvedPose === 'openHands') {
    const bx = shX - 6;
    const by = shY + 18;
    ctx.beginPath();
    ctx.moveTo(shX - 2, shY + 3);
    ctx.lineTo(bx, by);
    ctx.stroke();
    let front: Point2D = { x: shX + 22, y: shY + 6 };
    for (const dy of [-1.8, 2.2]) {
      const rx = lerp(shX + 8, shX + 22, p);
      const ry = lerp(shY + 14, shY + 6 + dy, p);
      ctx.beginPath();
      ctx.moveTo(shX + 2, shY + 4);
      ctx.lineTo(lerp(shX + 2, rx, 0.5), lerp(shY + 4, ry, 0.5) + 4);
      ctx.lineTo(rx, ry);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx, ry, 2.0, 0, TAU);
      ctx.fill();
      front = { x: rx, y: ry };
    }
    if (p > 0.35) {
      softGlow(ctx, shX + 23, shY + 2, 24 * p, 0.42 * p, '246,214,162');
    }
    return { handFront: front, handBack: { x: bx, y: by } };
  }

  if (resolvedPose === 'reach') {
    const bx = shX - 7;
    const by = shY + 19;
    ctx.beginPath();
    ctx.moveTo(shX - 2, shY + 3);
    ctx.lineTo(bx, by);
    ctx.stroke();
    const rx = lerp(shX + 12, shX + 27, p);
    const ry = lerp(shY + 12, shY + 3, p);
    ctx.beginPath();
    ctx.moveTo(shX + 2, shY + 4);
    ctx.lineTo(lerp(shX + 2, rx, 0.52), lerp(shY + 4, ry, 0.52) + 2.5);
    ctx.lineTo(rx, ry);
    ctx.stroke();
    softGlow(ctx, rx, ry, 18 * p, 0.36 * p, '246,214,162');
    ctx.beginPath();
    ctx.arc(rx, ry, 2.2, 0, TAU);
    ctx.fill();
    return { handFront: { x: rx, y: ry }, handBack: { x: bx, y: by } };
  }

  if (resolvedPose === 'holdUp') {
    const bx = shX - 7;
    const by = shY + 19;
    ctx.beginPath();
    ctx.moveTo(shX - 2, shY + 3);
    ctx.lineTo(bx, by);
    ctx.stroke();
    const tx = shX + 18;
    const ty = shY - 12;
    ctx.beginPath();
    ctx.moveTo(shX + 2, shY + 3);
    ctx.lineTo(shX + 11, shY - 2);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    return { handFront: { x: tx, y: ty }, handBack: { x: bx, y: by } };
  }

  if (resolvedPose === 'holdLow') {
    const bx = shX - 7;
    const by = shY + 18;
    ctx.beginPath();
    ctx.moveTo(shX - 2, shY + 3);
    ctx.lineTo(bx, by);
    ctx.stroke();
    const sx = shX + 16;
    const sy = shY + 16;
    ctx.beginPath();
    ctx.moveTo(shX + 2, shY + 4);
    ctx.lineTo(shX + 11, shY + 11);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    return { handFront: { x: sx, y: sy }, handBack: { x: bx, y: by } };
  }

  if (resolvedPose === 'holdFront') {
    const bx = shX - 7;
    const by = shY + 18;
    ctx.beginPath();
    ctx.moveTo(shX - 2, shY + 3);
    ctx.lineTo(bx, by);
    ctx.stroke();
    const hx = shX + 21;
    const hy = shY + 4;
    ctx.beginPath();
    ctx.moveTo(shX + 2, shY + 4);
    ctx.lineTo(shX + 11, shY + 9);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx, hy, 1.9, 0, TAU);
    ctx.fill();
    return { handFront: { x: hx, y: hy }, handBack: { x: bx, y: by } };
  }

  // Default swinging arms
  const armPhase = Math.sin(phase);
  let handBack: Point2D = { x: shX, y: shY + 20 };
  let handFront: Point2D = { x: shX, y: shY + 20 };
  for (const sign of [-1, 1] as const) {
    const a = -w * armPhase * 0.44 * sign + bodyLean * 0.38;
    const elbowBend = Math.max(0.08, a * 0.35 + 0.14);
    const ex = shX + Math.sin(a) * props.armUpperLen;
    const ey = shY + 4 + Math.cos(a) * props.armUpperLen;
    const hx = ex + Math.sin(a + elbowBend) * props.armLowerLen;
    const hy = ey + Math.cos(a + elbowBend) * props.armLowerLen;
    ctx.beginPath();
    ctx.moveTo(shX + sign * 1.5, shY + 3);
    ctx.lineTo(ex, ey);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    if (sign < 0) handBack = { x: hx, y: hy };
    else handFront = { x: hx, y: hy };
  }
  return { handFront, handBack };
}

export interface EyeLayout {
  ex1: number;
  ex2: number;
  ey: number;
  rx: number;
  ry: number;
  glowRadius?: number;
  glowAlpha?: number;
}

export function drawRigEyes(
  ctx: CanvasRenderingContext2D,
  opts: BaseCharOptions,
  { ex1, ex2, ey, rx, ry, glowRadius = 16, glowAlpha = 0.44 }: EyeLayout,
): void {
  const { eyeSmile = 0, eyeWide = 0, eyeBlink = 0, eyeDim = 0, eyeBeam = 0, eyeAngry = 0 } = opts;

  if (eyeBeam > 0.02) {
    const bg = ctx.createLinearGradient(8, ey, 260, ey);
    bg.addColorStop(0, `rgba(246,214,162,${(0.38 * eyeBeam).toFixed(3)})`);
    bg.addColorStop(1, 'rgba(246,214,162,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(8, ey);
    ctx.lineTo(260, ey - 72);
    ctx.lineTo(260, ey + 72);
    ctx.closePath();
    ctx.fill();
  }

  const blinkScale = clamp(1 - eyeBlink * 0.88, 0.1, 1);
  const eyeScale = 1 + eyeWide * 0.38;
  const eyeLum = 1 - eyeDim * 0.65;
  softGlow(
    ctx,
    (ex1 + ex2) * 0.5,
    ey,
    glowRadius * eyeScale,
    glowAlpha * eyeLum,
    eyeAngry > 0.4 ? '235,120,95' : '255,255,255',
  );

  if (eyeAngry > 0.35) {
    ctx.fillStyle = `rgba(245,145,120,${(0.95 * eyeLum).toFixed(3)})`;
    for (const ex of [ex1, ex2]) {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(-0.38 * eyeAngry);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.2, 1.5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  } else if (eyeSmile > 0.35) {
    ctx.strokeStyle = white(0.98 * eyeLum);
    ctx.lineWidth = 2.2;
    for (const ex of [ex1, ex2]) {
      ctx.beginPath();
      ctx.arc(ex, ey + 1.5, 3.2, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = white(eyeLum);
    for (const ex of [ex1, ex2]) {
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx * eyeScale, ry * eyeScale * blinkScale, -0.08, 0, TAU);
      ctx.fill();
    }
  }
}

export function drawDebugAnchors(ctx: CanvasRenderingContext2D, anchors: CharacterAnchors): void {
  const entries: Array<[string, Point2D, string]> = [
    ['hip', anchors.hip, '#8da6c4'],
    ['shoulder', anchors.shoulder, '#8da6c4'],
    ['head', anchors.head, '#a2e2f5'],
    ['handFront', anchors.handFront, '#f6d6a2'],
    ['handBack', anchors.handBack, '#e0b67c'],
    ['back', anchors.back, '#eb695f'],
  ];

  ctx.save();
  ctx.font = '8px monospace';
  ctx.textBaseline = 'middle';
  for (const [label, pt, color] of entries) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pt.x - 4, pt.y);
    ctx.lineTo(pt.x + 4, pt.y);
    ctx.moveTo(pt.x, pt.y - 4);
    ctx.lineTo(pt.x, pt.y + 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 1.5, 0, TAU);
    ctx.fill();
    ctx.fillText(label, pt.x + 6, pt.y);
  }
  ctx.restore();
}
