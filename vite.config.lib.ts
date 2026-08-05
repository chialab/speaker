import isolatedDeclPlugin from '@chialab/vite-plugin-isolated-decl';
import { defineConfig, mergeConfig } from 'vitest/config';
import baseConfig from './vite.config.ts';

export default mergeConfig(
    baseConfig,
    defineConfig({
        publicDir: false,
        plugins: [isolatedDeclPlugin()],
        build: {
            outDir: 'dist',
            minify: false,
            sourcemap: true,
            emptyOutDir: true,
            lib: {
                entry: {
                    speaker: 'src/index.ts',
                },
                formats: ['es'],
            },
        },
    })
);
