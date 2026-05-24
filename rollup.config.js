import typescript from '@rollup/plugin-typescript';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import copy from 'rollup-plugin-copy';

const production = !process.env.ROLLUP_WATCH;

export default [
  // Content script
  {
    input: 'src/content/index.ts',
    output: {
      file: 'dist/content.js',
      format: 'iife',
      sourcemap: !production,
    },
    plugins: [
      typescript({ tsconfig: './tsconfig.json' }),
      resolve({ browser: true }),
      commonjs(),
    ],
  },
  // Background service worker
  {
    input: 'src/background/index.ts',
    output: {
      file: 'dist/background.js',
      format: 'esm',
      sourcemap: !production,
    },
    plugins: [
      typescript({ tsconfig: './tsconfig.json' }),
      resolve(),
      commonjs(),
    ],
  },
  // Popup page
  {
    input: 'src/popup/index.ts',
    output: {
      file: 'dist/popup.js',
      format: 'iife',
      sourcemap: !production,
    },
    plugins: [
      typescript({ tsconfig: './tsconfig.json' }),
      resolve({ browser: true }),
      commonjs(),
    ],
  },
  // Card game page
  {
    input: 'src/game/index.ts',
    output: {
      file: 'dist/game.js',
      format: 'iife',
      sourcemap: !production,
    },
    plugins: [
      typescript({ tsconfig: './tsconfig.json' }),
      resolve({ browser: true }),
      commonjs(),
    ],
  },
  // Dashboard
  {
    input: 'src/dashboard/index.ts',
    output: {
      file: 'dist/dashboard.js',
      format: 'iife',
      sourcemap: !production,
    },
    plugins: [
      typescript({ tsconfig: './tsconfig.json' }),
      resolve({ browser: true }),
      commonjs(),
    ],
  },
  // Copy static assets to dist/ (manifest, HTML, styles, icons, fonts)
  {
    input: 'src/empty-stub.ts',
    output: {
      file: 'dist/__stub.js',
      format: 'esm',
    },
    plugins: [
      copy({
        targets: [
          { src: 'manifest.json', dest: 'dist' },
          { src: 'public/popup.html', dest: 'dist', rename: 'popup.html' },
          { src: 'public/game.html', dest: 'dist', rename: 'game.html' },
          { src: 'public/dashboard.html', dest: 'dist', rename: 'dashboard.html' },
          { src: 'public/icons/**/*', dest: 'dist/icons' },
          { src: 'src/styles/**/*', dest: 'dist/styles' },
        ],
        hook: 'buildEnd',
      }),
    ],
  },
];
