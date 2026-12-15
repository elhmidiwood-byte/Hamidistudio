const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.stack||e.message)});
  await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle',timeout:60000});
  await page.waitForTimeout(3000); console.log('RUNTIME_EXPORTS',await page.evaluate(()=>({roomMove:typeof window.hwRoom3dMove,wizard:typeof window.hwRoomWizardShape,pdf:typeof window.hwRoomPdfExport,ready:window.__HAMMIDI_APP_READY,errors:[]}))); console.log('PAGE_ERRORS',errors); await page.waitForFunction(()=>typeof window.hwRoom3dMove==='function'&&typeof window.hwRoomWizardShape==='function'&&typeof window.hwRoomPdfExport==='function',{timeout:20000});
  const audit=await page.evaluate(async()=>{
    S.tab='u';S.u=[];S.sel=0;
    S.room={W:500,L:400,H:300,p:{},openings:[],hwOpeningsInitialized:true,view:true};
    const missing=CAT.flatMap(([category,names])=>names.filter(name=>!TPL[name]).map(name=>({category,name})));
    const allNames=CAT.flatMap(([,names])=>names);
    const freeformStarters=CAT.find(([name])=>name==='تكوينات جاهزة')?.[1]||[];
    const invalidFreeformStarters=freeformStarters.filter(name=>!TPL[name]||TPL[name].ty!=='free'||!TPL[name].tree);
    if(freeformStarters.length<10||invalidFreeformStarters.length)throw new Error('Freeform starter shapes are missing from the design library: '+JSON.stringify({count:freeformStarters.length,invalid:invalidFreeformStarters}));
    const duplicateCatalogNames=allNames.filter((name,index)=>allNames.indexOf(name)!==index);
    const requiredApplianceTypes=['oven','fridge','dish','micro','wash'];
    const premiumKitchenNames=['وحدة أدراج مطبخ 3 أدراج','وحدة أدراج مطبخ 4 أدراج','وحدة فرن بلت إن 90 سم','وحدة ثلاجة بابين مدمجة','وحدة غسالة ملابس مدمجة','وحدة غسالة أطباق مدمجة','وحدة ركنية ضلفة زاوية','وحدة ركنية علوية مفتوحة','وحدة ركنية سحّاب','وحدة زجاج علوية بإطار','وحدة علوية بباب رفع','وحدة مخزن مؤن طويل','وحدة تخزين عمودية سحب','وحدة حوض 80 سم','وحدة حوض مزدوج 120 سم','جزيرة مطبخ بأرفف مفتوحة','جزيرة مطبخ ببار','وحدة شفاط مدمج'];
    const premiumKitchenCatalogAudit={count:CAT[0][1].length,missing:premiumKitchenNames.filter(name=>!CAT[0][1].includes(name)||!TPL[name])};
    const cornerParts=gen(TPL['وحدة ركنية ضلفة زاوية'],0).map(part=>part.n);
    const premiumKitchenGeometryAudit={cornerTypes:['وحدة ركنية أرضية','وحدة ركنية علوية','وحدة ركنية ضلفة زاوية','وحدة ركنية علوية مفتوحة','وحدة ركنية سحّاب'].every(name=>TPL[name]?.ty==='corner'),hasBothCornerArms:cornerParts.some(n=>n.includes('الذراع الأول'))&&cornerParts.some(n=>n.includes('الذراع الثاني')),hoodTemplate:TPL['وحدة شفاط مدمج']?.hood===true,applianceWarnings:['وحدة فرن بلت إن 90 سم','وحدة ثلاجة بابين مدمجة','وحدة غسالة ملابس مدمجة','وحدة غسالة أطباق مدمجة'].flatMap(name=>apChk(TPL[name]).map(w=>name+': '+w))};
    if(premiumKitchenCatalogAudit.missing.length)throw new Error('Premium kitchen catalog is incomplete: '+JSON.stringify(premiumKitchenCatalogAudit));
    if(!premiumKitchenGeometryAudit.cornerTypes||!premiumKitchenGeometryAudit.hasBothCornerArms||!premiumKitchenGeometryAudit.hoodTemplate||premiumKitchenGeometryAudit.applianceWarnings.length)throw new Error('Premium kitchen geometry validation failed: '+JSON.stringify(premiumKitchenGeometryAudit));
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
      const width=scanItem.layoutW,edge=0,max=length-width-edge;
      let accepted=0,rejected=0;
      // Scan every 0.1 cm (1 mm) anchor on all four walls. Commit periodic
      // checkpoints and the exact legal endpoint to verify writes without
      // turning this exhaustive geometry audit into thousands of UI renders.
      for(let mm=0;mm<=Math.round(length*10);mm++){
        const cm=mm/10,expected=cm>=edge-.001&&cm<=max+.001;
        const actual=window.hwRoom3dCanPlace('0:0',wall,cm,0,0);
        wallGridAudit.tested++;
        if(actual)wallGridAudit.accepted++;else wallGridAudit.rejected++;
        if(actual!==expected)wallGridAudit.moveMismatches.push({wall,cm,expected,actual});
        if(expected){
          accepted++;
          if(mm%100===0||Math.abs(cm-max)<.001){
            window.hwRoom3dMove('0:0',wall,cm,0,0);
            const p=S.room.p['0:0'];
            if(p.wall!==wall||Math.abs(p.x-cm)>.0001)wallGridAudit.moveMismatches.push({wall,cm,committedWall:p.wall,committedX:p.x});
          }
        }else rejected++;
      }
      wallGridAudit.walls[wall]={length,width,edge,max,accepted,rejected};
    }
    // Exhaustively scan vertical anchors from floor contact to the highest
    // legal wall position at 1 mm increments on every wall.
    const verticalGridAudit={tested:0,accepted:0,rejected:0,moveMismatches:[],walls:{}};
    for(const wall of ['back','front','left','right']){
      const maxZ=S.room.H-scanItem.layoutH;
      let accepted=0,rejected=0;
      for(let mm=0;mm<=Math.round(maxZ*10);mm++){
        const cm=mm/10,expected=cm>=-.001&&cm<=maxZ+.001;
        const actual=window.hwRoom3dCanPlace('0:0',wall,0,cm,0);
        verticalGridAudit.tested++;
        if(actual)verticalGridAudit.accepted++;else verticalGridAudit.rejected++;
        if(actual!==expected)verticalGridAudit.moveMismatches.push({wall,cm,expected,actual});
        if(expected){
          accepted++;
          if(mm%100===0||Math.abs(cm-maxZ)<.001){
            window.hwRoom3dMove('0:0',wall,0,cm,0);
            const p=S.room.p['0:0'];
            if(p.wall!==wall||Math.abs(p.z-cm)>.0001)verticalGridAudit.moveMismatches.push({wall,cm,committedWall:p.wall,committedZ:p.z});
          }
        }else rejected++;
      }
      const beyond=window.hwRoom3dCanPlace('0:0',wall,0,maxZ+.1,0);
      if(beyond)verticalGridAudit.moveMismatches.push({wall,cm:maxZ+.1,expected:false,actual:true});
      verticalGridAudit.walls[wall]={maxZ,accepted,rejected,aboveTopRejected:!beyond};
    }
    const backLength=S.room.W,rotatedWidth=scanItem.layoutH,rotatedHeight=scanItem.layoutW,rotEdge=0,rotMax=backLength-rotatedWidth-rotEdge,rotTop=S.room.H-rotatedHeight;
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

    // Verify exact 1 mm clearances around window and door edges. A 0.5 mm
    // penetration must be rejected, and a real move must preserve decimals.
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
      [{edge:'left',x:39.95,z:100},{edge:'right',x:220.05,z:100},{edge:'below',x:150,z:9.95},{edge:'above',x:150,z:200.05}]
    );
    S.room={W:400,L:400,H:400,p:{'0:0':{wall:'back',x:0,z:0}},openings:[{type:'window',wall:'back',width:120,height:110,along:100,sill:90}],hwOpeningsInitialized:true};rmInit();
    // Keep the unit below the sill while testing the 1 mm horizontal clearance.
    window.hwRoom3dMove('0:0','back',220.1,0,0);
    windowOpeningEdgePrecisionAudit.committed=!!S.room.p['0:0']&&Math.abs(S.room.p['0:0'].x-220.1)<.0001&&Math.abs(S.room.p['0:0'].z)<.0001;
    const doorOpeningEdgePrecisionAudit=auditOpeningEdges(
      {type:'door',wall:'right',width:90,height:210,along:100,sill:0},'right',
      [{edge:'left',x:39.9,z:0},{edge:'right',x:190.1,z:0},{edge:'top',x:150,z:210.1}],
      [{edge:'left',x:39.95,z:0},{edge:'right',x:190.05,z:0},{edge:'top',x:150,z:210.05}]
    );
    // Exercise an actual move at the door's right edge, not just the predicate.
    S.room={W:400,L:400,H:400,p:{'0:0':{wall:'right',x:0,z:0}},openings:[{type:'door',wall:'right',width:90,height:210,along:100,sill:0}],hwOpeningsInitialized:true};rmInit();
    window.hwRoom3dMove('0:0','right',190.1,0,0);
    doorOpeningEdgePrecisionAudit.committed=!!S.room.p['0:0']&&S.room.p['0:0'].wall==='right'&&Math.abs(S.room.p['0:0'].x-190.1)<.0001&&Math.abs(S.room.p['0:0'].z)<.0001;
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
    // The custom editor must convert a normal cabinet into the same free-layout
    // model used by preview, cut generation and costing; a decorative panel alone
    // is not sufficient.
    window.hwRoomOpenCustomLayout();
    const customEditorConnected=S.u[0].ty==='free'&&!!S.u[0].tree&&!!document.querySelector('#pv #frc');
    const customDividerApplied=customEditorConnected&&window.hwStudioApply('',0,'divider')===true;
    const customLayoutParts=customDividerApplied?gen(S.u[0],0):[];
    const customLayoutManufacturingSync=customDividerApplied&&customLayoutParts.some(p=>p.n==='قائم رأسي (فاصل)')&&customLayoutParts.some(p=>p.n==='ضلفة');
    if(!customEditorConnected||!customDividerApplied||!customLayoutManufacturingSync)throw new Error('Custom layout editor is not connected to the cabinet model and manufacturing parts: '+JSON.stringify({customEditorConnected,customDividerApplied,customLayoutManufacturingSync,unitType:S.u[0]?.ty,parts:customLayoutParts.map(p=>p.n)}));
    window.hwRoomWizardCategory(0);
    const sinkCatalogPreview=!!document.querySelector('.hw-wizard-shape[data-n="وحدة حوض"] .hw-sink-top-preview');
    window.hwRoomWizardClose();
    window.hwRoomWizardShape('وحدة حوض');
    window.hwRoomWizardOption('sinkW','55');
    window.hwRoomWizardOption('sinkD','42');
    const sinkSvg=document.querySelector('.hw-sink-top-preview svg'),sinkViewBox=sinkSvg?.getAttribute('viewBox')||'';
    const sinkDraft={enabled:S.room.draft.data.sink===true,width:S.room.draft.data.sinkW,depth:S.room.draft.data.sinkD,preview:!!sinkSvg,faucetVisible:/^0\s+-14\s+/.test(sinkViewBox)};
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
    const pdfHasRoomPlan=!pdfHtml.includes('المسقط الأفقي للغرفة')&&!pdfHtml.includes('الحائط الخلفي')&&!pdfHtml.includes('الحائط الأمامي');
    const pdfHasUnitViews=pdfHtml.includes('الواجهة الأمامية')&&pdfHtml.includes('المنظر الجانبي')&&pdfHtml.includes('المسقط العلوي');
    const pdfExportAvailable=typeof window.hwRoomPdfExport==='function';
    const compactPdf=pdfHtml.includes('.elevation-page{display:none!important}')&&pdfHtml.includes('.unit-page{page-break-after:always')&&pdfHtml.includes('.technical-page:last-child{page-break-after:auto')&&pdfHtml.includes('.unit-sheet{min-height:185mm;box-sizing:border-box;overflow:visible;')&&pdfHtml.includes('.sheet-parts{min-height:0;overflow:visible}')&&pdfHtml.includes('.sheet-parts thead{display:table-header-group}')&&pdfHtml.includes('.sheet-parts tr{break-inside:avoid;page-break-inside:avoid}');
    const pdfHasEngineeringSheets=pdfHtml.includes('class="sheet-drawings"')&&pdfHtml.includes('class="sheet-parts"')&&pdfHtml.includes('جدول التصنيع المختصر')&&pdfHtml.includes('class="hw-cad-titleblock"')&&pdfHtml.includes('الوحدات: مم')&&pdfHtml.includes('الخامة');
    S.cutStrategy='grain';const grainPieces=[{l:180,w:40,grainAlongL:true,q:1,cutId:'grain-a'},{l:100,w:50,grainAlongL:false,q:1,cutId:'grain-b'}],grainPlans=opt(grainPieces,{L:244,W:122},false),grainDirectionAudit=grainPlans.length>0&&grainPlans.every(plan=>plan.grainLocked===true&&verify(plan)===0);S.cutStrategy='waste';
    const roomToolbar=window.rm3dMarkup().includes('data-room-tools-toggle')&&window.rm3dMarkup().includes('class="hw-room-view-controls" role="group" aria-label="أدوات المعاينة" hidden');
    S.room.openings=[{type:'window',wall:'front',width:120,height:110,along:60,sill:90}];rmInit();
    const windowCollisionBlocked=window.hwRoom3dCanPlace('0:0','front',320,100,0)===false;
    S.tab='u';window.hwSyncFinishPalette();const finishHiddenFromDesign=!document.querySelector('#pv #hw-global-finish');
    S.tab='s';window.hwSyncFinishPalette();const finishInSettings=!!document.querySelector('#m #hw-global-finish');
    S.tab='u';S.u=[nu('وحدة حوض',TPL['وحدة حوض']),nu('وحدة فرن بلت إن',TPL['وحدة فرن بلت إن']),nu('وحدة شفاط مدمج',TPL['وحدة شفاط مدمج'])];S.sel=0;S.room={W:500,L:400,H:300,p:{},openings:[],hwOpeningsInitialized:true,view:true};r();await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));window.hwRoom3dRefresh();await new Promise(resolve=>setTimeout(resolve,900));
    const roomVisualAudit=window.hwRoom3dTextureAudit?.()||{};
    S.room.openings=[{type:'door',wall:'back',width:90,height:210,along:24,sill:0},{type:'window',wall:'front',width:120,height:110,along:60,sill:90}];
    rmInit();window.hwRoom3dRefresh();await new Promise(resolve=>setTimeout(resolve,300));
    window.hwRoom3dControl('home');await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const roomWallOpeningAudit=window.hwRoom3dWallAudit?.()||[];
    // Dedicated unit interior: real 3D canvas, aligned compartment elevation, nested partitions and selectable sub-bays.
    S.room.view=false;S.u=[nu('دولاب التقسيمة الداخلية',TPL['دولاب ضلفتين'])];S.sel=0;r();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    await new Promise(resolve=>{const start=Date.now(),check=()=>{if(document.querySelector('#pv [data-hw-unit-canvas].hw-unit-3d-ready canvas')||Date.now()-start>8000)return resolve();setTimeout(check,50)};check()});
    const true3dCanvas=!!document.querySelector('#pv [data-hw-unit-canvas].hw-unit-3d-ready canvas');
    const beforeDoorPressed=document.querySelector('#pv [data-hw-door-toggle]')?.getAttribute('aria-pressed')||'false';
    document.querySelector('#pv [data-hw-interior-toggle]')?.click();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    await new Promise(resolve=>{const start=Date.now(),check=()=>{if(document.querySelector('#pv .hw3d-interior-iso [data-hw-unit-canvas].hw-unit-3d-ready canvas')||Date.now()-start>8000)return resolve();setTimeout(check,50)};check()});
    const interiorDoorMeshCount=Number(document.querySelector('#pv .hw3d-interior-iso [data-hw-unit-canvas]')?.dataset.hwUnitDoorMeshes??-1);
    const interiorModeAudit={isometric:!!document.querySelector('#pv .hw3d-interior-iso [data-hw-unit-canvas].hw-unit-3d-ready canvas'),elevation:!!document.querySelector('#pv .hw3d-interior-svg'),doorMeshesHidden:interiorDoorMeshCount===0};
    const interiorCells=[...document.querySelectorAll('#pv .hw3d-interior-svg [data-hw-zone]')];
    const interiorCellCoordinates=interiorCells.map(el=>({x:+el.getAttribute('x'),y:+el.getAttribute('y'),w:+el.getAttribute('width'),h:+el.getAttribute('height')}));
    const interiorCoordinatesAudit=interiorCellCoordinates.length>0&&interiorCellCoordinates.every(c=>Number.isFinite(c.x)&&c.x>=0&&c.x+c.w<=S.u[0].w+0.01&&c.y>=0&&c.y+c.h<=S.u[0].h+0.01);
    const selectedInteriorZone=interiorCells[0]?.getAttribute('data-hw-zone')||null;
    interiorCells[0]?.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
    const compartmentClickAudit=!!selectedInteriorZone&&window.hwGetSelectedDesignZone?.()===selectedInteriorZone;
    document.querySelector('#pv [data-hw-interior-toggle]')?.click();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    await new Promise(resolve=>{const start=Date.now(),check=()=>{const host=document.querySelector('#pv [data-hw-unit-canvas]');if(host?.dataset.hwUnitReady==='true'||Date.now()-start>8000)return resolve();setTimeout(check,50)};check()});
    const exteriorDoorMeshCount=Number(document.querySelector('#pv [data-hw-unit-canvas]')?.dataset.hwUnitDoorMeshes??-1);
    const afterDoorPressed=document.querySelector('#pv [data-hw-door-toggle]')?.getAttribute('aria-pressed')||'false';
    const exteriorDoorRestoreAudit=beforeDoorPressed===afterDoorPressed&&interiorDoorMeshCount===0&&exteriorDoorMeshCount>0;
    const toolTray=document.querySelector('#pv .hw3d-add-tray');
    if(toolTray?.hidden)document.querySelector('#pv [data-hw-add-toggle]')?.click();
    const addToolSelect=document.querySelector('#pv .hw3d-add-tray [data-hw-add-select]');
    const addToolSelectRect=addToolSelect?.getBoundingClientRect();
    const addToolLabel=addToolSelect?.closest('.hw3d-add-select-label');
    const addToolLabelRect=addToolLabel?.getBoundingClientRect();
    const addToolSizingAudit={count:toolTray?.querySelectorAll('[data-hw-add]').length||0,selectCount:document.querySelectorAll('#pv .hw3d-add-tray [data-hw-add-select]').length,optionCount:addToolSelect?.options?.length||0,selectWidth:Math.round((addToolSelectRect?.width||0)*10)/10,selectHeight:Math.round((addToolSelectRect?.height||0)*10)/10,labelWidth:Math.round((addToolLabelRect?.width||0)*10)/10,pass:!!addToolSelect&&addToolSelect.options.length>=8&&(addToolSelectRect?.width||0)>0&&(addToolSelectRect?.height||0)>=38&&(addToolLabelRect?.width||0)>0};
    // Exercise the actual add-drawer UI path: select a compartment, choose drawer, then tap its target zone.
    document.querySelector('#pv [data-hw-interior-toggle]')?.click();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    let liveZone=document.querySelector('#pv .hw3d-interior-iso [data-hw-cell][data-hw-zone]');
    liveZone?.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
    document.querySelector('#pv [data-hw-add="drawer"]')?.click();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    liveZone=document.querySelector('#pv .hw3d-interior-iso [data-hw-cell][data-hw-zone]');
    liveZone?.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const liveDrawer=(S.u[0].hw3dAdds||[]).find(a=>a.type==='drawer');
    const liveDrawerModel=window.hwGetDesignModel(S.u[0]);
    const liveDrawerAudit={added:!!liveDrawer,rendered:!!liveDrawer&&liveDrawerModel.parts.some(p=>p.id==='hwadd-'+liveDrawer.id),cutRows:liveDrawer?gen(S.u[0],0).filter(p=>p.hwPartId==='hwadd-'+liveDrawer.id).length:0};
    // Exercise every structural addition through the visible toolbar and compartment hit target.
    const waitRender=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const ensureInterior=async()=>{const b=document.querySelector('#pv [data-hw-interior-toggle]');if(b?.getAttribute('aria-pressed')!=='true')b?.click();await waitRender();};
    const runAddition=async(type,configure)=>{
      S.u[0].hw3dAdds=[];S.u[0].hw3dDims={};sv();r();await waitRender();await ensureInterior();
      const toggle=document.querySelector('#pv [data-hw-add-toggle]');if(document.querySelector('#pv .hw3d-add-tray')?.hidden)toggle?.click();
      if(type==='braceTop'||type==='braceSide'){const count=document.querySelector('#pv [data-hw-brace-count]');if(count){count.value='3';count.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));}}const action=document.querySelector('#pv [data-hw-add="'+type+'"]');if(!action)throw new Error('Missing visible addition tool: '+type);
      action.click();await waitRender();if(configure)await configure();
      const cell=document.querySelector('#pv .hw3d-interior-elevation [data-hw-cell][data-hw-zone]')||document.querySelector('#pv .hw3d-interior-iso [data-hw-cell][data-hw-zone]');
      if(!cell)throw new Error('No interactive compartment cell for '+type);
      cell.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));await waitRender();
      const adds=S.u[0].hw3dAdds||[],item=[...adds].reverse().find(a=>a.type===type);
      const model=window.hwGetDesignModel(S.u[0],{includeDoors:true});
      const id=item?'hwadd-'+item.id:null;
      return {item,model,cutRows:id?gen(S.u[0],0).filter(p=>p.hwPartId===id).length:0};
    };
    const setCount=async(selector,value)=>{const el=document.querySelector('#pv '+selector);if(!el)throw new Error('Missing setting '+selector);el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));await waitRender();};
    const allAdditionToolAudit={};
    const shelfTool=await runAddition('shelf',async()=>{await setCount('[data-hw-shelf-height]',12)});
    allAdditionToolAudit.shelf={added:!!shelfTool.item,rendered:!!shelfTool.model.parts.some(p=>p.id==='hwadd-'+shelfTool.item?.id),cutRows:shelfTool.cutRows,heightFromBottom:shelfTool.item?.heightFromBottom};
    const dividerTool=await runAddition('divider',async()=>{await setCount('[data-hw-partition-count]',2)});
    allAdditionToolAudit.divider={added:(S.u[0].hw3dAdds||[]).filter(a=>a.type==='divider').length,rendered:dividerTool.model.parts.filter(p=>p.id.startsWith('hwadd-')).length,cutRows:gen(S.u[0],0).filter(p=>p.n==='قائم رأسي (فاصل)').length};
    const drawerTool=await runAddition('drawer');
    allAdditionToolAudit.drawer={added:!!drawerTool.item,rendered:drawerTool.model.parts.some(p=>p.id==='hwadd-'+drawerTool.item?.id),cutRows:drawerTool.cutRows};
    const doorTool=await runAddition('door');
    allAdditionToolAudit.door={added:!!doorTool.item,rendered:doorTool.model.parts.some(p=>p.id==='hwadd-'+doorTool.item?.id&&p.kind==='door'),cutRows:doorTool.cutRows};
    const doubleDoorTool=await runAddition('door2');
    allAdditionToolAudit.doubleDoor={added:!!doubleDoorTool.item,rendered:doubleDoorTool.model.parts.some(p=>p.id==='hwadd-'+doubleDoorTool.item?.id+'-a')&&doubleDoorTool.model.parts.some(p=>p.id==='hwadd-'+doubleDoorTool.item?.id+'-b'),cutRows:gen(S.u[0],0).filter(p=>p.hwPartId==='hwadd-'+doubleDoorTool.item?.id+'-a'||p.hwPartId==='hwadd-'+doubleDoorTool.item?.id+'-b').length};
    const topBraceTool=await runAddition('braceTop');
    allAdditionToolAudit.braceTop={added:!!topBraceTool.item,rendered:topBraceTool.model.parts.filter(p=>p.id.startsWith('hwadd-'+topBraceTool.item?.id+'-')).length,cutRows:topBraceTool.cutRows};
    const sideBraceTool=await runAddition('braceSide');
    allAdditionToolAudit.braceSide={added:!!sideBraceTool.item,rendered:sideBraceTool.model.parts.filter(p=>p.id.startsWith('hwadd-'+sideBraceTool.item?.id+'-')).length,cutRows:sideBraceTool.cutRows};
    const glassBase=await runAddition('door');
    document.querySelector('#pv [data-hw-add="glass"]')?.click();await waitRender();
    window.dispatchEvent(new CustomEvent('hw-unit-part-selected',{detail:{id:'hwadd-'+glassBase.item?.id}}));await waitRender();
    const glassModel=window.hwGetDesignModel(S.u[0],{includeDoors:true});
    allAdditionToolAudit.glass={converted:S.u[0].hw3dAdds.find(a=>a.id===glassBase.item?.id)?.type==='glass',rendered:glassModel.parts.some(p=>p.id==='hwadd-'+glassBase.item?.id&&p.kind==='glass'),cancelAvailable:!!document.querySelector('#pv [data-hw-add-cancel]')};
    document.querySelector('#pv [data-hw-add="shelf"]')?.click();await waitRender();
    document.querySelector('#pv [data-hw-add-cancel]')?.click();await waitRender();
    allAdditionToolAudit.cancel={available:true,cleared:document.querySelector('#pv [data-hw-add-status]')?.textContent.includes('تم إلغاء الأداة')===true};
    const additionToolNames=['drawer','shelf','divider','door','glass','door2','braceTop','braceSide'];
    const additionToolCoverage=additionToolNames.every(name=>!!document.querySelector('#pv [data-hw-add="'+name+'"]'));
    document.querySelector('#pv [data-hw-interior-toggle]')?.click();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const partitionUnit=S.u[0];partitionUnit.hw3dAdds=[
      {id:'9001',zone:'zone-0-0',type:'divider',offsetIndex:0,dividerCount:1},
      {id:'9002',zone:'zone-0-0-sub-0',type:'shelf',heightFromBottom:40},
      {id:'9003',zone:'zone-0-0-sub-0-row-0',type:'divider',offsetIndex:0,dividerCount:1},
      {id:'9004',zone:'zone-0-0-sub-0-row-0-sub-0',type:'shelf',heightFromBottom:22},
      {id:'9005',zone:'zone-0-0-sub-0-row-0-sub-0-row-0',type:'door2'}
    ];
    const partitionModel=window.hwGetDesignModel(partitionUnit),partitionBoards=partitionModel.geometry.boards.map(x=>x.id),partitionZones=partitionModel.zones;
    const doorTarget=partitionZones.find(x=>x.id==='zone-0-0-sub-0-row-0-sub-0-row-0');
    const doorA=partitionModel.parts.find(x=>x.id==='hwadd-9005-a'),doorB=partitionModel.parts.find(x=>x.id==='hwadd-9005-b');
    const nestedPartitionAudit={
      divider:partitionBoards.includes('hwadd-9001'),shelf:partitionBoards.includes('hwadd-9002'),
      grandchildDivider:partitionBoards.includes('hwadd-9003'),grandchildShelf:partitionBoards.includes('hwadd-9004'),
      doubleDoors:!!doorA&&!!doorB,childBay:!!doorTarget,
      doorsFitSelectedBay:!!doorTarget&&!!doorA&&!!doorB&&Math.abs(doorA.height-doorTarget.h)<0.01&&Math.abs(doorB.height-doorTarget.h)<0.01&&Math.abs(doorA.width+doorB.width-doorTarget.w)<1,
      cutRows:gen(partitionUnit,0).filter(x=>x.hwPartId==='hwadd-9005-a'||x.hwPartId==='hwadd-9005-b').length
    };
    // Exercise every remaining unit-preview toolbar control against the live rendered interface.
    const waitUi=()=>new Promise(resolve=>setTimeout(resolve,180));
    const toolUnit=nu('وحدة أرضية ضلفتين',TPL['وحدة أرضية ضلفتين']);S.tab='u';S.u=[toolUnit];S.sel=0;S.room={W:500,L:400,H:300,p:{},openings:[],hwOpeningsInitialized:true,designWorkspaceSeen:true,view:false};rmSel='0:0';rmInit();r();await waitUi();
    const angleText=()=>document.querySelector('#pv .hw3d-angle')?.textContent||'';
    const rotateStart=angleText();document.querySelector('#pv [data-hw-rotate="15"]')?.click();await waitUi();const rotateChanged=angleText()!==rotateStart;
    document.querySelector('#pv [data-hw-rotate="-15"]')?.click();await waitUi();
    document.querySelector('#pv [data-hw-view="front"]')?.click();await waitUi();const frontView=angleText().includes('0°');
    document.querySelector('#pv [data-hw-view="side"]')?.click();await waitUi();const sideView=angleText().includes('90°');
    document.querySelector('#pv [data-hw-view="iso"]')?.click();await waitUi();const isoView=angleText().includes('332°');
    const stageBeforeZoom=document.querySelector('#pv [data-hw-stage]')?.innerHTML||'';document.querySelector('#pv [data-hw-zoom="1"]')?.click();await waitUi();const zoomChanged=(document.querySelector('#pv [data-hw-stage]')?.innerHTML||'')!==stageBeforeZoom;
    document.querySelector('#pv [data-hw-zoom="-1"]')?.click();await waitUi();document.querySelector('#pv [data-hw-home]')?.click();await waitUi();const homeReset=angleText().includes('332°');
    const gridBefore=document.querySelector('#pv [data-hw-grid-toggle]')?.getAttribute('aria-pressed');document.querySelector('#pv [data-hw-grid-toggle]')?.click();await waitUi();const gridToggled=document.querySelector('#pv [data-hw-grid-toggle]')?.getAttribute('aria-pressed')!==gridBefore;document.querySelector('#pv [data-hw-grid-toggle]')?.click();await waitUi();
    const dimsBefore=document.querySelector('#pv .hw3d-dimension-strip')?.hidden;document.querySelector('#pv [data-hw-dims-toggle]')?.click();await waitUi();const dimsToggled=document.querySelector('#pv .hw3d-dimension-strip')?.hidden!==dimsBefore;document.querySelector('#pv [data-hw-dims-toggle]')?.click();await waitUi();
    document.querySelector('#pv [data-hw-parts-toggle]')?.click();await waitUi();const partsPanel=document.querySelector('#pv .hw3d-real-parts-panel'),partsPanelOpened=!!partsPanel&&!partsPanel.hidden;
    const partButton=document.querySelector('#pv [data-hw-pick]'),selectedPartId=partButton?.dataset.hwPick;partButton?.click();await waitUi();
    const editPanelVisible=!!document.querySelector('#pv .hw3d-edit-panel [data-hw-apply-dims]');
    let applyDimsWorked=false;if(editPanelVisible){const dim=document.querySelector('#pv .hw3d-edit-panel [data-hw-dim="width"]');if(dim){dim.value=String(Math.max(1,Number(dim.value)||1)+.1);dim.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#pv [data-hw-apply-dims]')?.click();await waitUi();applyDimsWorked=!!toolUnit.hw3dDims?.[selectedPartId]}}
    const deleteButton=document.querySelector('#pv [data-hw-delete]'),deleteWasVisible=!!deleteButton&&!deleteButton.hidden;deleteButton?.click();await waitUi();const deletedPart=selectedPartId?!window.hwGetDesignModel(toolUnit,{includeDoors:true}).parts.some(p=>p.id===selectedPartId):false;
    document.querySelector('#pv [data-hw-restore]')?.click();await waitUi();const restoredPart=selectedPartId?window.hwGetDesignModel(toolUnit,{includeDoors:true}).parts.some(p=>p.id===selectedPartId):false;
    const interiorButton=document.querySelector('#pv [data-hw-interior-toggle]');interiorButton?.click();await waitUi();const interiorViewOpened=!!document.querySelector('#pv .hw3d-interior-stage');
    const doorButton=document.querySelector('#pv [data-hw-door-toggle]'),doorBefore=doorButton?.getAttribute('aria-pressed');doorButton?.click();await waitUi();const doorVisibilityToggled=document.querySelector('#pv [data-hw-door-toggle]')?.getAttribute('aria-pressed')!==doorBefore;
    document.querySelector('#pv [data-hw-interior-toggle]')?.click();await waitUi();
    const toolbarControlsAudit={rotateChanged,frontView,sideView,isoView,zoomChanged,homeReset,gridToggled,dimsToggled,partsPanelOpened,editPanelVisible,applyDimsWorked,deleteWasVisible,deletedPart,restoredPart,interiorViewOpened,doorVisibilityToggled};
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
    const wallFloorContactAudit=[];
    for(const wall of ['back','front','left','right']){
      window.hwRoom3dMove('0:0',wall,100,0,0);await new Promise(resolve=>setTimeout(resolve,120));
      const floorContact=window.hwRoom3dAudit?.().find(x=>x.key==='0:0');
      wallFloorContactAudit.push({wall,withinRoom:floorContact?.withinRoom,minY:floorContact?.minY,requestedY:floorContact?.requestedY,wallClearance:floorContact?.wallClearance});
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
    const iconNodes=[...document.querySelectorAll('button>svg[aria-hidden="true"],a>svg[aria-hidden="true"]')];
    const whatsappIcon=document.querySelector('.wa>svg[aria-hidden="true"]');
    const iconAudit={count:iconNodes.length,wrongSize:iconNodes.filter(el=>Math.abs(parseFloat(getComputedStyle(el).width)-(el.closest('.wa')?24:el.closest('.hw3d-add-tray')?20:16))>1).length,whatsappSize:whatsappIcon?parseFloat(getComputedStyle(whatsappIcon).width):0};
    const selectNodes=[...document.querySelectorAll('select')],summaryNodes=[...document.querySelectorAll('details>summary')];
    const dropdownAudit={count:selectNodes.length+summaryNodes.length,inconsistent:selectNodes.filter(el=>parseFloat(getComputedStyle(el).minHeight)<38||Math.abs(parseFloat(getComputedStyle(el).borderRadius)-8)>0.1).length+summaryNodes.filter(el=>getComputedStyle(el).cursor!=='pointer'||parseFloat(getComputedStyle(el).minHeight)<34).length};
    // A manufactured door must open its own editor and must never enter room placement.
    S.u=[];S.sel=0;S.room={W:500,L:400,H:300,p:{},openings:[],hwOpeningsInitialized:true,designWorkspaceSeen:true,view:true};
    window.rmChooseShape('باب موسكي (هيكل)');
    const doorWorkbenchOpen=!S.room.view&&S.u.length===1&&S.u[0].ty==='door'&&rmI().length===0&&!!document.querySelector('#uf')&&!!document.querySelector('#pv .hw3d-real-stage svg[data-hw-model-version]');
    const doorForm=document.querySelector('#uf');if(doorForm)doorForm.open=true;
    const doorHasIndependentTimbers=!!doorForm&&doorForm.textContent.includes('خامة الحلق والبرواز')&&doorForm.textContent.includes('خامة الضلفة الداخلية');
    const doorDefaultWidth=S.u[0]?.w;window.upd('w','20');
    const invalidDoorDimensionBlocked=S.u[0]?.w===doorDefaultWidth&&!!document.querySelector('#pv [role="alert"]');
    window.upd('w','95');const validDoorDimensionAccepted=S.u[0]?.w===95&&!document.querySelector('#pv [role="alert"]');
    window.rmBackToRoom();const doorListedOutsideRoom=!!document.querySelector('.hw-door-project-list')?.innerText.includes('باب موسكي');
    const handleSpec=S.acc.find(a=>a.rule==='g');if(handleSpec)handleSpec.spec='مقبض 20 سم';window.hwRoomPdfExport();const roomPhotoStart=pdfHtml.indexOf('<section class="room-photo-page">'),roomPhotoEnd=pdfHtml.indexOf('</section>',roomPhotoStart),doorRoomPhoto=roomPhotoStart>=0&&roomPhotoEnd>roomPhotoStart?pdfHtml.slice(roomPhotoStart,roomPhotoEnd):'',doorSheetStart=pdfHtml.indexOf('<section class="unit-sheet">'),doorSheetEnd=pdfHtml.indexOf('</section>',doorSheetStart),doorSheetMarkup=doorSheetStart>=0&&doorSheetEnd>doorSheetStart?pdfHtml.slice(doorSheetStart,doorSheetEnd):'';const doorPdfIsolation=!doorRoomPhoto.includes('باب موسكي')&&doorSheetMarkup.includes('لوحة التصنيع الهندسية — باب موسكي')&&doorSheetMarkup.includes('مقبض 20 سم');
    const pdfSavedUnits=S.u,pdfSavedSel=S.sel;let manufacturingPdfAudit={};try{
      const cabinet=nu('وحدة أرضية ضلفتين',TPL['وحدة أرضية ضلفتين']);cabinet.back=1;cabinet.drawers=2;cabinet.doors=2;cabinet.q=1;S.u=[cabinet];S.sel=0;window.hwRoomPdfExport();
      manufacturingPdfAudit={viewCount:(pdfHtml.match(/class="hw-cad-view"/g)||[]).length,titleBlock:pdfHtml.includes('class="hw-cad-titleblock"')&&pdfHtml.includes('الوحدات: مم'),millimetres:pdfHtml.includes(' مم</text>')&&pdfHtml.includes('الأبعاد الفعلية'),landscape:pdfHtml.includes('@page{size:A4 landscape'),assembly:pdfHtml.includes('تجميع سريع'),backGroove:pdfHtml.includes('مفحار الظهر'),drawerGroove:pdfHtml.includes('مفحار قاع درج'),partsTable:pdfHtml.includes('جدول التصنيع المختصر')};
    }finally{S.u=pdfSavedUnits;S.sel=pdfSavedSel}
    const doorWorkbenchAudit={doorWorkbenchOpen,doorHasIndependentTimbers,invalidDoorDimensionBlocked,validDoorDimensionAccepted,doorListedOutsideRoom,doorPdfIsolation,manufacturingPdfAudit,roomPlacementCount:rmI().length,};
    return {doorWorkbenchAudit,true3dCanvas,interiorModeAudit,interiorCoordinatesAudit,compartmentClickAudit,exteriorDoorRestoreAudit,addToolSizingAudit,liveDrawerAudit,allAdditionToolAudit,additionToolCoverage,toolbarControlsAudit,nestedPartitionAudit,androidBackHistoryAudit,androidBackOverlayAudit,premiumKitchenCatalogAudit,premiumKitchenGeometryAudit,roomWallOpeningAudit,wallMounting3dAudit,wallFloorContactAudit,wallGridAudit,verticalGridAudit,rotationBoundsAudit,rotationMoveAudit,rotationTopMoveAudit,rotationExpected:{x:rotMax,z:rotTop},windowCollisionAudit,doorCollisionAudit,windowOpeningEdgePrecisionAudit,doorOpeningEdgePrecisionAudit,unitCollisionAudit,missing,allCount:allNames.length,addedShapes:['جزيرة مطبخ','مكتب حرف L','دولاب مرايا 3 ضلف','وحدة تلفزيون معلقة عريضة','كاونتر كاشير بأدراج'].every(n=>!!TPL[n]&&allNames.includes(n)),draftDoorMaterial,bodyMaterial:body.id,doorMaterial:door.id,cutMaterial,placement,editHasDoorMaterial,resetToSameBody,sinkCatalogPreview,sinkDraft,sinkCutLogic,sinkVisual,applianceDraft,oversizedWarnings,oversizedDepthWarnings,invalidApplianceTemplates,duplicateCatalogNames,requiredApplianceTypes,availableApplianceTypes,oversizedAddBlocked,oversizedSinkAddBlocked,applianceMesh,applianceVisual,applianceDoorParts,pdfButtonAvailable,pdfHasRoomPlan,pdfHasUnitViews,pdfExportAvailable,compactPdf,pdfHasEngineeringSheets,grainDirectionAudit,roomToolbar,windowCollisionBlocked,finishHiddenFromDesign,finishInSettings,roomVisualAudit,blackHeader,blackNav,iconAudit,dropdownAudit};
  });
  assert.deepEqual(audit.androidBackHistoryAudit,{backFirst:'page',backFirstTab:'s',backSecond:'page',backSecondTab:'u'},'Android back must return through the actual previous workspace tabs rather than always jumping to design');
  assert.deepEqual(audit.androidBackOverlayAudit,{wizardOpened:true,overlayBackResult:'overlay',wizardClosedByBack:true,pageBackAfterOverlay:'page',pageAfterOverlayBack:'s'},'Android back must close the real room shape wizard first, then return to the previous page without exiting the app');
  const {manufacturingPdfAudit:doorPdfAudit,...doorWorkbenchCore}=audit.doorWorkbenchAudit;
  assert.deepEqual(doorWorkbenchCore,{doorWorkbenchOpen:true,doorHasIndependentTimbers:true,invalidDoorDimensionBlocked:true,validDoorDimensionAccepted:true,doorListedOutsideRoom:true,doorPdfIsolation:true,roomPlacementCount:0},'Door design must remain standalone in the room and PDF plan, retain its own engineering sheet with handle specifications, expose independent timber materials, and reject impossible dimensions');
  assert.deepEqual(audit.doorWorkbenchAudit.manufacturingPdfAudit,{viewCount:3,titleBlock:true,millimetres:true,landscape:true,assembly:true,backGroove:true,drawerGroove:true,partsTable:true},'Compact manufacturing PDF must include three dimensioned orthographic views, a millimetre title block, a concise parts table, quick assembly guidance, landscape sheets, and back/drawer groove markings');
  assert.equal(audit.blackHeader,'rgb(5, 5, 5)','The app header must remain black, not green or charcoal');
  assert.equal(audit.blackNav,'rgb(5, 5, 5)','The navigation strip must remain black');
  assert.ok(audit.iconAudit.count>0&&audit.iconAudit.wrongSize===0&&audit.iconAudit.whatsappSize===24,'Direct SVG icons must use consistent sizes, with the compact WhatsApp glyph at 24px: '+JSON.stringify(audit.iconAudit));
  assert.equal(audit.dropdownAudit.inconsistent,0,'Rendered dropdowns must share consistent height, spacing and interaction: '+JSON.stringify(audit.dropdownAudit));
  assert.equal(audit.true3dCanvas,true,'Unit preview must mount its real 3D canvas');
  assert.deepEqual(audit.interiorModeAudit,{isometric:true,elevation:true,doorMeshesHidden:true},'Interior mode must show the real 3D cutaway and hide front door meshes above the dimensioned elevation');
  assert.equal(audit.interiorCoordinatesAudit,true,'Interior compartment cells must align with the front elevation and remain inside the cabinet bounds');
  assert.equal(audit.compartmentClickAudit,true,'Tapping an interior compartment must select that exact zone for additions');
  assert.equal(audit.exteriorDoorRestoreAudit,true,'Leaving interior mode must restore the previous exterior door visibility');
  assert.equal(audit.addToolSizingAudit.pass,true,'All dropdown addition tools must have consistent widths and accessible heights: '+JSON.stringify(audit.addToolSizingAudit));
  assert.ok(audit.liveDrawerAudit.added&&audit.liveDrawerAudit.rendered&&audit.liveDrawerAudit.cutRows>0,'Adding a drawer through the actual compartment and toolbar controls must update the 3D model and manufacturing cut list: '+JSON.stringify(audit.liveDrawerAudit));
  assert.deepEqual(audit.allAdditionToolAudit.shelf,{added:true,rendered:true,cutRows:1,heightFromBottom:12},'Shelf tool must add a shelf at the chosen height and update the 3D model and cut list: '+JSON.stringify(audit.allAdditionToolAudit.shelf));
  assert.ok(audit.allAdditionToolAudit.divider.added===2&&audit.allAdditionToolAudit.divider.rendered>=2&&audit.allAdditionToolAudit.divider.cutRows>=2,'Vertical divider count must create the requested supports and cut rows: '+JSON.stringify(audit.allAdditionToolAudit.divider));
  assert.ok(audit.allAdditionToolAudit.drawer.added&&audit.allAdditionToolAudit.drawer.rendered&&audit.allAdditionToolAudit.drawer.cutRows>=4,'Drawer addition must render all drawer panels and their cut rows: '+JSON.stringify(audit.allAdditionToolAudit.drawer));
  assert.ok(audit.allAdditionToolAudit.door.added&&audit.allAdditionToolAudit.door.rendered&&audit.allAdditionToolAudit.door.cutRows>0,'Single door addition must render and produce a cut row: '+JSON.stringify(audit.allAdditionToolAudit.door));
  assert.ok(audit.allAdditionToolAudit.doubleDoor.added&&audit.allAdditionToolAudit.doubleDoor.rendered&&audit.allAdditionToolAudit.doubleDoor.cutRows===2,'Double door addition must render both leaves and produce two cut rows: '+JSON.stringify(audit.allAdditionToolAudit.doubleDoor));
  assert.ok(audit.allAdditionToolAudit.braceTop.added&&audit.allAdditionToolAudit.braceTop.rendered===3&&audit.allAdditionToolAudit.braceTop.cutRows>0,'Top braces must respect the selected count in the model and cut list: '+JSON.stringify(audit.allAdditionToolAudit.braceTop));
  assert.ok(audit.allAdditionToolAudit.braceSide.added&&audit.allAdditionToolAudit.braceSide.rendered===6&&audit.allAdditionToolAudit.braceSide.cutRows>0,'Side braces must render both sides at the selected count and update the cut list: '+JSON.stringify(audit.allAdditionToolAudit.braceSide));
  assert.deepEqual(audit.allAdditionToolAudit.glass,{converted:true,rendered:true,cancelAvailable:true},'Glass tool must convert a selected door into a glass panel in the model: '+JSON.stringify(audit.allAdditionToolAudit.glass));
  assert.deepEqual(audit.allAdditionToolAudit.cancel,{available:true,cleared:true},'The add-tool cancel action must clear the pending operation: '+JSON.stringify(audit.allAdditionToolAudit.cancel));
  assert.equal(audit.additionToolCoverage,true,'Every structural addition tool must be present in the design toolbar');
  assert.deepEqual(audit.toolbarControlsAudit,{rotateChanged:true,frontView:true,sideView:true,isoView:true,zoomChanged:true,homeReset:true,gridToggled:true,dimsToggled:true,partsPanelOpened:true,editPanelVisible:true,applyDimsWorked:true,deleteWasVisible:true,deletedPart:true,restoredPart:true,interiorViewOpened:true,doorVisibilityToggled:true},'Every preview toolbar tool must perform its advertised action without breaking the model: '+JSON.stringify(audit.toolbarControlsAudit));
  assert.deepEqual(audit.nestedPartitionAudit,{divider:true,shelf:true,grandchildDivider:true,grandchildShelf:true,doubleDoors:true,childBay:true,doorsFitSelectedBay:true,cutRows:2},'Nested partitions must continue through grandchild bays; paired doors and cut rows must match the final bay dimensions');
  assert.equal(audit.wallMounting3dAudit.length,16,'Rendered wall mounting must be checked on four walls at four face rotations');
  assert.ok(audit.wallMounting3dAudit.every(x=>x.withinRoom===true&&Math.abs(x.wallClearance-.002)<.0005&&Math.abs(x.alongOffset)<.0005&&Math.abs(x.minY-x.requestedY)<.0005),'Every rotated 3D cabinet must stay inside the room, sit 2 mm from its wall, and retain exact centimetre/height anchors: '+JSON.stringify(audit.wallMounting3dAudit));
  assert.equal(audit.wallGridAudit.tested,18004,'Every 1 mm horizontal anchor across all four room walls must be checked');
  assert.deepEqual(audit.wallGridAudit.moveMismatches,[],'Every valid 1 mm horizontal anchor must be accepted; committed checkpoints must preserve exact coordinates without rounding or snapping');
  assert.ok(audit.verticalGridAudit.tested>0,'Every 1 mm vertical anchor from floor to ceiling must be checked on all four walls');
  assert.deepEqual(audit.verticalGridAudit.moveMismatches,[],'Vertical 1 mm anchors must preserve exact heights, and positions above the ceiling must be rejected');
  assert.ok(Object.values(audit.verticalGridAudit.walls).every(x=>x.aboveTopRejected),'Every wall must reject a position 1 mm above its highest legal anchor');
  assert.equal(audit.wallFloorContactAudit.length,4,'Floor contact must be checked on all four walls');
  assert.ok(audit.wallFloorContactAudit.every(x=>x.withinRoom===true&&Math.abs(x.minY)<.0005&&Math.abs(x.requestedY)<.0005),'A wall-mounted cabinet must physically touch the floor at z=0 on every wall without floating: '+JSON.stringify(audit.wallFloorContactAudit));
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
  assert.equal(audit.windowOpeningEdgePrecisionAudit.committed,true,'A real 1 mm window-edge placement below the sill must preserve exact decimal coordinates');
  assert.equal(audit.doorOpeningEdgePrecisionAudit.committed,true,'A real 1 mm door-edge placement must preserve exact decimal coordinates');
  assert.deepEqual(audit.unitCollisionAudit,{oneCmGapRejected:true,exactTwoCmGapAllowed:true},'Adjacent wall units must preserve the physical 2 cm clearance');
  assert.deepEqual(audit.missing,[],'Every visible library card must resolve to a real unit template');
  assert.deepEqual(audit.duplicateCatalogNames,[],'The visible room catalog must not list the same unit twice');
  for(const type of audit.requiredApplianceTypes)assert.ok(audit.availableApplianceTypes.includes(type),'The kitchen catalog must contain a ready-made template for '+type);
  assert.ok(audit.allCount>=110,'The room library should expose the expanded set of unit shapes');
  assert.equal(audit.addedShapes,true,'New representative templates must be available in their category lists');
  assert.ok(audit.premiumKitchenCatalogAudit.count>=45&&audit.premiumKitchenCatalogAudit.missing.length===0,'The kitchen library must include all new ready-made premium cabinet shapes');
  assert.equal(audit.premiumKitchenGeometryAudit.cornerTypes,true,'Corner kitchen units must use the dedicated L-shaped geometry, not a rectangular cabinet');
  assert.equal(audit.premiumKitchenGeometryAudit.hasBothCornerArms,true,'The L-shaped corner unit must contain both physical cabinet arms');
  assert.equal(audit.premiumKitchenGeometryAudit.hoodTemplate,true,'The cooker hood must have a dedicated 3D appliance model');
  assert.deepEqual(audit.premiumKitchenGeometryAudit.applianceWarnings,[],'New kitchen appliance units must pass dimensional validation');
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
  assert.equal(audit.sinkDraft.faucetVisible,true,'The sink top-view SVG must include the faucet neck and spout inside its viewport');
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
  assert.equal(audit.pdfHasRoomPlan,true,'The customer PDF must omit the oversized room plan and redundant standalone wall-elevation pages');
  assert.equal(audit.pdfHasUnitViews,true,'The PDF must include front, side and top unit drawings');
  assert.equal(audit.compactPdf,true,'The PDF must retain focused unit sheets, hide redundant room elevations, and avoid a trailing blank page');
  assert.equal(audit.pdfHasEngineeringSheets,true,'The compact unit sheet must combine dimensioned engineering views, a labeled manufacturing parts table, and the millimetre title block');
  assert.equal(audit.grainDirectionAudit,true,'The grain-preserving optimizer must keep each part aligned to the board grain and pass the overlap/bounds verifier');
  assert.equal(audit.roomToolbar,true,'The room preview must expose one primary collapsible toolbar button');
  assert.equal(audit.windowCollisionBlocked,true,'A wall unit must not be placed across a window opening');
  assert.equal(audit.finishHiddenFromDesign,true,'The finish palette must not appear in the design workspace');
  assert.equal(audit.finishInSettings,true,'The finish palette must be available inside Settings');
  assert.ok(audit.roomWallOpeningAudit.some(x=>x.wall==='front'&&x.hasOpening&&x.visible&&x.ghosted),'A camera-facing wall with a window must remain visible as a translucent cutaway instead of hiding the opening');
  assert.ok(audit.roomWallOpeningAudit.some(x=>x.wall==='back'&&x.hasOpening&&x.visible),'A wall containing the room door must remain visible in the cutaway');
  assert.equal(audit.roomWallOpeningAudit.length,4,'The 3D room must retain all four explicitly identified wall surfaces');
  assert.ok(audit.roomVisualAudit.sinkBasinCount>0&&audit.roomVisualAudit.sinkFaucetCount>0&&audit.roomVisualAudit.sinkDrainCount>0,'The room 3D scene must render a physical sink basin, drain and faucet');
  assert.ok(audit.roomVisualAudit.applianceDetailCount>=5,'The room 3D scene must render recognizable appliance front details, not a blank cabinet-colored box');
  assert.ok(audit.roomVisualAudit.hoodDetailCount>=4,'The room 3D scene must render a physical cooker hood canopy, chimney and fascia');
  assert.equal(audit.blackHeader,'rgb(5, 5, 5)','The main header must be pure black, not green-tinted');
  assert.equal(audit.blackNav,'rgb(5, 5, 5)','The navigation strip must be pure black');
  assert.deepEqual(errors,[],'Room interaction and material selection must not create browser runtime errors');
  console.log('ROOM_INTERACTION_AND_DOOR_MATERIAL_TESTS_PASSED '+JSON.stringify(audit));
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
