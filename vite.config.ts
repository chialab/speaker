import basicSsl from '@vitejs/plugin-basic-ssl';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    base: '/speaker/',
    plugins: [basicSsl()],
    build: {
        outDir: 'public',
    },
    optimizeDeps: {
        // the eSpeak NG Emscripten module locates its own `.data` file at runtime; let it be
        // requested as-is instead of being pre-bundled.
        exclude: ['@echogarden/espeak-ng-emscripten'],
    },
    test: {
        coverage: {
            provider: 'istanbul',
        },
        browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [
                {
                    browser: 'chromium',
                },
            ],
        },
    },
});
