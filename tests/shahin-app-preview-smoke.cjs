const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !m.text().includes('freesvg.org')) errors.push(m.text()); });
    await page.addInitScript(() => { window.SHAHIN_API_URL = 'https://mock-shahin.test/chat'; });
    await page.route('https://mock-shahin.test/chat', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ reply: 'رد تجريبي من محرك شاهين الذكي' })
    }));
    await page.goto('http://127.0.0.1:4173/shahin-app-preview/index.html', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#shahin-preview-fab', { timeout: 15000 });
    await page.waitForFunction(() => window.__shahinWidgetReady === true, { timeout: 15000 });
    if (!(await page.title()).includes('برنامج التسعير الذكي')) throw new Error('Original Hammidi Studio title missing');
    if (!(await page.locator('header').count())) throw new Error('Original app header missing');
    if (!(await page.locator('#shahin-preview-fab').isVisible())) throw new Error('Floating Shahin button is not visible');
    if (!(await page.locator('#shahin-preview-fab img').getAttribute('src')).includes('freesvg.org')) throw new Error('Carpenter illustration is missing');
    await page.locator('#shahin-preview-fab').click();
    await page.waitForFunction(() => document.querySelector('#shahin-preview-panel').classList.contains('open'));
    await page.locator('[data-shahin-q]').first().click();
    await page.waitForFunction(() => document.querySelector('#shahin-preview-messages').innerText.includes('رد تجريبي من محرك شاهين'));
    await page.locator('#shahin-preview-input').fill('إزاي أحسب شريط الحواف؟');
    await page.locator('#shahin-preview-form button').click();
    await page.waitForFunction(() => document.querySelectorAll('#shahin-preview-messages .sh-user').length >= 2);
    if (!(await page.locator('#shahin-preview-messages').innerText()).includes('رد تجريبي من محرك شاهين')) throw new Error('AI endpoint response missing');
    await page.locator('#shahin-preview-panel .sh-close').click();
    if (await page.locator('#shahin-preview-panel').evaluate(el => el.classList.contains('open'))) throw new Error('Shahin panel did not close');
    await page.screenshot({ path: '/tmp/shahin-app-preview-mobile.png', fullPage: true });
    await page.setViewportSize({ width: 1365, height: 900 });
    await page.locator('#shahin-preview-fab').click();
    await page.screenshot({ path: '/tmp/shahin-app-preview-desktop.png', fullPage: true });
    if (errors.length) throw new Error('Browser errors: ' + errors.join(' | '));
    console.log('PASS: original app loads, new carpenter image, floating button, panel open/close, mocked AI quick and typed replies, no browser errors.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });