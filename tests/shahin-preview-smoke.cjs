const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('http://127.0.0.1:4173/shahin-preview/index.html', { waitUntil: 'networkidle' });
    if (!(await page.title()).includes('شاهين')) throw new Error('Page title missing');
    if (!(await page.getByText('متاح لكل الزوار').count())) throw new Error('Public audience label missing');
    if ((await page.locator('#total').innerText()).trim() !== '4,791 ج.م') throw new Error('Initial estimate mismatch');
    await page.locator('#boards').fill('4');
    if ((await page.locator('#total').innerText()).trim() !== '6,241 ج.م') throw new Error('Live calculator update failed');
    await page.getByRole('button', { name: 'الفرق بين MDF والكونتر' }).click();
    if (!(await page.locator('.bubble.bot').last().innerText()).includes('MDF')) throw new Error('Quick question response missing');
    await page.locator('#question').fill('ازاي احسب شريط الحواف؟');
    await page.getByRole('button', { name: 'إرسال' }).click();
    if (!(await page.locator('.bubble.bot').last().innerText()).includes('أطوال')) throw new Error('Chat form response missing');
    await page.locator('#marketBoardPrice').fill('1600');
    await page.getByRole('button', { name: 'السوق', exact: true }).click();
    if ((await page.locator('#total').innerText()).trim() !== '6,841 ج.م') throw new Error('Market price comparison failed');
    await page.getByRole('button', { name: 'كتالوج الحميدي', exact: true }).click();
    if (await page.locator('#compare').isVisible()) throw new Error('Catalog-only mode should hide comparison');
    await page.screenshot({ path: '/tmp/shahin-preview-mobile.png', fullPage: true });
    await page.setViewportSize({ width: 1365, height: 900 });
    await page.screenshot({ path: '/tmp/shahin-preview-desktop.png', fullPage: true });
    if (errors.length) throw new Error('Browser errors: ' + errors.join(' | '));
    console.log('PASS: mobile/desktop render, no runtime errors, live estimate, quick chat, free-text chat, pricing mode.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });