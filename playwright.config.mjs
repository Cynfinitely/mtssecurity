import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  snapshotPathTemplate: '{snapshotDir}/homepage/{arg}{ext}',
  snapshotDir: process.env.MTS_SCREENSHOTS || './test-results-baseline',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: process.env.MTS_CHROME_CHANNEL || undefined,
  },
  webServer: {
    command: 'python3 -m http.server 4173 --bind 127.0.0.1',
    cwd: process.env.MTS_SCREENSHOT_DIST || 'dist',
    url: 'http://127.0.0.1:4173',
  },
});
