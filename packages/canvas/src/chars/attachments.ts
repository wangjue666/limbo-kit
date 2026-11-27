import { amber, amberB, clamp, cool, cream, softGlow, TAU, warnCol } from '@limbo-kit/core';
import type {
  ArmPose,
  AttachmentInput,
  AttachmentSpec,
  BackAttachmentType,
  ComputedRig,
  HandAttachmentType,
  HeadAttachmentType,
  Point2D,
} from './rig.js';

export interface NormalizedAttachment<T extends string> {
  type: T;
  strength: number;
  alpha: number;
}

export function normalizeAttachment<T extends string>(
  input: AttachmentInput<T> | null | undefined,
): NormalizedAttachment<T> | null {
  if (!input) return null;
  if (typeof input === 'string') {
    return { type: input, strength: 1, alpha: 1 };
  }
  const spec = input as AttachmentSpec<T>;
  return {
    type: spec.type,
    strength: spec.strength ?? 1,
    alpha: spec.alpha ?? 1,
  };
}

export function inferArmPoseForHand(type: HandAttachmentType): ArmPose {
  if (type === 'torch') return 'holdUp';
  if (type === 'satchel') return 'holdLow';
  return 'holdFront';
}

/**
 * Draws the wide atmospheric halo behind the character silhouette so hand lights
 * illuminate the background mist without washing out the character's jet-black body.
 */
export function drawHandAmbientGlow(
  ctx: CanvasRenderingContext2D,
  spec: NormalizedAttachment<HandAttachmentType>,
  anchor: Point2D,
): void {
  const p = clamp(spec.strength);
  const a = clamp(spec.alpha);
  if (p <= 0.02 || a <= 0.005) return;

  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(anchor.x, anchor.y);

  switch (spec.type) {
    case 'orb':
      softGlow(ctx, 1, -2, 42 * p, 0.44 * p, '246,214,162');
      break;
    case 'torch':
      softGlow(ctx, 0, -18, 64 * p, 0.56 * p, '246,214,162');
      break;
    case 'gold':
      softGlow(ctx, 4, 2, 24 * p, 0.28 * p, '224,182,124');
      break;
    case 'lanternBook':
      softGlow(ctx, 0, 11, 46 * p, 0.48 * p, '246,214,162');
      break;
    case 'satchel':
      softGlow(ctx, 0, 10, 34 * p, 0.36 * p, '246,214,162');
      break;
    default:
      break;
  }

  ctx.restore();
}

