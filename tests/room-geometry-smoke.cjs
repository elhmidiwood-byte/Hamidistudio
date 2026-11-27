const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle',timeout:60000});
  await page.waitForFunction(()=>typeof window.hwRoom3dState==='function'&&typeof window.hwRoom3dRefresh==='function',{timeout:15000});
  const result=await page.evaluate(async()=>{
    const name=CAT[0][1][0],a=nu(name,TPL[name]),b=nu(name,TPL[name]);
    for(const u of [a,b]){u.w=100;u.h=210;u.d=60;u.q=1}
    S.tab='u';S.u=[a,b];S.sel=0;
    S.room={W:300,L:250,H:260,p:{'0:0':{wall:'back',x:0,z:0}},door:{wall:'back',width:90,height:210,offset:0}};
    rmSel='0:0';rmInit();
    const doorOpening=rmCanPlace('0:0','back',0,0,0);
    const wallBounds=rmCanPlace('0:0','back',250,0,0);
    const ceilingBounds=rmCanPlace('0:0','back',100,60,0);
    const cornerCollision=rmCanPlace('1:0','left',0,0,0);
    const clearWall=rmCanPlace('1:0','right',120,0,0);
    const swingBlocked=rmDoorBlocks('floor',0,0,120,180,true);
    // Keep one valid cabinet to audit actual Three.js geometry.
    S.u=[a];S.sel=0;S.room={W:300,L:250,H:260,p:{'0:0':{wall:'back',x:100,z:0}}};
    rmSel='0:0';rmInit();rmMountEmptyRoomWorkspace();window.hwRoom3dRefresh();
    await new Promise(resolve=>setTimeout(resolve,1200));
    const geometry=window.hwRoom3dAudit?.()||[];
    const geometryAudit=geometry.map(x=>({key:x.key,withinRoom:x.withinRoom,minY:x.minY,wallClearance:x.wallClearance,wall:x.wall}));
    // An oversized item must remain explicitly unplaced, not be forced outside the room.
    const oversized=nu(name,TPL[name]);oversized.w=320;oversized.h=210;oversized.d=60;oversized.q=1;
    S.u=[oversized];S.sel=0;S.room={W:150,L:150,H:220,p:{},door:{wall:'back',width:90,height:210,offset:0}};
    const oldAlert=window.alert;window.alert=()=>{};rmAutoBtn();window.alert=oldAlert;
    const placement=S.room.p['0:0'];
    return {doorOpening,wallBounds,ceilingBounds,cornerCollision,clearWall,swingBlocked,geometryAudit,
      autoUnplaced:!!placement?.overlap,autoCanPlace:placement&&!placement.overlap?rmCanPlace('0:0',placement.wall,placement.x,placement.z,0):false};
  });
  assert.equal(result.doorOpening,false,'Door opening must reject wall-mounted units');
  assert.equal(result.wallBounds,false,'Unit must not exceed wall width');
  assert.equal(result.ceilingBounds,false,'Unit must not exceed room height');
  assert.equal(result.cornerCollision,false,'Perpendicular wall units must not collide at the corner');
  assert.equal(result.clearWall,true,'A non-overlapping unit on another wall must remain placeable');
  assert.equal(result.swingBlocked,true,'Door swing area must be reserved');
  assert.ok(result.geometryAudit.length,'Three.js room geometry must be rendered and auditable');
  assert.ok(result.geometryAudit.every(x=>x.withinRoom),'Actual rendered meshes must remain inside all room bounds: '+JSON.stringify(result.geometryAudit));
  assert.ok(result.geometryAudit.every(x=>Math.abs(x.minY)<.0001),'Wall units must start at the requested floor height');
  assert.ok(result.geometryAudit.every(x=>Math.abs(x.wallClearance-.002)<.0002),'Wall units must retain 2 mm clearance from the wall');
  assert.equal(result.autoUnplaced,true,'Oversized unit must be explicitly marked unplaced');
  assert.equal(result.autoCanPlace,false,'Auto placement must never store an invalid position');
  assert.deepEqual(errors,[],'Browser runtime must not report uncaught errors');
  console.log('ROOM_GEOMETRY_BROWSER_TESTS_PASSED '+JSON.stringify(result));
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
