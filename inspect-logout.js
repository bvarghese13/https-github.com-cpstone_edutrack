const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://jolly-hill-09d560e00.7.azurestaticapps.net', { waitUntil: 'networkidle' });
  await page.click('[data-testid="header-login-button"]');
  await page.fill('[data-testid="auth-email-input"]', 'vedant.kadam@apexon.com');
  await page.fill('[data-testid="auth-password-input"]', 'Krishna@901');
  await page.click('[data-testid="auth-submit-label"]');
  await page.waitForLoadState('networkidle');
  console.log('URL after login:', page.url());
  const selectors = [
    '[data-testid="header-logout-button"]',
    'button:has-text("Logout")',
    'a:has-text("Logout")',
    'button:has-text("Sign out")',
    'a:has-text("Sign out")',
    'text=/logout/i',
    'text=/sign out/i',
    'button',
    'a',
  ];
  for (const selector of selectors) {
    const count = await page.locator(selector).count();
    console.log(`${selector}: ${count}`);
    if (count > 0) {
      const visible = await page.locator(selector).filter({ hasText: /logout|sign out/i }).first().isVisible().catch(() => false);
      console.log(`  visible? ${visible}`);
      if (count < 20) {
        for (let i = 0; i < count; i++) {
          const text = await page.locator(selector).nth(i).innerText().catch(() => '<no-text>');
          const attr = await page.locator(selector).nth(i).getAttribute('data-testid');
          console.log(`    [${i}] text=${JSON.stringify(text)} data-testid=${attr}`);
        }
      }
    }
  }
  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});