import { lerp, ramp, smooth } from '@limbo-kit/core';

export interface EndCardSource {
  tag: string;
  title: string;
  url: string;
}

export interface EndCardController {
  el: HTMLDivElement;
  update(t: number, endTime: number, cardOut: number): void;
}

export function createEndCard(
  parent: HTMLElement,
  source: EndCardSource,
  logoUrl?: string,
): EndCardController {
  const card = document.createElement('div');
  card.className = 'layer card';
  card.style.opacity = '0';

  const logo = document.createElement('img');
  if (logoUrl) {
    logo.src = logoUrl;
    logo.style.cssText = 'height:82px;width:auto';
  } else {
    logo.style.display = 'none';
  }

  const rule = document.createElement('div');
  rule.className = 'rule';

  const srcTitle = document.createElement('div');
  srcTitle.className = 'src-title';
  const b = document.createElement('b');
  b.textContent = source.tag;
  const span = document.createElement('span');
  span.textContent = source.title;
  srcTitle.append(b, span);

  const srcUrl = document.createElement('div');
  srcUrl.className = 'src-url';
  srcUrl.textContent = source.url;

  card.append(logo, rule, srcTitle, srcUrl);
  parent.append(card);

  return {
    el: card,
    update(t, endTime, cardOut) {
      const step = (d0: number, d1: number): number => smooth(ramp(t, endTime + d0, endTime + d1));
      const logoIn = step(0.4, 1.5);
      card.style.opacity = String(t < endTime ? 0 : 1 - cardOut);
      logo.style.opacity = String(logoIn);
      logo.style.transform = `translateY(${(1 - logoIn) * 14}px)`;
      rule.style.width = `${lerp(0, 260, step(0.9, 2.0))}px`;
      const titleIn = step(1.4, 2.4);
      const urlIn = step(1.9, 2.9);
      srcTitle.style.opacity = String(titleIn);
      srcTitle.style.transform = `translateY(${(1 - titleIn) * 10}px)`;
      srcUrl.style.opacity = String(urlIn);
      srcUrl.style.transform = `translateY(${(1 - urlIn) * 10}px)`;
    },
  };
}
