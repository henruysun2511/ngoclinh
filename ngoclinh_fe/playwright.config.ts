import { defineConfig, devices } from '@playwright/test';
const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL;
export default defineConfig({
  testDir: './test/e2e',
  fullyParallel: false,
  use: {
    baseURL: externalBaseURL || 'http://127.0.0.1:3100',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: externalBaseURL
    ? undefined
    : {
        command: 'npm run dev -- --port 3100',
        url: 'http://127.0.0.1:3100/login',
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
      },
});