export function drawHandAttachment(
  ctx: CanvasRenderingContext2D,
  spec: NormalizedAttachment<HandAttachmentType>,
  anchor: Point2D,
): void {
  const p = clamp(spec.strength);
  const a = clamp(spec.alpha);
  if (p <= 0.02 || a <= 0.005) return;

  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(anchor.x, anchor.y);

  switch (spec.type) {
    case 'orb': {
      softGlow(ctx, 1, -2, 13 * p, 0.48 * p, '246,214,162');
      ctx.fillStyle = amberB(0.95 * p);
      ctx.beginPath();
      ctx.arc(1, -2, 5.8 * p, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff9ec';
      ctx.beginPath();
      ctx.arc(1, -2, 2.6 * p, 0, TAU);
      ctx.fill();
      break;
    }
    case 'torch': {
      ctx.strokeStyle = amberB(0.85 * p);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, -14);
      ctx.stroke();
      softGlow(ctx, 0, -18, 16 * p, 0.65 * p, '246,214,162');
      ctx.fillStyle = '#fff9ec';
      ctx.beginPath();
      ctx.arc(0, -18, 4.2, 0, TAU);
      ctx.fill();
      break;
    }
    case 'knife': {
      ctx.rotate(-0.45);
      ctx.fillStyle = '#0b0e14';
      ctx.strokeStyle = cool(0.85 * p);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -1.5);
      ctx.lineTo(18, -3.5);
      ctx.lineTo(24, 0);
      ctx.lineTo(16, 2.5);
      ctx.lineTo(0, 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'gold': {
      softGlow(ctx, 4, 2, 11 * p, 0.28 * p, '224,182,124');
      ctx.fillStyle = amberB(0.88 * p);
      ctx.beginPath();
      ctx.ellipse(3, 2, 6.5, 4.5, 0.2, 0, TAU);
      ctx.fill();
      break;
    }
    case 'lanternBook': {
      softGlow(ctx, 0, 11, 16 * p, 0.45 * p, '246,214,162');
      ctx.fillStyle = amberB(0.95 * p);
      ctx.strokeStyle = '#050608';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-7, 5, 14, 17, 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'satchel': {
      softGlow(ctx, 0, 10, 15 * p, 0.36 * p, '246,214,162');
      // Curved briefcase handle
      ctx.strokeStyle = '#050608';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-3.8, 4.6);
      ctx.quadraticCurveTo(0, -1.2, 3.8, 4.6);
      ctx.stroke();
      // Structured vintage briefcase body
      ctx.fillStyle = '#0b0c10';
      ctx.strokeStyle = amber(0.65 * p);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-8.5, 4.2, 17, 12.2, 2.2);
      ctx.fill();
      ctx.stroke();
      // Top flap seam
      ctx.beginPath();
      ctx.moveTo(-8.2, 8.2);
      ctx.quadraticCurveTo(0, 9.6, 8.2, 8.2);
      ctx.stroke();
      // Warm brass clasp
      ctx.fillStyle = amberB(0.95 * p);
      ctx.beginPath();
      ctx.roundRect(-1.8, 8.3, 3.6, 2.6, 0.7);
      ctx.fill();
      break;
    }
    case 'chefPan': {
      ctx.strokeStyle = '#050608';
      ctx.fillStyle = '#050608';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-2, 2);
      ctx.lineTo(13, 1);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(15, 2, 7, 3, 0, 0, TAU);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

export function drawHeadAttachment(
  ctx: CanvasRenderingContext2D,
  spec: NormalizedAttachment<HeadAttachmentType>,
  rig: ComputedRig,
  breathT = 0,
): void {
  const p = clamp(spec.strength);
  const a = clamp(spec.alpha);
  if (p <= 0.02 || a <= 0.005) return;
  const headR = rig.props.headR;

  ctx.save();
  ctx.globalAlpha *= a * p;

  switch (spec.type) {
    case 'crown': {
      ctx.save();
      ctx.translate(0, -headR * 1.05);
      ctx.rotate(-0.08);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      softGlow(ctx, 0, -headR * 0.36, headR * 1.4, 0.28, '246,214,162');

      const bw = headR * 0.68;
      const tw = headR * 0.84;
      const sideH = headR * 0.56;
      const midH = headR * 0.74;
      const valH = headR * 0.24;

      // Subtle recessed back peaks for depth
      ctx.fillStyle = '#0f0d09';
      ctx.strokeStyle = amber(0.42);
      ctx.lineWidth = 1.05;
      for (const side of [-1, 1] as const) {
        ctx.beginPath();
        ctx.moveTo(side * bw * 0.28, -valH * 0.8);
        ctx.lineTo(side * bw * 0.62, -sideH * 0.82);
        ctx.lineTo(side * bw * 0.88, -valH * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Main 3-peak flared crown silhouette hugging the top of the head
      const cg = ctx.createLinearGradient(0, -midH, 0, 2);
      cg.addColorStop(0, '#261e11');
      cg.addColorStop(1, '#090806');
      ctx.fillStyle = cg;
      ctx.strokeStyle = amberB(0.92);
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-bw, 0);
      ctx.quadraticCurveTo(-bw * 1.08, -sideH * 0.55, -tw, -sideH);
      ctx.quadraticCurveTo(-tw * 0.52, -valH * 1.08, -bw * 0.34, -valH);
      ctx.quadraticCurveTo(-bw * 0.16, -midH * 0.68, 0, -midH);
      ctx.quadraticCurveTo(bw * 0.16, -midH * 0.68, bw * 0.34, -valH);
      ctx.quadraticCurveTo(tw * 0.52, -valH * 1.08, tw, -sideH);
      ctx.quadraticCurveTo(bw * 1.08, -sideH * 0.55, bw, 0);
      ctx.quadraticCurveTo(0, 2.4, -bw, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Base band double-trim line
      ctx.strokeStyle = amber(0.65);
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.96, -2.6);
      ctx.quadraticCurveTo(0, -0.4, bw * 0.96, -2.6);
      ctx.stroke();

      // 3 small jewel accents along the base band
      ctx.fillStyle = amberB(0.85);
      for (const jx of [-bw * 0.46, 0, bw * 0.46] as const) {
        const jy = jx === 0 ? -0.4 : -1.0;
        ctx.beginPath();
        ctx.arc(jx, jy, 1.05, 0, TAU);
        ctx.fill();
      }

      // 3 glowing pearl finials on the crown tips
      for (const [fx, fy, fr] of [
        [-tw, -sideH, 1.2],
        [0, -midH, 1.45],
        [tw, -sideH, 1.2],
      ] as const) {
        ctx.fillStyle = '#fff5d8';
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, TAU);
        ctx.fill();
      }

      ctx.restore();
      break;
    }
    case 'parasite': {
      const count = Math.max(1, Math.round(p * 3));
      for (let i = 0; i < count; i++) {
        const py = -headR * 1.08 - i * 8.0;
        const sway = Math.sin(breathT * 5 + i * 1.7) * 2.5;
        softGlow(ctx, -2 + sway, py - 2, 18, 0.55, '162,226,245');
        ctx.fillStyle = '#08090d';
        ctx.beginPath();
        ctx.ellipse(-2 + sway, py, 7.2, 3.8, -0.15, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(210,248,255,0.96)';
        ctx.beginPath();
        ctx.ellipse(2.5 + sway, py - 0.5, 2.8, 2.0, 0, 0, TAU);
        ctx.fill();
      }
      break;
    }
    case 'chefHat': {
      ctx.fillStyle = cream(0.92);
      ctx.strokeStyle = '#050608';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-8, -headR * 1.65, 16, 8, 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-5, -headR * 1.8, 5, 0, TAU);
      ctx.arc(0, -headR * 1.95, 6, 0, TAU);
      ctx.arc(5, -headR * 1.8, 5, 0, TAU);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

export function drawBackAttachment(
  ctx: CanvasRenderingContext2D,
  spec: NormalizedAttachment<BackAttachmentType>,
  rig: ComputedRig,
  breathT = 0,
): void {
  const p = clamp(spec.strength);
  const a = clamp(spec.alpha);
  if (p <= 0.02 || a <= 0.005) return;

  const { shoulder, hip } = rig;
  ctx.save();
  ctx.globalAlpha *= a * p;

  switch (spec.type) {
    case 'cloak': {
      ctx.fillStyle = '#040508';
      ctx.strokeStyle = cool(0.32);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(shoulder.x - 7, shoulder.y - 3);
      ctx.quadraticCurveTo(hip.x - 18, hip.y - 4, hip.x - 16, hip.y + 18);
      ctx.lineTo(hip.x + 14, hip.y + 18);
      ctx.quadraticCurveTo(hip.x + 14, hip.y - 4, shoulder.x + 7, shoulder.y - 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'enemyAura': {
      ctx.fillStyle = '#050608';
      ctx.strokeStyle = 'rgba(220,105,85,0.68)';
      ctx.lineWidth = 1.5;
      for (const [dx, dy] of [
        [-8, -10],
        [-11, 2],
        [7, -9],
      ] as const) {
        ctx.beginPath();
        ctx.moveTo(shoulder.x, shoulder.y + 3);
        ctx.lineTo(shoulder.x + dx * 1.4, shoulder.y + dy * 1.3);
        ctx.lineTo(shoulder.x + dx * 0.4, shoulder.y + 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case 'shadowDemon': {
      ctx.strokeStyle = warnCol(0.45);
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 4; i++) {
        const ang = -2.2 + i * 0.52;
        const sway = Math.sin(breathT * 2.6 + i * 1.3) * 6;
        ctx.beginPath();
        ctx.moveTo(shoulder.x - 4, shoulder.y + 6);
        ctx.quadraticCurveTo(
          shoulder.x - 24,
          shoulder.y - 12 + i * 8,
          shoulder.x + Math.cos(ang) * 44 + sway,
          shoulder.y + Math.sin(ang) * 44,
        );
        ctx.stroke();
      }
      break;
    }
  }

  ctx.restore();
}
