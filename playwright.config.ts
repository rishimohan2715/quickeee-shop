import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  timeout: 45_000,
  use: { actionTimeout: 8000, baseURL: 'http://localhost:5190', reducedMotion: 'reduce' },
  webServer: {
    command: 'npm run dev -- --port 5190 --strictPort --bypass-lock',
    url: 'http://localhost:5190',
    reuseExistingServer: true,
  },
})
