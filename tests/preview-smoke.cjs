const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({headless:true});
  const page = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  try {
    await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle',timeout:60000});
    await page.waitForSelector('#m', {timeout:15000});
    await page.waitForSelector('#pv .hw3d-real-stage svg',{timeout:15000});
    if(await page.locator('#hw-global-unit-preview').count()) throw new Error('3D preview must not be injected outside the units page');
    if(await page.locator('#hw-global-finish').count()) throw new Error('Finish picker must not appear on regular units page');
    const designCategoryButtons=page.locator('.cd').filter({hasText:'اختار شكل الوحدة'}).locator('.row .chip');
    await designCategoryButtons.last().click();await page.waitForTimeout(100);
    if(!(await page.locator('#hw-global-finish').count()))throw new Error('Finish picker missing from free-design page');
    const trigger=page.locator('.hw-f-trigger');
    if(await page.locator('.hw-f-tray .hw-f-btn:visible').count()) throw new Error('Finish swatches should be hidden until opening picker');
    await trigger.click();
    if(!(await page.locator('.hw-f-tray .hw-f-btn').count())) throw new Error('Finish picker did not open');
    if((await page.locator('.hw-f-tray').innerText()).match(/5085|W533|2710|2025|W477|W433/)) throw new Error('Finish codes should not be shown to user');
    for(const code of ['5085','W533','2710','2025','W477/1','W433']) {
      await page.locator('[data-hw-finish="'+code+'"]').click();
      await page.waitForTimeout(120);
      if(await page.locator('.hw-f-tray .hw-f-btn:visible').count()) throw new Error('Finish tray did not close after selection');
      await trigger.click();
    }
    const textureLoaded=await page.locator('[data-hw-finish="5085"] .hw-f-chip').evaluate(el=>new Promise(resolve=>{const bg=getComputedStyle(el).backgroundImage;const url=bg.match(/url\\(["']?(.*?)["']?\\)/)?.[1];if(!url)return resolve(false);const img=new Image();img.onload=()=>resolve(true);img.onerror=()=>resolve(false);img.src=url}));
    if(!textureLoaded) throw new Error('Catalog wood sample image failed to load');
    if(!(await page.locator('#pv svg pattern image').count())) throw new Error('3D material texture is missing');
    await designCategoryButtons.first().click();await page.waitForTimeout(100);
    if(await page.locator('#hw-global-finish').count())throw new Error('Finish picker remained outside free design');
    const doorCount=()=>page.locator('#pv [data-hw-part^="door"]').count();
    const overlaysBefore=await page.locator('#pv .hw-door-overlay').count();
    if(overlaysBefore===0) throw new Error('3D door outlines and handles are missing');
    const doorsBefore=await doorCount();
    await page.locator('[data-hw-door-toggle]').click();
    const doorsHidden=await doorCount();
    const firstCategory=page.locator('.cd').filter({hasText:'اختار شكل الوحدة'}).locator('.row .chip').first();
    await firstCategory.click();
    await page.waitForTimeout(120);
    if(await doorCount()!==0) throw new Error('Doors reappeared in the 3D preview after rerender while hidden');
    const thumbnailState=await page.locator('.shp svg[data-hw-thumbnail]').evaluateAll(nodes=>({count:nodes.length,withDoors:nodes.filter(n=>Number(n.dataset.hwThumbDoorCount)>0).length}));
    if(!thumbnailState.count||!thumbnailState.withDoors) throw new Error('Library thumbnails lost their doors while 3D doors were hidden: '+JSON.stringify(thumbnailState));
    await page.locator('[data-hw-door-toggle]').click();
    const doorsAfter=await doorCount();
    if(doorsBefore===0||doorsHidden!==0||doorsAfter===0) throw new Error('Door visibility toggle failed: '+JSON.stringify({doorsBefore,doorsHidden,doorsAfter,thumbnailState}));
    if(await page.locator('#pv .hw-door-overlay').count()===0) throw new Error('Door overlay did not return after enabling doors');
    const partsToggle=page.locator('[data-hw-parts-toggle]');
    if(!(await partsToggle.count())) throw new Error('Parts toolbar is missing');
    if(await page.locator('.hw3d-real-parts-panel button:visible').count()) throw new Error('Parts toolbar should start collapsed');
    await partsToggle.click();
    if(!(await page.locator('.hw3d-real-parts-panel button:visible').count())) throw new Error('Parts toolbar did not expand');
    await partsToggle.click();
    if(await page.locator('.hw3d-real-parts-panel button:visible').count()) throw new Error('Parts toolbar did not collapse');
    const stage=page.locator('.hw3d-real-stage');
    const before=await page.locator('.hw3d-angle').innerText();
    await stage.evaluate(el=>{
      const r=el.getBoundingClientRect(),x=r.left+r.width*.45,y=r.top+r.height*.5;
      const send=(type,clientX,clientY)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX,clientY}));
      send('pointerdown',x,y);send('pointermove',x+95,y+12);send('pointerup',x+95,y+12);
    });
    await page.waitForTimeout(250);
    const after=await page.locator('.hw3d-angle').innerText();
    if(before===after) throw new Error('3D rotation did not update angle label');
    await page.locator('[data-hw-parts-toggle]').click();
    const parts=page.locator('.hw3d-real-parts button');
    if(!(await parts.count())) throw new Error('No selectable parts');
    await parts.first().evaluate(el=>el.click());
    await page.locator('[data-hw-delete]').evaluate(el=>el.click());
    await page.waitForTimeout(200);
    const sideQty=await page.locator('#pv table tr').evaluateAll(rows=>{const row=rows.find(r=>r.children[0]?.textContent.trim()==='جنب');return row?.children[3]?.textContent.trim()||null});
    if(sideQty!=='1') throw new Error('Removing one side did not update the cut list quantity; got '+sideQty);
    const tabChecks=[['التقطيع','تقطيع'],['الغرفة','الغرفة'],['التكلفة','تفصيل التكلفة'],['طلب خامات','طلب خامات'],['الأسعار','الخامات والألواح'],['الوحدات','اختار شكل الوحدة']];
    for(const [tab,expected] of tabChecks){await page.locator('#nv button').filter({hasText:tab}).click();await page.waitForTimeout(100);const txt=await page.locator('#m').innerText();if(!txt.includes(expected))throw new Error('Navigation did not render '+tab+': '+txt.slice(0,180));if(await page.locator('#hw-global-finish').count())throw new Error('Finish picker leaked into '+tab);if(tab==='الوحدات'){if(!(await page.locator('#m .hw3d-real-stage svg').count()))throw new Error('3D preview missing from units')}else if(await page.locator('#m .hw3d-real-stage').count()||await page.locator('#hw-global-unit-preview').count())throw new Error('3D preview leaked into '+tab)}
    await page.locator('#nv button').evaluateAll(els=>{const el=els.find(x=>x.textContent.trim()==='الوحدات');if(!el)throw new Error('Units tab missing');el.click()});
    await page.waitForTimeout(250);
    const handleSelect=page.locator('#uf label').filter({hasText:'نوع المقابض'}).locator('select');
    if(!(await handleSelect.count())) throw new Error('Handle type selector missing from unit editor');
    await handleSelect.selectOption('builtin');
    await page.waitForTimeout(120);
    await page.locator('#nv button').evaluateAll(els=>{const el=els.find(x=>x.textContent.trim()==='الأسعار');if(!el)throw new Error('Unified prices tab missing');el.click()});
    await page.waitForTimeout(150);
    const pricesText=await page.locator('#m').innerText();
    for(const label of ['الخامات والألواح','الإكسسوارات','مقبض عادي','مقبض بلت إن','أسعار وإعدادات']) {
      if(!pricesText.includes(label)) throw new Error('Unified price page missing '+label);
    }
    if(await page.locator('#nv button').filter({hasText:'الخامات'}).count()) throw new Error('Legacy separate materials tab is still visible');
    if(await page.locator('#m .hw3d-real-stage').count()) throw new Error('3D preview should be absent from the unified prices page');
    await page.locator('#nv button').evaluateAll(els=>{const el=els.find(x=>x.textContent.trim()==='الوحدات');if(!el)throw new Error('Units tab missing before catalog tests');el.click()});
    await page.waitForTimeout(180);

    const categoryButtons=page.locator('.cd').filter({hasText:'اختار شكل الوحدة'}).locator('.row .chip');
    const categoryCount=await categoryButtons.count();
    const seenNames=new Set(),duplicateNames=[];
    let thumbnailDoors=0,templateCards=0;
    for(let i=0;i<categoryCount;i++){
      await categoryButtons.nth(i).click();
      await page.waitForTimeout(60);
      const cards=page.locator('.shp');
      templateCards+=await cards.count();
      const names=await cards.locator('span').allTextContents();
      for(const name of names){if(seenNames.has(name))duplicateNames.push(name);seenNames.add(name)}
      thumbnailDoors+=await cards.locator('svg[data-hw-thumbnail]').evaluateAll(nodes=>nodes.filter(n=>Number(n.dataset.hwThumbDoorCount)>0).length);
    }
    if(!(await page.locator('#hw-global-finish').count()))throw new Error('Finish picker did not return on free-design category');
    if(templateCards<45) throw new Error('Unit library unexpectedly small: '+templateCards);
    if(duplicateNames.length) throw new Error('Duplicate catalog entries remain: '+duplicateNames.join(','));
    if(thumbnailDoors<4) throw new Error('Door details are missing from catalog thumbnails: '+thumbnailDoors);
    await page.locator('[data-hw-parts-toggle]').click();
    let removedParts=0;
    while(await page.locator('.hw3d-real-parts button[data-hw-pick]').count()){
      if(++removedParts>40) throw new Error('Unexpectedly large parts list while testing empty-unit recovery');
      await page.locator('.hw3d-real-parts button[data-hw-pick]').first().click();
      await page.locator('[data-hw-delete]').click();
    }
    if(!(await page.locator('.hw3d-real-stage svg text').filter({hasText:'لا توجد أجزاء'}).count())) throw new Error('Empty-unit 3D fallback did not render after deleting all parts');
    await page.locator('[data-hw-restore]').click();
    if(!(await page.locator('#pv .hw3d-real-stage [data-hw-part]').count())) throw new Error('Restore parts did not recover the 3D model');
    if(errors.length) throw new Error('Browser errors: '+errors.join(' | '));
    console.log(JSON.stringify({ok:true,finishSamples:6,rotationChanged:before!==after,sideQuantityAfterRemoval:sideQty,finishPaletteAllTabs:true,previewOnlyOnUnits:true,thumbnailDoors,emptyUnitRecovery:true,browserErrors:errors.length}));
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exit(1)});
