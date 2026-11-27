import { clamp, lerp } from './math.js';

export const C = {
  bg: '#09090d',
  text: '#ece7dd',
  em: '#e0b67c',
  emBright: '#f6d6a2',
  cool: '#8da6c4',
  warn: '#eb695f',
  dim: 'rgba(236,231,221,0.62)',
} as const;

export const cream = (a: number): string => `rgba(236,231,221,${clamp(a).toFixed(3)})`;
export const amber = (a: number): string => `rgba(224,182,124,${clamp(a).toFixed(3)})`;
export const amberB = (a: number): string => `rgba(246,214,162,${clamp(a).toFixed(3)})`;
export const cool = (a: number): string => `rgba(141,166,196,${clamp(a).toFixed(3)})`;
export const cyanGlow = (a: number): string => `rgba(162,226,245,${clamp(a).toFixed(3)})`;
export const warnCol = (a: number): string => `rgba(235,105,95,${clamp(a).toFixed(3)})`;
export const white = (a: number): string => `rgba(255,255,255,${clamp(a).toFixed(3)})`;

export function mixHex(a: string, b: string, p: number): string {
  const pa = Number.parseInt(a.slice(1), 16);
  const pb = Number.parseInt(b.slice(1), 16);
  const ch = (s: number): number => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, p));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
