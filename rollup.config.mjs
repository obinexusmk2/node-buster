import typescript from '@rollup/plugin-typescript';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';

/** @type {import('rollup').RollupOptions[]} */
export default [
  // Library build: CJS + ESM + UMD
  {
    input: 'src/index.ts',
    output: [
      {
        file: 'dist/buster.cjs.js',
        format: 'cjs',
        exports: 'named',
        sourcemap: true
      },
      {
        file: 'dist/buster.esm.js',
        format: 'esm',
        sourcemap: true
      },
      {
        file: 'dist/buster.umd.js',
        format: 'umd',
        name: 'NodeBuster',
        exports: 'named',
        sourcemap: true
      }
    ],
    external: ['crypto', 'fs', 'path'],
    plugins: [
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json', declarationDir: 'dist/types' })
    ]
  },
  // CLI build: standalone CJS with shebang
  {
    input: 'src/cli/index.ts',
    output: {
      file: 'dist/cli/index.js',
      format: 'cjs',
      banner: '#!/usr/bin/env node',
      exports: 'auto',
      sourcemap: false
    },
    external: ['commander', 'crypto', 'fs', 'path'],
    plugins: [
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json', declaration: false, declarationDir: undefined })
    ]
  }
];
