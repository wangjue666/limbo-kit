import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeRsbuildConfig } from '@rsbuild/core';
import type { StorybookConfig } from 'storybook-html-rsbuild';

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '../../..');

const config: StorybookConfig = {
  framework: 'storybook-html-rsbuild',
  stories: ['../src/**/*.stories.ts'],
  async rsbuildFinal(baseConfig) {
    return mergeRsbuildConfig(baseConfig, {
      resolve: {
        alias: {
          '@limbo-kit/core$': path.join(rootDir, 'packages/core/src/index.ts'),
          '@limbo-kit/canvas/env$': path.join(rootDir, 'packages/canvas/src/env/index.ts'),
          '@limbo-kit/canvas/chars$': path.join(rootDir, 'packages/canvas/src/chars/index.ts'),
          '@limbo-kit/canvas/props$': path.join(rootDir, 'packages/canvas/src/props/index.ts'),
          '@limbo-kit/canvas/weather$': path.join(rootDir, 'packages/canvas/src/weather/index.ts'),
          '@limbo-kit/canvas$': path.join(rootDir, 'packages/canvas/src/index.ts'),
          '@limbo-kit/stage$': path.join(rootDir, 'packages/stage/src/index.ts'),
        },
      },
    });
  },
};

export default config;
