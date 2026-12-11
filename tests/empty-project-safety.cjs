const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
 await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle',timeout:60000});
 await page.waitForFunction(()=>window.__HAMMIDI_APP_READY===true,{timeout:20000});
 const empty=await page.evaluate(()=>{
  S.u=[];S.sel=0;S.tab='u';S.room={W:400,L:300,H:260,p:{},openings:[],hwOpeningsInitialized:true,view:true};r();
  return {model:window.hwGetDesignModel(),explicitNull:window.hwGetDesignModel(null),count:S.u.length,selected:S.sel};
 });
 assert.equal(empty.model,null,'Empty project must not pass undefined into unit geometry');
 assert.equal(empty.explicitNull,null,'Explicit null unit must safely return no model');
 assert.equal(empty.count,0,'Guard must not create a default unit');
 assert.equal(empty.selected,0,'Guard must not mutate selection');
 const tabs=await page.evaluate(()=>{
  const out=[];for(const tab of ['u','c','t','o']){window.hwNavigateTab(tab);const alert=document.querySelector('#m [role="alert"]');out.push({tab,errorScreen:!!alert&&alert.textContent.includes('تعذر فتح الصفحة')})}return out;
 });
 assert(tabs.every(x=>!x.errorScreen),'Design, cutting, cost and materials tabs must render for an empty project: '+JSON.stringify(tabs));
 const legacy=await page.evaluate(()=>{
  const body=S.mats.find(x=>x.k==='b'),back=S.mats.find(x=>x.k==='k');
  S.u=[{n:'وحدة محفوظة قديمة بلا نوع',w:80,h:90,d:40,q:1,doors:1,shelves:1,divs:0,bm:body?.id,km:back?.id}];S.sel=0;S.room.view=false;S.tab='u';r();
  const model=window.hwGetDesignModel();return {ok:!!model,name:S.u[0].n,count:S.u.length,physical:model?.physical};
 });
 assert(legacy.ok,'Legacy saved unit without ty must still produce a safe generic model');
 assert.equal(legacy.count,1,'Legacy recovery must preserve saved unit');
 assert.equal(legacy.name,'وحدة محفوظة قديمة بلا نوع');
 const unknown=await page.evaluate(()=>{
  S.u=[{n:'وحدة بنوع قديم غير معروف',ty:'legacy-removed-template',w:75,h:85,d:38,q:1,doors:1,bm:S.mats.find(x=>x.k==='b')?.id,km:S.mats.find(x=>x.k==='k')?.id}];S.sel=0;
  const model=window.hwGetDesignModel();return {ok:!!model,physical:model?.physical};
 });
 assert(unknown.ok,'Unknown legacy template type must not crash generic geometry');
 assert.deepEqual(pageErrors,[],'No uncaught JavaScript errors during empty/legacy recovery: '+pageErrors.join(' | '));
 console.log(JSON.stringify({empty,tabs,legacy,unknown,pageErrors},null,2));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
