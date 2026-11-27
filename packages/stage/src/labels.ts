import { clamp } from '@limbo-kit/core';

export type LabelFn = (
  key: string,
  x: number,
  y: number,
  alpha: number,
  extraTransform?: string,
) => void;

export type LabelTuple = [key: string, text: string, shorthand?: string];

export interface LabelObjectSpec {
  key: string;
  text: string;
  className?: string;
  css?: string;
}

export type LabelSpec = LabelTuple | LabelObjectSpec;

export interface LabelManagerOptions {
  clampSafeZone?: boolean;
  minY?: number;
  maxY?: number;
}

export interface LabelManager {
  layer: HTMLDivElement;
  mkLabel: (key: string, text: string, cls?: string, css?: string) => HTMLDivElement;
  register: (specs: readonly LabelSpec[]) => void;
  lbl: LabelFn;
  beginFrame: () => void;
  endFrame: () => void;
}

function expandShorthand(shorthand?: string): string {
  if (!shorthand) return 'lbl lbl-pill';
  if (shorthand.includes('lbl')) return shorthand;
  const tokens = shorthand.split(/\s+/).filter(Boolean);
  const classes = ['lbl'];
  if (!tokens.includes('plain')) classes.push('lbl-pill');
  for (const tok of tokens) {
    if (tok === 'plain' || tok === 'pill') continue;
    classes.push(`lbl-${tok}`);
  }
  return classes.join(' ');
}

export function createLabelManager(
  parent: HTMLElement,
  { clampSafeZone = false, minY = 85, maxY = 710 }: LabelManagerOptions = {},
): LabelManager {
  const layer = document.createElement('div');
  layer.className = 'layer';
  parent.append(layer);

  const labels = new Map<string, HTMLDivElement>();
  const used = new Set<string>();

  const mkLabel = (key: string, text: string, cls = 'lbl', css = ''): HTMLDivElement => {
    const el = document.createElement('div');
    el.className = cls;
    el.textContent = text;
    if (css) el.style.cssText = css;
    layer.append(el);
    labels.set(key, el);
    return el;
  };

  const register = (specs: readonly LabelSpec[]): void => {
    for (const spec of specs) {
      if (Array.isArray(spec)) {
        const [key, text, shorthand] = spec;
        mkLabel(key, text, expandShorthand(shorthand));
      } else {
        mkLabel(spec.key, spec.text, spec.className ?? 'lbl lbl-pill', spec.css ?? '');
      }
    }
  };

  const lbl: LabelFn = (key, x, y, alpha, extraTransform = '') => {
    const el = labels.get(key);
    if (!el || alpha <= 0.004) return;
    used.add(key);
    const safeY = clampSafeZone ? clamp(y, minY, maxY) : y;
    el.style.left = `${x}px`;
    el.style.top = `${safeY}px`;
    el.style.opacity = String(clamp(alpha));
    el.style.transform = `translate(-50%,-50%) ${extraTransform}`;
  };

  const beginFrame = (): void => {
    for (const el of labels.values()) el.style.opacity = '0';
    used.clear();
  };

  const endFrame = (): void => {
    for (const [k, el] of labels) {
      if (!used.has(k)) el.style.opacity = '0';
    }
  };

  return { layer, mkLabel, register, lbl, beginFrame, endFrame };
}
