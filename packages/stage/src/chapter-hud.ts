import { fadeIO, type SectionRun } from '@limbo-kit/core';

export interface ChapterHudController {
  el: HTMLDivElement;
  update(t: number, activeRun: SectionRun | null, endTime: number, cardOut: number): void;
}

export function createChapterHud(
  parent: HTMLElement,
  chapterTitles: Record<string, string> = {},
): ChapterHudController {
  const hud = document.createElement('div');
  hud.className = 'chapter-hud';
  const ruleL = document.createElement('div');
  ruleL.className = 'chapter-rule';
  const txt = document.createElement('div');
  txt.className = 'chapter-txt';
  const ruleR = document.createElement('div');
  ruleR.className = 'chapter-rule';
  hud.append(ruleL, txt, ruleR);
  parent.append(hud);

  return {
    el: hud,
    update(t, activeRun, endTime, cardOut) {
      if (activeRun && t < endTime - 0.1) {
        const title = chapterTitles[activeRun.section] || '';
        if (!title) {
          hud.style.opacity = '0';
          return;
        }
        txt.textContent = title;
        const chA = fadeIO(t, activeRun.start - 0.35, activeRun.end, 0.55, 0.45);
        hud.style.opacity = String(chA * (1 - cardOut));
      } else {
        hud.style.opacity = '0';
      }
    },
  };
}
