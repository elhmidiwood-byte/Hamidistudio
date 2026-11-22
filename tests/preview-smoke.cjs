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
    if(!(await page.locator('#hw-global-finish').count())) { const diag=await page.evaluate(()=>({errors:window.__testErrors||[],hasM:!!document.getElementById('m'),mStart:document.getElementById('m')?.innerHTML.slice(0,700),scripts:[...document.scripts].map(x=>x.id)})); throw new Error('Global finish palette missing: '+JSON.stringify(diag)+' console='+errors.join(' | ')); }
    for(const code of ['5085','W533','2710','2025','W477/1','W433']) {
      await page.locator('[data-hw-finish="'+code+'"]').click();
      await page.waitForTimeout(120);
    }
    const textureLoaded=await page.locator('[data-hw-finish="5085"] .hw-f-chip').evaluate(el=>new Promise(resolve=>{const bg=getComputedStyle(el).backgroundImage;const url=bg.match(/url\(["']?(.*?)["']?\)/)?.[1];if(!url)return resolve(false);const img=new Image();img.onload=()=>resolve(true);img.onerror=()=>resolve(false);img.src=url}));
    if(!textureLoaded) throw new Error('Catalog wood sample image failed to load');
    if(!(await page.locator('#pv svg pattern image').count())) throw new Error('3D material texture is missing');
    const stage=page.locator('.hw3d-real-stage');
    const before=await page.locator('.hw3d-real-head').innerText();
    await stage.evaluate(el=>{
      const r=el.getBoundingClientRect(),x=r.left+r.width*.45,y=r.top+r.height*.5;
      const send=(type,clientX,clientY)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX,clientY}));
      send('pointerdown',x,y);send('pointermove',x+95,y+12);send('pointerup',x+95,y+12);
    });
    await page.waitForTimeout(250);
    const after=await page.locator('.hw3d-real-head').innerText();
    if(before===after) throw new Error('3D rotation did not update angle label');
    const parts=page.locator('.hw3d-real-parts button');
    if(!(await parts.count())) throw new Error('No selectable parts');
    await parts.first().evaluate(el=>el.click());
    await page.locator('[data-hw-delete]').evaluate(el=>el.click());
    await page.waitForTimeout(200);
    const sideQty=await page.locator('#pv table tr').evaluateAll(rows=>{const row=rows.find(r=>r.children[0]?.textContent.trim()==='جنب');return row?.children[3]?.textContent.trim()||null});
    if(sideQty!=='1') throw new Error('Removing one side did not update the cut list quantity; got '+sideQty);
    for(const tab of ['الخامات','التقطيع','الغرفة','التكلفة','طلب خامات','الأسعار','الوحدات']){
      await page.locator('#nv button').evaluateAll((els,label)=>{const el=els.find(x=>x.textContent.trim()===label);if(!el)throw new Error('Missing tab '+label);el.click()},tab);
      await page.waitForTimeout(100);
      if(!(await page.locator('#hw-global-finish').count())) throw new Error('Finish palette disappeared on tab '+tab);
    }
    if(errors.length) throw new Error('Browser errors: '+errors.join(' | '));
    console.log(JSON.stringify({ok:true,finishSamples:6,rotationChanged:before!==after,sideQuantityAfterRemoval:sideQty,finishPaletteAllTabs:true,browserErrors:errors.length}));
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exit(1)});
