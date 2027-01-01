const { defineConfig } = require('@playwright/test');

// The tests use the Chrome that is already installed, both on your computer and in CI.
module.exports = defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { channel: 'chrome', trace: 'retain-on-failure' },
});
