import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'tests/browser', timeout:120000, workers:1, fullyParallel:false,
  use:{ baseURL:'http://127.0.0.1:5173', channel:'chrome', trace:'off' },
  reporter:'list',
});
