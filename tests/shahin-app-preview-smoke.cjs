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
    const updateClose = page.locator('#hw-update-announcement .hw-update-close');
    if (await updateClose.count()) await updateClose.click();
    const apiUrl = await page.evaluate(() => window.SHAHIN_API_URL);
    if (apiUrl !== 'https://mock-shahin.test/chat') throw new Error('Shahin API URL override was not read by the widget');
    if (!(await page.title()).includes('برنامج التسعير الذكي')) throw new Error('Original Hammidi Studio title missing');
    if (!(await page.locator('header').count())) throw new Error('Original app header missing');
    // Test the actual Hammidi Studio room designer in its own page (the Shahin fixture is a separate build).
    const roomPage = await browser.newPage({ viewport: { width: 1365, height: 900 } });
    const roomErrors = [];
    roomPage.on('pageerror', e => roomErrors.push(e.message));
    await roomPage.goto('http://127.0.0.1:4173/shahin-app-preview/index.html', { waitUntil: 'domcontentloaded' });
    await roomPage.addStyleTag({ content: '#hw-update-announcement{display:none!important}' });
    await roomPage.evaluate(() => window.hwNavigateTab('g'));
    await roomPage.waitForSelector('.hw-room-picker');
    await roomPage.waitForSelector('.hw-room-settings');
    if (await roomPage.locator('.hw-room-dimensions input').count() !== 2) throw new Error('Room dimensions controls are missing');
    await roomPage.locator('.hw-room-cats button').filter({ hasText: 'مكاتب' }).click();
    await roomPage.locator('.hw-room-unit').filter({ hasText: 'مكتب مدير' }).click();
    await roomPage.waitForFunction(() => document.querySelectorAll('#rmv [data-k]').length > 0);
    await roomPage.locator('.hw-room-dimensions input').nth(0).fill('450');
    await roomPage.locator('input[aria-label="لون الأرضية"]').fill('#d8c4a5');
    await roomPage.locator('input[aria-label="لون الحائط"]').fill('#d7dce4');
    const roomCheck = await roomPage.evaluate(() => ({
      width: S.room.W,
      floor: document.querySelector('#rmv rect')?.getAttribute('fill'),
      wall: document.querySelector('#rmv rect')?.getAttribute('stroke'),
      hasUnit: document.querySelectorAll('#rmv [data-k]').length > 0
    }));
    if (roomCheck.width !== 450 || roomCheck.floor !== '#d8c4a5' || roomCheck.wall !== '#d7dce4' || !roomCheck.hasUnit) throw new Error('Room settings did not update the live room preview: ' + JSON.stringify(roomCheck));

    const roomFeatureAudit = await roomPage.evaluate(() => ({
      zoomButtons: document.querySelectorAll('.hw-room-zoom button').length,
      doorToggle: document.querySelectorAll('#rm-door-controls input[type="checkbox"]').length,
      splitInput: !!document.querySelector('#rmSplitAt'),
      splitAction: [...document.querySelectorAll('#rm-door-controls button')].some(b=>b.textContent.includes('إضافة تقسيم'))
    }));
    if (roomFeatureAudit.zoomButtons !== 3 || roomFeatureAudit.doorToggle !== 1 || !roomFeatureAudit.splitInput || !roomFeatureAudit.splitAction)
      throw new Error('Preview room controls are incomplete: '+JSON.stringify(roomFeatureAudit));
    await roomPage.locator('#rm-door-controls input[type="checkbox"]').check();
    await roomPage.locator('#rmSplitAt').fill('120');
    await roomPage.locator('#rm-door-controls button').filter({hasText:'إضافة تقسيم'}).click();
    const roomControlsApplied = await roomPage.evaluate(() => ({
      doorEnabled: !!S.room.door?.enabled,
      splitStored: (S.room.splits?.top||[]).includes(120)
    }));
    if (!roomControlsApplied.doorEnabled || !roomControlsApplied.splitStored)
      throw new Error('Preview door or wall-measure controls did not apply: '+JSON.stringify(roomControlsApplied));
    const cancelClearsDrag = await roomPage.evaluate(() => {
      rmDrag={k:'0:0',ox:0,oy:0};
      document.getElementById('rmv').dispatchEvent(new PointerEvent('pointercancel',{bubbles:true}));
      return rmDrag===null;
    });
    if (!cancelClearsDrag) throw new Error('Room drag remains active after pointercancel');

    const roomFeatureAudit = await roomPage.evaluate(() => ({
      zoomButtons: document.querySelectorAll('.hw-room-zoom button').length,
      doorToggle: document.querySelectorAll('#rm-door-controls input[type="checkbox"]').length,
      splitInput: !!document.querySelector('#rmSplitAt'),
      splitAction: [...document.querySelectorAll('#rm-door-controls button')].some(b=>b.textContent.includes('إضافة تقسيم'))
    }));
    if (roomFeatureAudit.zoomButtons !== 3 || roomFeatureAudit.doorToggle !== 1 || !roomFeatureAudit.splitInput || !roomFeatureAudit.splitAction)
      throw new Error('Preview room controls are incomplete: '+JSON.stringify(roomFeatureAudit));
    await roomPage.locator('#rm-door-controls input[type="checkbox"]').check();
    await roomPage.locator('#rmSplitAt').fill('120');
    await roomPage.locator('#rm-door-controls button').filter({hasText:'إضافة تقسيم'}).click();
    const roomControlsApplied = await roomPage.evaluate(() => ({
      doorEnabled: !!S.room.door?.enabled,
      splitStored: (S.room.splits?.top||[]).includes(120)
    }));
    if (!roomControlsApplied.doorEnabled || !roomControlsApplied.splitStored)
      throw new Error('Preview door or wall-measure controls did not apply: '+JSON.stringify(roomControlsApplied));
    const cancelClearsDrag = await roomPage.evaluate(() => {
      rmDrag={k:'0:0',ox:0,oy:0};
      document.getElementById('rmv').dispatchEvent(new PointerEvent('pointercancel',{bubbles:true}));
      return rmDrag===null;
    });
    if (!cancelClearsDrag) throw new Error('Room drag remains active after pointercancel');
    await roomPage.evaluate(() => {
      const name='دولاب 60" & <img src=x onerror=window.__hwUnitNamePwned=1>';
      const template=CAT[0][1][0],unit=nu(template,TPL[template]);unit.n=name;
      S.u=[unit];S.sel=0;S.tab='u';S.room.view=false;r();
    });
    const unitNameAudit = await roomPage.evaluate(() => {
      const name='دولاب 60" & <img src=x onerror=window.__hwUnitNamePwned=1>';
      const field=document.querySelector('#uf input'),chips=[...document.querySelectorAll('#m .chip')];
      return {value:field?.value||null,injected:!!document.querySelector('#m img[onerror]'),chip:chips.some(x=>x.textContent===name)};
    });
    if (unitNameAudit.value!=='دولاب 60" & <img src=x onerror=window.__hwUnitNamePwned=1>' || unitNameAudit.injected || !unitNameAudit.chip)
      throw new Error('Preview unit name quoting/HTML escaping failed: '+JSON.stringify(unitNameAudit));
    if (roomErrors.length) throw new Error('Room designer browser errors: ' + roomErrors.join(' | '));
    await roomPage.screenshot({ path: '/tmp/shahin-preview-room-desktop.png', fullPage: true });
    await roomPage.setViewportSize({ width: 390, height: 844 });
    await roomPage.screenshot({ path: '/tmp/shahin-preview-room-mobile.png', fullPage: true });
    await roomPage.close();
    if (!(await page.locator('#shahin-preview-fab').isVisible())) throw new Error('Floating Shahin button is not visible');
    await page.waitForFunction(() => { const img=document.querySelector('#shahin-preview-fab img'); return !!img && img.complete && img.naturalWidth > 0; }, { timeout: 10000 });
    if (!((await page.locator('#shahin-preview-fab img').getAttribute('src') || '').endsWith('shahin-avatar.svg'))) throw new Error('Shahin is not using the supplied SVG avatar asset');
    if ((await page.locator('#shahin-preview-fab img').evaluate(img => getComputedStyle(img).objectFit)) !== 'contain') throw new Error('Shahin avatar is cropped instead of fully visible');
    if (!(await page.locator('#shahin-preview-fab').innerText()).trim()) throw new Error('Carpenter button label is missing');
    const appContext = await page.evaluate(() => window.__shahinGetAppContext?.());
    if (!appContext?.connected || !Array.isArray(appContext.materials) || !appContext.estimate) throw new Error('Shahin cannot read live Hammidi Studio context');
    await page.locator('#shahin-preview-fab').evaluate(el=>el.click());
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
    const originalBeforeEdit = await page.evaluate(() => JSON.stringify(window.__shahinGetAppContext().selectedUnit));
    const beforeApproval = await page.evaluate(() => JSON.stringify(window.__shahinGetAppContext().selectedUnit));
    if (beforeApproval !== originalBeforeEdit) throw new Error('Edit proposal changed the live unit before approval');
    await page.locator('.sh-action-card .sh-approve').last().click();
    await page.waitForFunction(() => window.__shahinGetAppContext().selectedUnit.name === 'وحدة شاهين المعدلة');
    const updated = await page.evaluate(() => window.__shahinGetAppContext().selectedUnit);
    if (updated?.width !== 90 || updated?.handle !== 'builtin' || updated?.finish !== 'W533' || updated?.glassDoors !== 1) throw new Error('Approved AI edit did not update dimensions, hardware, finish and glass in the live model');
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
    await page.evaluate(() => window.hwStudioDragBegin('v'));
    await page.evaluate(() => window.hwStudioDragSetPosition(35));
    const dragPreview = await page.evaluate(() => ({distance:frDragDistance(),expected:frLay(U()).lv.find(x=>x.p===frDrag.path).w-35-frLay(U()).t/2,path:frDrag.path,axis:frDrag.axis,overlay:!!document.getElementById('fr-drag-line'),markupHasOverlay:frPrev(U()).includes('fr-drag-line'),frq:FRQ,unitType:U().ty,pvHasFree:document.querySelector('#pv')?.innerHTML.includes('fr-drag-line'),tab:S.tab,pvExists:!!document.getElementById('pv'),frcExists:!!document.getElementById('frc'),mainText:document.getElementById('m')?.innerText.slice(0,260)}));
    if (Math.abs(dragPreview.distance-dragPreview.expected)>0.2 || dragPreview.path!=='' || dragPreview.axis!=='v' || !dragPreview.overlay) throw new Error('Draggable sawas preview failed: '+JSON.stringify(dragPreview));
    await page.evaluate(() => window.hwStudioDragCommit());
    const draggedSplit = await page.evaluate(() => ({root:U().tree.k,axis:U().tree.d,offset:U().tree.a,leaves:frLay(U()).lv.length,drag:frDrag}));
    if (draggedSplit.root!=='s' || draggedSplit.axis!=='v' || Math.abs(draggedSplit.offset-35)>0.1 || draggedSplit.leaves!==2 || draggedSplit.drag!==null) throw new Error('Confirming the draggable sawas did not create the correctly positioned real partition');
    await page.evaluate(() => window.hwStudioDragBegin('h'));
    await page.evaluate(() => window.hwStudioDragSetPosition(55));
    await page.evaluate(() => window.hwStudioDragCommit());
    const draggedShelf = await page.evaluate(() => ({axis:U().tree.A.d,leaves:frLay(U()).lv.length}));
    if (draggedShelf.axis!=='h' || draggedShelf.leaves!==3) throw new Error('Dragging a horizontal shelf did not split the selected bay');
    await page.evaluate(() => frSet('c','door'));
    if (!(await page.evaluate(() => frLay(U()).lv.some(x=>x.n.c==='door')))) throw new Error('Cannot assign a door to a newly split bay');
    await page.locator('#shahin-preview-panel .sh-close').click();
    if (await page.locator('#shahin-preview-panel').evaluate(el => el.classList.contains('open'))) throw new Error('Shahin panel did not close');
    await page.screenshot({ path: '/tmp/shahin-app-preview-mobile.png', fullPage: true });
    await page.setViewportSize({ width: 1365, height: 900 });
    await page.locator('#shahin-preview-fab').evaluate(el => el.click());
    await page.screenshot({ path: '/tmp/shahin-app-preview-desktop.png', fullPage: true });
    if (errors.length) throw new Error('Browser errors: ' + errors.join(' | '));
    console.log('PASS: original app loads, Shahin reads live app context, floating button, panel open/close, mocked AI replies, approval applies a new unit to the live app model, no browser errors.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });