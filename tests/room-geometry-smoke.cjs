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
    S.room={W:300,L:250,H:260,p:{'0:0':{wall:'back',x:5,z:0}},openings:[{type:'door',wall:'back',width:90,height:210,along:5}]};
    rmSel='0:0';rmInit();
    const doorOpening=rmCanPlace('0:0','back',5,0,0);
    const wallBounds=rmCanPlace('0:0','back',250,0,0);
    const ceilingBounds=rmCanPlace('0:0','back',100,60,0);
    const cornerCollision=rmCanPlace('1:0','back',50,0,0);
    const clearWall=rmCanPlace('1:0','right',120,0,0);
    const doorOpeningCount=(S.room.openings||[]).length;
    // Door openings must reject furniture overlap consistently on all four walls.
    const doorWallAudit={};
    for(const wall of ['back','front','left','right']){
      const length=(wall==='back'||wall==='front')?300:250;
      const along=30,width=90,local=(wall==='front'||wall==='left')?length-along-width:along;
      const farLocal=local>length/2?10:length-110;
      const doorRoom={W:300,L:250,H:260,p:{},openings:[{type:'door',wall,width,height:210,along}]};
      S.u=[a];S.sel=0;S.room=doorRoom;rmInit();
      const normalized=window.hwNormalizeRoomOpening?.(doorRoom.openings[0],doorRoom);
      const blocksDoor=rmCanPlace('0:0',wall,local,0,0);
      const allowsClearWall=rmCanPlace('0:0',wall,farLocal,0,0);
      doorWallAudit[wall]={blocksDoor,allowsClearWall,normalized,local,farLocal};
    }

    // Window checks must use the exact normalized opening footprint used by the 3D wall mesh.
    const openingAudit={};
    for(const wall of ['back','front','left','right']){
      const length=(wall==='back'||wall==='front')?600:500;
      const along=80,width=120,local=(wall==='front'||wall==='left')?length-along-width:along;
      const R={W:600,L:500,H:300,openings:[{type:'window',wall,width,height:110,along,sill:90}]};
      const normalized=window.hwNormalizeRoomOpening?.(R.openings[0],R);
      const zeroSill=window.hwNormalizeRoomOpening?.({...R.openings[0],sill:0},R);
      const nullSill=window.hwNormalizeRoomOpening?.({...R.openings[0],sill:null},R);
      const savedRoom=S.room,savedUnits=S.u,savedSelection=S.sel;
      const probe=nu(name,TPL[name]);probe.w=80;probe.h=80;probe.d=50;probe.q=1;S.u=[probe];S.sel=0;
      S.room={...R,p:{},openings:[R.openings[0]]};rmInit();
      const canPlaceAboveSill=rmCanPlace('0:0',wall,local,0,0),canPlaceThroughWindow=rmCanPlace('0:0',wall,local,80,0);
      S.room.openings=[{...R.openings[0],sill:0}];rmInit();
      const canPlaceAtZeroSill=rmCanPlace('0:0',wall,local,0,0);
      S.room=savedRoom;S.u=savedUnits;S.sel=savedSelection;rmInit();
      openingAudit[wall]={aboveSill:rmOpeningBlocks(wall,local,0,80,80,R),throughWindow:rmOpeningBlocks(wall,local,80,80,80,R),atSillZero:rmOpeningBlocks(wall,local,0,80,80,{...R,openings:[{...R.openings[0],sill:0}]}),canPlaceAboveSill,canPlaceThroughWindow,canPlaceAtZeroSill,normalized,zeroSillBottom:zeroSill?.bottom,nullSillBottom:nullSill?.bottom};
    }

    // Exhaustively test every 1 cm position on all four walls and on the floor.
    // Room coordinates are centimetres; use a controlled 20x20x10 cm model.
    const originalGetDesignModel=window.hwGetDesignModel;
    window.hwGetDesignModel=unit=>({physical:{width:20,height:unit?.ty==='bed'?10:20,depth:unit?.ty==='bed'?20:10}});
    const oneCmWallSweep={tested:0,invalid:[],wallCounts:{}};
    const sweepUnit=nu(name,TPL[name]);sweepUnit.w=20;sweepUnit.h=20;sweepUnit.d=10;sweepUnit.q=1;
    for(const wall of ['back','front','left','right']){
      S.u=[sweepUnit];S.sel=0;S.room={W:120,L:100,H:200,p:{},openings:[],hwOpeningsInitialized:true};rmSel='0:0';rmInit();
      const maxAlong=(wall==='back'||wall==='front')?100:80,edge=0,maxHeight=180;
      let accepted=0;
      // Sweep every legal 1 cm position, including both wall ends; actual unit overlap is checked separately.
      for(let along=edge;along<=maxAlong-edge;along++)for(let height=0;height<=maxHeight;height++){
        const allowed=rmCanPlace('0:0',wall,along,height,0);oneCmWallSweep.tested++;
        if(allowed)accepted++;else if(oneCmWallSweep.invalid.length<20)oneCmWallSweep.invalid.push({wall,along,height});
      }
      oneCmWallSweep.wallCounts[wall]={accepted,expected:(maxAlong-2*edge+1)*(maxHeight+1)};
    }
    const lowHeightPreservation=[];
    for(let height=0;height<=10;height++){
      S.u=[sweepUnit];S.sel=0;S.room={W:120,L:100,H:200,p:{'0:0':{wall:'back',x:0,z:height}},openings:[],hwOpeningsInitialized:true};rmSel='0:0';rmInit();
      window.hwRoom3dMove('0:0','back',0,height,0);
      lowHeightPreservation.push({requested:height,stored:S.room.p['0:0']?.z});
    }
    const bedEntryForSweep=Object.entries(TPL).find(([,template])=>template?.ty==='bed');
    const oneCmFloorSweep={tested:0,accepted:0,invalid:[]};
    if(bedEntryForSweep){
      const bed=nu(bedEntryForSweep[0],bedEntryForSweep[1]);bed.q=1;S.u=[bed];S.sel=0;
      S.room={W:120,L:100,H:200,p:{},openings:[],hwOpeningsInitialized:true};rmSel='0:0';rmInit();
      for(let x=0;x<=100;x++)for(let z=0;z<=80;z++){
        const allowed=rmCanPlace('0:0','floor',x,z,0);oneCmFloorSweep.tested++;
        if(allowed)oneCmFloorSweep.accepted++;else if(oneCmFloorSweep.invalid.length<20)oneCmFloorSweep.invalid.push({x,z});
      }
    }
    // Sweep floor placement at 1 mm intervals along both axes at three cross-axis anchors.
    // This covers the full legal X and Z spans without an impractical 2D 1 mm Cartesian grid.
    const floorOneMmSweep={tested:0,invalid:[],commits:[],axes:{x:0,z:0}};
    if(bedEntryForSweep){
      const bed=nu(bedEntryForSweep[0],bedEntryForSweep[1]);bed.q=1;S.u=[bed];S.sel=0;
      S.room={W:120,L:100,H:200,p:{'0:0':{wall:'floor',x:0,z:0,rot:0}},openings:[],hwOpeningsInitialized:true};rmSel='0:0';rmInit();
      const xAnchors=[0,30,60],zAnchors=[0,40,80];
      for(const z of zAnchors){
        let committed=0;
        for(let step=0;step<=1000;step++){
          const x=step/10,allowed=rmCanPlace('0:0','floor',x,z,0);
          floorOneMmSweep.tested++;
          if(!allowed){if(floorOneMmSweep.invalid.length<30)floorOneMmSweep.invalid.push({axis:'x',x,z});continue;}
          if(step%100===0||step===1000){
            window.hwRoom3dMove('0:0','floor',x,z,0);
            const p=S.room.p['0:0'];
            if(p?.wall!=='floor'||Math.abs(p.x-x)>.0001||Math.abs(p.z-z)>.0001)floorOneMmSweep.commits.push({axis:'x',x,z,stored:p&&{wall:p.wall,x:p.x,z:p.z}});
            committed++;
          }
        }
        floorOneMmSweep.axes.x+=1001;
      }
      for(const x of xAnchors){
        for(let step=0;step<=800;step++){
          const z=step/10,allowed=rmCanPlace('0:0','floor',x,z,0);
          floorOneMmSweep.tested++;
          if(!allowed){if(floorOneMmSweep.invalid.length<30)floorOneMmSweep.invalid.push({axis:'z',x,z});continue;}
          if(step%100===0||step===800){
            window.hwRoom3dMove('0:0','floor',x,z,0);
            const p=S.room.p['0:0'];
            if(p?.wall!=='floor'||Math.abs(p.x-x)>.0001||Math.abs(p.z-z)>.0001)floorOneMmSweep.commits.push({axis:'z',x,z,stored:p&&{wall:p.wall,x:p.x,z:p.z}});
          }
        }
        floorOneMmSweep.axes.z+=801;
      }
      // Both axes must reject a point 1 mm beyond the legal far edge.
      floorOneMmSweep.rejectsXOverrun=!rmCanPlace('0:0','floor',100.1,40,0);
      floorOneMmSweep.rejectsZOverrun=!rmCanPlace('0:0','floor',30,80.1,0);
    }
    // A 1 mm gap (0.1 cm) from door/window edges is accepted; 0.9 mm is rejected.
    const openingClearance1mm={};
    for(const type of ['door','window'])for(const wall of ['back','front','left','right']){
      const opening={type,wall,width:type==='door'?80:100,height:type==='door'?210:100,along:100,sill:type==='window'?90:0};
      const room={W:300,L:250,H:260,p:{},openings:[opening],hwOpeningsInitialized:true};
      S.u=[sweepUnit];S.sel=0;S.room=room;rmSel='0:0';rmInit();
      const normalized=window.hwNormalizeRoomOpening?.(room.openings[0],room);
      const local=normalized?.local??100,y=type==='window'?100:0;
      const leftAt1mm=local-20-.1,leftAt09mm=local-20-.09;
      const rightAt1mm=local+normalized.width+.1,rightAt09mm=local+normalized.width+.09;
      openingClearance1mm[type+':'+wall]={
        leftExact1mm:rmCanPlace('0:0',wall,leftAt1mm,y,0),
        leftInside1mm:rmCanPlace('0:0',wall,leftAt09mm,y,0),
        rightExact1mm:rmCanPlace('0:0',wall,rightAt1mm,y,0),
        rightInside1mm:rmCanPlace('0:0',wall,rightAt09mm,y,0)
      };
    }
    window.hwGetDesignModel=originalGetDesignModel;
    // Keep one valid cabinet to audit actual Three.js geometry.
    S.u=[a];S.sel=0;S.room={W:300,L:250,H:260,p:{'0:0':{wall:'back',x:100,z:0}},openings:[],hwOpeningsInitialized:true};
    rmSel='0:0';rmInit();S.room.view=true;window.hwRoom3dRefresh();
    await new Promise(resolve=>setTimeout(resolve,1200));
    const geometry=window.hwRoom3dAudit?.()||[];
    const geometryAudit=geometry.map(x=>({key:x.key,withinRoom:x.withinRoom,minY:x.minY,wallClearance:x.wallClearance,wall:x.wall}));
    const wallPhysicalAudit=[];
    for(const wall of ['back','front','left','right']){
      window.hwRoom3dMove('0:0',wall,100,0);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const audit=window.hwRoom3dAudit?.().find(x=>x.key==='0:0');
      wallPhysicalAudit.push(audit?{wall,actualWall:audit.wall,withinRoom:audit.withinRoom,minY:audit.minY,requestedY:audit.requestedY,wallClearance:audit.wallClearance,alongOffset:audit.alongOffset,sideBaseY:audit.sideBaseY||[]}:{wall,error:'missing rendered unit'});
    }
    // Sweep a 3x3 grid on every wall at three vertical levels; every
    // accepted position must render at the requested coordinate without
    // floating, wall penetration, or room-boundary escape.
    const placementGridAudit=[];
    for(const wall of ['back','front','left','right']){
      const alongValues=[60,250,440],heightValues=[0,80,190];
      for(const along of alongValues)for(const height of heightValues){
        const unit=nu(name,TPL[name]);unit.w=100;unit.h=210;unit.d=60;unit.q=1;
        S.u=[unit];S.sel=0;S.room={W:600,L:600,H:400,p:{},openings:[],hwOpeningsInitialized:true,view:true};rmSel='0:0';rmInit();window.hwRoom3dRefresh();await new Promise(resolve=>setTimeout(resolve,120));
        const allowed=rmCanPlace('0:0',wall,along,height,0);
        if(!allowed){placementGridAudit.push({wall,along,height,allowed:false});continue;}
        window.hwRoom3dMove('0:0',wall,along,height,0);
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const audit=window.hwRoom3dAudit?.().find(x=>x.key==='0:0');
        placementGridAudit.push(audit?{wall,along,height,allowed:true,actualWall:audit.wall,withinRoom:audit.withinRoom,minY:audit.minY,requestedY:audit.requestedY,wallClearance:audit.wallClearance,alongOffset:audit.alongOffset}:{wall,along,height,allowed:true,error:'missing rendered unit'});
      }
    }
    // Real Three.js meshes must be placeable flush to either end of every wall.
    const wallEdgeMeshAudit=[];
    for(const wall of ['back','front','left','right'])for(const along of [0,500]){
      const unit=nu(name,TPL[name]);unit.w=100;unit.h=210;unit.d=60;unit.q=1;
      S.u=[unit];S.sel=0;S.room={W:600,L:600,H:400,p:{},openings:[],hwOpeningsInitialized:true,view:true};rmSel='0:0';rmInit();
      window.hwRoom3dRefresh();await new Promise(resolve=>setTimeout(resolve,80));
      const allowed=rmCanPlace('0:0',wall,along,0,0);
      if(allowed)window.hwRoom3dMove('0:0',wall,along,0,0);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const audit=window.hwRoom3dAudit?.().find(x=>x.key==='0:0');
      wallEdgeMeshAudit.push(audit?{wall,along,allowed,actualWall:audit.wall,withinRoom:audit.withinRoom,minY:audit.minY,alongOffset:audit.alongOffset,wallClearance:audit.wallClearance}:{wall,along,allowed,error:'missing rendered unit'});
    }
    // Sweep a floor grid for a bed at all quarter-turn rotations. The
    // rendered footprint must stay inside the room and rest on y=0.
    const floorGridAudit=[];
    const bedGridEntry=Object.entries(TPL).find(([,template])=>template?.ty==='bed');
    if(bedGridEntry){
      for(const x of [60,250,440])for(const z of [60,250,440])for(const rot of [0,90,180,270]){
        const bed=nu(bedGridEntry[0],bedGridEntry[1]);bed.q=1;S.u=[bed];S.sel=0;
        S.room={W:600,L:600,H:400,p:{'0:0':{wall:'floor',x,z,rot}},openings:[],hwOpeningsInitialized:true};rmSel='0:0';rmInit();S.room.view=true;
        window.hwRoom3dRefresh();await new Promise(resolve=>setTimeout(resolve,80));
        const audit=window.hwRoom3dAudit?.().find(x=>x.key==='0:0');
        floorGridAudit.push(audit?{x,z,rot,floor:audit.floor,withinRoom:audit.withinRoom,minY:audit.minY,floorOffset:audit.floorOffset}:{x,z,rot,error:'missing rendered bed'});
      }
    }
    // Placement, collision and rendering must use the same canonical dimensions as the design model.
    const physicalDimensionAudit=[];
    for(const [templateName,template] of Object.entries(TPL)){
      if(!template||template.ty==='door')continue;
      const unit=nu(templateName,template);unit.q=1;S.u=[unit];S.sel=0;
      S.room={W:600,L:600,H:400,p:{}};rmSel='0:0';rmInit();
      const item=rmI()[0],model=window.hwGetDesignModel(unit),bed=unit.ty==='bed',dims=model.physical||model.dimensions,placed=rmDim(item);
      const expected={w:dims.width,h:bed?dims.depth:Math.max(dims.height,+unit.h||80),d:bed?dims.height:Math.max(dims.depth,+FD(unit)||55)};
      if(['w','h','d'].some(k=>Math.abs(placed[k]-expected[k])>.001))physicalDimensionAudit.push({templateName,placed,expected});
    }
    // A real bed mesh must sit on the floor plane after rotation and scene refresh.
    const bedEntry=Object.entries(TPL).find(([,template])=>template?.ty==='bed');
    let floorGeometryAudit=[];
    if(bedEntry){
      const bed=nu(bedEntry[0],bedEntry[1]);bed.q=1;S.u=[bed];S.sel=0;
      S.room={W:500,L:500,H:320,p:{'0:0':{wall:'floor',x:30,z:40,rot:90}}};rmSel='0:0';rmInit();S.room.view=true;
      window.hwRoom3dRefresh();await new Promise(resolve=>setTimeout(resolve,900));
      window.hwRoom3dMove('0:0','floor',9999,9999,90);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      floorGeometryAudit=window.hwRoom3dAudit?.()||[];
    }
    // An oversized item must remain explicitly unplaced, not be forced outside the room.
    const oversized=nu(name,TPL[name]);oversized.w=320;oversized.h=210;oversized.d=60;oversized.q=1;
    S.u=[oversized];S.sel=0;S.room={W:150,L:150,H:220,p:{},openings:[{type:'door',wall:'back',width:90,height:210,along:0}]};
    const oldAlert=window.alert;window.alert=()=>{};rmAutoBtn();window.alert=oldAlert;
    const placement=S.room.p['0:0'];
    return {doorOpening,wallBounds,ceilingBounds,cornerCollision,clearWall,doorOpeningCount,doorWallAudit,openingAudit,oneCmWallSweep,oneCmFloorSweep,floorOneMmSweep,openingClearance1mm,lowHeightPreservation,geometryAudit,wallPhysicalAudit,placementGridAudit,wallEdgeMeshAudit,floorGridAudit,physicalDimensionAudit,floorGeometryAudit,
      autoUnplaced:!!placement?.overlap,autoCanPlace:placement&&!placement.overlap?rmCanPlace('0:0',placement.wall,placement.x,placement.z,0):false};
  });
  assert.equal(result.doorOpening,false,'Door opening must reject wall-mounted units');
  assert.equal(result.wallBounds,false,'Unit must not exceed wall width');
  assert.equal(result.ceilingBounds,false,'Unit must not exceed room height');
  assert.equal(result.cornerCollision,false,'Perpendicular wall units must not collide at the corner');
  assert.equal(result.clearWall,true,'A non-overlapping unit on another wall must remain placeable');
  assert.equal(result.doorOpeningCount,1,'Room door opening must remain part of the room geometry');
  assert.ok(result.doorWallAudit&&Object.keys(result.doorWallAudit).length===4&&Object.values(result.doorWallAudit).every(v=>v.blocksDoor===false&&v.allowsClearWall===true&&v.normalized?.type==='door'),'Door openings must block overlapping furniture and allow clear wall placement on all four walls: '+JSON.stringify(result.doorWallAudit));
  assert.ok(Object.values(result.openingAudit).every(v=>v.aboveSill===false&&v.throughWindow===true&&v.atSillZero===true&&v.canPlaceAboveSill===true&&v.canPlaceThroughWindow===false&&v.canPlaceAtZeroSill===false),'Furniture placement must reject window overlap and allow clear wall space on all four walls, including zero-height sills: '+JSON.stringify(result.openingAudit));
  assert.ok(Object.values(result.openingAudit).every(v=>v.normalized&&v.normalized.width===120&&v.normalized.height===110&&v.zeroSillBottom===0&&v.nullSillBottom===90),'3D wall openings and collision checks must share the same dimensions, including explicit zero sill and null defaults: '+JSON.stringify(result.openingAudit));
  assert.ok(result.openingAudit&&Object.keys(result.openingAudit).length===4,'Window collision audit must cover all four walls');

  assert.equal(result.oneCmWallSweep.tested,65884,'Every legal 1 cm wall position including both wall ends must be tested');
  assert.deepEqual(result.oneCmWallSweep.invalid,[],'Every legal 1 cm wall position, including floor/ceiling and wall edges, must be accepted: '+JSON.stringify(result.oneCmWallSweep));
  assert.deepEqual(result.lowHeightPreservation,Array.from({length:11},(_,requested)=>({requested,stored:requested})),'The room initializer and move handler must preserve each 1 cm height from the floor, including 1–7 cm: '+JSON.stringify(result.lowHeightPreservation));
  assert.equal(result.oneCmFloorSweep.tested,8181,'Every legal 1 cm floor position must be tested');
  assert.equal(result.oneCmFloorSweep.accepted,8181,'Every legal 1 cm floor position must be accepted: '+JSON.stringify(result.oneCmFloorSweep));
  assert.equal(result.floorOneMmSweep.tested,5406,'Floor placement must be swept at every 1 mm along both axes at three cross-axis anchors');
  assert.deepEqual(result.floorOneMmSweep.invalid,[],'Every legal 1 mm floor anchor must be accepted: '+JSON.stringify(result.floorOneMmSweep));
  assert.deepEqual(result.floorOneMmSweep.commits,[],'Real floor move commits must preserve exact 1 mm coordinates without snapping or reverting: '+JSON.stringify(result.floorOneMmSweep.commits));
  assert.deepEqual(result.floorOneMmSweep.axes,{x:3003,z:2403},'Floor 1 mm sweep must cover all three anchor lines on each axis');
  assert.equal(result.floorOneMmSweep.rejectsXOverrun,true,'Floor placement must reject an X coordinate 1 mm beyond the legal edge');
  assert.equal(result.floorOneMmSweep.rejectsZOverrun,true,'Floor placement must reject a Z coordinate 1 mm beyond the legal edge');
  assert.ok(Object.values(result.openingClearance1mm).length===8&&Object.values(result.openingClearance1mm).every(v=>v.leftExact1mm&&v.rightExact1mm&&!v.leftInside1mm&&!v.rightInside1mm),'All four walls must accept exactly 1 mm clearance and reject less than 1 mm beside doors and windows: '+JSON.stringify(result.openingClearance1mm));
  assert.ok(result.geometryAudit.length,'Three.js room geometry must be rendered and auditable');
  assert.ok(result.geometryAudit.every(x=>x.withinRoom),'Actual rendered meshes must remain inside all room bounds: '+JSON.stringify(result.geometryAudit));
  assert.ok(result.geometryAudit.every(x=>Math.abs(x.minY)<.0001),'Wall units must start at the requested floor height');
  assert.ok(result.geometryAudit.every(x=>Math.abs(x.wallClearance-.002)<.0002),'Wall units must retain 2 mm clearance from the wall');
  assert.ok(result.wallPhysicalAudit.length===4&&result.wallPhysicalAudit.every(x=>x.actualWall===x.wall&&x.withinRoom&&Math.abs(x.minY)<.0001&&Math.abs(x.wallClearance-.002)<.0002&&Math.abs(x.alongOffset)<.0002&&x.sideBaseY.length>=2&&Math.max(...x.sideBaseY.map(v=>v.minY))-Math.min(...x.sideBaseY.map(v=>v.minY))<.0001),'Rendered furniture must sit on the floor, both side panels must share one level base, stay at their requested position, and keep a 2 mm wall gap on all four walls: '+JSON.stringify(result.wallPhysicalAudit));
  assert.equal(result.wallEdgeMeshAudit.length,8,'Both physical ends of all four walls must be exercised');
  assert.ok(result.wallEdgeMeshAudit.every(x=>x.allowed&&x.actualWall===x.wall&&x.withinRoom&&Math.abs(x.minY)<.0001&&Math.abs(x.alongOffset)<.0002&&Math.abs(x.wallClearance-.002)<.0002),'Rendered units must reach both wall ends without an arbitrary margin, remain in bounds, touch the floor, and preserve the 2 mm wall gap: '+JSON.stringify(result.wallEdgeMeshAudit));
  assert.equal(result.placementGridAudit.length,36,'All 36 wall-grid placements must be exercised');
  assert.ok(result.placementGridAudit.every(x=>x.allowed&&x.actualWall===x.wall&&x.withinRoom&&Math.abs(x.minY-(x.requestedY||0))<.0001&&Math.abs(x.wallClearance-.002)<.0002&&Math.abs(x.alongOffset)<.0002),'Every wall-grid position must render on the selected wall at its requested height, remain in bounds, and keep the 2 mm wall gap: '+JSON.stringify(result.placementGridAudit));
  assert.equal(result.floorGridAudit.length,36,'All 36 floor-grid/rotation placements must be exercised');
  assert.ok(result.floorGridAudit.every(x=>x.floor&&x.withinRoom&&Math.abs(x.minY)<.0001&&Math.abs(x.floorOffset?.x||0)<.0002&&Math.abs(x.floorOffset?.z||0)<.0002),'Every floor-grid position and quarter-turn rotation must remain inside the room and touch the floor: '+JSON.stringify(result.floorGridAudit));
  assert.deepEqual(result.physicalDimensionAudit,[],'Room placement dimensions must match the canonical design model for every furniture template');
  assert.ok(result.floorGeometryAudit.length&&result.floorGeometryAudit.every(x=>x.floor&&x.withinRoom&&Math.abs(x.minY)<.0001&&Math.abs(x.floorOffset?.x||0)<.0002&&Math.abs(x.floorOffset?.z||0)<.0002),'A rendered bed must physically touch the floor and match its requested footprint after rotation: '+JSON.stringify(result.floorGeometryAudit));
  assert.equal(result.autoUnplaced,true,'Oversized unit must be explicitly marked unplaced');
  assert.equal(result.autoCanPlace,false,'Auto placement must never store an invalid position');
  assert.deepEqual(errors,[],'Browser runtime must not report uncaught errors');
  // A damaged/null project entry must never discard neighboring valid units.
  const mixedData=await page.evaluate(()=>{
    const name=CAT[0][1][0],validA=nu(name,TPL[name]),validB=nu(name,TPL[name]);
    for(const u of [validA,validB]){u.w=90;u.h=180;u.d=55;u.q=1}
    const partial={...validA,w:0,h:0};delete partial.d;
    S.tab='u';S.u=[validA,null,partial,undefined,validB];S.sel=0;
    S.room={W:320,L:260,H:250,p:{}};rmSel='0:0';
    const items=rmInit();
    const state=window.hwRoom3dState();
    return {keys:items.map(x=>x.key),stateKeys:state.items.map(x=>x.key),dimensions:items.map(x=>{const d=rmDim(x);return {w:d.w,h:d.h,d:d.d}})};
  });
  assert.deepEqual(mixedData.keys,['0:0','2:0','4:0'],'Null and undefined entries must be skipped without shifting valid unit identities');
  assert.deepEqual(mixedData.stateKeys,['0:0','2:0','4:0'],'Room 3D state must preserve all usable units in a mixed project');
  assert.ok(mixedData.dimensions.every(d=>Number.isFinite(d.w)&&Number.isFinite(d.h)&&Number.isFinite(d.d)&&d.w>0&&d.h>0&&d.d>0),'Partial dimensions must receive safe positive fallbacks: '+JSON.stringify(mixedData));
  assert.deepEqual(errors,[],'Mixed null/partial project data must not create browser runtime errors');
  console.log('ROOM_GEOMETRY_BROWSER_TESTS_PASSED '+JSON.stringify({geometry:result,mixedData}));
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
