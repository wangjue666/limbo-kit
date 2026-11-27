import { C, easeOut, lerp, mixHex, ramp, smooth, type TimelineItem } from '@limbo-kit/core';

/** Phrase break delimiter: intentionally excludes left quote “ and ASCII decimal dot ".". */
export const PUNCT = /[，。、！？；：—…”!?;]/;

export interface ScriptLine {
  speak?: string;
  show: string;
  section?: string;
  group?: string | number;
  gap?: number;
}

export interface SubtitleToken {
  ch: string;
  em: boolean;
  k0: number;
  newline?: boolean;
}

export interface SubtitleCharDom {
  s: HTMLSpanElement;
  em: boolean;
  k0: number;
}

export interface SubtitleLineDom {
  el: HTMLDivElement;
  chars: SubtitleCharDom[];
}

export interface RevealOptions {
  fade?: number;
  rise?: number;
  blur?: number;
  emDelay?: number;
  emColor?: string;
  base?: string;
  dimTo?: number;
}

export interface SubtitleBlock {
  el: HTMLDivElement;
  lines: Array<SubtitleLineDom & { it: TimelineItem }>;
  in: number;
  out: number;
}

export interface SubtitleLayerController {
  blocks: SubtitleBlock[];
  update(t: number, endCard: number): void;
}

/** Pure DOM-free tokenizer assigning phrase anchor index `k0` per character. */
export function tokenizeSubtitle(show: string): SubtitleToken[] {
  const tokens: SubtitleToken[] = [];
  const src = [...show];
  let em = false;
  let k0 = 0;
  let brk = false;
  let charCount = 0;

  src.forEach((ch, j) => {
    if (ch === '[') {
      em = true;
      return;
    }
    if (ch === ']') {
      em = false;
      return;
    }
    if (ch === '\n') {
      tokens.push({ ch, em, k0, newline: true });
      brk = true;
      return;
    }
    if (brk) {
      k0 = charCount;
      brk = false;
    }
    tokens.push({ ch, em, k0 });
    charCount += 1;

    const next = src.slice(j + 1).find((c) => c !== '[' && c !== ']');
    if (PUNCT.test(ch) && !(next && PUNCT.test(next))) {
      brk = true;
    }
  });

  return tokens;
}

export function makeLine(show: string, className = 's-uni'): SubtitleLineDom {
  const el = document.createElement('div');
  el.className = `line ${className}`;
  const chars: SubtitleCharDom[] = [];

  for (const tok of tokenizeSubtitle(show)) {
    if (tok.newline) {
      el.append(document.createElement('br'));
      continue;
    }
    const s = document.createElement('span');
    s.className = 'c';
    s.textContent = tok.ch;
    el.append(s);
    chars.push({ s, em: tok.em, k0: tok.k0 });
  }

  return { el, chars };
}

export function reveal(
  chars: readonly SubtitleCharDom[],
  t: number,
  start: number,
  dur: number,
  {
    fade = 0.72,
    rise = 8,
    blur = 2.6,
    emDelay = 0.55,
    emColor = C.em,
    base = C.text,
    dimTo = 1,
  }: RevealOptions = {},
): void {
  const n = chars.length || 1;
  chars.forEach(({ s, em, k0 }) => {
    const ct = start - 0.14 + (k0 / n) * dur * 0.88;
    const p = easeOut(ramp(t, ct, ct + fade));
    const ep = em ? smooth(ramp(t, ct + emDelay, ct + emDelay + 0.55)) : 0;
    s.style.opacity = String(p * dimTo);
    s.style.transform = `translateY(${(1 - p) * rise}px)`;
    s.style.filter = p < 1 ? `blur(${(1 - p) * blur}px)` : 'none';
    s.style.color = em ? mixHex(base, emColor, ep) : base;
    s.style.fontWeight = em && ep > 0.4 ? '700' : '400';
  });
}

export function createSubtitleLayer(
  parent: HTMLElement,
  items: readonly TimelineItem[],
  lines: readonly ScriptLine[],
  endCard: number,
  lineClass = 's-uni',
): SubtitleLayerController {
  const blocks: SubtitleBlock[] = [];

  for (let i = 0; i < items.length; ) {
    const it = items[i];
    const grp = it.group;
    const grpItems: TimelineItem[] = [it];
    while (
      grp !== undefined &&
      grp !== null &&
      i + grpItems.length < items.length &&
      items[i + grpItems.length].group === grp
    ) {
      grpItems.push(items[i + grpItems.length]);
    }

    const el = document.createElement('div');
    el.className = 'sub-blk';
    el.style.opacity = '0';
    el.style.visibility = 'hidden';

    const domLines = grpItems.map((git) => {
      const ln = makeLine(lines[git.i]?.show ?? '', lineClass);
      el.append(ln.el);
      return { it: git, ...ln };
    });

    parent.append(el);
    const nextItem = items[i + grpItems.length];
    const out = nextItem ? nextItem.start - 0.08 : endCard;
    blocks.push({ el, lines: domLines, in: it.start - 0.15, out });
    i += grpItems.length;
  }

  return {
    blocks,
    update(t: number, endTime: number) {
      for (const b of blocks) {
        if (t < b.in - 0.2 || t > b.out + 0.2) {
          b.el.style.opacity = '0';
          b.el.style.visibility = 'hidden';
          continue;
        }
        b.el.style.visibility = 'visible';
        const isLast = b === blocks[blocks.length - 1];
        const out = isLast
          ? 1 - smooth(ramp(t, endTime - 0.45, endTime - 0.05))
          : 1 - smooth(ramp(t, b.out - 0.45, b.out - 0.05));
        b.el.style.opacity = String(out);
        b.lines.forEach((ln, k) => {
          const next = b.lines[k + 1];
          const dimP = next ? smooth(ramp(t, next.it.start - 0.2, next.it.start + 0.5)) : 0;
          reveal(ln.chars, t, ln.it.start, ln.it.duration, { dimTo: lerp(1, 0.34, dimP) });
        });
      }
    },
  };
}
