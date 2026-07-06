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
  await page.waitForTimeout(2000);
  await page.click('[data-testid="sidebar-tab-admin-button"]');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  await page.click('[data-testid="admin-panel-add-segment-button"]');
  await page.waitForTimeout(1000);
  const title = `InspectCourse-${Date.now()}`;
  await page.fill('[data-testid="admin-panel-create-title-input"]', title);
  await page.fill('[data-testid="admin-panel-create-description-input"]', 'initial description');
  await page.click('[data-testid="admin-panel-create-save-button"]');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  const row = await page.locator('tr', { hasText: title }).first();
  console.log('row count', await row.count());
  const rowHtml = await row.innerHTML();
  console.log('row html:', rowHtml);
  const editButtonCount = await row.locator('[data-testid^="admin-panel-edit-course-button-"]').count();
  const deleteButtonCount = await row.locator('[data-testid^="admin-panel-delete-course-button-"]').count();
  console.log('edit button count', editButtonCount, 'delete button count', deleteButtonCount);
  if (editButtonCount > 0) {
    await row.locator('[data-testid^="admin-panel-edit-course-button-"]').first().click();
    await page.waitForTimeout(1000);
    const editInputs = await page.$$('[data-testid^="admin-panel-edit-"]');
    console.log('edit input count', editInputs.length);
    for (let i = 0; i < editInputs.length; i++) {
      const el = editInputs[i];
      const id = await el.getAttribute('data-testid');
      const tag = await el.evaluate(e => e.tagName);
      const text = (await el.innerText()).trim().replace(/\s+/g, ' ');
      const value = await el.evaluate(e => e.value || '');
      console.log('edit', i, id, tag, JSON.stringify(text), JSON.stringify(value));
    }
  }
  const createModal = await page.locator('[data-testid="admin-panel-create-modal-title"]').count();
  console.log('create modal title count', createModal);
  const editModal = await page.locator('[data-testid="admin-panel-edit-description-input"]').count();
  console.log('edit description input count', editModal);
  await browser.close();
})();
