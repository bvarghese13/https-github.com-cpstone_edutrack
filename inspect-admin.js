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
  await page.waitForTimeout(3000);
  console.log('after login url', page.url());
  const logoutCount = await page.locator('[data-testid="header-logout-button"]').count();
  console.log('logout count', logoutCount);
  const btns = await page.locator('button').allInnerTexts();
  console.log('button texts:', btns.slice(0, 30));
  // admin panel button
  const adminBtnCount = await page.locator('[data-testid="sidebar-tab-admin-button"]').count();
  console.log('admin panel button count', adminBtnCount);
  if (adminBtnCount > 0) {
    await page.click('[data-testid="sidebar-tab-admin-button"]');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    console.log('after open admin url', page.url());
    const pageHtml = await page.content();
    console.log('page content length after admin', pageHtml.length);
    const allTestIds = await page.$$('[data-testid]');
    console.log('data-testid count after admin', allTestIds.length);
    for (let i = 0; i < Math.min(allTestIds.length, 50); i++) {
      const el = allTestIds[i];
      const testid = await el.getAttribute('data-testid');
      const tag = await el.evaluate(e => e.tagName);
      const text = (await el.innerText()).trim().replace(/\s+/g, ' ');
      console.log(i, tag, testid, JSON.stringify(text));
    }
  }
  await browser.close();
})().catch((err) => { console.error(err); process.exit(1); });