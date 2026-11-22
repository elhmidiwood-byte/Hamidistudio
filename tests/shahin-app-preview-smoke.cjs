const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !m.text().includes('freesvg.org')) errors.push(m.text()); });
    await page.addInitScript(() => { window.SHAHIN_API_URL = 'https://mock-shahin.test/chat'; });
    await page.route('https://mock-shahin.test/chat', route => {
      const body = route.request().postDataJSON();
      const payload = body.message === 'CREATE_TEST_UNIT'
        ? { reply: 'هضيف الوحدة المقترحة، راجع التفاصيل ووافق قبل التنفيذ.', action: { type: 'create_unit', template: 'دولاب ضلفتين', name: 'دولاب اختبار شاهين', width: 120, height: 244, depth: 60, doors: 2, shelves: 4, drawers: 2, body_material: 'كونتر ميلامين', door_material: 'نفس خامة الجسم', handle: 'normal', finish: 'W533', glass_doors: 2 } }
        : body.message === 'UPDATE_TEST_UNIT'
          ? { reply: 'هعدل الوحدة الحالية بعد موافقتك.', action: { type: 'update_unit', changes: { name: 'وحدة شاهين المعدلة', width: 90, handle: 'builtin', finish: 'W533', glass_doors: 1 } } }
          : { reply: 'رد تجريبي من محرك شاهين الذكي' };
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(payload) });
    });
    await page.goto('http://127.0.0.1:4173/shahin-app-preview/index.html', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#shahin-preview-fab', { timeout: 15000 });
    await page.waitForFunction(() => window.__shahinWidgetReady === true, { timeout: 15000 });
    const apiUrl = await page.evaluate(() => window.SHAHIN_API_URL);
    if (apiUrl !== 'https://mock-shahin.test/chat') throw new Error('Shahin API URL override was not read by the widget');
    if (!(await page.title()).includes('برنامج التسعير الذكي')) throw new Error('Original Hammidi Studio title missing');
    if (!(await page.locator('header').count())) throw new Error('Original app header missing');
    if (!(await page.locator('#shahin-preview-fab').isVisible())) throw new Error('Floating Shahin button is not visible');
    await page.waitForFunction(() => { const img=document.querySelector('#shahin-preview-fab img'); return !!img && img.complete && img.naturalWidth > 0; }, { timeout: 10000 });
    if (!((await page.locator('#shahin-preview-fab img').getAttribute('src') || '').endsWith('shahin-avatar.svg'))) throw new Error('Shahin is not using the supplied SVG avatar asset');
    if ((await page.locator('#shahin-preview-fab img').evaluate(img => getComputedStyle(img).objectFit)) !== 'contain') throw new Error('Shahin avatar is cropped instead of fully visible');
    if (!(await page.locator('#shahin-preview-fab').innerText()).trim()) throw new Error('Carpenter button label is missing');
    const appContext = await page.evaluate(() => window.__shahinGetAppContext?.());
    if (!appContext?.connected || !Array.isArray(appContext.materials) || !appContext.estimate) throw new Error('Shahin cannot read live Hammidi Studio context');
    await page.locator('#shahin-preview-fab').click();
    await page.waitForFunction(() => document.querySelector('#shahin-preview-panel').classList.contains('open'));
    await page.locator('[data-shahin-q]').first().click();
    await page.waitForFunction(() => document.querySelector('#shahin-preview-messages').innerText.includes('رد تجريبي من محرك شاهين'));
    await page.locator('#shahin-preview-input').fill('إزاي أحسب شريط الحواف؟');
    await page.locator('#shahin-preview-input').press('Enter');
    await page.waitForFunction(() => !document.querySelector('#shahin-preview-form button').disabled);
    await page.waitForFunction(() => document.querySelectorAll('#shahin-preview-messages .sh-user').length >= 2);
    if (!(await page.locator('#shahin-preview-messages').innerText()).includes('رد تجريبي من محرك شاهين')) throw new Error('AI endpoint response missing');
    const beforeUnits = await page.evaluate(() => window.__shahinGetAppContext().units.length);
    await page.locator('#shahin-preview-input').fill('CREATE_TEST_UNIT');
    await page.locator('#shahin-preview-input').press('Enter');
    await page.waitForSelector('.sh-action-card .sh-approve', { timeout: 10000 });
    const createPreview = page.locator('.sh-action-preview svg[data-hw-thumbnail]');
    if (!(await createPreview.count())) throw new Error('Shahin create proposal did not render the unit drawing inside chat');
    if (await createPreview.getAttribute('data-hw-thumb-door-count') !== '2' || await createPreview.getAttribute('data-hw-thumb-glass-count') !== '2' || await createPreview.getAttribute('data-hw-thumb-drawer-count') !== '2') throw new Error('Shahin chat drawing does not reflect two glass doors and two lower drawers');
    await page.locator('.sh-action-card .sh-approve').click();
    await page.waitForFunction(n => window.__shahinGetAppContext().units.length === n + 1, beforeUnits);
    const created = await page.evaluate(() => window.__shahinGetAppContext().selectedUnit);
    if (created?.name !== 'دولاب اختبار شاهين' || created?.width !== 120 || created?.height !== 244 || created?.depth !== 60 || created?.doors !== 2 || created?.drawers !== 2 || created?.bodyMaterial !== 'كونتر ميلامين' || created?.doorMaterial !== 'نفس خامة الجسم' || created?.finish !== 'W533' || created?.glassDoors !== 2) throw new Error('Approved AI unit action did not preserve the exact requested dimensions, doors, glass and lower drawers');
    await page.locator('#shahin-preview-input').fill('UPDATE_TEST_UNIT');
    await page.locator('#shahin-preview-input').press('Enter');
    await page.waitForSelector('.sh-action-card .sh-approve', { timeout: 10000 });
    if (!(await page.locator('.sh-action-preview svg[data-hw-thumbnail]').count())) throw new Error('Shahin edit proposal did not render the updated unit preview');
    const beforeApproval = await page.evaluate(() => window.__shahinGetAppContext().selectedUnit);
    if (beforeApproval?.name !== 'دولاب اختبار شاهين' || beforeApproval?.width !== 120) throw new Error('Edit proposal changed the live unit before approval');
    await page.locator('.sh-action-card .sh-approve').last().click();
    await page.waitForFunction(() => window.__shahinGetAppContext().selectedUnit.name === 'وحدة شاهين المعدلة');
    const updated = await page.evaluate(() => window.__shahinGetAppContext().selectedUnit);
    if (updated?.width !== 90 || updated?.handle !== 'builtin' || updated?.finish !== 'W533' || updated?.glassDoors !== 1) throw new Error('Approved AI edit did not update dimensions, hardware, finish and glass in the live model');
    await page.evaluate(() => { const u=nu('تصميم حر (فاضي)',TPL['تصميم حر (فاضي)']);u.n='اختبار رف مضبوط';u.w=100;u.h=200;u.d=50;S.u.push(u);S.sel=S.u.length-1;S.tab='u';frS='';r(); });
    await page.locator('#fr-axis').selectOption('h');
    await page.locator('#fr-distance').fill('60');
    await page.locator('#frc button[onclick="frAddMeasured()"]').click();
    const splitCheck = await page.evaluate(() => { const F=frLay(U());return F.pt.some(p=>p.d==='h' && Math.abs((U().h-1.5*F.t-p.y)-60)<0.6); });
    if (!splitCheck) throw new Error('Measured shelf from base was not placed at the requested height');
    await page.evaluate(() => { frSet('c','door'); });
    const editCheck = await page.evaluate(() => { const F=frLay(U());return F.lv.some(x=>x.n.c==='door') && F.pt.some(x=>x.d==='h'); });
    if (!editCheck) throw new Error('Changing a compartment content after adding a shelf failed');
    const beforeBedUnits = await page.evaluate(() => window.__shahinGetAppContext().units.length);
    for (const message of ['عايز أعمل غرفة نوم', 'سرير ١٠٠ سم', 'مفرد']) {
      await page.locator('#shahin-preview-input').fill(message);
      await page.locator('#shahin-preview-input').press('Enter');
      await page.waitForFunction(() => !document.querySelector('#shahin-preview-form button').disabled);
      await page.waitForFunction(last => document.querySelectorAll('#shahin-preview-messages .sh-user').length >= last, 4 + ['عايز أعمل غرفة نوم','سرير ١٠٠ سم','مفرد'].indexOf(message) + 1);
    }
    await page.locator('#shahin-preview-input').fill('صمم اه');
    await page.locator('#shahin-preview-input').press('Enter');
    await page.waitForSelector('.sh-action-card .sh-approve', { timeout: 10000 });
    const bedProposal = await page.locator('.sh-action-card').last().innerText();
    if (!bedProposal.includes('سرير مفرد 100 سم') || !bedProposal.includes('100×100×200')) throw new Error('Shahin did not turn the single-bed follow-up into a measured drawing proposal');
    await page.locator('.sh-action-card .sh-approve').last().click();
    await page.waitForFunction(n => window.__shahinGetAppContext().units.length === n + 1 && window.__shahinGetAppContext().selectedUnit?.unitKind === 'bed' && window.__shahinGetAppContext().selectedUnit?.width === 100, beforeBedUnits);
    await page.evaluate(() => {const u=nu('تصميم حر (فاضي)',TPL['تصميم حر (فاضي)']);u.n='اختبار سواسين';u.w=120;u.h=200;u.d=50;u.tree=frNew();S.u.push(u);S.sel=S.u.length-1;S.tab='u';frS='';r();});
    await page.evaluate(() => window.hwStudioStartSawas());
    await page.evaluate(() => window.hwStudioSubmitSawas(30));
    const wizardStep = await page.locator('#frc').innerText();
    if (!wizardStep.includes('الخطوة 2 من 2') || !wizardStep.includes('من القاعدة')) throw new Error('Sawas wizard did not advance to base-height measurement');
    await page.evaluate(() => window.hwStudioSubmitSawas(60));
    const sawasTree = await page.evaluate(() => {const u=U(),n=u.tree;return {root:n.k,axis:n.d,left:n.A.k,leftAxis:n.A.d,right:n.B.k,rightAxis:n.B.d,leaves:frLay(u).lv.length,rootSplit:n.a,leftShelf:n.A.a,rightShelf:n.B.a};});
    if (sawasTree.root!=='s' || sawasTree.axis!=='v' || sawasTree.left!=='s' || sawasTree.leftAxis!=='h' || sawasTree.right!=='s' || sawasTree.rightAxis!=='h' || sawasTree.leaves!==4) throw new Error('Measured sawas did not create four real bays');
    if (Math.abs(sawasTree.rootSplit-(120-30-0.9))>0.2 || Math.abs(sawasTree.leftShelf-(200-60-0.9))>0.2 || Math.abs(sawasTree.rightShelf-(200-60-0.9))>0.2) throw new Error('Sawas positions do not match requested measurements');
    await page.evaluate(() => frSet('c','door'));
    if (!(await page.evaluate(() => frLay(U()).lv.some(x=>x.n.c==='door')))) throw new Error('Cannot assign a door to a newly split bay');
    await page.locator('#shahin-preview-panel .sh-close').click();
    if (await page.locator('#shahin-preview-panel').evaluate(el => el.classList.contains('open'))) throw new Error('Shahin panel did not close');
    await page.screenshot({ path: '/tmp/shahin-app-preview-mobile.png', fullPage: true });
    await page.setViewportSize({ width: 1365, height: 900 });
    await page.locator('#shahin-preview-fab').click();
    await page.screenshot({ path: '/tmp/shahin-app-preview-desktop.png', fullPage: true });
    if (errors.length) throw new Error('Browser errors: ' + errors.join(' | '));
    console.log('PASS: original app loads, Shahin reads live app context, floating button, panel open/close, mocked AI replies, approval applies a new unit to the live app model, no browser errors.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });