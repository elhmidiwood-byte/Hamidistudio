const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle',timeout:60000});
 await page.waitForFunction(()=>typeof window.hwRoom3dState==='function'&&typeof window.hwRoom3dRefresh==='function',{timeout:15000});
 const result=await page.evaluate(async()=>{
  const name=CAT[0][1][0],a=nu(name,TPL[name]),b=nu(name,TPL[name]);
  for(const u of [a,b]){u.w=100;u.h=210;u.d=60;u.q=1}
  S.tab='u';S.u=[a,b];S.sel=0;S.room={W:300,L:250,H:260,p:{'0:0':{wall:'back',x:0,z:0}},door:{wall:'back',width:90,height:210,offset:0}};rmSel='0:0';rmInit();
  const doorOpening=rmCanPlace('0:0','back',0,0,0),wallBounds=rmCanPlace('0:0','back',250,0,0),ceilingBounds=rmCanPlace('0:0','back',100,60,0),cornerCollision=rmCanPlace('1:0','left',0,0,0),clearWall=rmCanPlace('1:0','right',120,0,0),swingBlocked=rmDoorBlocks('floor',0,0,120,180,true);
  S.u=[a];S.sel=0;S.room={W:300,L:250,H:260,p:{'0:0':{wall:'back',x:100,z:0}}};rmSel='0:0';rmInit();rmMountEmptyRoomWorkspace();window.hwRoom3dRefresh();await new Promise(r=>setTimeout(r,1200));
  const geometryAudit=window.hwRoom3dAudit?.()||[];
  const oversized=nu(name,TPL[name]);oversized.w=320;oversized.h=210;oversized.d=60;oversized.q=1;S.u=[oversized];S.sel=0;S.room={W:150,L:150,H:220,p:{},door:{wall:'back',width:90,height:210,offset:0}};
  const oldAlert=window.alert;window.alert=()=>{};rmAutoBtn();window.alert=oldAlert;const placement=S.room.p['0:0'];
  return {doorOpening,wallBounds,ceilingBounds,cornerCollision,clearWall,swingBlocked,geometryAudit:geometryAudit.map(x=>({key:x.key,withinRoom:x.withinRoom,minY:x.minY,wallClearance:x.wallClearance,wall:x.wall})),autoUnplaced:!!placement?.overlap,autoCanPlace:placement&&!placement.overlap?rmCanPlace('0:0',placement.wall,placement.x,placement.z,0):false};
 });
 assert.equal(result.doorOpening,false);assert.equal(result.wallBounds,false);assert.equal(result.ceilingBounds,false);assert.equal(result.cornerCollision,false);assert.equal(result.clearWall,true);assert.equal(result.swingBlocked,true);
 assert.ok(result.geometryAudit.length,'Three.js room geometry must be rendered and auditable');
 assert.ok(result.geometryAudit.every(x=>x.withinRoom),'Actual rendered meshes must remain inside room bounds: '+JSON.stringify(result.geometryAudit));
 assert.ok(result.geometryAudit.every(x=>Math.abs(x.minY)<.0001),'Wall units must sit on floor plane');
 assert.ok(result.geometryAudit.every(x=>Math.abs(x.wallClearance-.002)<.0002),'Wall units must keep 2mm clearance');
 assert.equal(result.autoUnplaced,true);assert.equal(result.autoCanPlace,false);assert.deepEqual(errors,[]);
 console.log('ROOM_GEOMETRY_BROWSER_TESTS_PASSED '+JSON.stringify(result));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
