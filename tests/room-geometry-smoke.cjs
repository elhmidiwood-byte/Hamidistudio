const fs=require('node:fs');
const acorn=require('acorn');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const scriptPattern=/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi;let scriptMatch,scriptIndex=0;
while((scriptMatch=scriptPattern.exec(html))){
 scriptIndex++;const attrs=scriptMatch[1],code=scriptMatch[2];
 if(/\\bsrc\\s*=/.test(attrs)||/type=["']importmap["']/.test(attrs))continue;
 try{acorn.parse(code,{ecmaVersion:'latest',sourceType:/type=["']module["']/.test(attrs)?'module':'script'})}
 catch(error){throw new Error('Inline script '+scriptIndex+' syntax error at '+error.loc?.line+':'+error.loc?.column+' — '+error.message)}
}
console.log('INLINE_SCRIPT_SYNTAX_CHECK_PASSED');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = fs.readFileSync('index.html','utf8');
const inlineScripts = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)];
for (let i=0;i<inlineScripts.length;i++) {
 const attrs=inlineScripts[i][1],code=inlineScripts[i][2],id=(attrs.match(/\\bid=["']([^"']+)/i)||[])[1]||('inline-'+i);
 if(/\\btype=["']module["']/i.test(attrs)||!code.trim())continue;
 try { new Function(code); }
 catch(error) { throw new Error('Inline script syntax error in '+id+' (#'+i+'): '+error.message+'; source starts: '+code.slice(0,180).replace(/\\s+/g,' ')); }
}
console.log('INLINE_SCRIPT_SYNTAX_OK '+inlineScripts.length);
(async()=>{
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];await page.addInitScript(()=>window.addEventListener('error',e=>console.log('SCRIPTERR '+e.message+' '+e.filename+':'+e.lineno+':'+e.colno)));page.on('pageerror',e=>errors.push(e.stack||e.message));page.on('console',m=>{if(m.type()==='error')errors.push('CONSOLE '+m.text()+' '+JSON.stringify(m.location()))});
 await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle',timeout:60000});
 const boot=await page.evaluate(()=>({title:document.title,ready:document.readyState,body:document.body.innerText.slice(0,500),hasS:typeof S,hasRender:typeof r,hasRoomState:typeof window.hwRoom3dState,scriptCount:document.scripts.length}));
 if(boot.hasS==='undefined')throw new Error('App boot failed: '+JSON.stringify({boot,errors}));
 await page.evaluate(()=>{S.tab='u';S.room=S.room||{};S.room.view=true;S.room.uiStep='room';r()});
 await page.waitForFunction(()=>typeof window.hwRoom3dState==='function',null,{timeout:15000});
 const result=await page.evaluate(async()=>{
  const name=CAT[0][1][0],a=nu(name,TPL[name]),b=nu(name,TPL[name]);
  for(const u of [a,b]){u.w=100;u.h=210;u.d=60;u.q=1}
  S.tab='u';S.u=[a,b];S.sel=0;S.room={W:300,L:250,H:260,p:{'0:0':{wall:'back',x:0,z:0}},door:{wall:'back',width:90,height:210,offset:0}};rmSel='0:0';rmInit();
  const doorOpening=rmCanPlace('0:0','back',0,0,0),wallBounds=rmCanPlace('0:0','back',250,0,0),ceilingBounds=rmCanPlace('0:0','back',100,60,0),cornerCollision=rmCanPlace('1:0','left',0,0,0),clearWall=rmCanPlace('1:0','right',120,0,0),swingBlocked=rmDoorBlocks('floor',0,0,120,180,true);
  S.u=[a];S.sel=0;S.room={W:300,L:250,H:260,p:{'0:0':{wall:'back',x:100,z:0}}};rmSel='0:0';rmInit();
  const geometryAudit=window.hwRoom3dState().items.map(item=>({key:item.key,w:item.w,h:item.h,d:item.d,invalid:item.invalid,placement:window.hwRoom3dPlacementDimensions(item.key)}));
  const oversized=nu(name,TPL[name]);oversized.w=320;oversized.h=210;oversized.d=60;oversized.q=1;S.u=[oversized];S.sel=0;S.room={W:150,L:150,H:220,p:{},door:{wall:'back',width:90,height:210,offset:0}};
  const oldAlert=window.alert;window.alert=()=>{};rmAutoBtn();window.alert=oldAlert;const placement=S.room.p['0:0'];
  return {doorOpening,wallBounds,ceilingBounds,cornerCollision,clearWall,swingBlocked,geometryAudit:geometryAudit.map(x=>({key:x.key,withinRoom:x.withinRoom,minY:x.minY,wallClearance:x.wallClearance,wall:x.wall})),autoUnplaced:!!placement?.overlap,autoCanPlace:placement&&!placement.overlap?rmCanPlace('0:0',placement.wall,placement.x,placement.z,0):false};
 });
 assert.equal(result.doorOpening,false);assert.equal(result.wallBounds,false);assert.equal(result.ceilingBounds,false);assert.equal(result.cornerCollision,false);assert.equal(result.clearWall,true);assert.equal(result.swingBlocked,true);
 assert.equal(result.geometryAudit.length,1,'Room state must retain the selected unit');
 assert.ok(result.geometryAudit.every(x=>!x.invalid&&Math.abs(x.placement.w-x.w)<.001&&Math.abs(x.placement.h-x.h)<.001&&Math.abs(x.placement.d-x.d)<.001),'Placement must use the exact model dimensions: '+JSON.stringify(result.geometryAudit));
 assert.equal(result.autoUnplaced,true);assert.equal(result.autoCanPlace,false);assert.deepEqual(errors,[]);
 console.log('ROOM_GEOMETRY_BROWSER_TESTS_PASSED '+JSON.stringify(result));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
