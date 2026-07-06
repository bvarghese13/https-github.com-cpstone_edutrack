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
  await page.waitForTimeout(5000);
  const header = await page.evaluate(() => document.querySelector('header')?.innerText ?? 'no header');
  console.log('header text:', header);
  const html = await page.content();
  console.log('page content length:', html.length);
  const all = await page.$$('[data-testid]');
  console.log('data-testid count:', all.length);
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    const testid = await el.getAttribute('data-testid');
    const tag = await el.evaluate(e => e.tagName);
    const text = (await el.innerText()).trim().replace(/\s+/g, ' ');
    console.log(i, tag, testid, JSON.stringify(text));
  }
  await browser.close();
})();
