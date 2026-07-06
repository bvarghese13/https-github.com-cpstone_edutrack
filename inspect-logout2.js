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
  try {
    await page.waitForSelector('[data-testid="header-logout-button"]', { timeout: 10000 });
    console.log('header-logout-button appeared');
  } catch (err) {
    console.log('header-logout-button did not appear');
  }
  await page.waitForTimeout(5000);
  const count = await page.locator('[data-testid="header-logout-button"]').count();
  console.log('logout count after wait:', count);
  const userMenuCount = await page.locator('[data-testid="user-menu"]').count();
  console.log('user-menu count:', userMenuCount);
  const menuText = await page.locator('[data-testid="user-menu"]').first().innerText().catch(() => '<none>');
  console.log('user-menu text:', menuText);
  const html = await page.content();
  console.log('page content length:', html.length);
  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});