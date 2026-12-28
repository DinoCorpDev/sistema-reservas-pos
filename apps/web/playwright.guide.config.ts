import { defineConfig } from '@playwright/test';

const PORT = 3101;

/**
 * Takes the pictures of the step-by-step guide (DEC-062) from the real screens, in its two
 * languages: `pnpm guide:shots` (needs a build and MySQL). It uses its own database
 * (`<DATABASE_URL name>_guide`), recreated each time, and its own server, never the dev ones.
 */
const devDatabase = new URL(process.env.DATABASE_URL ?? 'mysql://root@127.0.0.1:3310/pos_cloud');
const guideDatabase = new URL(devDatabase);
guideDatabase.pathname = `${devDatabase.pathname.replace(/\/$/, '')}_guide`;
process.env.TEST_DATABASE_URL = guideDatabase.toString();

export default defineConfig({
  testDir: './guide',
  testMatch: /shots\.spec\.ts/,
  globalSetup: './guide/global-setup.ts',
  fullyParallel: true,
  workers: 2,
  timeout: 420_000,
  expect: { timeout: 20_000 },
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: process.env.GUIDE_BROWSER,
    actionTimeout: 15_000,
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: `node node_modules/next/dist/bin/next start --port ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    reuseExistingServer: false,
    timeout: 120_000,
    // With a key the floor editor offers the plan from a photo, as in production; the guide never
    // uses it, so nothing is sent.
    env: { DATABASE_URL: guideDatabase.toString(), ANTHROPIC_API_KEY: 'unused-by-the-guide' },
  },
});
