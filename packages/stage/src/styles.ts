import { C } from '@limbo-kit/core';

export function createStageCss(): string {
  return `
.mh-root{position:relative;overflow:hidden;background:${C.bg};color:${C.text};
  font-family:'Noto Serif SC',serif;font-weight:400}
.mh-root *{box-sizing:border-box}
.layer{position:absolute;inset:0;pointer-events:none}
.chapter-hud{position:absolute;top:42px;left:0;width:100%;display:flex;align-items:center;justify-content:center;gap:22px;opacity:0}
.chapter-rule{width:64px;height:1px;background:linear-gradient(90deg, rgba(224,182,124,0), rgba(224,182,124,0.52), rgba(224,182,124,0))}
.chapter-txt{font-size:16px;letter-spacing:.28em;color:rgba(236,231,221,0.58);text-shadow:0 2px 12px rgba(0,0,0,0.92)}
.sub-scrim{position:absolute;left:0;right:0;bottom:0;height:310px;
  background:linear-gradient(to top, rgba(9,9,13,0.96) 0%, rgba(9,9,13,0.78) 54%, rgba(9,9,13,0) 100%)}
.sub-blk{position:absolute;left:0;bottom:52px;width:100%;padding:0 88px;
  display:flex;flex-direction:column;align-items:center;text-align:center}
.line{text-shadow:0 2px 16px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)}
.line span.c{display:inline-block;white-space:pre;will-change:opacity,transform,filter}
.s-uni{font-size:38px;letter-spacing:.04em;line-height:1.52;margin:5px 0}
.lbl{position:absolute;left:0;top:0;white-space:nowrap;transform:translate(-50%,-50%);opacity:0;
  font-size:21px;letter-spacing:.18em;color:${C.dim};text-shadow:0 2px 12px rgba(0,0,0,0.96)}
.lbl-pill{background:rgba(10,11,15,0.84);border:1px solid rgba(236,231,221,0.2);
  padding:5px 15px;border-radius:999px;box-shadow:0 6px 22px rgba(0,0,0,0.55)}
.lbl-em{color:${C.emBright};border-color:rgba(224,182,124,0.48)}
.lbl-cool{color:#b4cbe4;border-color:rgba(141,166,196,0.45)}
.lbl-warn{color:#f6b4a8;border-color:rgba(235,105,95,0.62);background:rgba(28,11,13,0.88)}
.lbl-lg{font-size:24px;font-weight:700;letter-spacing:.22em}
.lbl-sm{font-size:17px;letter-spacing:.15em}
.rule{height:1px;background:${C.em};opacity:.55;margin:40px 0 44px}
.card{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.src-title{font-size:36px;letter-spacing:.06em;max-width:1460px;line-height:1.6}
.src-title b{color:${C.em};font-weight:700;margin-right:.6em}
.src-url{font-size:22px;letter-spacing:.06em;margin-top:24px;color:rgba(236,231,221,.52);font-family:Georgia,'Noto Serif SC',serif}
`;
}
