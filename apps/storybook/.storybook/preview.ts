import type { Preview } from 'storybook-html-rsbuild';

const preview: Preview = {
  initialGlobals: {
    locale: 'zh',
  },
  globalTypes: {
    locale: {
      name: '语言',
      description: '切换中英文界面 / Switch Language',
      toolbar: {
        icon: 'globe',
        items: [
          { value: 'zh', title: '中文 (ZH)' },
          { value: 'en', title: 'English (EN)' },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    layout: 'fullscreen',
    backgrounds: {
      default: '暗夜 Limbo',
      values: [
        { name: '暗夜 Limbo', value: '#09090d' },
        { name: '深灰青 Slate', value: '#141720' },
      ],
    },
  },
};

export default preview;
