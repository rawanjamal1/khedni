import { defineConfig, devices } from '@playwright/test';
import process from 'node:process';

const baseURL = 'http://127.0.0.1:4179';

export default defineConfig({
  testDir: './tests/e2e/v1',
  outputDir: 'node_modules/.cache/khedni-playwright',
  workers: 2,
  use: { baseURL },
  projects: [
    { name: 'chrome', use: { channel: 'chrome' } },
    { name: 'edge', use: { channel: 'msedge' } },
    ...(process.env.KHEDNI_EXTENDED_BROWSERS === '1'
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', use: { ...devices['iPhone 14 Pro'] } },
        ]
      : []),
  ],
  webServer: {
    command: 'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 4179 --strictPort',
    url: baseURL,
  },
});
