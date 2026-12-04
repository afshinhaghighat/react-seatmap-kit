import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

/**
 * Acceptance tests run against the production demo build, exactly as it is
 * deployed to GitHub Pages. `npm run test:e2e` builds and serves it.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/react-seatmap-kit/`,
    trace: 'off',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } }, testIgnore: /mobile\.spec/ },
    {
      name: 'mobile-390',
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
      testMatch: /mobile\.spec/,
    },
  ],
  webServer: {
    command: `npm run build:demo && npm run preview:demo`,
    url: `http://localhost:${PORT}/react-seatmap-kit/`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
