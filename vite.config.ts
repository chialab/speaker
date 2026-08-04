import basicSsl from '@vitejs/plugin-basic-ssl';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    base: '/speaker/',
    plugins: [basicSsl()],
    build: {
        outDir: 'public',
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
