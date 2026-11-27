import { ramp, smooth } from './math.js';

export interface TimelineItem {
  i: number;
  start: number;
  duration: number;
  section: string;
  group?: string | number;
}

export interface SectionRun {
  section: string;
  items: TimelineItem[];
  start: number;
  end: number;
}

export function itemAt(run: SectionRun, idx: number): TimelineItem {
  return run.items[Math.min(idx, run.items.length - 1)];
}

export function runSpan(run: SectionRun, idxA: number, idxB = idxA): [number, number] {
  const a = itemAt(run, idxA);
  const b = itemAt(run, idxB);
  return [a.start, b.start + b.duration];
}

export function buildRuns(items: TimelineItem[], endCard: number): SectionRun[] {
  const runs: SectionRun[] = [];
  for (const it of items) {
    const last = runs[runs.length - 1];
    if (last && last.section === it.section) {
      last.items.push(it);
    } else {
      runs.push({ section: it.section, items: [it], start: it.start, end: endCard + 0.1 });
    }
  }
  runs.forEach((r, k) => {
    r.end = k + 1 < runs.length ? runs[k + 1].start : endCard + 0.1;
  });
  return runs;
}

export function fadeIO(t: number, a: number, b: number, inLen = 0.65, outLen = 0.65): number {
  return smooth(ramp(t, a, a + inLen)) * (1 - smooth(ramp(t, b - outLen, b - 0.05)));
}

export function sectionStart(runs: SectionRun[], section: string): number {
  return runs.find((r) => r.section === section)?.start ?? 0;
}
