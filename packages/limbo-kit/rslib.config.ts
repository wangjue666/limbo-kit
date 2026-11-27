import { defineConfig } from '@rslib/core';

export default defineConfig({
  lib: [
    {
      format: 'esm',
      syntax: 'es2022',
      bundle: true,
      autoExternal: false,
      dts: {
        bundle: {
          bundledPackages: ['@limbo-kit/core', '@limbo-kit/canvas', '@limbo-kit/stage'],
        },
      },
      output: {
        minify: false,
      },
    },
  ],
  source: {
    entry: {
      index: './src/index.ts',
      core: './src/core.ts',
      env: './src/env.ts',
      weather: './src/weather.ts',
      chars: './src/chars.ts',
      props: './src/props.ts',
      stage: './src/stage.ts',
    },
  },
});
