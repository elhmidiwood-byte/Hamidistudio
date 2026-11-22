const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('http://127.0.0.1:4173/shahin-app-preview/index.html', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#shahin-preview-fab', { timeout: 15000 });
    await page.waitForFunction(() => window.__shahinWidgetReady === true, { timeout: 15000 });
    if (!(await page.title()).includes('برنامج التسعير الذكي')) throw new Error('Original Hammidi Studio title missing');
    if (!(await page.locator('header').count())) throw new Error('Original app header missing');
    if (!(await page.locator('#shahin-preview-fab').isVisible())) throw new Error('Floating Shahin button is not visible');
    await page.locator('#shahin-preview-fab').click({ force: true });
    if (!(await page.locator('#shahin-preview-panel').evaluate(el => el.classList.contains('open')))) throw new Error('Shahin panel did not open. Browser errors: ' + errors.join(' | '));
    await page.locator('[data-shahin-q]').first().click();
    if (!(await page.locator('#shahin-preview-messages .sh-user').count())) throw new Error('Quick question did not send');
    if (!(await page.locator('#shahin-preview-messages .sh-bot').count())) throw new Error('Shahin did not answer');
    await page.locator('#shahin-preview-input').fill('إزاي أحسب شريط الحواف؟');
    await page.locator('#shahin-preview-form button').click();
    if (!(await page.locator('#shahin-preview-messages').innerText()).includes('هالك')) throw new Error('Free text response missing');
    await page.locator('#shahin-preview-panel .sh-close').click();
    if (await page.locator('#shahin-preview-panel').evaluate(el => el.classList.contains('open'))) throw new Error('Shahin panel did not close');
    await page.screenshot({ path: '/tmp/shahin-app-preview-mobile.png', fullPage: true });
    await page.setViewportSize({ width: 1365, height: 900 });
    await page.locator('#shahin-preview-fab').click({ force: true });
    await page.screenshot({ path: '/tmp/shahin-app-preview-desktop.png', fullPage: true });
    if (errors.length) throw new Error('Browser errors: ' + errors.join(' | '));
    console.log('PASS: original app loads, floating Shahin button visible, panel open/close, quick and typed chat responses, no browser errors.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });