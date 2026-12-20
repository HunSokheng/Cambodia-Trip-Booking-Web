import { defineConfig } from '@playwright/test';
import { readRuntimeEnvironment } from './e2e/staging-env';

const baseURL = readRuntimeEnvironment('STAGING_BASE_URL');

if (!baseURL) {
  throw new Error('STAGING_BASE_URL must be set to the deployed staging website URL.');
}

export default defineConfig({
  testDir: './e2e',
  testMatch: 'staging-auth.spec.ts',
  fullyParallel: false,
  forbidOnly: true,
  retries: 1,
  workers: 1,
  reporter: 'list',
  timeout: 45_000,
  expect: {
    timeout: 15_000,
  },
  use: {
    baseURL,
    browserName: 'chromium',
    headless: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
});
