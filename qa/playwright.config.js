import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const appURL = 'http://127.0.0.1:8197';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 120_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: appURL,
    viewport: { width: 390, height: 844 },
    channel: process.env.QA_BROWSER_CHANNEL || undefined,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    cwd: fileURLToPath(new URL('../mobile/', import.meta.url)),
    command: 'node node_modules/expo/bin/cli start --web --localhost --port 8197 --max-workers 2',
    url: appURL + '/status',
    timeout: 120_000,
    reuseExistingServer: false,
    env: {
      CI: '1',
      EXPO_OFFLINE: '1',
      EXPO_NO_DOTENV: '1',
      EXPO_NO_TELEMETRY: '1',
      EXPO_PUBLIC_SUPABASE_URL: 'https://qa.invalid',
      EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'offline-qa',
      EXPO_PUBLIC_TUTOR_URL: 'https://qa.invalid/functions/v1/lingocraft-ai',
      EXPO_PUBLIC_REFERENCE_URL: '',
    },
  },
});
