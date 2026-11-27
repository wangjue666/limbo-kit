import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';
import { createTranslator, type Locale } from '../src/i18n/locale.js';

const limboTheme = create({
  base: 'dark',
  brandTitle: 'Limbo Kit 资产预览台',
  appBg: '#09090d',
  appContentBg: '#0c0e14',
  appPreviewBg: '#09090d',
  barBg: '#0e1018',
  inputBg: '#0d0f16',
  colorPrimary: '#e0b67c',
  colorSecondary: '#e0b67c',
  textColor: '#ece7dd',
  textMutedColor: '#9ba6b8',
});

addons.setConfig({
  theme: limboTheme,
});

const translator = createTranslator();
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA']);
const ATTR_KEYS = ['placeholder', 'title', 'aria-label'] as const;

function readLocaleFromUrl(): Locale | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const globalsParam = params.get('globals') ?? '';
  if (globalsParam.includes('locale:en')) return 'en';
  if (globalsParam.includes('locale:zh')) return 'zh';
  return null;
}

if (typeof document !== 'undefined') {
  let currentLocale: Locale = readLocaleFromUrl() ?? 'zh';
  let isApplying = false;
  let scheduled = false;

  const applyTranslations = (): void => {
    scheduled = false;
    if (isApplying || !document.body) return;
    isApplying = true;
    try {
      document.documentElement.lang = currentLocale === 'zh' ? 'zh-CN' : 'en';

      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        const parent = node.parentElement;
        if (parent && !SKIP_TAGS.has(parent.tagName) && node.nodeValue) {
          const next = translator.translate(node.nodeValue, currentLocale);
          if (next !== null) node.nodeValue = next;
        }
        node = walker.nextNode();
      }

      const els = document.body.querySelectorAll('[placeholder],[title],[aria-label]');
      for (const el of els) {
        for (const attr of ATTR_KEYS) {
          const val = el.getAttribute(attr);
          if (!val) continue;
          const next = translator.translate(val, currentLocale);
          if (next !== null) el.setAttribute(attr, next);
        }
      }
    } finally {
      isApplying = false;
    }
  };

  const scheduleApply = (): void => {
    if (isApplying || scheduled) return;
    scheduled = true;
    requestAnimationFrame(applyTranslations);
  };

  const setLocale = (nextLocale: Locale): void => {
    if (nextLocale === currentLocale) return;
    currentLocale = nextLocale;
    applyTranslations();
    requestAnimationFrame(applyTranslations);
    window.setTimeout(applyTranslations, 80);
  };

  const handleGlobalsPayload = (payload?: {
    globals?: Record<string, unknown>;
    userGlobals?: Record<string, unknown>;
  }): void => {
    const rawLocale = payload?.globals?.locale ?? payload?.userGlobals?.locale;
    if (rawLocale === 'en' || rawLocale === 'zh') {
      setLocale(rawLocale);
    }
  };

  const observer = new MutationObserver(() => {
    if (!isApplying) scheduleApply();
  });

  const boot = (): void => {
    if (!document.body) return;
    applyTranslations();
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTR_KEYS],
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  // Primary Storybook 10 lifecycle: register addon to receive the live API & channel
  addons.register('limbo-kit/i18n', (api) => {
    const initial = api.getGlobals()?.locale;
    if (initial === 'en' || initial === 'zh') {
      setLocale(initial);
    }
    api.on('globalsUpdated', handleGlobalsPayload);
    api.on('updateGlobals', handleGlobalsPayload);
    api.on('setGlobals', handleGlobalsPayload);
  });

  // Backup channel hook once provider attaches the real channel
  void addons.ready().then((channel) => {
    channel.on('globalsUpdated', handleGlobalsPayload);
    channel.on('updateGlobals', handleGlobalsPayload);
    channel.on('setGlobals', handleGlobalsPayload);
  });

  window.addEventListener('popstate', () => {
    const fromUrl = readLocaleFromUrl();
    if (fromUrl) setLocale(fromUrl);
  });
}
