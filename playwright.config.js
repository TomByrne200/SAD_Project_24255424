const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  workers: 1, //runs each test one by one 
  reporter: [['list'], ['html', {open: 'never'}]],
  use: {
    baseURL: 'http://localhost:3000',
    browserName: 'chromium'
  },
  webServer: {
    command: 'npm run seed && npm start', //resets db every test
    url: 'http://localhost:3000',
    reuseExistingServer: false
  }
});

