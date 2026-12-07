const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle',timeout:60000});
  await page.waitForFunction(()=>typeof window.hwRoom3dMove==='function'&&typeof window.hwRoomWizardShape==='function',{timeout:20000});
  const audit=await page.evaluate(async()=>{
    S.tab='u';S.u=[];S.sel=0;
    S.room={W:500,L:400,H:300,p:{},openings:[],hwOpeningsInitialized:true,view:true};
    const missing=CAT.flatMap(([category,names])=>names.filter(name=>!TPL[name]).map(name=>({category,name})));
    const allNames=CAT.flatMap(([,names])=>names);
    const duplicateCatalogNames=allNames.filter((name,index)=>allNames.indexOf(name)!==index);
    const requiredApplianceTypes=['oven','fridge','dish','micro','wash'];
    const availableApplianceTypes=[...new Set(Object.values(TPL).filter(u=>u.ap).map(u=>u.ap))];
    const body=S.mats.find(m=>m.k==='b'),door=S.mats.find(m=>m.k==='b'&&m.id!==body?.id);
    if(!body||!door)throw new Error('At least two body-grade materials are required for the door-material test');
    window.hwRoomWizardShape('دولاب ضلفتين');
    window.hwRoomWizardOption('bm',String(body.id));
    window.hwRoomWizardOption('fm',String(door.id));
    const draftDoorMaterial=S.room.draft.data.fm;
    window.rmSaveDraft();
    const unit=S.u[0],cutParts=gen(unit,0),doorPart=cutParts.find(p=>p.n==='ضلفة'),bodyPart=cutParts.find(p=>p.n==='جنب');
    const cutMaterial={door:doorPart?.mid,body:bodyPart?.mid};
    S.room.p={'0:0':{wall:'back',x:10,z:0}};
    rmSel='0:0';rmInit();
    window.hwRoom3dMove('0:0','back',47.35,12.65,0);
    const placement={x:S.room.p['0:0'].x,z:S.room.p['0:0'].z};
    // Exhaustively exercise every whole-centimetre horizontal anchor on all four walls.
    const savedUnit=S.u[0],savedPlacement={...S.room.p['0:0']},savedView=S.room.view;
    S.room.openings=[];S.room.hwOpeningsInitialized=true;S.room.view=false;
    const scanState=window.hwRoom3dState(),scanItem=scanState.items.find(x=>x.key==='0:0');
    const wallGridAudit={tested:0,accepted:0,rejected:0,moveMismatches:[],walls:{}};
    for(const wall of ['back','front','left','right']){
      const length=(wall==='back'||wall==='front')?S.room.W:S.room.L;
      const width=scanItem.layoutW,edge=Math.min(5,Math.max(0,(length-width)/2)),max=length-width-edge;
      let accepted=0,rejected=0;
      for(let cm=0;cm<=length;cm++){
        const expected=cm>=edge-.001&&cm<=max+.001;
        const actual=window.hwRoom3dCanPlace('0:0',wall,cm,0,0);
        wallGridAudit.tested++;
        if(actual)wallGridAudit.accepted++;else wallGridAudit.rejected++;
        if(actual!==expected)wallGridAudit.moveMismatches.push({wall,cm,expected,actual});
        if(expected){
          accepted++;
          window.hwRoom3dMove('0:0',wall,cm,0,0);
          const p=S.room.p['0:0'];
          if(p.wall!==wall||Math.abs(p.x-cm)>.0001)wallGridAudit.moveMismatches.push({wall,cm,committedWall:p.wall,committedX:p.x});
        }else rejected++;
      }
      wallGridAudit.walls[wall]={length,width,edge,max,accepted,rejected};
    }
    const backLength=S.room.W,rotatedWidth=scanItem.layoutH,rotatedHeight=scanItem.layoutW,rotEdge=Math.min(5,Math.max(0,(backLength-rotatedWidth)/2)),rotMax=backLength-rotatedWidth-rotEdge,rotTop=S.room.H-rotatedHeight;
    const rotationBoundsAudit={
      quarterTurnFits:window.hwRoom3dCanPlace('0:0','back',rotMax,0,90),
      quarterTurnOverrunRejected:!window.hwRoom3dCanPlace('0:0','back',rotMax+1,0,90),
      quarterTurnTopFits:window.hwRoom3dCanPlace('0:0','back',40,rotTop,90),
      quarterTurnTopOverrunRejected:!window.hwRoom3dCanPlace('0:0','back',40,rotTop+1,90)
    };
    // Commit the maximum horizontal anchor and the maximum vertical anchor independently.
    // This isolates the two boundary constraints while still exercising a real 90-degree move.
    S.room.p['0:0']={wall:'back',x:0,z:0,rot:0};rmInit();
    window.hwRoom3dMove('0:0','back',rotMax,0,90);
    const rotationMoveAudit={wall:S.room.p['0:0'].wall,x:S.room.p['0:0'].x,z:S.room.p['0:0'].z,rotation:S.room.p['0:0'].rot};
    S.room.p['0:0']={wall:'back',x:0,z:0,rot:0};rmInit();
    window.hwRoom3dMove('0:0','back',40,rotTop,90);
    const rotationTopMoveAudit={wall:S.room.p['0:0'].wall,x:S.room.p['0:0'].x,z:S.room.p['0:0'].z,rotation:S.room.p['0:0'].rot};
    S.room.openings=[{type:'window',wall:'back',width:120,height:110,along:100,sill:90}];
    const windowCollisionAudit=window.hwRoom3dCanPlace('0:0','back',110,100,0)===false;
    S.room.openings=[{type:'door',wall:'right',width:90,height:210,along:40,sill:0}];
    const doorCollisionAudit=window.hwRoom3dCanPlace('0:0','right',45,0,0)===false;

    // Verify 1 mm clearances around all usable window edges and the door's
    // left/right/top edges. A 0.5 mm overlap must be rejected on each edge.
    const savedEdgeUnits=S.u,savedEdgeSelection=S.sel,savedEdgeRoom=JSON.parse(JSON.stringify(S.room));
    const edgeUnit=nu('وحدة أرضية ضلفتين',TPL['وحدة أرضية ضلفتين']);
    edgeUnit.w=60;edgeUnit.h=80;edgeUnit.d=55;edgeUnit.q=1;
    const auditOpeningEdges=(opening,wall,clearances,overlaps)=>{
      S.u=[edgeUnit];S.sel=0;S.room={W:400,L:400,H:400,p:{'0:0':{wall,x:0,z:0}},openings:[opening],hwOpeningsInitialized:true};rmSel='0:0';rmInit();
      return {clearances:clearances.map(v=>({edge:v.edge,x:v.x,z:v.z,allowed:window.hwRoom3dCanPlace('0:0',wall,v.x,v.z,0)})),
        overlaps:overlaps.map(v=>({edge:v.edge,x:v.x,z:v.z,rejected:!window.hwRoom3dCanPlace('0:0',wall,v.x,v.z,0)}))};
    };
    const windowOpeningEdgePrecisionAudit=auditOpeningEdges(
      {type:'window',wall:'back',width:120,height:110,along:100,sill:90},'back',
      [{edge:'left',x:39.9,z:100},{edge:'right',x:220.1,z:100},{edge:'below',x:150,z:9.9},{edge:'above',x:150,z:200.1}],
      [{edge:'left',x:40.05,z:100},{edge:'right',x:219.95,z:100},{edge:'below',x:150,z:10.05},{edge:'above',x:150,z:199.95}]
    );
    // A real move must retain the fractional-centimetre (1 mm) clearance.
    S.room={W:400,L:400,H:400,p:{'0:0':{wall:'back',x:0,z:0}},openings:[{type:'window',wall:'back',width:120,height:110,along:100,sill:90}],hwOpeningsInitialized:true};rmInit();
    window.hwRoom3dMove('0:0','back',220.1,100,0);
    windowOpeningEdgePrecisionAudit.committed=!!S.room.p['0:0']&&Math.abs(S.room.p['0:0'].x-220.1)<.0001&&Math.abs(S.room.p['0:0'].z-100)<.0001;
    const doorOpeningEdgePrecisionAudit=auditOpeningEdges(
      {type:'door',wall:'right',width:90,height:210,along:100,sill:0},'right',
      [{edge:'left',x:39.9,z:0},{edge:'right',x:190.1,z:0},{edge:'top',x:150,z:210.1}],
      [{edge:'left',x:40.05,z:0},{edge:'right',x:189.95,z:0},{edge:'top',x:150,z:209.95}]
    );
    S.u=savedEdgeUnits;S.sel=savedEdgeSelection;S.room=savedEdgeRoom;rmInit();
    S.room.openings=[];
    S.u.push(nu('دولاب ضلفتين',TPL['دولاب ضلفتين']));
    const gapBase=5+scanItem.layoutW;S.room.p={'0:0':{wall:'back',x:5,z:0},'1:0':{wall:'back',x:gapBase+2,z:0}};
    rmInit();
    const unitCollisionAudit={
      oneCmGapRejected:window.hwRoom3dCanPlace('1:0','back',gapBase+1,0,0)===false,
      exactTwoCmGapAllowed:window.hwRoom3dCanPlace('1:0','back',gapBase+2,0,0)===true
    };
    S.u=[savedUnit];S.sel=0;S.room.p={'0:0':savedPlacement};S.room.openings=[];S.room.view=savedView;rmInit();
    window.hwRoom3dMove('0:0',savedPlacement.wall,savedPlacement.x,savedPlacement.z,savedPlacement.rot||0);
    window.rmEditUnit('0:0');
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const panel=document.querySelector('#pv .hw-room-panel');
    const editHasDoorMaterial=!!panel&&panel.textContent.includes('خامة الضلف ووشوش الأدراج');
    window.hwRoomEditOption('fm',0);
    const resetToSameBody=S.u[0].fm===0;
    window.hwRoomWizardCategory(0);
    const sinkCatalogPreview=!!document.querySelector('.hw-wizard-shape[data-n="وحدة حوض"] .hw-sink-top-preview');
    window.hwRoomWizardClose();
    window.hwRoomWizardShape('وحدة حوض');
    window.hwRoomWizardOption('sinkW','55');
    window.hwRoomWizardOption('sinkD','42');
    const sinkDraft={enabled:S.room.draft.data.sink===true,width:S.room.draft.data.sinkW,depth:S.room.draft.data.sinkD,preview:!!document.querySelector('.hw-sink-top-preview')};
    const sinkParts=gen(TPL['وحدة حوض'],0),sinkModel=window.hwGetDesignModel(TPL['وحدة حوض']),sinkVisual=window.hwUnifiedThumbnailRenderer(TPL['وحدة حوض']).includes('data-hw-sink-visual="true"');
    const sinkCutLogic={fullTop:sinkParts.some(p=>p.n==='سقف/قاعدة'),baseCount:sinkParts.filter(p=>p.n==='قاعدة').length,frontRail:sinkParts.some(p=>p.n==='عارضة أمامية للحوض'),backRail:sinkParts.some(p=>p.n==='عارضة خلفية للحوض'),modelTop:sinkModel.parts.some(p=>p.id==='top'),modelFrontRail:sinkModel.parts.some(p=>p.id==='sink-rail-front'),modelBackRail:sinkModel.parts.some(p=>p.id==='sink-rail-back')};
    const sinkOriginalAlert=window.alert;let sinkBlockedAlert='';window.alert=message=>{sinkBlockedAlert=String(message)};
    const beforeInvalidSinkAdd=S.u.length;window.hwRoomWizardOption('sinkW','200');window.rmSaveDraft();
    const oversizedSinkAddBlocked=S.u.length===beforeInvalidSinkAdd&&sinkBlockedAlert.includes('مقاس الحوض');window.alert=sinkOriginalAlert;
    window.hwRoomWizardClose();
    window.hwRoomWizardShape('وحدة فرن بلت إن');
    const applianceDraft={type:S.room.draft.data.ap,defaultWidth:S.room.draft.data.apw,defaultDepth:S.room.draft.data.apd,checks:apChk(S.room.draft.data)};
    const applianceModel=window.hwGetDesignModel(TPL['وحدة فرن بلت إن']);
    const applianceMesh=applianceModel.parts.some(p=>p.kind==='appliance'&&p.id==='appliance');
    const applianceVisual=window.hwUnifiedThumbnailRenderer(TPL['وحدة فرن بلت إن']).includes('data-hw-appliance-visual="oven"');
    const applianceDoorParts=gen(TPL['وحدة فرن بلت إن'],0).filter(p=>p.n==='ضلفة').length;
    window.hwRoomWizardOption('apw','120');
    const oversizedWarnings=apChk(S.room.draft.data);
    window.hwRoomWizardOption('apd','90');
    const oversizedDepthWarnings=apChk(S.room.draft.data);
    const applianceTemplates=Object.entries(TPL).filter(([,u])=>u.ap).map(([name,u])=>({name,warnings:apChk(u)}));
    const invalidApplianceTemplates=applianceTemplates.filter(x=>x.warnings.length).map(x=>x.name);
    const applianceOriginalAlert=window.alert;let blockedAlert='';window.alert=message=>{blockedAlert=String(message)};
    const beforeInvalidAdd=S.u.length;window.rmSaveDraft();const oversizedAddBlocked=S.u.length===beforeInvalidAdd&&blockedAlert.includes('غير مناسب');window.alert=applianceOriginalAlert;
    window.hwRoomWizardClose();
    let pdfHtml='';window.open=()=>({document:{write:html=>{pdfHtml=String(html)},close(){}},focus(){},print(){}});
    S.tab='s';r();await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const pdfButtonAvailable=!!document.querySelector('#hw-room-pdf-export');window.hwRoomPdfExport();
    const pdfHasRoomPlan=pdfHtml.includes('المسقط الأفقي للغرفة')&&pdfHtml.includes('الحائط الخلفي');
    const pdfHasUnitViews=pdfHtml.includes('الواجهة الأمامية')&&pdfHtml.includes('المنظر الجانبي')&&pdfHtml.includes('المسقط العلوي');
    const pdfExportAvailable=typeof window.hwRoomPdfExport==='function';
    const compactPdf=pdfHtml.includes('.unit-page,.elevation-page{page-break-after:auto');
    const roomToolbar=window.rm3dMarkup().includes('data-room-tools-toggle')&&window.rm3dMarkup().includes('class="hw-room-view-controls" role="group" aria-label="أدوات المعاينة" hidden');
    S.room.openings=[{type:'window',wall:'front',width:120,height:110,along:60,sill:90}];rmInit();
    const windowCollisionBlocked=window.hwRoom3dCanPlace('0:0','front',320,100,0)===false;
    S.tab='u';window.hwSyncFinishPalette();const finishHiddenFromDesign=!document.querySelector('#pv #hw-global-finish');
    S.tab='s';window.hwSyncFinishPalette();const finishInSettings=!!document.querySelector('#m #hw-global-finish');
    S.tab='u';S.u=[nu('وحدة حوض',TPL['وحدة حوض']),nu('وحدة فرن بلت إن',TPL['وحدة فرن بلت إن'])];S.sel=0;S.room={W:500,L:400,H:300,p:{},openings:[],hwOpeningsInitialized:true,view:true};r();await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));window.hwRoom3dRefresh();await new Promise(resolve=>setTimeout(resolve,900));
    const roomVisualAudit=window.hwRoom3dTextureAudit?.()||{};
    // Verify the rendered 3D bounds are anchored to the exact wall centimetre after face-plane rotation.
    S.tab='u';S.u=[nu('دولاب ضلفتين',TPL['دولاب ضلفتين'])];S.sel=0;S.room={W:500,L:400,H:300,p:{'0:0':{wall:'back',x:100,z:50,rot:0}},openings:[],hwOpeningsInitialized:true,view:true};rmSel='0:0';rmInit();r();await new Promise(resolve=>setTimeout(resolve,250));window.hwRoom3dRefresh();await new Promise(resolve=>setTimeout(resolve,900));
    const wallMounting3dAudit=[];
    for(const wall of ['back','front','left','right']){
      for(const rotation of [0,90,180,270]){
        window.hwRoom3dMove('0:0',wall,100,50,rotation);
        await new Promise(resolve=>setTimeout(resolve,120));
        const actual=window.hwRoom3dAudit?.().find(x=>x.key==='0:0');
        wallMounting3dAudit.push({wall,rotation,withinRoom:actual?.withinRoom,wallClearance:actual?.wallClearance,alongOffset:actual?.alongOffset,minY:actual?.minY,requestedY:actual?.requestedY});
      }
    }
    const backStartTab=S.tab;
    window.hwNavigateTab('s');window.hwNavigateTab('c');
    const backFirst=window.__hwHandleBack(),backFirstTab=S.tab;
    const backSecond=window.__hwHandleBack(),backSecondTab=S.tab;
    window.hwNavigateTab(backStartTab);
    const androidBackHistoryAudit={backFirst,backFirstTab,backSecond,backSecondTab};
    // Exercise Android back against the actual room-shape wizard, not a synthetic overlay.
    window.hwNavigateTab('s');window.hwNavigateTab('u');
    window.hwRoomWizardShape('وحدة حوض');
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const wizardBeforeBack=document.querySelector('body>.hw-room-wizard');
    const overlayBackResult=window.__hwHandleBack();
    const wizardClosedByBack=!document.querySelector('body>.hw-room-wizard');
    const pageBackAfterOverlay=window.__hwHandleBack(),pageAfterOverlayBack=S.tab;
    window.hwNavigateTab(backStartTab);
    const androidBackOverlayAudit={wizardOpened:!!wizardBeforeBack,overlayBackResult,wizardClosedByBack,pageBackAfterOverlay,pageAfterOverlayBack};
    const blackHeader=getComputedStyle(document.querySelector('header')).backgroundColor;
    const blackNav=getComputedStyle(document.querySelector('nav')).backgroundColor;
    return {androidBackHistoryAudit,androidBackOverlayAudit,wallMounting3dAudit,wallGridAudit,rotationBoundsAudit,rotationMoveAudit,rotationTopMoveAudit,rotationExpected:{x:rotMax,z:rotTop},windowCollisionAudit,doorCollisionAudit,windowOpeningEdgePrecisionAudit,doorOpeningEdgePrecisionAudit,unitCollisionAudit,missing,allCount:allNames.length,addedShapes:['جزيرة مطبخ','مكتب حرف L','دولاب مرايا 3 ضلف','وحدة تلفزيون معلقة عريضة','كاونتر كاشير بأدراج'].every(n=>!!TPL[n]&&allNames.includes(n)),draftDoorMaterial,bodyMaterial:body.id,doorMaterial:door.id,cutMaterial,placement,editHasDoorMaterial,resetToSameBody,sinkCatalogPreview,sinkDraft,sinkCutLogic,sinkVisual,applianceDraft,oversizedWarnings,oversizedDepthWarnings,invalidApplianceTemplates,duplicateCatalogNames,requiredApplianceTypes,availableApplianceTypes,oversizedAddBlocked,oversizedSinkAddBlocked,applianceMesh,applianceVisual,applianceDoorParts,pdfButtonAvailable,pdfHasRoomPlan,pdfHasUnitViews,pdfExportAvailable,compactPdf,roomToolbar,windowCollisionBlocked,finishHiddenFromDesign,finishInSettings,roomVisualAudit,blackHeader,blackNav};
  });
  assert.deepEqual(audit.androidBackHistoryAudit,{backFirst:'page',backFirstTab:'s',backSecond:'page',backSecondTab:'u'},'Android back must return through the actual previous workspace tabs rather than always jumping to design');
  assert.deepEqual(audit.androidBackOverlayAudit,{wizardOpened:true,overlayBackResult:'overlay',wizardClosedByBack:true,pageBackAfterOverlay:'page',pageAfterOverlayBack:'s'},'Android back must close the real room shape wizard first, then return to the previous page without exiting the app');
  assert.equal(audit.wallMounting3dAudit.length,16,'Rendered wall mounting must be checked on four walls at four face rotations');
  assert.ok(audit.wallMounting3dAudit.every(x=>x.withinRoom===true&&Math.abs(x.wallClearance-.002)<.0005&&Math.abs(x.alongOffset)<.0005&&Math.abs(x.minY-x.requestedY)<.0005),'Every rotated 3D cabinet must stay inside the room, sit 2 mm from its wall, and retain exact centimetre/height anchors: '+JSON.stringify(audit.wallMounting3dAudit));
  assert.equal(audit.wallGridAudit.tested,1804,'Every centimetre across all four room walls must be checked');
  assert.deepEqual(audit.wallGridAudit.moveMismatches,[],'Every valid centimetre must be accepted and committed without rounding or snapping');
  assert.ok(audit.wallGridAudit.accepted>0&&audit.wallGridAudit.rejected>0,'Wall scan must cover both legal and illegal boundary positions');
  assert.deepEqual(audit.rotationMoveAudit,{wall:'back',x:audit.rotationExpected.x,z:0,rotation:90},'The move action must commit the 90-degree wall position at the exact maximum legal horizontal centimetre');
  assert.deepEqual(audit.rotationTopMoveAudit,{wall:'back',x:40,z:audit.rotationExpected.z,rotation:90},'The move action must commit the 90-degree wall position at the exact maximum legal vertical centimetre');
  assert.deepEqual(audit.rotationBoundsAudit,{quarterTurnFits:true,quarterTurnOverrunRejected:true,quarterTurnTopFits:true,quarterTurnTopOverrunRejected:true},'A 90-degree wall rotation must swap its real width/height and respect room edges');
  assert.equal(audit.windowCollisionAudit,true,'Wall units must not intersect a window opening');
  assert.equal(audit.doorCollisionAudit,true,'Wall units must not intersect a door opening');
  for(const [name,edgeAudit] of [['window',audit.windowOpeningEdgePrecisionAudit],['door',audit.doorOpeningEdgePrecisionAudit]]){
    assert.ok(edgeAudit&&edgeAudit.clearances.length>0&&edgeAudit.clearances.every(x=>x.allowed),name+' edges must allow exact 1 mm clearances');
    assert.ok(edgeAudit.overlaps.length>0&&edgeAudit.overlaps.every(x=>x.rejected),name+' edges must reject 0.5 mm penetrations');
  }
  assert.equal(audit.windowOpeningEdgePrecisionAudit.committed,true,'A real 1 mm window-edge placement must preserve its exact 0.1 cm coordinates');
  assert.deepEqual(audit.unitCollisionAudit,{oneCmGapRejected:true,exactTwoCmGapAllowed:true},'Adjacent wall units must preserve the physical 2 cm clearance');
  assert.deepEqual(audit.missing,[],'Every visible library card must resolve to a real unit template');
  assert.deepEqual(audit.duplicateCatalogNames,[],'The visible room catalog must not list the same unit twice');
  for(const type of audit.requiredApplianceTypes)assert.ok(audit.availableApplianceTypes.includes(type),'The kitchen catalog must contain a ready-made template for '+type);
  assert.ok(audit.allCount>=110,'The room library should expose the expanded set of unit shapes');
  assert.equal(audit.addedShapes,true,'New representative templates must be available in their category lists');
  assert.equal(audit.draftDoorMaterial,audit.doorMaterial,'The add-unit wizard must persist a separate door material');
  assert.equal(audit.cutMaterial.door,audit.doorMaterial,'The cutting model must use the selected door material');
  assert.equal(audit.cutMaterial.body,audit.bodyMaterial,'The cabinet body must keep its independent body material');
  assert.ok(Math.abs(audit.placement.x-47.35)<0.001&&Math.abs(audit.placement.z-12.65)<0.001,'Room drag commit must preserve 0.1 cm placement precision without snapping back to whole centimeters');
  assert.equal(audit.editHasDoorMaterial,true,'The room unit edit panel must expose door/ drawer-front material');
  assert.equal(audit.resetToSameBody,true,'Selecting same-as-body must clear the separate door material');
  assert.equal(audit.sinkCatalogPreview,true,'The kitchen shape library must show a top-view sink on sink-unit cards');
  assert.equal(audit.sinkDraft.enabled,true,'Sink units must have an explicit sink model');
  assert.equal(audit.sinkDraft.width,55,'Sink width must be independently editable');
  assert.equal(audit.sinkDraft.depth,42,'Sink depth must be independently editable');
  assert.equal(audit.sinkDraft.preview,true,'Sink units must show a top-view basin preview');
  assert.equal(audit.sinkVisual,true,'The sink unit 3D preview must visibly include a basin, drain and faucet');
  assert.deepEqual(audit.sinkCutLogic,{fullTop:false,baseCount:1,frontRail:true,backRail:true,modelTop:false,modelFrontRail:true,modelBackRail:true},'A sink base must omit a full top panel and include its base plus front/rear support rails in both cutlist and 3D geometry');
  assert.equal(audit.applianceDraft.type,'oven','Built-in appliance templates must select a real appliance model');
  assert.ok(audit.oversizedWarnings.length>0,'Oversized appliances must be rejected by dimensional validation');
  assert.equal(audit.applianceDraft.defaultDepth,55,'Appliance depth must be tracked independently');
  assert.ok(audit.oversizedDepthWarnings.some(x=>x.includes('عمق الوحدة')),'An appliance deeper than the cabinet must be rejected');
  assert.equal(audit.pdfExportAvailable,true,'Room PDF export must be available from settings');
  assert.deepEqual(audit.invalidApplianceTemplates,[],'Every ready-made appliance template must have physically valid default dimensions');
  assert.equal(audit.oversizedAddBlocked,true,'An oversized appliance must not be added to the room');
  assert.equal(audit.applianceMesh,true,'The 3D design model must contain a physical appliance mesh');
  assert.equal(audit.applianceVisual,true,'The unit preview must draw recognizable appliance front details');
  assert.equal(audit.applianceDoorParts,0,'A built-in appliance must not be hidden behind a cabinet door');
  assert.equal(audit.oversizedSinkAddBlocked,true,'An oversized sink must not be added to the room');
  assert.equal(audit.pdfButtonAvailable,true,'The room PDF export control must be present in Settings');
  assert.equal(audit.pdfHasRoomPlan,true,'The PDF must include the room plan and wall elevations');
  assert.equal(audit.pdfHasUnitViews,true,'The PDF must include front, side and top unit drawings');
  assert.equal(audit.compactPdf,true,'The PDF must group unit and wall drawings instead of forcing a separate page per drawing');
  assert.equal(audit.roomToolbar,true,'The room preview must expose one primary collapsible toolbar button');
  assert.equal(audit.windowCollisionBlocked,true,'A wall unit must not be placed across a window opening');
  assert.equal(audit.finishHiddenFromDesign,true,'The finish palette must not appear in the design workspace');
  assert.equal(audit.finishInSettings,true,'The finish palette must be available inside Settings');
  assert.ok(audit.roomVisualAudit.sinkBasinCount>0&&audit.roomVisualAudit.sinkFaucetCount>0&&audit.roomVisualAudit.sinkDrainCount>0,'The room 3D scene must render a physical sink basin, drain and faucet');
  assert.ok(audit.roomVisualAudit.applianceDetailCount>=5,'The room 3D scene must render recognizable appliance front details, not a blank cabinet-colored box');
  assert.equal(audit.blackHeader,'rgb(5, 5, 5)','The main header must be pure black, not green-tinted');
  assert.equal(audit.blackNav,'rgb(5, 5, 5)','The navigation strip must be pure black');
  assert.deepEqual(errors,[],'Room interaction and material selection must not create browser runtime errors');
  console.log('ROOM_INTERACTION_AND_DOOR_MATERIAL_TESTS_PASSED '+JSON.stringify(audit));
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
