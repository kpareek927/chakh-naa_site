import { defineConfig } from '@playwright/test'

/**
 * The browser checks. They run against the built site in out/, which is what ships, so `npm run test:browser`
 * builds first.
 *
 * The review build (review/) is checked too, from a folder below the root of its address, which is how a review
 * copy is kept. Anything it still asked for from the root would be missing there.
 */
export const BUILT = 'http://localhost:4173'
export const REVIEW = 'http://localhost:4174/a/shelf/'

export default defineConfig({
  testDir: 'tests/browser',
  testMatch: '*.spec.ts',
  fullyParallel: true,
  workers: 2,
  reporter: [['list']],
  use: { channel: 'chrome', baseURL: BUILT },
  webServer: [
    { command: 'node tools/serve-out.mjs', url: BUILT, reuseExistingServer: true, timeout: 30_000 },
    { command: 'node tools/serve-out.mjs 4174 review /a/shelf/', url: REVIEW, reuseExistingServer: true, timeout: 30_000 },
  ],
})
