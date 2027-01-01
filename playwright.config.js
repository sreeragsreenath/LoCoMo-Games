const { defineConfig } = require('@playwright/test');

// On your own computer the tests use the Chrome you already have. CI installs Chromium.
module.exports = defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { channel: process.env.CI ? undefined : 'chrome', trace: 'retain-on-failure' },
});
