import { defineConfig, devices } from '@playwright/test';

const PORT = 4188;

export default defineConfig({
  testDir: 'e2e',
  // Chromium cannot finish a download onto a Windows folder mounted in the container.
  outputDir: process.env.PETALLAB_SANDBOX ? '/tmp/petal-lab-test-results' : 'test-results',
  fullyParallel: true,
  timeout: 10_000,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORT}/` },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: false,
  },
});
