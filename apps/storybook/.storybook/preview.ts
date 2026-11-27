import type { Preview } from 'storybook-html-rsbuild';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    backgrounds: {
      default: 'limbo-dark',
      values: [
        { name: 'limbo-dark', value: '#09090d' },
        { name: 'limbo-slate', value: '#141720' },
      ],
    },
  },
};

export default preview;
