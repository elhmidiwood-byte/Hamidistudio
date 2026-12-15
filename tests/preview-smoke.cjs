const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const appSource = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
assert(appSource.includes('woodTexture(isCatalog?{...data,finishTexture:null}:data)'), 'Catalog thumbnails must use neutral material texture and must not inherit a globally selected dark finish texture');
assert(appSource.includes('return lum<80?f:m[k]') && appSource.includes("if(/أسود|اسود|black|جرافيت|فحمي/.test(n))return f"), 'Catalog thumbnails must fall back to the neutral wood palette for dark material colors/names instead of rendering every library unit nearly black');
assert(appSource.includes('HW_ROOM_PREMIUM_SIDE_PANEL_V1') && appSource.includes('data-room-side-close') && appSource.includes('data-room-side-reopen'), 'Room design must expose one collapsible side tool panel with a reopen control');
assert(appSource.includes("marbleTop:it.u.hwMarbleTop===true") && appSource.includes("kind='marble-countertop'") && appSource.includes('appearanceOnly:true') && appSource.includes("const addSlab=") , 'Optional marble top must render as an appearance-only surface for selected units');
assert((appSource.includes("userData.kind='room-dimension-line'") || appSource.includes("userData={kind:'room-dimension-line'}")) && (appSource.includes("userData.kind='room-dimension-label'") || appSource.includes("userData={kind:'room-dimension-label'}")) && appSource.includes('data-room-side-measure') && appSource.includes('data-room-side-grid'), 'Room measurement and alignment grid overlays must be independently switchable');
assert(appSource.includes('hwRoomOpenSinkDimensions') && appSource.includes('hwRoomOpenRoomDimensions'), 'Temporary sink and room dimension dialogs must have functional entry points');
assert(appSource.includes("const isKitchen=()=>typeof CAT!=='undefined'&&CAT[S?.cat]?.[0]==='مطابخ'") && appSource.includes('data-hw-body-white') && appSource.includes('u.hwBodyWhite=true'), 'The optional white body finish must be available only while designing kitchen units and must persist on the selected unit');
assert(!appSource.includes('data-hw-color') && !appSource.includes('Object.entries(colors)') && !appSource.includes('تشطيب الأبواب والضلف') && !appSource.includes('استعادة الأبيض + البلوط'), 'The old always-visible multi-color body/door palette must be removed, not merely hidden');
assert(appSource.includes("u?.hwBodyWhite===true&&typeof CAT!=='undefined'&&CAT[S?.cat]?.[0]==='مطابخ'") && appSource.includes("base='#f2f0e9'"), 'The white-body option must reach the shared 3D material palette only for kitchen previews');
assert(appSource.includes("whiteBody=u.hwBodyWhite===true&&typeof CAT!=='undefined'&&CAT[S?.cat]?.[0]==='مطابخ';data.whiteBody=whiteBody;data.finishColors=whiteBody?['#f2f0e9','#d8d5cc','#f2f0e9',d]") && appSource.includes('bodyTexture=data.whiteBody?null:wood') && appSource.includes('data.whiteBody&&!isDoor?null:wood.clone()'), 'The optional white kitchen body must be a solid white material across all body faces while doors retain their selected wood finish');
assert(appSource.includes('id="HW_KITCHEN_BODY_WHITE_CONTROL_V1"') && appSource.includes('#hw-finish-workspace .hw-body-white-control'), 'The single kitchen-only white-body option must use compact styling');
assert(appSource.includes('id="HW_FINAL_DESIGN_CASCADE_V1"') && appSource.includes('#pv #hw-finish-workspace{') && appSource.includes('#pv .hw3d-additions>[data-hw-add-toggle]'), 'The final cascade must keep the white-body checkbox and structural tools in the compact neutral layout after all legacy styles load');
assert(appSource.includes('.shp .hw3d-catalog-thumb>svg{width:100%!important;height:100%!important;max-height:none!important;padding:0!important;}') && appSource.includes('.shp .hw3d-catalog-thumb{height:148px!important;}') && appSource.includes('@media(max-width:430px){.shp .hw3d-catalog-thumb{height:118px!important;}}'), 'Catalog unit previews must fill the card height on desktop and mobile instead of being shrunk by the generic card SVG rule');
assert(appSource.includes('id="HW_COMPACT_ADDITIONS_TRAY_V2"') && appSource.includes('grid-template-columns:repeat(auto-fit,minmax(76px,1fr))') && appSource.includes('grid-template-columns:repeat(4,minmax(0,1fr))'), 'Structural additions must use a compact responsive icon grid instead of a tall wrapped button list');
assert(appSource.includes('[data-hw-add-status]{grid-column:1/-1') && appSource.includes('[data-hw-add-cancel]{min-height:32px'), 'Structural additions guidance and cancel action must remain visible and compact');
assert(appSource.includes('HW_SIMPLE_ADDITIONS_DROPDOWN_V1') && appSource.includes('data-hw-add-select') && appSource.includes('hwChooseAddTool'), 'Structural additions must use one compact dropdown while retaining working legacy tool actions');
assert(appSource.includes('data-room-side-lock') && appSource.includes("reason:'unit-locked'"), 'Room units must support locking and unlocking movement from the design panel');
assert(appSource.includes('data-room-side-move') && appSource.includes('hwMoveMode') && appSource.includes("S.room?.hwMoveMode!==true"), 'Room units must stay selectable/editable without moving until the explicit move mode is enabled');
assert(appSource.includes('function catalogFallback(host,reason,error)') && appSource.includes("host.closest('.hw3d-catalog-thumb');thumb?.classList.add('hw3d-thumb-fallback')"), 'A failed catalog 3D render must keep a visible SVG fallback and release the card instead of leaving a blank canvas');
assert(appSource.includes("catalogFallback(host,'catalog-data-unavailable')") && !appSource.includes('delete window.__hwCatalogUnitModels?.[catalog]'), 'A temporary missing catalog model must not be deleted before its thumbnail can recover');
assert(appSource.includes('.hw3d-catalog-thumb.hw3d-thumb-ready>svg{display:none!important') && appSource.includes('.hw3d-catalog-thumb.hw3d-thumb-fallback .hw3d-catalog-canvas{display:none!important'), 'Catalog cards must show exactly one large visual: the finished 3D image or the SVG fallback, never both');
assert(appSource.includes('.shp .hw3d-catalog-thumb{height:164px!important') && appSource.includes('.hw-room-library-card .hw3d-catalog-thumb{height:154px!important'), 'Unit catalog thumbnails must occupy the card image area instead of shrinking to a small icon');

assert(appSource.includes('class="fr-tools"') && appSource.includes('<summary>＋ إضافة</summary>') && appSource.includes('<summary>↔ المقاس</summary>'), 'Free design must use a compact horizontal toolbar with dropdown tools instead of stacked controls');
assert(appSource.includes('function frRemoveSelected()') && appSource.includes('function frApplyDimension(axis,value)') && appSource.includes('function frSplitNode(u,path,d,a)'), 'Free design add, remove and dimension tools must update the existing unit tree');
assert(appSource.includes("frApplyDimension(\\'d\\'") && appSource.includes("frDragBegin(\\'v\\'") && appSource.includes('frMerge()'), 'Free design depth editing, divider movement and divider removal must remain available');
assert(appSource.includes('⚙ خصائص الجزء المحدد') && appSource.includes("frSet(\\'c\\',this.value)"), 'Free design properties must be contextual and only open when requested');
assert(!appSource.includes('نسخ الجزء') && !appSource.includes('أداة نسخ'), 'The free design toolbar must not add a copy tool');
assert(appSource.includes('const dragTenth=value=>Math.round((Number(value)||0)*10)/10;'), 'Pointer dragging must preserve 1 mm placement increments instead of rounding to whole centimeters');
assert(appSource.includes('h.object.userData.key===nearest.object.userData.key') && appSource.includes('const nearest=hits[0]||null;'), 'Room pointer picking must keep shelf hits scoped to the nearest visible unit so a farther overlapping shelf cannot steal the drag gesture');
assert(appSource.includes('if(activeBeforeStart&&!window.__hwRoom3dFinishedPointerIds?.has(activeBeforeStart.pointerId))return false;') && appSource.includes('window.__hwRoom3dActiveDrag=null;'), 'Only one renderer may own a physical pointer gesture until its matching finish; stale renderer instances must not overwrite another unit placement');
assert(appSource.includes('if(!renderer.domElement.isConnected||(e.target!==renderer.domElement&&!renderer.domElement.contains(e.target)))return;'), 'Mouse and touch gestures must start on the active room canvas, never bubbled sibling controls or a replaced canvas');
assert(!appSource.includes('if(cancelled||!d.validMove)setPlacement(d.g,d.original'), 'A browser pointercancel after a valid drag must not roll the unit back to its original location');
assert(appSource.includes('Math.hypot(e.clientX-dragCandidate.startX,e.clientY-dragCandidate.startY)>4'), 'A unit should respond to a short, deliberate pointer movement without requiring a large pickup gesture');
assert(appSource.includes('for(let distance=.5;distance<=wallLimit;distance+=.5)') && appSource.includes('distance<coarseDistance-.001;distance+=.1'), 'Collision recovery should avoid expensive 1 mm full-wall scans while refining the chosen position back to 1 mm precision');

assert(appSource.includes('id="HW_NEUTRAL_DESIGN_SYSTEM_V2"'), 'The application must use the restrained beige/black/white design system instead of the green accent treatment');
assert(appSource.includes('details>summary{cursor:pointer;min-height:34px') && appSource.includes('select{min-height:38px'), 'Native and collapsible dropdown controls must share consistent sizing and spacing');
assert(appSource.includes('--nv:#292825') && appSource.includes('--gd:#ded6ca') && appSource.includes('nav button.on{background:#ded6ca!important;color:#292825!important}'), 'The app navigation and brand tokens must use black with a beige active state, not green or bright gold');
assert(appSource.includes('.hw-room-preview-tools .hw-room-add-unit-top,.hw-room-panel .hw-rflow-btn,.hw-room-panel-v3 .hw-rflow-btn.primary'), 'Room primary controls must use the same neutral black styling');
assert(appSource.includes("n:'بيج رملي'") && appSource.includes("n:'أبيض وأسود'") && appSource.includes("n:'كونتراست أبيض وأسود'"), 'Room and furniture palettes must include beige, white and black combinations');
assert(appSource.includes("'وحدة مخزن مطبخ طويلة'") && appSource.includes("'سرير مفرد بظهرية مرتفعة'") && appSource.includes("'وحدة تلفزيون حائط كاملة'") && appSource.includes("'كاونتر استقبال بواجهة'"), 'The expanded catalog must cover additional kitchen, bedroom, living-room and retail furniture forms');
assert(appSource.includes('.hw-room-library-grid{grid-template-columns:repeat(auto-fill,minmax(145px,1fr))!important') && appSource.includes('.hw-room-library-card svg{width:100%!important;height:112px!important'), 'Furniture library cards must use a clearer, responsive visual catalog layout');
assert(appSource.includes('function rmFilterLibrary(query)') && appSource.includes('class="hw-library-search"') && appSource.includes('aria-label="ابحث في مكتبة الوحدات"'), 'The expanded furniture catalog must provide accessible live search in add and edit flows');
assert(appSource.includes('<html lang="ar" dir="rtl" data-theme="light">'), 'Hammidi Studio must keep its approved light interface even when the device uses dark mode');
assert(!appSource.includes('new THREE.EdgesGeometry(geo)'), 'Room furniture should not draw a wireframe outline around every board');
assert(appSource.includes('function rmStep(delta){') && appSource.includes('const d=rmDim(it),floor=d.floor,rot=+p.rot||0,limit='), 'Room placement step controls must preserve the selected unit rotation without an undefined variable');
assert(appSource.includes('map.repeat.set(Math.max(.02,part.width/span),Math.max(.02,part.height/span))') && appSource.includes('map.offset.set((part.x+geometryWidth/2)/span,part.y/span)'), 'Wood grain must use stable unit-space coordinates across adjacent boards');
assert(appSource.includes('part.x+part.width/2-(item.centerX||0)') && !appSource.includes('part.x+part.width/2-item.w/2'), '3D furniture parts must be centered on measured physical bounds, not shifted by half their width');
assert(appSource.includes('handle.position.set((hx-(item.centerX||0))/100'), '3D handles must share the same physical origin as their door and drawer parts');
assert(!appSource.includes('${u.n}') && !appSource.includes('${x.u.n}') && !appSource.includes('value="${u.n}"'), 'Unit names must always be HTML-escaped before rendering into text or quoted attributes');
assert(appSource.includes('rmSafe(u.n)') && appSource.includes('rmSafe(x.u.n)'), 'Unit name output must pass through the shared HTML escape helper');
assert(appSource.includes('hwFreeWoodGrain_') && appSource.includes('hw3dWoodGrain_') && !appSource.includes('id="hwWoodGrain"'), 'Repeated unit previews must use unique SVG wood-grain IDs');
assert(appSource.includes('data-fr-drag-line') && appSource.includes('data-fr-drag-handle'), 'Free-layout drag controls must be scoped to their SVG instead of duplicate document IDs');
assert(appSource.includes('window.hwRoomShowEditCategories=function') && appSource.includes('window.hwRoomShowEditCategories()'), 'Changing a unit shape must use the deterministic room-editor category transition');
assert(!appSource.includes('window.rmSetRoomColor=function'), 'Room color changes must not leave an unused setter in the design workspace');
assert(appSource.includes('wallClearance') && appSource.includes('faceQ'), 'Wall placement must anchor transformed bounds to the wall plane without rotating through it');
assert(appSource.includes('data-rm-pos="wall"') && appSource.includes("['back','front','right','left'].map(w=>'<option value=\"'+w+'\" ") && appSource.includes("right:'الأيمن',left:'الأيسر'"), 'The selected room unit must expose a four-wall selector with a stable selected wall');
assert(appSource.includes("const wallControl=selected&&pos&&selected.u.ty!=='bed'?") && appSource.includes("rmSetPos(\\'wall\\',this.value)"), 'The active design workspace must render the four-wall selector with a valid inline handler');
assert(appSource.includes('step="0.1" inputmode="decimal"') && appSource.includes("if(k==='wall'&&it.u.ty!=='bed'&&['back','front','left','right'].includes(v)){wall=v}"), 'Wall distance and floor height controls must accept 1 mm precision and keep the offset when switching walls');
assert(appSource.includes('S.room.positionError=') && appSource.includes('role="status"'), 'Blocked manual placement must explain the collision instead of silently ignoring the requested position');
assert(appSource.includes("plasterCtx.fillStyle='#ffffff';plasterCtx.fillRect(0,0,256,256)"), 'Plaster texture must be neutral so it does not tint the user-selected room wall color');
assert(appSource.includes('sun.shadow.mapSize.set(1024,1024)') && appSource.includes('sun.shadow.normalBias=.025') && appSource.includes('sun.shadow.camera.updateProjectionMatrix()'), 'Room 3D lighting must use sufficient soft-shadow resolution and a room-sized shadow frustum');
assert(!appSource.includes('stroke="#e7d4b3"') && !appSource.includes('stroke="#d9e8ed"') && !appSource.includes('stroke="#f5e7ce"'), 'Preview and library must not render the unwanted pale/white door lines');
assert(appSource.includes('stroke-opacity=".52"') && appSource.includes("edge=f.kind==='shelf'" ) && appSource.includes('shape-rendering:geometricPrecision') && appSource.includes('cam=620'), '3D furniture must show subtle dark board edges, clearer shelf fronts and stronger perspective without pale/white outlines');
assert(appSource.includes('thumbMode?280:200') && appSource.includes('thumbMode?230:180') && appSource.includes('shape-rendering:geometricPrecision'), 'Shared unit thumbnails must use high-resolution geometry and smooth outlines');
assert(appSource.includes('const renderer=window.hwUnifiedThumbnailRenderer||catalogPreview') && appSource.includes('const currentRenderer=window.hwUnifiedThumbnailRenderer||catalogPreview') && appSource.includes('(window.hwUnifiedThumbnailRenderer||catalogPreview)(u)'), 'Library, wizard, saved-unit and quote thumbnails must use the canonical premium SVG renderer directly, with the original catalog renderer as fallback');
assert(appSource.includes('HW_UNIFIED_REALISTIC_THUMBNAILS_V1') && appSource.includes('.hw-room-library-card svg{height:148px!important') && appSource.includes('.hw-rflow-preview svg{max-height:260px!important}'), 'Library, wizard, editor and saved-unit cards must display the enlarged canonical unit model');
assert(appSource.includes('data-hw-visual-quality="premium"') && appSource.includes('feGaussianBlur') && appSource.includes('shape-rendering:geometricPrecision'), 'Shared unit previews must use premium depth shading and smooth geometry');
assert(appSource.includes('window.hwGetCatalogUnit3dData=token=>unit3dDataFor(window.__hwCatalogUnitModels?.[token],{includeDoors:true})') && appSource.includes('data-hw-unit-token=') && appSource.includes('renderer.domElement.toDataURL(\'image/png\')'), 'Catalog cards must request a door-inclusive parametric model through the real Three.js material pipeline');
assert(appSource.includes('function pumpCatalog()') && appSource.includes('new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)') && appSource.includes('catalogBusy=false;pumpCatalog()'), 'Catalog 3D thumbnails must render lazily and sequentially so mobile devices do not exhaust WebGL contexts');
assert(appSource.includes('isCatalog?1:1.65') && appSource.includes('renderer.shadowMap.enabled=!isCatalog'), 'Catalog snapshots must use a lightweight 1x render scale without shadow maps while interactive previews retain full quality');
assert(appSource.includes('.hw3d-catalog-thumb>svg') && appSource.includes('.hw3d-catalog-canvas canvas,.hw3d-catalog-canvas img'), 'Catalog cards must retain an accessible SVG fallback until the realistic 3D snapshot is ready');
assert(appSource.includes('.hw3d-catalog-canvas:empty{pointer-events:none!important}') && appSource.includes('.hw3d-catalog-canvas{background:transparent}'), 'An empty or failed WebGL canvas must never cover the SVG fallback on desktop or mobile');
assert(appSource.includes('alpha:isCatalog') && appSource.includes('if(isCatalog)renderer.setClearColor(0x000000,0)') && appSource.includes('if(!isCatalog){const ground='), 'Catalog 3D snapshots must preserve transparent backgrounds and the SVG card illustration beneath the model');
assert(appSource.includes('cutStartMarkMode') && appSource.includes('cutFinishMarkMode') && appSource.includes('cutPickMarkEdge'), 'Manual edge marking must use an explicit enter/select/finish workflow with direct edge selection');
assert(appSource.includes('groovePick=marks?.pickedEdge') && appSource.includes('groove-selected') && appSource.includes('m.pickedEdge=edge'), 'Manual groove marking must visibly highlight the exact selected board edge instead of leaving the selection unclear');
assert(appSource.includes('if(!S.cutManualMarkMode){') && appSource.includes('S.cutMarkOverridesDraft=JSON.stringify(S.cutMarkOverrides||{})') && appSource.includes('S.cutMarkOverrides=JSON.parse(S.cutMarkOverridesDraft)'), 'Switching between edge and groove modes must preserve the original cancel snapshot for the whole marking session');
assert(appSource.includes('class="hw-cut-overlay"') && appSource.includes('تعليم الشريط') && appSource.includes('تعليم المفحار'), 'Cutting workspace must keep marking controls compact and show a focused marking mode only while active');
assert(appSource.includes('.hw3d-catalog-thumb.hw3d-thumb-ready>svg{display:none!important;visibility:hidden!important;opacity:0!important}') && appSource.includes('.hw3d-catalog-canvas img{background:transparent!important}') && appSource.includes('distance=maxSize*(isCatalog?1.85:2.72)'), 'A completed catalog snapshot must replace the SVG fallback with one larger, tightly framed 3D image');
assert(appSource.includes('.shp .hw3d-catalog-thumb{height:164px!important;min-height:164px!important}') && appSource.includes('.shp .hw3d-catalog-canvas img{width:100%!important;height:100%!important;object-fit:contain!important'), 'Unit catalog cards must give their single preview most of the card area without clipping');
assert(appSource.includes('new THREE.MeshPhysicalMaterial({color:hexColor(baseColor') && appSource.includes('bumpScale:.00045') && appSource.includes('clearcoat:.035') && appSource.includes('roughness:.78') && appSource.includes("if(lightness(base)<92)base='#c5b49c'") && appSource.includes('renderer.toneMappingExposure=1.16'), 'Catalog units must use a lighter, matte wood finish with softened relief instead of near-black glossy surfaces');
assert(appSource.includes('new THREE.MeshPhysicalMaterial({color,map,bumpMap:map,bumpScale:.001,roughness:Math.max(.56,rough-.08)') && appSource.includes("opacity:.3"), 'Room renderer must share the premium wood finish and board edge definition');
assert(!appSource.includes("if(part.kind==='door'&&(item.parts||[]).some(p=>p.kind==='shelf')){faceMat.transparent=true;faceMat.opacity=.42"), 'Solid wood doors must never become transparent just because the unit contains shelves; only explicit glass parts may be transparent');
assert(appSource.includes('alongSign(dragWall)*alongSign(hit.wall)'), 'Dragging between walls must preserve the grabbed point and avoid snapping the unit center to the pointer');
assert(!appSource.includes('stroke="#ffffff" stroke-opacity=".42"'), 'Door thumbnails must not draw the unwanted white glass highlight');
assert(appSource.includes('id="hw-startup-splash"') && appSource.includes('<strong>الحميدي وود</strong>') && appSource.includes('<span>اختيارك المظبوط</span>'), 'Startup splash branding/copy is incomplete');
assert(appSource.includes('hwLogoReveal') && appSource.includes('hwTextReveal') && appSource.includes('3000-(performance.now()-started)') && appSource.includes("font-family:'El Messiri'"), 'Startup splash must animate the logo and use the premium Arabic display font');
const splashStart = appSource.indexOf('<div id="hw-startup-splash"');
const splashEnd = appSource.indexOf('</div>', splashStart);
const splashMarkup = splashStart >= 0 && splashEnd >= 0 ? appSource.slice(splashStart, splashEnd + 6) : '';
assert(splashMarkup.includes('src="./pwa-icon.svg?v=23"') && appSource.includes('background:radial-gradient') && !splashMarkup.includes('src="./icon.svg"'), 'Startup splash must use the current beige-and-black PWA brand icon and warm light background');
assert(appSource.includes('body:not(.hw-app-ready)>header') && appSource.includes("window.dispatchEvent(new Event('hw:app-ready'))"), 'The old app UI must remain hidden until the first app render is complete');
assert(appSource.includes('3000-(performance.now()-started)') && appSource.includes("splash.style.display='none'") && appSource.includes('transition:opacity .5s ease'), 'Startup splash must remain visible long enough and fully clear before revealing the app');
const appManifest = JSON.parse(fs.readFileSync(path.join(__dirname, '../manifest.json'), 'utf8'));
const appIcon = fs.readFileSync(path.join(__dirname, '../pwa-icon.svg'), 'utf8');
assert.equal(appManifest.name, 'Hammidi Studio');
assert.equal(appManifest.short_name, 'Hammidi Studio');
assert(appIcon.includes('<rect width="512" height="512" fill="#f3eadb"/>') && appIcon.includes('fill="#111111"'), 'Mobile launch icon must use the approved beige field and black brand mark');
assert.deepEqual(appManifest.icons, [
  {src:'./pwa-icon.svg?v=23',sizes:'any',type:'image/svg+xml',purpose:'any'}
], 'Android and desktop installs must receive the refreshed white-and-black brand icon');
assert(appSource.includes('rel="icon" type="image/svg+xml" href="./pwa-icon.svg?v=23"') && appSource.includes('rel="shortcut icon" type="image/svg+xml" href="./pwa-icon.svg?v=23"'), 'Browser favicon links must use the current versioned beige-and-black brand icon');
const serviceWorkerSource = fs.readFileSync(path.join(__dirname, '../service-worker.js'), 'utf8');
assert(serviceWorkerSource.includes('hamidi-studio-v33') && serviceWorkerSource.includes('self.clients.claim()') && !serviceWorkerSource.includes('client.navigate(client.url)'), 'New service worker must claim clients without interrupting active page execution');
assert(appSource.includes('HW_PWA_UPDATE_V12') && appSource.includes('addEventListener(\'controllerchange\'') && appSource.includes('hadControllerAtStartup=!!navigator.serviceWorker.controller') && appSource.includes('window.location.reload()'), 'Existing PWA tabs must reload after updates without forcing a redundant first-install reload');
assert(appManifest.start_url === './?app_version=28', 'Installed app start URL must be versioned to refresh its launch entry');
assert(appSource.includes('visibilitychange') && appSource.includes('addEventListener(\'focus\',checkForUpdate)'), 'PWA must recheck for updates when the app returns to the foreground');
assert(appSource.includes("const knownType=!u.ty||u.ty==='free'||!!u.tree||!!TY[u.ty]||!!GX[u.ty];if(!knownType)return;"), 'Room placement must ignore corrupted or unsupported saved unit types rather than rendering invalid geometry');
assert(appSource.includes("S.sel=Number.isInteger(+S.sel)&&+S.sel>=0&&+S.sel<S.u.length?Math.floor(+S.sel):0;"), 'Saved negative, non-integer or out-of-range unit selections must be normalized before rendering');
assert(appSource.includes('if(!Number.isInteger(S.sel)||S.sel<0||S.sel>=S.u.length)S.sel=0;'), 'Legacy unit editor must recover safely from an invalid selection instead of reading ty from undefined');
assert(appSource.includes('if(!Array.isArray(S.u)||!S.u.length){S.room=S.room||{};S.room.view=true;S.room.editing=false;S.room.editDraft=null;'), 'An empty project must return to the room workspace without constructing a phantom unit');
assert(!["#15803d","#21b45b","#315b3e","#385b40","#41945b","#35513a","#426349","#36543b","#355b3d","#31553b","#354d3b","#23834b","#14532d","#174c38","#20bd68","#4d7556","#345b40","#31583c","#53665a","#49664f","#405447","#4a5a4d","#718b75","#46574a","#304d38","#ccebd5","#e3f0df","#eaf0e9","#f0f3ef","#e1e5df","#e0e4de","#dfe3dd","#dfe5dc"].some(color=>appSource.toLowerCase().includes(color)), 'The application UI must not retain the previous green palette, including status, room, cutlist and contact accents');
assert(!appSource.includes('أخضر: متبقي قابل للاستغلال'), 'Cutlist legend must use the neutral palette wording');
assert(!appSource.includes('أخضر باهت') && appSource.includes('<option value="sage">بيج حجري</option>'), 'Room color presets must not offer the retired green tint under a green label');
const paletteTokens=appSource.match(/#[0-9a-fA-F]{6}\b|rgba?\([^)]*\)/g)||[];
const nonWhatsAppGreenTokens=paletteTokens.filter(token=>{
  if(token.toLowerCase()==='#25d366'||token.toLowerCase()==='#052e16')return false;
  let rgb;
  if(token[0]==='#'){rgb=[0,2,4].map(i=>parseInt(token.slice(i+1,i+3),16))}
  else{const values=token.slice(token.indexOf('(')+1,-1).split(/[,/ ]+/).filter(Boolean).slice(0,3).map(Number);if(values.length!==3||values.some(v=>!Number.isFinite(v)))return false;rgb=values}
  return rgb[1]>rgb[0]+8&&rgb[1]>rgb[2]+8&&rgb[1]>80;
});
assert.deepEqual(nonWhatsAppGreenTokens,[], 'No green-tinted interface colors may remain outside WhatsApp brand green');
assert(appSource.includes("hsl(38,28%,'+(82-shade)+'%)") && !appSource.includes("hsl('+hue+',55%,78%)"), 'Cutting piece colors must use warm neutral shades rather than cycling through green hues');

assert(appSource.includes('.ft .lk a.w{background:#25d366;border-color:#25d366') && appSource.includes('background:#25d366;color:#fff') && appSource.includes('.wa{position:fixed;left:14px') && appSource.includes('width:46px;height:46px') && appSource.includes('.wa svg{width:24px;height:24px'), 'WhatsApp controls must retain brand green with a compact floating icon');
assert(appSource.includes('.wa>svg[aria-hidden="true"]{width:24px!important;height:24px!important;flex:0 0 24px!important}'), 'WhatsApp icon must override the shared 16px icon rule');
assert(!appSource.toLowerCase().includes('sha'+'hin') && !appSource.includes(String.fromCharCode(1588,1575,1607,1610,1606)) && !appSource.includes('hammidi-'+'shahin'), 'The AI assistant UI, API calls, and launcher must be completely removed from the app');
assert(appSource.includes("document.body.classList.toggle('hw-design-page',tab==='u')") && appSource.includes('.hw-design-page .wa{display:none!important}'), 'The floating WhatsApp button must be hidden only on the Design page');
assert(!appSource.includes("S.u=S.u.filter(u=>u.ty!=='chair'&&u.ty!=='sofa')"), 'Loading the application must preserve legacy saved units rather than silently deleting them');
assert(appSource.includes('data-room-svg-fallback') && appSource.includes('roomFallback.hidden=true'), 'Room preview must retain its SVG fallback when Three.js or WebGL is unavailable');
assert(appSource.includes('controls.enablePan=true') && appSource.includes('THREE.TOUCH.DOLLY_PAN'), 'Room two-finger pan/zoom controls are missing');
assert(appSource.includes('HW_ROOM_WORKSPACE_EXPANSION_V1') && appSource.includes('grid-column:1/-1') && appSource.includes('height:clamp(620px,78vh,960px)'), 'Desktop room workspace must expand across the available layout and use a larger viewport');
assert(appSource.includes('data-room-control="zoom-in"') && appSource.includes('data-room-control="zoom-out"') && appSource.includes('data-room-control="home"') && appSource.includes('data-room-control="fullscreen"'), 'Room preview must expose accessible zoom, reset, and fullscreen controls on mobile');
assert(appSource.includes('if(!R.hwOpeningsInitialized){') && appSource.includes('if(R.openings.length===0){') && appSource.includes('R.hwOpeningsInitialized=true;') && appSource.includes("else R.openings=R.openings.filter(o=>o&&['door','window'].includes(o.type));"), 'New rooms must receive editable default door/window openings while saved partial opening sets remain unchanged');
assert(appSource.includes("typeof window.hwRoomOpeningEditorHTML==='function'?window.hwRoomOpeningEditorHTML():''"), 'Room preview must expose the door/window editor without requiring a Settings detour');
assert(appSource.includes('HW_STUDIO_PREMIUM_ROOM_UI_V1') && appSource.includes('.hw-room-opening-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))'), 'Room controls must use the refined responsive visual system');
assert(appSource.includes('height:clamp(420px,66svh,680px)') && appSource.includes('root.requestFullscreen'), 'Mobile room preview must have a larger responsive canvas and fullscreen support');
assert(appSource.includes('HW_ROOM_VISUAL_FIT_V2') && appSource.includes('height:clamp(700px,84vh,1100px)') && appSource.includes('height:clamp(520px,72svh,760px)'), 'Room preview must use a genuinely larger responsive canvas on desktop and mobile');
assert(appSource.includes('maxRoom*.84,maxRoom*.60,maxRoom*.70') && appSource.includes('insideSpan*.16'), 'Room camera must start closer to the room and allow a useful zoom range');
assert(appSource.includes('hwOrthoWood') && appSource.includes('vector-effect="non-scaling-stroke"') && appSource.includes("isShelf?'#d0a574'"), 'Three-angle design views must show wood grain and visible board/shelf edges instead of flat brown blocks');
assert(appSource.includes(String.raw`!/^door\d+$/.test(p.id)`), 'Interior orthographic preview must correctly filter numeric door part IDs');
assert(appSource.includes('Canonical unit thumbnail refresh skipped') && appSource.includes("if(S.tab==='u')r()"), 'Unit catalog must repaint after the canonical thumbnail renderer becomes available');
assert(!appSource.includes('اتجاه عروق القطعة') && !appSource.includes('grainAxis'), 'Manual cutting must not ask the user to choose grain direction');
assert(appSource.includes('edgeBandEdges:{longFront:ea>=1,longBack:ea>=2,shortLeft:eb>=1,shortRight:eb>=2}') && appSource.includes('data-edge-band=') && appSource.includes('edgeBandNames(x.p)') && appSource.includes('شريط الحواف حسب القطعة'), 'Cutting layouts must identify every required edge on each individual part, preserve it through optimization, and list the banded sides clearly');
assert(appSource.includes("if(!S.cutStrategyUserSet)S.cutStrategy='grain'") && appSource.includes('if(!S.cutStrategyUserSet)S.cutStrategy=\'grain\';') && appSource.includes('S.cutStrategyUserSet=true') && appSource.includes("(S.cutStrategy||'grain')==='waste'") && appSource.includes("const allowRotate=(S.cutStrategy||'grain')==='waste'") && appSource.includes("base.cutStrategy='grain'"), 'Lengthwise wood-grain preservation must be the default immediately after restoring legacy state and in every designed/manual cutting workflow unless the user explicitly selects rotation');
assert(appSource.includes("k=='n'||k=='rule'||k=='spec'") && appSource.includes("placeholder=\"مثال: طول 20 سم\"") && appSource.includes("x.a.spec||'—'"), 'Accessory dimensions/specifications must be editable and printed beside handle and hardware quantities');

(async () => {
  const browser = await chromium.launch({headless:true});
  const page = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];
page.on('dialog',dialog=>dialog.accept());
  page.on('pageerror',e=>errors.push('PAGE '+e.message+' '+e.stack));
   page.on('console',m=>{if(m.type()==='error')errors.push('CONSOLE '+m.text()+' '+JSON.stringify(m.location()))});
try {
    await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle',timeout:60000});
    await page.waitForFunction(()=>document.body.classList.contains('hw-app-ready')&&document.querySelector('#hw-startup-splash')?.style.display==='none',null,{timeout:7000});
    const darkCatalogMaterialAudit=await page.evaluate(()=>{
      const savedMats=S.mats,token='dark-material-regression',name=Object.keys(TPL)[0],unit=nu(name,TPL[name]);
      try{
        S.mats=[{id:unit.bm,n:'أسود',hexColor:'#101010'},{id:unit.fm,n:'أسود',hexColor:'#101010'}];
        window.__hwCatalogUnitModels[token]=JSON.parse(JSON.stringify(unit));
        const data=window.hwGetCatalogUnit3dData(token),colors=data?.finishColors||[];
        const luminance=color=>{const h=String(color||'').replace('#',''),v=h.length===3?h.split('').map(c=>parseInt(c+c,16)):h.match(/../g)?.map(c=>parseInt(c,16))||[0,0,0];return .2126*v[0]+.7152*v[1]+.0722*v[2]};
        return {name,colors,luminance:luminance(colors[0]),bodyIsNeutral:luminance(colors[0])>=80};
      }finally{S.mats=savedMats;delete window.__hwCatalogUnitModels[token]}
    });
    assert.ok(darkCatalogMaterialAudit.bodyIsNeutral,'A black material selection must not turn every unit-library thumbnail black: '+JSON.stringify(darkCatalogMaterialAudit));
    let kitchenBodyWhiteAudit;
    try {
      await page.evaluate(()=>{
        window.__hwBodyWhiteTestRestore={cat:S.cat,tab:S.tab,u:S.u,sel:S.sel,room:S.room};
        const name=CAT[0][1][0];S.tab='u';S.cat=0;S.u=[nu(name,TPL[name])];S.sel=0;S.room=null;sv();r();
      });
      await page.waitForSelector('#hw-finish-workspace [data-hw-body-white]',{timeout:7000});
      kitchenBodyWhiteAudit=await page.evaluate(()=>{
        const input=document.querySelector('#hw-finish-workspace [data-hw-body-white]');
        const controlVisible=!!input;
        const layoutDisplay=getComputedStyle(document.querySelector('#hw-finish-workspace')).display;const controlRect=input.closest('.hw-body-white-control').getBoundingClientRect();
        const beforeData=hwGetCurrentUnit3dData()||{},before=beforeData.finishColors?.[0]||null;
        input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}));
        const saved=S.u[S.sel].hwBodyWhite===true,after=hwGetCurrentUnit3dData()||{};
        const white=after.finishColors?.[0]||null,side=after.finishColors?.[1]||null,light=after.finishColors?.[2]||null,doorColorPreserved=after.finishColors?.[3]===beforeData.finishColors?.[3],whiteBody=after.whiteBody===true;
        S.cat=1;r();
        return {controlVisible,layoutDisplay,controlWidth:Math.round(controlRect.width),before,white,side,light,doorColorPreserved,whiteBody,saved,doorPalette:!!document.querySelector('[data-hw-color="door"]')};
      });
      await page.waitForFunction(()=>!document.querySelector('#hw-finish-workspace [data-hw-body-white]'),null,{timeout:5000});
      kitchenBodyWhiteAudit.nonKitchenControlHidden=true;
    } finally {
      await page.evaluate(()=>{
        const old=window.__hwBodyWhiteTestRestore;if(!old)return;
        S.cat=old.cat;S.tab=old.tab;S.u=old.u;S.sel=old.sel;S.room=old.room;delete window.__hwBodyWhiteTestRestore;sv();r();
      });
    }
    if(!kitchenBodyWhiteAudit?.controlVisible||kitchenBodyWhiteAudit.layoutDisplay!=='flex'||kitchenBodyWhiteAudit.controlWidth<80||!kitchenBodyWhiteAudit.saved||kitchenBodyWhiteAudit.white!=='#f2f0e9'||kitchenBodyWhiteAudit.side!=='#d8d5cc'||kitchenBodyWhiteAudit.light!=='#f2f0e9'||!kitchenBodyWhiteAudit.whiteBody||!kitchenBodyWhiteAudit.doorColorPreserved||kitchenBodyWhiteAudit.before==='#f2f0e9'||!kitchenBodyWhiteAudit.nonKitchenControlHidden||kitchenBodyWhiteAudit.doorPalette)
      throw new Error('Kitchen-only white body finish behavior failed: '+JSON.stringify(kitchenBodyWhiteAudit));
    console.log('KITCHEN_BODY_WHITE_ONLY_AUDIT '+JSON.stringify(kitchenBodyWhiteAudit));

    const catalog3dFixture=await page.evaluate(()=>{
      const unit=nu('دولاب 3 ضلف',TPL['دولاب 3 ضلف']);
      const host=document.createElement('div');host.id='hw-catalog-3d-regression-fixture';
      Object.assign(host.style,{position:'fixed',top:'6px',right:'6px',width:'230px',height:'170px',zIndex:'100000',background:'#fff'});
      host.innerHTML=qprev(unit);document.body.appendChild(host);
      const token=host.querySelector('[data-hw-unit-token]')?.dataset.hwUnitToken||'',catalogData=hwGetCatalogUnit3dData(token);return {token,fallback:!!host.querySelector('[data-hw-thumbnail]'),modelParts:hwGetDesignModel(unit).parts.length,catalogDoorParts:catalogData?.parts?.filter(p=>p.kind==='door'||p.kind==='glass').length||0,catalogShowDoors:catalogData?.showDoors===true};
    });
    if(!catalog3dFixture.token||!catalog3dFixture.fallback||catalog3dFixture.modelParts<3||catalog3dFixture.catalogDoorParts<1||!catalog3dFixture.catalogShowDoors)throw new Error('Catalog 3D fixture must include real door parts in its 3D model: '+JSON.stringify(catalog3dFixture));
    await page.waitForFunction(()=>{const host=document.querySelector('#hw-catalog-3d-regression-fixture [data-hw-unit-canvas]');return !!host?.querySelector('img')||host?.dataset.hwUnitError==='webgl-unavailable'},{timeout:20000});
    const catalog3dAudit=await page.evaluate(()=>{const root=document.querySelector('#hw-catalog-3d-regression-fixture'),thumb=root?.querySelector('.hw3d-catalog-thumb'),host=root?.querySelector('[data-hw-unit-canvas]'),img=host?.querySelector('img'),svg=thumb?.querySelector(':scope>svg'),imgRect=img?.getBoundingClientRect(),thumbRect=thumb?.getBoundingClientRect(),snapshotReady=!!img&&img.complete&&img.naturalWidth>0,svgHidden=!!svg&&getComputedStyle(svg).display==='none',imageCoverage=imgRect&&thumbRect?imgRect.width*imgRect.height/Math.max(1,thumbRect.width*thumbRect.height):0;const result={snapshotReady,webglError:host?.dataset.hwUnitError||null,svgHidden,imageCoverage,visibleVisualCount:Number(snapshotReady)+Number(!!svg&&getComputedStyle(svg).display!=='none'),readyClass:thumb?.classList.contains('hw3d-thumb-ready')||false};root?.remove();return result});
    if(!catalog3dAudit.snapshotReady&&!catalog3dAudit.webglError)throw new Error('Catalog thumbnail did not produce a real Three.js snapshot or an explicit WebGL fallback: '+JSON.stringify(catalog3dAudit));
     if(catalog3dAudit.snapshotReady&&(!catalog3dAudit.svgHidden||catalog3dAudit.visibleVisualCount!==1||catalog3dAudit.imageCoverage<.9))throw new Error('Catalog card must show exactly one large finished 3D preview: '+JSON.stringify(catalog3dAudit));
    console.log('REAL_3D_CATALOG_THUMBNAIL_AUDIT '+JSON.stringify(catalog3dAudit));

    const startupBrandAudit=await page.evaluate(()=>{const splash=document.querySelector('#hw-startup-splash'),splashLogo=splash?.querySelector('img'),headerLogo=document.querySelector('#hl'),style=splash?getComputedStyle(splash):null;return {splashExists:!!splash,splashIconCurrent:!!splashLogo&&splashLogo.getAttribute('src')==='./pwa-icon.svg?v=23',logoLoaded:!!splashLogo&&splashLogo.complete&&splashLogo.naturalWidth>0,oldIconRemoved:!splashLogo?.getAttribute('src')?.endsWith('/icon.svg')&&splashLogo?.getAttribute('src')!=='./icon.svg',background:style?.backgroundImage||'',title:splash?.querySelector('strong')?.textContent||'',tagline:splash?.querySelector('span')?.textContent||'',appReady:document.body.classList.contains('hw-app-ready'),splashHidden:splash?.classList.contains('hw-startup-hidden')||false,documentTitle:document.title}});
    if(!startupBrandAudit.splashExists||!startupBrandAudit.splashIconCurrent||!startupBrandAudit.logoLoaded||!startupBrandAudit.oldIconRemoved||!startupBrandAudit.background.startsWith('radial-gradient')||startupBrandAudit.title!=='الحميدي وود'||startupBrandAudit.tagline!=='اختيارك المظبوط'||!startupBrandAudit.appReady||!startupBrandAudit.splashHidden||startupBrandAudit.documentTitle!=='Hammidi Studio')throw new Error('Startup brand consistency/readiness/visual treatment failed: '+JSON.stringify(startupBrandAudit));
    console.log('STARTUP_BRAND_AUDIT '+JSON.stringify(startupBrandAudit));

    const mobileBackAudit=await page.evaluate(()=>{
      const oldTab=S.tab,oldRoom=JSON.stringify(S.room||null);
      try{
        const dialog=document.createElement('div');dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
        Object.assign(dialog.style,{position:'fixed',inset:'20px',zIndex:'99999',background:'#fff'});
        dialog.addEventListener('keydown',e=>{if(e.key==='Escape')dialog.remove()});document.body.appendChild(dialog);
        const dialogResult=window.__hwHandleBack(),dialogClosed=!dialog.isConnected;
        S.tab='s';sv();r();const settingsResult=window.__hwHandleBack(),returnedToDesign=S.tab==='u';
        const exitResult=window.__hwHandleBack();
        return {dialogResult,dialogClosed,settingsResult,returnedToDesign,exitResult};
      }finally{S.tab=oldTab;sv();r();}
    });
    if(mobileBackAudit.dialogResult!=='overlay'||!mobileBackAudit.dialogClosed||mobileBackAudit.settingsResult!=='page'||!mobileBackAudit.returnedToDesign||mobileBackAudit.exitResult!=='exit')
      throw new Error('Android back navigation order is incorrect: '+JSON.stringify(mobileBackAudit));
    console.log('ANDROID_BACK_NAVIGATION_AUDIT '+JSON.stringify(mobileBackAudit));

    const legacyUnitPreservationAudit=await page.evaluate(()=>{
      const savedUnits=S.u,savedSelection=S.sel;
      try{
        const legacy={ty:'chair',n:'وحدة قديمة محفوظة',w:60,h:80,d:45};
        S.u=[legacy];S.sel=0;sv();
        const persisted=JSON.parse(localStorage.getItem('hw5_preview')||'{}');
        return {livePreserved:S.u.length===1&&S.u[0]===legacy,storedPreserved:Array.isArray(persisted.u)&&persisted.u.length===1&&persisted.u[0].ty==='chair'&&persisted.u[0].n===legacy.n};
      }finally{S.u=savedUnits;S.sel=savedSelection;sv()}
    });
    if(!legacyUnitPreservationAudit.livePreserved||!legacyUnitPreservationAudit.storedPreserved)throw new Error('Legacy unit data must remain in memory and local storage when its old template is unsupported: '+JSON.stringify(legacyUnitPreservationAudit));
    console.log('LEGACY_UNIT_DATA_PRESERVATION_OK '+JSON.stringify(legacyUnitPreservationAudit));
    const expandedLibraryAudit=await page.evaluate(()=>{
      const rows=CAT.flatMap(group=>group[1].map(name=>({category:group[0],name})));
      const missing=rows.filter(x=>!Object.prototype.hasOwnProperty.call(TPL,x.name)).map(x=>x.name);
      const duplicateNames=rows.map(x=>x.name).filter((name,i,all)=>all.indexOf(name)!==i);
      const previews=rows.map(x=>({name:x.name,svg:typeof qprev==='function'&&qprev(nu(x.name,TPL[x.name])).includes('<svg')}));
      const brokenPreviews=previews.filter(x=>!x.svg).map(x=>x.name);
      const sample=['وحدة مخزن مطبخ طويلة','سرير مفرد بظهرية مرتفعة','وحدة تلفزيون حائط كاملة','كاونتر استقبال بواجهة','باب زجاج بإطار'];
      const models=sample.map(name=>{try{const m=hwGetDesignModel(nu(name,TPL[name]));return {name,parts:m?.parts?.length||0,valid:!!m&&m.parts.length>0}}catch(e){return {name,valid:false,error:String(e)}}});
      return {categoryCount:CAT.length,templateCount:Object.keys(TPL).length,libraryCardCount:rows.length,missing,duplicateNames,brokenPreviews,models,neutralStyle:!!document.getElementById('HW_NEUTRAL_DESIGN_SYSTEM_V2')};
    });
    if(expandedLibraryAudit.libraryCardCount<100||expandedLibraryAudit.missing.length||expandedLibraryAudit.duplicateNames.length||expandedLibraryAudit.brokenPreviews.length||expandedLibraryAudit.models.some(x=>!x.valid)||!expandedLibraryAudit.neutralStyle)
      throw new Error('Expanded furniture catalog/neutral palette validation failed: '+JSON.stringify(expandedLibraryAudit));
    console.log('EXPANDED_LIBRARY_NEUTRAL_PALETTE_AUDIT '+JSON.stringify(expandedLibraryAudit));
    const unitGeometryStressAudit=await page.evaluate(()=>{
      const names=Object.keys(TPL),errors=[];let generatedPieces=0,modelParts=0;
      for(let i=0;i<800;i++){
        const name=names[i%names.length];
        try{
          const u=nu(name,TPL[name]),model=hwGetDesignModel(u),parts=u.ty==='door'?gen0(u,i):gen(u,i);
          if(!u||!Number.isFinite(+u.w)||+u.w<=0||!Number.isFinite(+u.h)||+u.h<=0||!Number.isFinite(+u.d)||+u.d<=0)errors.push({i,name,kind:'dimensions'});
          if(!model||!Array.isArray(model.parts)||!model.parts.length)errors.push({i,name,kind:'model'});
          else modelParts+=model.parts.length;
          if(!Array.isArray(parts)||!parts.length)errors.push({i,name,kind:'cut-parts'});
          else{
            generatedPieces+=parts.length;
            parts.forEach((p,j)=>{if(!Number.isFinite(+p.l)||+p.l<=0||!Number.isFinite(+p.w)||+p.w<=0||!Number.isFinite(+p.q)||+p.q<=0)errors.push({i,name,part:j,kind:'invalid-cut-dimensions'})});
          }
        }catch(e){errors.push({i,name,kind:'exception',message:String(e)})}
        if(errors.length>=25)break;
      }
      return {cases:800,templates:names.length,generatedPieces,modelParts,errorCount:errors.length,errors};
    });
    if(unitGeometryStressAudit.cases!==800||unitGeometryStressAudit.errorCount)throw new Error('800-unit model/dimension/cut consistency stress test failed: '+JSON.stringify(unitGeometryStressAudit));
    console.log('UNIT_GEOMETRY_800_STRESS_OK '+JSON.stringify(unitGeometryStressAudit));
    const librarySearchAudit=await page.evaluate(()=>{
      const host=document.querySelector('#pv');if(!host||typeof rmFilterLibrary!=='function')return {available:false};
      const a=document.createElement('button'),b=document.createElement('button');a.className=b.className='hw-room-library-card';a.textContent='رف إضافي';b.textContent='وحدة ضلفتين';
      host.append(a,b);try{rmFilterLibrary('رف');return {available:true,visible:[a,b].filter(x=>!x.hidden).map(x=>x.textContent),hidden:[a,b].filter(x=>x.hidden).map(x=>x.textContent)}}finally{a.remove();b.remove();rmFilterLibrary('')}
    });
    if(!librarySearchAudit.available||librarySearchAudit.visible.length!==1||librarySearchAudit.visible[0]!=='رف إضافي')
      throw new Error('Furniture library live search must filter matching shape cards: '+JSON.stringify(librarySearchAudit));
    console.log('FURNITURE_LIBRARY_SEARCH_AUDIT '+JSON.stringify(librarySearchAudit));
    await page.evaluate(()=>hwUnitsShowNew());
    await page.waitForSelector('#hwUnitsNewModal [role="dialog"]');
    const newProjectModalAudit=await page.evaluate(()=>{
      const modal=document.querySelector('#hwUnitsNewModal');
      return {dialog:modal?.querySelector('[role="dialog"]')?.getAttribute('role'),confirm:!![...modal.querySelectorAll('button')].find(b=>b.textContent.includes('ابدأ المشروع')),cancel:!![...modal.querySelectorAll('button')].find(b=>b.textContent.trim()==='إلغاء'),close:!!modal.querySelector('.hw-project-dialog-head button')};
    });
    if(newProjectModalAudit.dialog!=='dialog'||!newProjectModalAudit.confirm||!newProjectModalAudit.cancel||!newProjectModalAudit.close)
      throw new Error('New project dialog must expose clear confirm and close controls: '+JSON.stringify(newProjectModalAudit));
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!document.querySelector('#hwUnitsNewModal'));
    await page.evaluate(()=>hwUnitsShowNew());
    await page.locator('#hwUnitsNewModal').evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
    await page.waitForFunction(()=>!document.querySelector('#hwUnitsNewModal'));
    await page.evaluate(()=>hwUnitsShowNew());
    await page.locator('#hwUnitsNewModal .hw-project-dialog-actions .b:not(.g2)').click();
    await page.waitForFunction(()=>!document.querySelector('#hwUnitsNewModal'));
    console.log('NEW_PROJECT_DIALOG_CLOSE_AUDIT '+JSON.stringify(newProjectModalAudit));
    const unitNameSafetyAudit=await page.evaluate(()=>{
      const name='دولاب 60" & <img src=x onerror=window.__hwUnitNamePwned=1>';
      const template=CAT[0][1][0],unit=nu(template,TPL[template]);unit.n=name;
      S.u=[unit];S.sel=0;S.tab='u';S.room=S.room||{W:400,L:300,H:270,p:{}};S.room.view=false;r();
      const field=document.querySelector('#uf input'),chips=[...document.querySelectorAll('#m .chip')];
      return {expected:name,value:field?.value||null,injectedImage:!!document.querySelector('#m img[onerror]'),injectedScript:!!document.querySelector('#m script'),chipPreserved:chips.some(x=>x.textContent===name)};
    });
    if(unitNameSafetyAudit.value!==unitNameSafetyAudit.expected||unitNameSafetyAudit.injectedImage||unitNameSafetyAudit.injectedScript||!unitNameSafetyAudit.chipPreserved)
      throw new Error('Unit names containing quotes, ampersands or HTML must remain intact and inert: '+JSON.stringify(unitNameSafetyAudit));
    await page.evaluate(()=>{S.room.view=true;r()});
    console.log('UNIT_NAME_HTML_SAFETY_AUDIT '+JSON.stringify(unitNameSafetyAudit));



    console.log('BROWSER_ERRORS_BEFORE_INTERIOR '+JSON.stringify(errors));
    const interiorEngineAudit=await page.evaluate(()=>{
      const body=S.mats.find(x=>x.k==='b'),back=S.mats.find(x=>x.k==='k');
      const u={ty:'wardrobe',w:120,h:200,d:55,bm:body.id,km:back.id,back:1,tree:{k:'s',d:'h',a:100,A:{k:'c',c:'open',n:3},B:{k:'c',c:'drawers',n:2}}};
      const model=hwGetDesignModel(u),cut=gen(u,0);
      return {shelfMeshes:model.parts.filter(p=>{const s=String(p.label||'');return s.startsWith('رف ')&&!s.startsWith('رف ثابت')}).length,fixedShelfMeshes:model.parts.filter(p=>String(p.label||'').startsWith('رف ثابت')).length,drawerMeshes:model.parts.filter(p=>String(p.label||'').startsWith('وش درج')).length,partLabels:model.parts.map(p=>p.label),freeLeafCount:frLay(u).lv.length,
        shelfCutQty:cut.filter(p=>p.n==='رف').reduce((s,p)=>s+p.q,0),drawerFrontQty:cut.filter(p=>p.n==='وش درج').reduce((s,p)=>s+p.q,0),
        liveDressingCategory:CAT.some(c=>c[0]==='لايڤ دريسنج'&&c[1].includes('لايڤ دريسنج (تصميم حر)'))};
    });
    if(interiorEngineAudit.shelfMeshes!==3||interiorEngineAudit.fixedShelfMeshes!==1||interiorEngineAudit.drawerMeshes!==2||interiorEngineAudit.shelfCutQty!==3||interiorEngineAudit.drawerFrontQty!==2||!interiorEngineAudit.liveDressingCategory)
      throw new Error('Custom interior shelves, drawers, cut quantities and Live Dressing category must stay synchronized: '+JSON.stringify(interiorEngineAudit));
    console.log('CUSTOM_INTERIOR_ENGINE_AUDIT '+JSON.stringify(interiorEngineAudit));

    const applianceDimensionsAudit=await page.evaluate(()=>{
      const u={ty:'wardrobe',w:120,h:200,d:55,bm:S.mats.find(x=>x.k==='b').id,back:0,tree:{k:'c',c:'app',ap:'micro',aw:130,ah:180,ad:60}};
      S.u=[u];S.sel=0;frS='';
      const editor=frCard(u),warnings=frWarn(u);
      return {widthField:editor.includes('عرض الجهاز (سم)'),heightField:editor.includes('ارتفاع الجهاز (سم)'),depthField:editor.includes('عمق الجهاز (سم)'),widthWarning:warnings.some(x=>x.includes('عرض الخانة')),depthWarning:warnings.some(x=>x.includes('العمق'))};
    });
    if(!applianceDimensionsAudit.widthField||!applianceDimensionsAudit.heightField||!applianceDimensionsAudit.depthField||!applianceDimensionsAudit.widthWarning||!applianceDimensionsAudit.depthWarning)
      throw new Error('Appliance custom dimensions and fit validation must use entered values: '+JSON.stringify(applianceDimensionsAudit));
    console.log('CUSTOM_APPLIANCE_DIMENSIONS_AUDIT '+JSON.stringify(applianceDimensionsAudit));
    const applianceVisualAudit=await page.evaluate(()=>{
      const saved={units:S.u,sel:S.sel};
      try{
        return Object.keys(window.hwApplianceDimensions).map(key=>{
          const u=nu('وحدة فرن بلت إن',TPL['وحدة فرن بلت إن']);
          u.ap=key;u.apw=window.hwApplianceDimensions[key][1];u.aph=window.hwApplianceDimensions[key][2];u.apd=window.hwApplianceDimensions[key][4];
          const model=window.hwGetDesignModel(u,{includeDoors:true}),svg=window.hwUnifiedThumbnailRenderer(u);
          S.u=[u];S.sel=0;
          const live=window.hwGetCurrentUnit3dData();
          return {key,modelPart:model.parts.some(p=>p.kind==='appliance'&&p.id==='appliance'),
            svgVisual:svg.includes('data-hw-appliance-visual="'+key+'"'),threeDData:live?.appliance===key};
        });
      }finally{S.u=saved.units;S.sel=saved.sel;sv();r()}
    });
    if(applianceVisualAudit.length!==5||applianceVisualAudit.some(x=>!x.modelPart||!x.svgVisual||!x.threeDData))
      throw new Error('Every built-in appliance must have a canonical 3D part, a distinct visible preview and matching live 3D data: '+JSON.stringify(applianceVisualAudit));
    if(!appSource.includes('applianceDetailMeshCount')||!appSource.includes('hwUnitApplianceDetailMeshes')||
       !appSource.includes("kind==='micro'")||!appSource.includes("kind==='oven'")||
       !appSource.includes("kind==='wash'")||!appSource.includes("kind==='dish'")||!appSource.includes("kind==='fridge'"))
      throw new Error('The real 3D renderer must build distinct detailed models for microwave, oven, washer, dishwasher and refrigerator');
    console.log('ALL_APPLIANCE_VISUAL_AUDIT '+JSON.stringify(applianceVisualAudit));
    const applianceFinishIsolationAudit=await page.evaluate(async()=>{
      const saved={units:S.u,sel:S.sel,room:S.room,tab:S.tab};
      try{
        const name=Object.keys(TPL).find(n=>/ثلاجة/.test(n));
        if(!name)return {error:'fridge template missing'};
        const fridge=nu(name,TPL[name]);fridge.ap='fridge';
        // Deliberately poison inherited cabinet finish flags to prove the appliance renderer ignores them.
        fridge.bodyColor='#8b5a35';fridge.doorColor='#8b5a35';fridge.bodyWood=true;fridge.doorWood=true;
        S.u=[fridge];S.sel=0;S.tab='u';S.room={W:400,L:300,H:270,view:true,uiStep:'room',openings:[],p:{'0:0':{wall:'back',x:150,z:0}}};
        sv();r();
        for(let i=0;i<30;i++){
          await new Promise(resolve=>setTimeout(resolve,100));
          const audit=window.hwRoom3dMaterialAudit?.();
          if(audit?.length)return {name,applianceType:window.hwRoom3dState?.()?.items?.[0]?.applianceType,
            mappedMaterialCount:audit.find(x=>x.key==='0:0')?.mappedMaterialCount??-1,
            meshCount:audit.find(x=>x.key==='0:0')?.meshCount??0,
            shellColor:window.hwRoom3dState?.()?.items?.[0]?.bodyColor};
        }
        return {error:'3D material audit did not mount'};
      }finally{S.u=saved.units;S.sel=saved.sel;S.room=saved.room;S.tab=saved.tab;sv();r()}
    });
    if(applianceFinishIsolationAudit.error||applianceFinishIsolationAudit.applianceType!=='fridge'||applianceFinishIsolationAudit.mappedMaterialCount!==0||applianceFinishIsolationAudit.shellColor==='#8b5a35')
      throw new Error('Refrigerator finish must remain appliance enamel/steel even when cabinet wood flags and colors are inherited: '+JSON.stringify(applianceFinishIsolationAudit));
    console.log('APPLIANCE_FINISH_ISOLATION_AUDIT '+JSON.stringify(applianceFinishIsolationAudit));
    const darkRoomFinishAudit=await page.evaluate(()=>{
      const saved={units:S.u,sel:S.sel,room:S.room,tab:S.tab,mats:S.mats};
      try{
        const darkId='__hw_regression_dark_finish__';
        S.mats=[...(S.mats||[]),{id:darkId,k:'b',n:'أسود تجريبي',hexColor:'#111111'}];
        const unit=nu('وحدة أرضية ضلفتين',TPL['وحدة أرضية ضلفتين']);unit.bm=darkId;unit.fm=darkId;
        S.u=[unit];S.sel=0;S.tab='u';S.room={W:400,L:300,H:270,view:true,uiStep:'room',openings:[],p:{'0:0':{wall:'back',x:150,z:0}}};
        const item=window.hwRoom3dState?.()?.items?.[0];
        return {bodyColor:item?.bodyColor,doorColor:item?.doorColor};
      }finally{S.u=saved.units;S.sel=saved.sel;S.room=saved.room;S.tab=saved.tab;S.mats=saved.mats;sv();r()}
    });
    if(darkRoomFinishAudit.bodyColor!=='#c5b49c'||darkRoomFinishAudit.doorColor!=='#c5b49c')
      throw new Error('Near-black cabinet/door material selections must use the readable neutral wood finish in room preview: '+JSON.stringify(darkRoomFinishAudit));
    console.log('DARK_ROOM_FINISH_AUDIT '+JSON.stringify(darkRoomFinishAudit));



    const initialDesignAudit=await page.evaluate(()=>({tab:[...document.querySelectorAll('#nv button')].find(x=>x.classList.contains('on'))?.textContent.trim(),room:!!document.querySelector('#pv .hw-room-svg[data-room-scene]'),topbar:!!document.querySelector('.hw-design-topbar')}));
    if(initialDesignAudit.tab!=='التصميم'||!initialDesignAudit.room||!initialDesignAudit.topbar)throw new Error('Design workspace must open by default with the room preview and compact controls: '+JSON.stringify(initialDesignAudit));
    // A previously visited manufacturing-details view with an empty project must recover to the room workspace.
    await page.evaluate(()=>{S.u=[];S.sel=0;S.room=S.room||{};S.room.view=false;S.room.designWorkspaceSeen=true;S.room.uiStep='room';S.tab='u';sv();r()});
    await page.waitForFunction(()=>!!document.querySelector('#pv [data-room-scene]')&&!!document.querySelector('.hw-design-topbar'));
    const emptyLegacyRecoveryAudit=await page.evaluate(()=>({units:S.u.length,view:S.room.view,room:!!document.querySelector('#pv [data-room-scene]'),topbar:!!document.querySelector('.hw-design-topbar'),error:document.querySelector('#m [role="alert"]')?.innerText||''}));
    if(emptyLegacyRecoveryAudit.units!==0||!emptyLegacyRecoveryAudit.view||!emptyLegacyRecoveryAudit.room||!emptyLegacyRecoveryAudit.topbar||emptyLegacyRecoveryAudit.error)
      throw new Error('Empty project with legacy details-view state must recover to the design room workspace: '+JSON.stringify(emptyLegacyRecoveryAudit));
    console.log('EMPTY_DESIGN_LEGACY_RECOVERY_AUDIT '+JSON.stringify(emptyLegacyRecoveryAudit));
    // Archived/imported projects can be hydrated after startup with sparse or malformed unit entries.
    const malformedRecoveryAudit=await page.evaluate(()=>{
      const original={u:S.u,sel:S.sel,room:S.room,tab:S.tab};
      const first=nu('وحدة أرضية ضلفتين',TPL['وحدة أرضية ضلفتين']);
      const last=nu('وحدة أرضية ضلفتين',TPL['وحدة أرضية ضلفتين']);
      first.w=91;last.w=107;S.u=[first,null,{},undefined,last];S.sel=4;S.tab='u';
      S.room={W:400,L:300,H:270,view:false,uiStep:'room',p:{'0:0':{wall:'back',x:10,z:0},'4:0':{wall:'back',x:150,z:0}},editKey:'4:0'};
      r();
      const result={count:S.u.length,selected:S.sel,selectedIsLast:U()===last,selectedWidth:U()?.w,placementKeys:Object.keys(S.room.p||{}).sort(),editKey:S.room.editKey};
      S.u=original.u;S.sel=original.sel;S.room=original.room;S.tab=original.tab;sv();r();
      return result;
    });
    if(malformedRecoveryAudit.count!==2||malformedRecoveryAudit.selected!==1||!malformedRecoveryAudit.selectedIsLast||malformedRecoveryAudit.selectedWidth!==107||JSON.stringify(malformedRecoveryAudit.placementKeys)!==JSON.stringify(['0:0','1:0'])||malformedRecoveryAudit.editKey!=='1:0')
      throw new Error('Malformed saved unit entries must be removed without losing valid units or their room placements: '+JSON.stringify(malformedRecoveryAudit));
    console.log('MALFORMED_SAVED_UNIT_RECOVERY_AUDIT '+JSON.stringify(malformedRecoveryAudit));

    // Repeat the recovery against many different sparse/malformed saved arrays.
    const repairStressAudit=await page.evaluate(()=>{
      const original={u:S.u,sel:S.sel,room:S.room};let validTotal=0,placementTotal=0;
      for(let i=0;i<800;i++){
        const units=[],valid=[],oldToNew=new Map(),count=i%17;
        for(let j=0;j<count;j++){
          const kind=(i*17+j*13)%5;
          if(kind===0)units.push(null);
          else if(kind===1)units.push(undefined);
          else if(kind===2)units.push({});
          else{const unit={n:'unit-'+i+'-'+j,w:30+j,h:40+j,d:50+j};oldToNew.set(j,valid.length);valid.push(unit);units.push(unit)}
        }
        const oldIndices=[...oldToNew.keys()],selectedOld=oldIndices.length?oldIndices[i%oldIndices.length]:0,placements={};
        oldIndices.forEach(j=>placements[j+':0']={wall:'back',x:j,z:0});
        S.u=units;S.sel=selectedOld;S.room={p:placements,editKey:oldToNew.has(selectedOld)?selectedOld+':0':null};
        hwRepairSavedUnitArray();
        const expectedKeys=oldIndices.map(j=>oldToNew.get(j)+':0').sort(),actualKeys=Object.keys(S.room.p||{}).sort(),selectedNew=oldToNew.get(selectedOld);
        if(S.u.length!==valid.length)throw new Error('Unit count mismatch at case '+i);
        if(S.sel!==(selectedNew??0))throw new Error('Selected index mismatch at case '+i);
        if(selectedNew!==undefined&&U()!==valid[selectedNew])throw new Error('Selected unit identity mismatch at case '+i);
        if(actualKeys.join('|')!==expectedKeys.join('|'))throw new Error('Room placement keys mismatch at case '+i);
        if(selectedNew!==undefined&&S.room.editKey!==selectedNew+':0')throw new Error('Edit key mismatch at case '+i);
        if(selectedNew===undefined&&S.room.editKey!==null)throw new Error('Invalid edit key survived at case '+i);
        validTotal+=valid.length;placementTotal+=actualKeys.length;
      }
      S.u=original.u;S.sel=original.sel;S.room=original.room;
      return {cases:800,validUnits:validTotal,placements:placementTotal};
    });
    if(repairStressAudit.cases!==800)throw new Error('800-case saved-unit recovery audit did not complete: '+JSON.stringify(repairStressAudit));
    console.log('SAVED_UNIT_RECOVERY_5000_CASE_AUDIT '+JSON.stringify(repairStressAudit));


    // Reload after simulating the persisted legacy state so later wizard tests start from a clean page lifecycle.
    await page.reload({waitUntil:'networkidle',timeout:60000});
    await page.waitForFunction(()=>document.body.classList.contains('hw-app-ready')&&!!document.querySelector('#pv [data-room-scene]')&&!!document.querySelector('.hw-design-topbar'),null,{timeout:15000});
    const emptyWorkspaceAudit=await page.evaluate(()=>({units:S.u.length,room:!!document.querySelector('#pv [data-room-scene]'),emptyMessage:document.querySelector('.hw-rflow-empty')?.textContent||'',unitLists:document.querySelectorAll('#pv .hw-room-unit-list').length,roomDims:document.querySelectorAll('#pv .hw-design-room-dims input[type="number"]').length,topbarAdd:!![...document.querySelectorAll('.hw-design-topbar button')].find(b=>b.textContent.includes('إضافة وحدة')),topbarDims:!![...document.querySelectorAll('.hw-design-topbar button')].find(b=>b.textContent.includes('المقاسات'))}));
    if(emptyWorkspaceAudit.units!==0||!emptyWorkspaceAudit.room||!emptyWorkspaceAudit.emptyMessage||emptyWorkspaceAudit.unitLists!==1||emptyWorkspaceAudit.roomDims!==0||emptyWorkspaceAudit.topbarAdd||emptyWorkspaceAudit.topbarDims)
      throw new Error('Empty design workspace or duplicate controls regression: '+JSON.stringify(emptyWorkspaceAudit));
    const addTestUnit=async()=>{
      const categoryIndex=await page.evaluate(()=>CAT.findIndex(c=>c[1].includes('وحدة أرضية ضلفتين')));
      await page.locator('#pv .hw-room-preview-tools .hw-room-add-unit-top').click();
      await page.waitForSelector('.hw-room-wizard[role="dialog"]');
      if(await page.locator('.hw-wizard-category').count()<1)throw new Error('Add unit must open the centered category chooser');
      await page.locator('.hw-wizard-category').nth(categoryIndex).click();
      if(!(await page.locator('.hw-wizard-shape').count()))throw new Error('Category selection must replace the category list with its shapes');
      await page.locator('.hw-wizard-shape[data-n="وحدة أرضية ضلفتين"]').click();
      const shapeDraftAudit=await page.evaluate(()=>({wizardStep:S.room?.wizardStep,uiStep:S.room?.uiStep,draftName:S.room?.draft?.name,modal:document.querySelector('.hw-room-wizard')?.innerText||'',wizardCount:document.querySelectorAll('.hw-room-wizard').length,dimensions:document.querySelectorAll('.hw-room-wizard .hw-rflow-dims input').length,finishFields:document.querySelectorAll('.hw-room-wizard .hw-wizard-options select').length,handleOption:!![...document.querySelectorAll('.hw-room-wizard .hw-wizard-option')].find(x=>x.textContent.includes('نوع المقابض')),dialog:document.querySelector('.hw-room-wizard')?.getAttribute('aria-modal')}));
      if(shapeDraftAudit.wizardStep!=='draft'||shapeDraftAudit.dimensions!==3||shapeDraftAudit.finishFields<4||!shapeDraftAudit.handleOption||shapeDraftAudit.dialog!=='true')throw new Error('Shape selection must open dimensions, materials and handle choices in a centered dialog: '+JSON.stringify(shapeDraftAudit));
      const inputs=page.locator('.hw-room-wizard .hw-rflow-dims input');
      await inputs.nth(0).fill('100');await inputs.nth(1).fill('72');await inputs.nth(2).fill('58');
      await page.locator('.hw-room-wizard .hw-rm-add-main').click();
      await page.waitForFunction(()=>S.u.length===1&&document.querySelectorAll('#pv .hw-room-unit-row').length===1);
      return page.evaluate(()=>({count:S.u.length,w:S.u[0].w,h:S.u[0].h,d:S.u[0].d,room:!!document.querySelector('#pv [data-room-scene]'),picker:!!document.querySelector('.hw-design-unit-picker'),list:document.querySelectorAll('#pv .hw-room-unit-list').length,wizard:!!document.querySelector('body>.hw-room-wizard')}));
    };
    const firstAddAudit=await addTestUnit();
    if(firstAddAudit.count!==1||firstAddAudit.w!==100||firstAddAudit.h!==72||firstAddAudit.d!==58||!firstAddAudit.room||!firstAddAudit.picker||firstAddAudit.list!==1||firstAddAudit.wizard)
      throw new Error('Category → shape → dimensions → room preview flow failed: '+JSON.stringify(firstAddAudit));
    await page.locator('#pv .hw-room-unit-row .hw-rflow-pen').first().click();
    await page.waitForTimeout(80);
    const editOptionsAudit=await page.evaluate(()=>({finishFields:document.querySelectorAll('#pv .hw-room-panel .hw-wizard-options select').length,customLayoutButton:!!document.querySelector('#pv .hw-room-panel .hw-room-custom-layout-btn')}));
    if(editOptionsAudit.finishFields<4||!editOptionsAudit.customLayoutButton)throw new Error('Edit unit must restore material/handle options and offer custom interior layout: '+JSON.stringify(editOptionsAudit));
    await page.locator('#pv .hw-room-custom-layout-btn').click();
    await page.waitForTimeout(100);
    if(!(await page.locator('#pv .hw-room-panel #frc').count()))throw new Error('Custom interior layout editor must open inside the room edit step');
    await page.locator('#pv .hw-room-panel button').filter({hasText:'العودة إلى الغرفة'}).click();
    await page.waitForTimeout(80);
    await page.locator('.hw-rflow-clear').click();
    await page.waitForFunction(()=>S.u.length===0&&document.querySelector('.hw-rflow-empty'));
    await page.reload({waitUntil:'networkidle',timeout:60000});
    await page.waitForFunction(()=>document.body.classList.contains('hw-app-ready')&&document.querySelector('#pv [data-room-scene]'),null,{timeout:15000});
    const emptyAfterReload=await page.evaluate(()=>({count:S.u.length,empty:!!document.querySelector('.hw-rflow-empty'),room:!!document.querySelector('#pv [data-room-scene]')}));
    if(emptyAfterReload.count!==0||!emptyAfterReload.empty||!emptyAfterReload.room)
      throw new Error('Deleting the last unit must persist as an empty project after reload: '+JSON.stringify(emptyAfterReload));
    const secondAddAudit=await addTestUnit();
    if(secondAddAudit.count!==1||secondAddAudit.w!==100||secondAddAudit.h!==72||secondAddAudit.d!==58)
      throw new Error('Adding a unit after deleting all units failed: '+JSON.stringify(secondAddAudit));
    await page.locator('.hw-room-unit-row .hw-rflow-delete').last().click();
    await page.waitForFunction(()=>S.u.length===0&&!!document.querySelector('.hw-rflow-empty'));
    await page.reload({waitUntil:'networkidle',timeout:60000});
    await page.waitForFunction(()=>document.body.classList.contains('hw-app-ready')&&document.querySelector('#pv [data-room-scene]'),null,{timeout:15000});
    const lastUnitDeleteAudit=await page.evaluate(()=>({count:S.u.length,empty:!!document.querySelector('.hw-rflow-empty'),room:!!document.querySelector('#pv [data-room-scene]')}));
    if(lastUnitDeleteAudit.count!==0||!lastUnitDeleteAudit.empty||!lastUnitDeleteAudit.room)
      throw new Error('Deleting the final unit individually must leave a persistent empty project: '+JSON.stringify(lastUnitDeleteAudit));
    await addTestUnit();
    // The room-stage toolbar is the only remaining preview workspace control.
    if(!(await page.locator('link[rel="manifest"]').count()))throw new Error('PWA manifest link is missing');
    await page.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.getRegistration().then(Boolean),null,{timeout:15000});
    if(await page.locator('#hw-update-announcement').count())throw new Error('Blocking startup announcement must not cover the app');
    // Verify the compact WhatsApp shortcut across the Design/non-Design page boundary.
    const whatsappDesignAudit=await page.evaluate(()=>{const el=document.querySelector('a.wa.np');return {exists:!!el,hiddenOnDesign:!!el&&getComputedStyle(el).display==='none',designClass:document.body.classList.contains('hw-design-page')}});
    if(!whatsappDesignAudit.exists||!whatsappDesignAudit.hiddenOnDesign||!whatsappDesignAudit.designClass)throw new Error('WhatsApp floating icon must be hidden on the Design page: '+JSON.stringify(whatsappDesignAudit));
    for(const tab of ['c','t','o','p','s']){
      await page.evaluate(tab=>window.hwNavigateTab(tab),tab);
      await page.waitForFunction(()=>!document.body.classList.contains('hw-design-page')&&getComputedStyle(document.querySelector('a.wa.np')).display!=='none');
      const whatsappMetrics=await page.evaluate(()=>{const el=document.querySelector('a.wa.np'),r=el?.getBoundingClientRect(),svg=el?.querySelector('svg')?.getBoundingClientRect();return {visible:!!el&&getComputedStyle(el).display!=='none',buttonWidth:r?.width,buttonHeight:r?.height,iconWidth:svg?.width,iconHeight:svg?.height}});
      if(!whatsappMetrics.visible||whatsappMetrics.buttonWidth!==46||whatsappMetrics.buttonHeight!==46||whatsappMetrics.iconWidth!==24||whatsappMetrics.iconHeight!==24)throw new Error('Compact WhatsApp icon must remain visible at 46×46 on tab '+tab+': '+JSON.stringify(whatsappMetrics));
    }
    await page.evaluate(()=>window.hwNavigateTab('u'));
    await page.waitForFunction(()=>document.body.classList.contains('hw-design-page')&&getComputedStyle(document.querySelector('a.wa.np')).display==='none');
    await page.waitForSelector('#m', {timeout:15000});
    const catalogParityAudit=await page.evaluate(()=>{const names=CAT.flatMap(group=>group[1]),all=Object.keys(TPL),missing=all.filter(name=>!names.includes(name)),duplicates=names.filter((name,i)=>names.indexOf(name)!==i);return {categories:CAT.length,templateCount:all.length,visibleCount:names.length,missing,duplicates,categoryNames:CAT.map(group=>group[0])}});
    if(catalogParityAudit.categories!==11||catalogParityAudit.templateCount<180||catalogParityAudit.visibleCount!==catalogParityAudit.templateCount||catalogParityAudit.missing.length||catalogParityAudit.duplicates.length)
      throw new Error('Unit catalog parity failed: '+JSON.stringify(catalogParityAudit));
    const myUnitsLibraryAudit=await page.evaluate(()=>{
      const key=HW_MY_UNITS_KEY,old={u:S.u,sel:S.sel,cat:S.cat,catOpen:S.catOpen,roomView:S.room?.view,storage:localStorage.getItem(key),confirm:window.confirm};
      try{
        S.room=S.room||{};S.room.designWorkspaceSeen=true;S.room.view=false;
        S.u=[nu('وحدة اختبار وحداتي',{...TPL['وحدة أرضية ضلفتين'],w:123,drawers:2})];S.sel=0;
        U().hw3dDims={back:{width:77,height:66,depth:5}};
        hwMyUnitsSaveCurrent();
        const first=hwMyUnitsRead()[0],visible=tUnits().includes('وحداتي')&&tUnits().includes('وحدة اختبار وحداتي');
        if(!first)return {saved:false,visible};
        hwMyUnitsAdd(first.id);
        const added=U(),copiedDimensions=added.w===123&&added.hw3dDims?.back?.width===77;
        added.w=150;
        const storedUnaffected=hwMyUnitsRead()[0]?.data?.w===123;
        window.confirm=()=>true;hwMyUnitsDelete(first.id);
        return {saved:true,visible,copiedDimensions,storedUnaffected,deleted:hwMyUnitsRead().length===0};
      }finally{
        S.u=old.u;S.sel=old.sel;S.cat=old.cat;S.catOpen=old.catOpen;if(S.room)S.room.view=old.roomView;window.confirm=old.confirm;
        if(old.storage===null)localStorage.removeItem(key);else localStorage.setItem(key,old.storage);
        sv();r();
      }
    });
    if(!(myUnitsLibraryAudit.saved&&myUnitsLibraryAudit.visible&&myUnitsLibraryAudit.copiedDimensions&&myUnitsLibraryAudit.storedUnaffected&&myUnitsLibraryAudit.deleted))
      throw new Error('My Units save/reuse/isolation/delete regression failed: '+JSON.stringify(myUnitsLibraryAudit));
    await page.waitForSelector('#pv [data-room-scene]',{state:'visible',timeout:15000});
    const roomTools=page.locator('#pv [data-room-tools-toggle]');
    if(await roomTools.count()!==1)throw new Error('Room preview must have one primary tools toggle');
    await roomTools.click();if(await page.locator('#pv .hw-room-view-controls').isHidden())throw new Error('Room view controls did not open from the primary toolbar button');
    await roomTools.click();if(!(await page.locator('#pv .hw-room-view-controls').isHidden()))throw new Error('Room view controls did not collapse from the primary toolbar button');
    const roomSidePanel=page.locator('#pv [data-room-side-panel]').first();
    if(await roomSidePanel.count()!==1)throw new Error('Room preview must expose one floating design side panel');
    await roomSidePanel.locator('[data-room-side-close]').evaluate(el=>el.click());
    if(!(await roomSidePanel.evaluate(el=>el.classList.contains('is-collapsed'))))throw new Error('Design side panel did not collapse');
    await page.locator('#pv [data-room-side-reopen]').evaluate(el=>el.click());
    if(await roomSidePanel.evaluate(el=>el.classList.contains('is-collapsed')))throw new Error('Design side panel did not reopen');
    await page.evaluate(()=>{const items=rmI();if(items.length)window.hwRoom3dSelect(items[0].key);S.room.hwShowGrid=false;S.room.hwShowDimensions=false;sv();window.hwRoom3dRefresh?.()});
    await page.locator('#pv [data-room-side-dim]').evaluate(el=>el.click());
    await page.waitForFunction(()=>{const m=document.querySelector('#pv [data-room-dim-modal]');return !!m&&!m.hidden});
    await page.locator('#pv [data-room-modal-cancel]').evaluate(el=>el.click());
    await page.locator('#pv [data-room-side-grid]').evaluate(el=>el.click());
    if(!(await page.locator('#pv .hw-room-grid-overlay').evaluate(el=>!el.hidden)))throw new Error('Alignment grid did not appear');
    await page.locator('#pv [data-room-side-grid]').evaluate(el=>el.click());
    await page.locator('#pv [data-room-side-lock]').evaluate(el=>el.click());
    const lockedMoveAudit=await page.evaluate(()=>{const key=window.hwRoom3dState?.()?.items?.[0]?.key,p=S.room?.p?.[key];return {key,locked:p?.locked===true,moveAccepted:p?window.hwRoom3dMove?.(key,p.wall,p.x,p.z,p.rot):null,reason:window.hwRoom3dMoveAudit?.reason}});
    if(!lockedMoveAudit.locked||lockedMoveAudit.moveAccepted!==false||lockedMoveAudit.reason!=='unit-locked')throw new Error('A locked room unit must not move through the placement API: '+JSON.stringify(lockedMoveAudit));
    await page.locator('#pv [data-room-side-lock]').evaluate(el=>el.click());
    const unlocked=await page.evaluate(()=>S.room?.p?.[rmSel]?.locked!==true);
    if(!unlocked)throw new Error('The room unit lock control did not unlock the selected unit');
    await page.locator('#pv [data-room-side-measure]').evaluate(el=>el.click());
    await page.waitForFunction(()=>Number(window.hwRoom3dTextureAudit?.().dimensionLabelCount||0)>0,null,{timeout:10000}).catch(async()=>{throw new Error('Selected-unit dimensions and clearances did not render: '+JSON.stringify(await page.evaluate(()=>window.hwRoom3dTextureAudit?.()||null)))});
    await page.locator('#pv [data-room-side-measure]').evaluate(el=>el.click());
    if(await page.locator('#hw-global-unit-preview').count()) throw new Error('3D preview must not be injected outside the units page');
    if(await page.locator('#pv #hw-global-finish').count()) throw new Error('Finish picker must not appear in the design workspace');
    await page.evaluate(()=>{S.tab='s';sv();r()});
    await page.waitForSelector('#m #hw-global-finish',{timeout:10000});
    if(!(await page.locator('#m #hw-global-finish').count()))throw new Error('Finish picker must be available inside Settings');
    const trigger=page.locator('#m .hw-f-trigger');
    if(await page.locator('.hw-f-tray .hw-f-btn:visible').count()) throw new Error('Finish swatches should be hidden until opening picker');
    await trigger.evaluate(el=>el.click());
    if(!(await page.locator('.hw-f-tray .hw-f-btn').count())) throw new Error('Finish picker did not open');
    if((await page.locator('.hw-f-tray').innerText()).match(/5085|W533|2710|2025|W477|W433/)) throw new Error('Finish codes should not be shown to user');
    for(const code of ['5085','W533','2710','2025','W477/1','W433']) {
      await page.locator('[data-hw-finish="'+code+'"]').evaluate(el=>el.click());
      await page.waitForTimeout(120);
      if(await page.locator('.hw-f-tray .hw-f-btn:visible').count()) throw new Error('Finish tray did not close after selection');
      await trigger.evaluate(el=>el.click());
    }
    const swatchVisible=await page.locator('[data-hw-finish="5085"] .hw-f-chip').evaluate(el=>{const bg=getComputedStyle(el).backgroundImage;return !!bg&&bg!=='none'});
    if(!swatchVisible) throw new Error('Catalog wood finish swatch has no visible texture');
    // The room renderer is intentionally mounted only in the design workspace.
    // Finish selection happens in Settings, so return to Design before auditing its live 3D materials.
    await page.evaluate(()=>{S.tab='u';S.cat=0;sv();r()});
    await page.waitForSelector('#pv [data-room-scene]',{state:'visible',timeout:15000});
    await page.waitForFunction(()=>{
      const audit=window.hwRoom3dTextureAudit?.();
      return !!audit?.finishTextureAvailable&&audit.textureMapCount>0&&audit.loadedTextureCount>0;
    },null,{timeout:15000}).catch(async()=>{
      const audit=await page.evaluate(()=>window.hwRoom3dTextureAudit?.()||null);
      throw new Error('3D room material texture was not applied or loaded after returning to Design: '+JSON.stringify(audit));
    });
    if(await page.locator('#m .shg').count())throw new Error('Legacy unit editor must not render a duplicate catalog');
    await page.waitForTimeout(100);
    if(await page.locator('#hw-global-finish').count())throw new Error('Finish picker must remain in Settings only, not the design workspace');
    const roomMeshAudit=()=>page.evaluate(()=>window.hwRoom3dTextureAudit?.()||null);
    const doorCount=async()=>Number((await roomMeshAudit())?.doorMeshCount||0);
    const overlaysBefore=await roomMeshAudit();
    if(!overlaysBefore||overlaysBefore.doorMeshCount===0||overlaysBefore.handleMeshCount===0||overlaysBefore.boardOutlineCount===0||overlaysBefore.baseboardCount===0||overlaysBefore.grainMappedSurfaceCount===0)throw new Error('Room 3D scene must render door/handle meshes, board edge detail, multi-surface wood grain and architectural baseboards: '+JSON.stringify(overlaysBefore));
    const shelfEdgeAudit=await page.evaluate(async()=>{
      const saved=JSON.parse(JSON.stringify(S));
      try{
        const name='وحدة أرضية ضلفتين',u=nu(name,TPL[name]);u.shelves=3;u.doors=0;u.drawers=0;u.q=1;
        const cutPartCountBefore=window.hwGetDesignModel?.(u,{includeDoors:true})?.parts?.length||0;u.hwMarbleTop=true;
        S.u=[u];S.sel=0;S.room={W:500,L:500,H:300,p:{'0:0':{wall:'back',x:100,z:0}},openings:[]};rmSel='0:0';rmInit();S.room.view=true;
        window.hwRoom3dRefresh();await new Promise(resolve=>setTimeout(resolve,500));
        return {...(window.hwRoom3dTextureAudit?.()||{}),cutPartCountBefore,cutPartCountAfter:window.hwGetDesignModel?.(u,{includeDoors:true})?.parts?.length||0};
      }finally{Object.assign(S,saved);rmInit();sv();r();requestAnimationFrame(()=>window.hwRoom3dRefresh?.())}
    });
    if(!shelfEdgeAudit||shelfEdgeAudit.shelfEdgeMeshCount<1||shelfEdgeAudit.marbleTopCount<1||shelfEdgeAudit.cutPartCountBefore!==shelfEdgeAudit.cutPartCountAfter)
      throw new Error('Room shelves and optional appearance-only marble top must render without changing manufacturing part count: '+JSON.stringify(shelfEdgeAudit));
    // The standalone unit preview must use the selected finish texture, per-board grain,
    // shelf-edge geometry and complete handle hardware from the same canonical model.
    const unitVisualAudit=await page.evaluate(async()=>{
      const saved=JSON.parse(JSON.stringify(S));
      try{
        const u=nu('وحدة أرضية ضلفتين',TPL['وحدة أرضية ضلفتين']);u.shelves=3;u.doors=2;u.drawers=1;u.q=1;u.handle='normal';
        S.u=[u];S.sel=0;S.tab='u';S.room=S.room||{};S.room.view=false;showDoors=true;sv();r();
        await new Promise(resolve=>setTimeout(resolve,650));
        const host=document.querySelector('#pv [data-hw-unit-canvas]'),data=window.hwGetCurrentUnit3dData?.(),model=window.hwGetDesignModel(u);
        const thumb=window.hwUnifiedThumbnailRenderer?.(u)||'',signature=thumb.match(/data-hw-model-signature="([^"]+)"/)?.[1]||'';
        return {ready:host?.dataset.hwUnitReady==='true',finishKey:host?.dataset.hwUnitFinishKey||'',finishTexture:host?.dataset.hwUnitFinishTexture||'',shelfEdges:+(host?.dataset.hwUnitShelfEdgeMeshes||0),handlePosts:+(host?.dataset.hwUnitHandlePosts||0),partCount:data?.parts?.length||0,canonicalPartCount:model?.parts?.length||0,signatureMatches:signature===model?.parts?.map(p=>p.id).join(','),sharpThumbnail:thumb.includes('shape-rendering:crispEdges'),hasSelectedTexture:!!data?.finishTexture};
      }finally{
        Object.assign(S,saved);rmInit();sv();r();requestAnimationFrame(()=>window.hwRoom3dRefresh?.());
      }
    });
    if(!unitVisualAudit.ready||!unitVisualAudit.hasSelectedTexture||unitVisualAudit.finishTexture!=='selected'||unitVisualAudit.shelfEdges<1||unitVisualAudit.handlePosts<2||unitVisualAudit.partCount!==unitVisualAudit.canonicalPartCount||!unitVisualAudit.signatureMatches||unitVisualAudit.sharpThumbnail)
      throw new Error('Standalone unit preview is not visually aligned with the canonical room/catalog model: '+JSON.stringify(unitVisualAudit));


    // Handle selection must preserve its string value, update the actual 3D model,
    // and charge the correct per-piece price for the selected type only.
    const handlePricingRegressionResult=await page.evaluate(()=>{
      applyTpl('وحدة أرضية ضلفتين');
      const u=U();u.doors=2;u.drawers=1;u.q=2;u.acc=0;u.handle='normal';u.ao={};
      const normal=S.acc.find(a=>a.rule==='g'),builtin=S.acc.find(a=>a.rule==='bi');
      if(!normal||!builtin)throw new Error('Both normal and built-in handle price rows must exist');
      setA(normal.id,'price',12);setA(builtin.id,'price',35);
      const choose=v=>{u.handle=v};
      choose('normal');
      const normalCalc=calc(),normalCost=normalCalc.rows[S.sel].acc,normalModel=window.hwGetDesignModel(u).parts.filter(p=>p.kind==='door').map(p=>p.handle);
      const normalSummary=normalCalc.accT.find(x=>x.n===normal.n)?.q??null;
      choose('builtin');
      const builtinCalc=calc(),builtinCost=builtinCalc.rows[S.sel].acc,builtinModel=window.hwGetDesignModel(u).parts.filter(p=>p.kind==='door').map(p=>p.handle);
      const builtinSummary=builtinCalc.accT.find(x=>x.n===builtin.n)?.q??null;
      choose('none');
      const noneCost=calc().rows[S.sel].acc;
      return {selected:u.handle,normalCost,builtinCost,noneCost,normalModel,builtinModel,normalSummary,builtinSummary,normalPrice:normal.price,builtinPrice:builtin.price};
    });
    if(handlePricingRegressionResult.normalCost!==72||handlePricingRegressionResult.builtinCost!==210||handlePricingRegressionResult.noneCost!==0)
      throw new Error('Handle pricing does not follow selected type and quantity: '+JSON.stringify(handlePricingRegressionResult));
    if(handlePricingRegressionResult.normalSummary!==6||handlePricingRegressionResult.builtinSummary!==6)
      throw new Error('Handle quantities are not shown under the matching accessory names in the cost breakdown: '+JSON.stringify(handlePricingRegressionResult));
    if(!handlePricingRegressionResult.normalModel.includes('normal')||!handlePricingRegressionResult.builtinModel.includes('builtin')||handlePricingRegressionResult.selected!=='none')
      throw new Error('Handle selection did not propagate to 3D parts: '+JSON.stringify(handlePricingRegressionResult));
    const doorsBefore=await doorCount();
    /* Scope controls to the currently visible room scene: the workspace can retain hidden preview markup during rerenders. */
    const roomScene=page.locator('#pv [data-room-scene]:visible').first();
    await roomScene.waitFor({state:'visible'});
    const roomToolsToggle=roomScene.locator('[data-room-tools-toggle]');
    const roomControls=roomScene.locator('.hw-room-view-controls');
    const roomToolsState=()=>roomControls.evaluate(el=>({hidden:el.hidden,display:getComputedStyle(el).display,expanded:el.closest('[data-room-scene]')?.querySelector('[data-room-tools-toggle]')?.getAttribute('aria-expanded')}));
    const toolsBefore=await roomToolsState();
    await roomToolsToggle.click();
    await roomControls.waitFor({state:'visible'});
    const toolsAfter=await roomToolsState();
    if(toolsAfter.hidden||toolsAfter.display==='none'||toolsAfter.expanded!=='true')
      throw new Error('Room preview toolbar did not open in the visible room scene: '+JSON.stringify({toolsBefore,toolsAfter,sceneCount:await page.locator('#pv [data-room-scene]').count()}));
    await roomScene.locator('[data-room-control="toggle-doors"]').click();
    const doorsHidden=await doorCount();
    await page.evaluate(()=>rmOpenLibrary());await page.waitForTimeout(80);
    await page.locator('.hw-wizard-category').first().click();
    await page.waitForTimeout(120);
    if(await doorCount()!==0) throw new Error('Doors reappeared in the 3D preview after rerender while hidden');
    const thumbnailState=await page.locator('.hw-room-library-card svg[data-hw-thumbnail]').evaluateAll(nodes=>({count:nodes.length,withDoors:nodes.filter(n=>Number(n.dataset.hwThumbDoorCount)>0).length}));
    if(!thumbnailState.count||!thumbnailState.withDoors) throw new Error('Sequential room-library thumbnails lost their door details while 3D doors were hidden: '+JSON.stringify(thumbnailState));
    await page.locator('.hw-wizard-shape').first().click();
    await page.waitForTimeout(100);
    if(await page.locator('.hw-wizard-options').count()!==1) throw new Error('Room unit wizard is missing its contextual materials and handle options');
    const roomHandlePicker=page.locator('.hw-wizard-option').filter({hasText:'نوع المقابض'}).locator('select');
    if(await roomHandlePicker.count()!==1) throw new Error('Handle type selector is missing from the room unit wizard');
    await roomHandlePicker.selectOption('builtin');
    const roomWizardHandle=await page.evaluate(()=>S.room?.draft?.data?.handle);
    if(roomWizardHandle!=='builtin') throw new Error('Room wizard handle selection did not persist to the draft: '+roomWizardHandle);
    const bodyMaterialPicker=page.locator('.hw-wizard-option select[aria-label="خامة الجسم"]');
    if(await bodyMaterialPicker.count()!==1||await bodyMaterialPicker.locator('option').count()<1) throw new Error('Body material selector is missing from the room unit wizard');
    const chosenBodyMaterial=await bodyMaterialPicker.locator('option').first().getAttribute('value');await bodyMaterialPicker.selectOption(chosenBodyMaterial);if(String(await page.evaluate(()=>S.room?.draft?.data?.bm))!==String(chosenBodyMaterial))throw new Error('Body material choice did not persist to the room unit draft');
    await page.evaluate(()=>rmBackToRoom());await page.waitForTimeout(100);
    if(await page.locator('body>.hw-room-wizard').count()!==0) throw new Error('Room wizard remained mounted after returning to the room preview');
    if(await page.evaluate(()=>S.room?.wizardStep??null)!==null) throw new Error('Room wizard state was not cleared by rmBackToRoom');
    /* Returning from the library wizard remounts the room scene with its compact toolbar collapsed; reopen it before using the door control. */
    const roomSceneAfterWizard=page.locator('#pv [data-room-scene]:visible').first();
    await roomSceneAfterWizard.waitFor({state:'visible'});
    await roomSceneAfterWizard.locator('[data-room-tools-toggle]').click();
    await roomSceneAfterWizard.locator('.hw-room-view-controls').waitFor({state:'visible'});
    await roomSceneAfterWizard.locator('[data-room-control="toggle-doors"]').click();
    const doorsAfter=await doorCount();
    if(doorsBefore===0||doorsHidden!==0||doorsAfter===0) throw new Error('Door visibility toggle failed: '+JSON.stringify({doorsBefore,doorsHidden,doorsAfter,thumbnailState}));
    if(await doorCount()===0)throw new Error('Door meshes did not return after enabling doors: '+JSON.stringify(await roomMeshAudit()));

    /* Door visibility rerenders the room scene and collapses its toolbar; reopen it before testing camera controls. */
    const cameraScene=page.locator('#pv [data-room-scene]:visible').first();
    await cameraScene.waitFor({state:'visible'});
    const cameraControls=cameraScene.locator('.hw-room-view-controls');
    if(!(await cameraControls.isVisible())) await cameraScene.locator('[data-room-tools-toggle]').click();
    await cameraControls.waitFor({state:'visible'});
    const zoomHitAudit=await page.evaluate(()=>{
      const scene=[...document.querySelectorAll('#pv [data-room-scene]')].find(el=>el.getClientRects().length);
      const zoom=scene?.querySelector('[data-room-control="zoom-in"]'),stage=scene?.parentElement?.querySelector('.hw-room-preview-tools'),back=stage?.querySelector('.hw-room-back-preview'),controls=scene?.querySelector('.hw-room-view-controls');
      if(!zoom)return {error:'zoom control missing in visible room scene'};
      const z=zoom.getBoundingClientRect(),tr=stage?.getBoundingClientRect(),br=back?.getBoundingClientRect(),hit=document.elementFromPoint(z.left+z.width/2,z.top+z.height/2);
      return {zoom:{left:z.left,right:z.right,top:z.top,bottom:z.bottom},toolbar:tr?{left:tr.left,right:tr.right,top:tr.top,bottom:tr.bottom,width:tr.width}:null,
        backButton:br?{left:br.left,right:br.right,top:br.top,bottom:br.bottom}:null,
        hit:hit?.outerHTML?.slice(0,180)||null,hitIsZoom:hit===zoom||zoom.contains(hit),
        toolbarMargin:getComputedStyle(back||stage).marginInlineStart,toolbarWidth:getComputedStyle(stage).width,
        controlsTop:getComputedStyle(controls).top,sceneRect:scene?.getBoundingClientRect().toJSON?.()||null};
    });
    console.log('ROOM_PREVIEW_OVERLAY_HIT_AUDIT '+JSON.stringify(zoomHitAudit));
    if(zoomHitAudit.error||!zoomHitAudit.hitIsZoom)throw new Error('Camera zoom control must receive taps instead of the preview toolbar: '+JSON.stringify(zoomHitAudit));
    const cameraBefore=await page.evaluate(()=>window.hwRoom3dGestureAudit?.()?.distance||0);
    await cameraScene.locator('[data-room-control="zoom-in"]').click();
    await page.waitForTimeout(100);
    const cameraAfter=await page.evaluate(()=>window.hwRoom3dGestureAudit?.()?.distance||0);
    if(!(cameraBefore>0&&cameraAfter<cameraBefore))throw new Error('Room zoom-in control did not move the 3D camera closer: '+JSON.stringify({cameraBefore,cameraAfter}));
    // Verify the actual one-finger/mouse orbit path, not only the zoom buttons.
    const canvas=page.locator('#pv [data-room-canvas] canvas');
    // Zoom controls may scroll the tall preview stage; bring the canvas back into the viewport before deriving real pointer coordinates.
    await canvas.scrollIntoViewIfNeeded();
    const bounds=await canvas.boundingBox();
    if(!bounds)throw new Error('Room canvas has no measurable bounds for orbit regression');
    const roomViewport=await page.evaluate(()=>({width:innerWidth,height:innerHeight}));
    const visibleTop=Math.max(0,bounds.y),visibleBottom=Math.min(roomViewport.height,bounds.y+bounds.height);
    if(visibleBottom-visibleTop<90)throw new Error('Room canvas has too little visible height for orbit regression: '+JSON.stringify({bounds,viewport}));
    const orbitBefore=await page.evaluate(()=>window.hwRoom3dGestureAudit?.()?.camera||null);
    const orbitX=Math.max(bounds.x+12,Math.min(bounds.x+bounds.width-12,bounds.x+bounds.width*.13));
    const orbitY=visibleTop+Math.min(110,Math.max(48,(visibleBottom-visibleTop)*.44));
    const orbitHit=await page.evaluate(({x,y})=>{const el=document.elementFromPoint(x,y);return {tag:el?.tagName,canvas:!!el?.closest('#pv [data-room-canvas] canvas'),className:el?.getAttribute('class')||''}}, {x:orbitX,y:orbitY});
    if(!orbitHit.canvas)throw new Error('Orbit pointer must start on the visible room canvas, not an overlay: '+JSON.stringify({orbitX,orbitY,orbitHit,bounds,viewport}));
    await page.mouse.move(orbitX,orbitY);
    await page.mouse.down();
    await page.mouse.move(orbitX+Math.max(45,bounds.width*.12),Math.min(visibleBottom-8,orbitY+Math.max(18,bounds.height*.06)),{steps:5});
    await page.mouse.up();
    await page.waitForTimeout(180);
    const orbitAfter=await page.evaluate(()=>window.hwRoom3dGestureAudit?.()?.camera||null);
    if(!orbitBefore||!orbitAfter||Math.hypot(...orbitAfter.map((v,i)=>v-orbitBefore[i]))<.015)
      throw new Error('Dragging empty room canvas must orbit the camera: '+JSON.stringify({orbitBefore,orbitAfter,gesture:await page.evaluate(()=>window.hwRoom3dGestureAudit?.()||null),lastDown:await page.evaluate(()=>window.hwRoom3dDragDebug?.lastDown||null),lastMove:await page.evaluate(()=>window.hwRoom3dDragDebug?.lastMove||null),lastFinish:await page.evaluate(()=>window.hwRoom3dDragDebug?.lastFinish||null),debug:await page.evaluate(()=>window.hwRoom3dDragDebug||null)}));
    // A cancelled touch must release the gesture state and re-enable camera controls.
    const cancelAudit=await page.evaluate(()=>{
      const canvas=document.querySelector('#pv [data-room-canvas] canvas');
      const r=canvas.getBoundingClientRect(),x=r.left+r.width*.13,y=r.top+r.height*.18;
      // Synthetic events do not create a trusted active pointer; safely ignore
      // only the browser's NotFoundError when OrbitControls releases capture.
      const release=canvas.releasePointerCapture.bind(canvas);
      canvas.releasePointerCapture=id=>{try{if(canvas.hasPointerCapture(id))release(id)}catch(error){if(error?.name!=='NotFoundError')throw error}};
      const send=(type)=>canvas.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:91,pointerType:'touch',isPrimary:true,button:0,clientX:x,clientY:y}));
      send('pointerdown');send('pointercancel');
      const a=window.hwRoom3dGestureAudit?.();
      return a?{activeTouches:a.activeTouches,controlsEnabled:a.controlsEnabled,touchMode:a.touchMode}:null;
    });
    if(!cancelAudit||cancelAudit.activeTouches!==0||!cancelAudit.controlsEnabled||cancelAudit.touchMode)
      throw new Error('Cancelled touch must release pointers and restore room controls: '+JSON.stringify(cancelAudit));
    const homeControl=cameraScene.locator('[data-room-control="home"]');
    if(!await homeControl.isVisible())await cameraScene.locator('[data-room-tools-toggle]').click();
    await homeControl.click();
    if(await page.locator('#pv [data-room-scene]').count()!==1)throw new Error('Unified design workspace must retain one room scene');
    try{await page.waitForSelector('#pv [data-room-canvas] canvas',{timeout:15000})}catch(e){throw new Error('3D room canvas did not mount. Browser errors: '+JSON.stringify(errors)+'; module state: '+JSON.stringify(await page.evaluate(()=>({THREE:typeof THREE,scene:!!document.querySelector('#pv [data-room-canvas] canvas'),fallback:document.querySelector('#pv [data-room-svg-fallback]')?.hidden}))))}
    await page.waitForFunction(()=>{const fallback=document.querySelector('#pv [data-room-svg-fallback]');return !!fallback&&fallback.hidden},{timeout:5000});
    await page.locator('#nv button').filter({hasText:'الإعدادات'}).click();
    try{await page.waitForFunction(()=>document.querySelector('#m')?.innerText.includes('إعدادات التصميم والغرفة'),{timeout:8000})}catch(e){const debug=await page.evaluate(()=>({tab:S?.tab,mainText:document.querySelector('#m')?.innerText?.slice(0,1200),mainHtml:document.querySelector('#m')?.innerHTML?.slice(0,1800),archiveFallback:localStorage.getItem('hw_project_archive_v1'),archiveDb:!!window.indexedDB,room:!!S?.room}));throw new Error('Settings page did not render: '+JSON.stringify({debug,browserErrors:errors.slice(-12)}))}
    await page.locator('.hw-room-finish-presets select[aria-label="نموذج الأرضية"]').selectOption('grey');
    await page.locator('.hw-room-finish-presets select[aria-label="نموذج الحوائط"]').selectOption('sand');
    const finishPresetAudit=await page.evaluate(()=>({floor:S.room.floorColor,wall:S.room.wallColor}));
    if(finishPresetAudit.floor!=='#bfc3c3'||finishPresetAudit.wall!=='#d9cbb7')throw new Error('Room finish presets did not update the saved room materials: '+JSON.stringify(finishPresetAudit));
    await page.locator('.hw-room-finish-presets select[aria-label="نموذج الحوائط"]').selectOption('microcement');
    await page.locator('.hw-room-finish-presets select[aria-label="ستايل ألوان الوحدات"]').selectOption('graphite');
    const premiumFinishAudit=await page.evaluate(()=>({wall:S.room.wallColor,unitColors:S.room.unitColors}));
    if(premiumFinishAudit.wall!=='#d8d2c8'||JSON.stringify(premiumFinishAudit.unitColors)!==JSON.stringify(['#34383b','#202326','#b7a58a']))throw new Error('Premium wall and cabinet palettes did not persist: '+JSON.stringify(premiumFinishAudit));
    // Room openings and finishes intentionally live in Settings, not in the room design workspace.
    await page.waitForFunction(()=>document.querySelector('.hw-room-opening-menu'));
    if(await page.locator('.hw-room-opening-menu').count()!==1)throw new Error('Room designer is missing the door/window editor');
    const defaultOpeningAudit=await page.evaluate(()=>({door:S.room?.openings?.some(o=>o.type==='door'),window:S.room?.openings?.some(o=>o.type==='window')}));
    if(!defaultOpeningAudit.door||!defaultOpeningAudit.window)throw new Error('A new room must start with one default door and one default window: '+JSON.stringify(defaultOpeningAudit));
    await page.evaluate(()=>{const i=S.room.openings.findIndex(o=>o.type==='window');hwRoomOpeningRemove(i);rmInit()});
    const deletedDefaultAudit=await page.evaluate(()=>({window:S.room?.openings?.some(o=>o.type==='window'),initialized:S.room?.hwOpeningsInitialized===true}));
    if(deletedDefaultAudit.window||!deletedDefaultAudit.initialized)throw new Error('A manually deleted default opening must stay deleted after room reinitialization: '+JSON.stringify(deletedDefaultAudit));
    const openingsBefore=await page.evaluate(()=>S.room?.openings?.length||0);
    await page.locator('.hw-room-opening-menu summary').click();
    await page.locator('.hw-room-opening-actions button').filter({hasText:'إضافة باب'}).click();
    await page.waitForFunction(before=>Array.isArray(S.room?.openings)&&S.room.openings.length===before+1,openingsBefore);
    const doorIndex=openingsBefore;
    await page.evaluate(i=>hwRoomOpeningUpdate(i,'wall','front'),doorIndex);
    await page.evaluate(i=>hwRoomOpeningUpdate(i,'width','95'),doorIndex);
    await page.evaluate(i=>hwRoomOpeningUpdate(i,'along','40'),doorIndex);
    const doorOpeningAudit=await page.evaluate(i=>S.room.openings[i],doorIndex);
    if(doorOpeningAudit.type!=='door'||doorOpeningAudit.wall!=='front'||doorOpeningAudit.width!==95||doorOpeningAudit.along!==40)throw new Error('Door opening dimensions/position did not persist: '+JSON.stringify(doorOpeningAudit));
    await page.locator('.hw-room-opening-menu summary').click();
    await page.locator('.hw-room-opening-actions button').filter({hasText:'إضافة شباك'}).click();
    const windowIndex=doorIndex+1;
    await page.waitForFunction(i=>S.room.openings.length===i+1,windowIndex);
    await page.evaluate(i=>hwRoomOpeningUpdate(i,'height','100'),windowIndex);
    await page.evaluate(i=>hwRoomOpeningUpdate(i,'sill','100'),windowIndex);
    const openingStateAudit=await page.evaluate(()=>({openings:S.room.openings,room:window.hwRoom3dState().openings}));
    if(openingStateAudit.openings.length!==openingsBefore+2||openingStateAudit.openings.some(o=>!Number.isFinite(o.width)||!Number.isFinite(o.height))||openingStateAudit.room.length!==openingsBefore+2)throw new Error('Door/window openings are not synchronized with the 3D room state: '+JSON.stringify(openingStateAudit));
    await page.evaluate(i=>hwRoomOpeningUpdate(i,'wall','front'),windowIndex);
    await page.evaluate(i=>hwRoomOpeningUpdate(i,'along','40'),windowIndex);
    const overlapGuardAudit=await page.evaluate(i=>({wall:S.room.openings[i].wall,along:S.room.openings[i].along}),windowIndex);
    if(overlapGuardAudit.wall!=='front'||overlapGuardAudit.along===40)throw new Error('Overlapping window was allowed to cover the door opening: '+JSON.stringify(overlapGuardAudit));
    // Settings navigation intentionally hides the design preview; return to Design before auditing its mounted 3D scene.
    await page.locator('#nv button').filter({hasText:'التصميم'}).click();
    await page.waitForSelector('#pv [data-room-scene]');
    await page.waitForFunction(()=>{const fallback=document.querySelector('#pv [data-room-svg-fallback]');return !!fallback&&fallback.hidden&&!!document.querySelector('#pv [data-room-canvas] canvas')},{timeout:15000});


    const fallbackAudit=await page.evaluate(()=>({sceneCount:document.querySelectorAll('#pv [data-room-scene]').length,fallbackCount:document.querySelectorAll('#pv [data-room-svg-fallback]').length,fallbacks:[...document.querySelectorAll('#pv [data-room-svg-fallback]')].map(el=>({hidden:el.hidden,display:getComputedStyle(el).display,visible:!!(el.getClientRects().length)})),roomCanvasCount:document.querySelectorAll('#pv [data-room-canvas] canvas').length}));
    if(fallbackAudit.fallbackCount!==1||fallbackAudit.fallbacks.some(x=>x.visible))throw new Error('SVG fallback must be retained but hidden after the interactive 3D canvas mounts: '+JSON.stringify(fallbackAudit));
    const roomHead=await page.locator('.hw3d-real-head').innerText();
    if(!roomHead.includes('معاينة الغرفة ثلاثية الأبعاد')||roomHead.includes('المطبخ'))throw new Error('Room preview heading must be generic for all room types: '+roomHead);
    if(await page.locator('[data-room-control="home"]').count()!==1)throw new Error('Unified room preview must retain one camera reset control');
    await page.locator('#nv button').filter({hasText:'الإعدادات'}).click();
    await page.waitForFunction(()=>document.querySelector('#m')?.innerText.includes('إعدادات التصميم والغرفة'));
    const roomDimInputs=page.locator('#m .hw-room-dimensions input[type="number"]');
    if(await roomDimInputs.count()!==3) throw new Error('Room width, length and height controls are missing from settings: '+JSON.stringify({count:await roomDimInputs.count(),text:(await page.locator('#m').innerText()).slice(0,1200),html:(await page.locator('#m').innerHTML()).slice(0,3000),settingsType:await page.evaluate(()=>({global:typeof window.tSettings,tab:S.tab,body:document.body.innerText.slice(0,500)}))}));
    await roomDimInputs.nth(0).fill('420');
    await roomDimInputs.nth(0).press('Tab');
    await page.locator('#nv button').filter({hasText:'التصميم'}).click();
    await page.waitForSelector('#pv .hw-room-svg');
    if(!(await page.locator('.hw-room-svg').evaluate(el=>el.textContent)).includes('420')) throw new Error('Room width changed in settings but did not update in the 3D scene');
    if(!(await page.locator('[data-rm-select]').count())) throw new Error('Room unit selector is missing');
    await page.locator('[data-rm-select]').first().click();
    if(!(await page.locator('[data-rm-pos="x"], [data-rm-pos="z"]').count())) throw new Error('Selected room unit has no position controls');
    if(await page.locator('[data-rm-rotate]').count()!==1) throw new Error('Selected room unit must expose a real rotation control');
    const rotationAudit=await page.evaluate(()=>{
      const before=window.hwRoom3dState?.()?.items?.find(x=>x.key===S.room?.selected)||window.hwRoom3dState?.()?.items?.[0];
      if(!before)return {error:'no selected unit'};
      const expected=(before.rotation||0)+(before.floor?90:180);
      rmRotateSelected();
      const after=window.hwRoom3dState?.()?.items?.find(x=>x.key===before.key);
      return {floor:before.floor,before:before.rotation||0,after:after?.rotation,expected:expected%360,stored:S.room?.p?.[before.key]?.rot};
    });
    if(rotationAudit.error||rotationAudit.after!==rotationAudit.expected||rotationAudit.stored!==rotationAudit.expected)
      throw new Error('Room rotation must update and persist the selected unit orientation: '+JSON.stringify(rotationAudit));
    const collisionGuardAudit=await page.evaluate(()=>{
      const state=window.hwRoom3dState?.(),items=state?.items||[],a=items.find(x=>!x.floor),b=items.find(x=>!x.floor&&x.key!==a?.key&&x.wall===a?.wall);
      if(!a||!b)return {skipped:true};
      const before=window.hwRoom3dState().items.find(x=>x.key===a.key),attemptX=b.x+Math.max(0,Math.min(b.w,a.w))/2;
      window.hwRoom3dMove(a.key,b.wall,attemptX,b.y);
      const after=window.hwRoom3dState().items.find(x=>x.key===a.key);
      return {before:{x:before.x,y:before.y},after:{x:after.x,y:after.y},rejected:Math.abs(after.x-before.x)<.001&&Math.abs(after.y-before.y)<.001};
    });
    if(!collisionGuardAudit.skipped&&!collisionGuardAudit.rejected)throw new Error('Room editor accepted an overlapping placement: '+JSON.stringify(collisionGuardAudit));
    const cornerClearanceAudit=await page.evaluate(()=>{
      const original={units:S.u,sel:S.sel,room:S.room};
      try{
        const unit=original.units?.find(u=>u&&u.ty!=='bed');
        if(!unit)return {skipped:true};
        S.u=[unit];S.sel=0;
        S.room={W:500,L:400,H:260,p:{},openings:[],hwOpeningsInitialized:true};
        rmInit();
        const key='0:0',allowed=window.hwRoom3dCanPlace?.(key,'back',0,0,0);
        if(allowed)window.hwRoom3dMove?.(key,'back',0,0,0);
        const after=window.hwRoom3dState?.()?.items?.find(x=>x.key===key);
        return {allowed,wall:after?.wall,x:after?.x,y:after?.y,width:after?.w,limit:500};
      }finally{S.u=original.units;S.sel=original.sel;S.room=original.room;rmInit();}
    });
    if(!cornerClearanceAudit.skipped&&(!cornerClearanceAudit.allowed||cornerClearanceAudit.wall!=='back'||Math.abs(cornerClearanceAudit.x)>.01))
      throw new Error('A collision-free wall-mounted unit must be placeable flush to the wall end without an arbitrary 5 cm margin: '+JSON.stringify(cornerClearanceAudit));
    const floorPlacement=await page.evaluate(()=>{const item=window.hwRoom3dState?.()?.items?.[0];return item?item.y:null});
    if(floorPlacement!==0) throw new Error('Default room unit must be placed on the floor: '+floorPlacement);
    const floorMeshAudit=await page.evaluate(()=>typeof window.hwRoom3dAudit==='function'?window.hwRoom3dAudit():null);
    if(!Array.isArray(floorMeshAudit)||!floorMeshAudit.length||floorMeshAudit.some(x=>!Number.isFinite(x.minY)||Math.abs(x.minY-x.requestedY)>.0015))throw new Error('Every rendered unit must physically meet its requested floor/height plane: '+JSON.stringify(floorMeshAudit));
    const roomWoodMaterialAudit=await page.evaluate(()=>window.hwRoom3dMaterialAudit?.()||null);
    if(!Array.isArray(roomWoodMaterialAudit)||!roomWoodMaterialAudit.length||roomWoodMaterialAudit.some(x=>!x.woodGrainVisible||x.mappedMaterialCount<1))
      throw new Error('Room 3D units must use a visible wood-grain material by default, matching the detailed unit preview: '+JSON.stringify(roomWoodMaterialAudit));
    const originalViewport=page.viewportSize()||{width:1280,height:900};
    await page.setViewportSize({width:1280,height:900});
    await page.waitForTimeout(180);
    const roomStudioAudit=await page.evaluate(()=>{
      const root=document.querySelector('.hw3d-real:has(.hw-room-panel)'),stage=root?.querySelector(':scope > .hw3d-real-stage'),panel=root?.querySelector(':scope > .hw-room-panel');
      const a=stage?.getBoundingClientRect(),b=panel?.getBoundingClientRect(),unit=panel?.querySelector('.hw-design-unit-picker')?.getBoundingClientRect(),settings=panel?.querySelector('.hw-design-room-settings')?.getBoundingClientRect();
      return {stageFound:!!stage,panelFound:!!panel,stageBottom:a?.bottom,panelTop:b?.top,panelBelowStage:!!a&&!!b&&b.top>=a.bottom-5,
        unitCard:!!panel?.querySelector('.hw-room-unit-list'),roomSettingsRemoved:!settings,noFullSettings:!panel?.querySelector('.hw-room-opening-menu,.hw-room-finish-presets,.hw-room-dim-menu'),panelDirection:panel?getComputedStyle(panel).direction:null,roomList:!!panel?.querySelector('.hw-room-unit-list'),
        noDuplicateLibrary:!panel?.querySelector('.hw-room-library-grid'),addButton:!!stage?.querySelector('.hw-room-add-unit-top')};
    });
    if(!roomStudioAudit.stageFound||!roomStudioAudit.panelFound||!roomStudioAudit.panelBelowStage||!roomStudioAudit.unitCard||!roomStudioAudit.roomSettingsRemoved||!roomStudioAudit.noFullSettings||roomStudioAudit.panelDirection!=='rtl'||!roomStudioAudit.roomList||!roomStudioAudit.noDuplicateLibrary||!roomStudioAudit.addButton)
      throw new Error('Room studio must show one compact unit list and one add action; all room settings belong on the Settings/Archive page: '+JSON.stringify(roomStudioAudit));
    // Exercise the sequential wizard: add → category → shape → dimensions → preview.
    await page.locator('.hw3d-real-stage .hw-room-add-unit-top').click();
    if(await page.locator('.hw-wizard-category').count()<1)throw new Error('Add unit must open a dedicated category step.');
    await page.locator('.hw-wizard-category').first().click();
    if(!(await page.locator('.hw-wizard-shape').count()))throw new Error('Choosing a category must replace the chooser with its shapes.');
    await page.locator('.hw-wizard-shape').first().click();
    const draftInputs=page.locator('.hw-wizard-draft .hw-rflow-dims input');
    if(await draftInputs.count()!==3)throw new Error('Choosing a shape must show only its three dimensions.');
    await draftInputs.nth(0).fill('91');
    await page.locator('.hw-room-wizard-actions .primary').click();
    const addedAudit=await page.evaluate(()=>({items:window.hwRoom3dState?.().items?.length||0,rows:document.querySelectorAll('.hw-room-unit-row').length,libraryOpen:!!document.querySelector('.hw-room-library-grid'),view:S.room?.view,step:S.room?.uiStep,tab:S.tab,panel:!!document.querySelector('#pv .hw-room-panel'),panelText:document.querySelector('#pv')?.innerText?.slice(0,350),unitNames:S.u.map(x=>x.n)}));
    if(addedAudit.items<1||addedAudit.rows<1||addedAudit.libraryOpen)throw new Error('Adding a unit must return to the room with a compact unit list: '+JSON.stringify(addedAudit));
    // The pencil opens a focused editor with dropdowns and linked dimensions.
    await page.locator('.hw-room-unit-row .hw-rflow-pen').last().click();
    const editAudit=await page.evaluate(()=>({preview:!!document.querySelector('.hw-room-panel .hw-rflow-preview svg'),dimensions:document.querySelectorAll('.hw-room-panel .hw-rflow-dims input').length,back:[...(document.querySelectorAll('.hw-room-panel button'))].some(x=>x.textContent.includes('الغرفة'))}));
    if(!editAudit.preview||editAudit.dimensions!==3||!editAudit.back)throw new Error('Pencil must open a focused unit editor with dimensions and a room return: '+JSON.stringify(editAudit));
    await page.locator('.hw-room-panel button').filter({hasText:'تغيير شكل الوحدة'}).click();
    await page.waitForFunction(()=>S.room?.uiStep==='edit-category');
    await page.locator('.hw-room-panel .hw-rflow-grid button').first().click();
    await page.waitForFunction(()=>S.room?.uiStep==='edit-shapes');
    await page.locator('.hw-room-panel .hw-room-library-card').first().click();
    await page.waitForFunction(()=>S.room?.uiStep==='edit');
    if(!(await page.locator('.hw-room-panel .hw-rflow-preview svg').count())||await page.locator('.hw-room-panel .hw-rflow-dims input').count()!==3)throw new Error('Changing the unit category and shape must return to its focused preview and dimensions.');
    const editDimensions=page.locator('.hw-room-panel .hw-rflow-dims input');
    await editDimensions.nth(0).fill('111');
    await editDimensions.nth(1).fill('74');await editDimensions.nth(2).fill('60');
    await page.locator('.hw-room-panel .hw-rflow-btn.primary').filter({hasText:'حفظ التعديلات'}).click();
    const liveEditAudit=await page.evaluate(()=>{const u=S.u[S.sel],item=window.hwRoom3dState?.().items?.find(x=>x.key===rmSel);return {unitWidth:u?.w,unitHeight:u?.h,unitDepth:u?.d,roomWidth:item?.w,cutPieces:gen(u,S.sel).length}});
    if(liveEditAudit.unitWidth!==111||liveEditAudit.unitHeight!==74||liveEditAudit.unitDepth!==60||liveEditAudit.roomWidth!==111||!liveEditAudit.cutPieces)throw new Error('Saving unit dimensions must update the shared unit model, room preview and cutting source: '+JSON.stringify(liveEditAudit));
    const dimensionLinkAudit=await page.evaluate(()=>{
      const u=S.u[S.sel];u.hw3dDims={...(u.hw3dDims||{}),left:{height:62,depth:57},right:{height:60,depth:55}};const model=window.hwGetDesignModel(u),cuts=gen(u,S.sel),sides=model.parts.filter(p=>p.id==='left'||p.id==='right');
      const linked=sides.map(p=>{const row=cuts.find(x=>x.hwPartId===p.id);return !!row&&Math.abs(row.l-Math.max(p.height,p.depth))<.001&&Math.abs(row.w-Math.min(p.height,p.depth))<.001});
      return {dimensions:model.dimensions,unit:{w:u.w,h:u.h,d:u.d,ty:u.ty,n:u.n,q:u.q},sideCount:sides.length,sides:sides.map(p=>({id:p.id,width:p.width,height:p.height,depth:p.depth,kind:p.kind})),allCutRows:cuts.map(x=>({n:x.n,l:x.l,w:x.w,q:x.q,id:x.hwPartId||null})),sideRows:cuts.filter(x=>x.hwPartId==='left'||x.hwPartId==='right').map(x=>({id:x.hwPartId,l:x.l,w:x.w,q:x.q,n:x.n})),namedSides:cuts.filter(x=>x.n==='جنب').map(x=>({l:x.l,w:x.w,q:x.q,hwPartId:x.hwPartId})),linked};
    });
    if(dimensionLinkAudit.unit.w!==111||dimensionLinkAudit.unit.h!==74||dimensionLinkAudit.unit.d!==60||dimensionLinkAudit.dimensions.width!==111||dimensionLinkAudit.dimensions.height!==74||dimensionLinkAudit.dimensions.depth!==60||dimensionLinkAudit.sideCount!==2||dimensionLinkAudit.linked.some(x=>!x))
      throw new Error('Unit dimensions must drive both 3D side panels and their cutting rows: '+JSON.stringify(dimensionLinkAudit));

    // Verify the same edited unit immediately feeds the cutting and costing pages.
    const crossPageSyncAudit=await page.evaluate(()=>{
      const u=S.u[S.sel],dimensions=u.w+'×'+u.h+'×'+u.d,parts=gen(u,S.sel),oldCust=S.cust,oldCalculated=S.cutCalculated;
      S.cutCalculated=true;hwNavigateTab('c');
      const cuttingText=document.querySelector('#m')?.innerText||'';
      const cuttingUsesDesign=cuttingText.includes('تلقائي من تصميم الوحدات')&&cuttingText.includes('نتيجة التقطيع');
      S.cust=1;hwNavigateTab('t');
      const costText=document.querySelector('#m')?.innerText||'';
      const costingUsesDimensions=costText.includes(dimensions);
      S.cust=oldCust;S.cutCalculated=oldCalculated;hwNavigateTab('u');
      return {dimensions,partCount:parts.length,cuttingUsesDesign,costingUsesDimensions,returnedToDesign:!!document.querySelector('#pv .hw-room-panel')};
    });
    if(!crossPageSyncAudit.partCount||!crossPageSyncAudit.cuttingUsesDesign||!crossPageSyncAudit.costingUsesDimensions||!crossPageSyncAudit.returnedToDesign)
      throw new Error('Unit edits must flow through the same project data into cutting, costing and design: '+JSON.stringify(crossPageSyncAudit));

    const desktopControlsAudit=await page.evaluate(()=>{
      const panel=document.querySelector('.hw3d-real:has(.hw-room-panel)>.hw-room-panel'),list=panel?.querySelector('.hw-room-unit-list'),pens=panel?.querySelectorAll('.hw-rflow-pen').length||0;
      const style=el=>el?getComputedStyle(el):null;
      return {panelGap:parseFloat(style(panel)?.rowGap||0),unitRows:list?.querySelectorAll('.hw-room-unit-row').length||0,pencilButtons:pens,roomDimensions:panel?.querySelectorAll('.hw-room-dims input').length||0,libraryHidden:!panel?.querySelector('.hw-room-library-grid')};
    });
    if(desktopControlsAudit.panelGap<6||desktopControlsAudit.unitRows<1||desktopControlsAudit.pencilButtons<1||desktopControlsAudit.roomDimensions!==0||!desktopControlsAudit.libraryHidden)
      throw new Error('Room controls should stay compact and hide unused unit choices: '+JSON.stringify(desktopControlsAudit));
    await page.setViewportSize({width:390,height:844});
    await page.waitForTimeout(180);
    const mobileRoomAudit=await page.evaluate(()=>{
      const root=document.querySelector('.hw3d-real:has(.hw-room-panel)'),stage=root?.querySelector(':scope > .hw3d-real-stage'),panel=root?.querySelector(':scope > .hw-room-panel');
      const a=stage?.getBoundingClientRect(),b=panel?.getBoundingClientRect();
      return {stageTop:a?.top,panelTop:b?.top,stacked:!!a&&!!b&&a.top<b.top,unitRows:panel?.querySelectorAll('.hw-room-unit-row').length||0,viewportWidth:innerWidth,documentWidth:document.documentElement.scrollWidth};
    });
    await page.setViewportSize(originalViewport);
    await page.waitForTimeout(180);
    if(!mobileRoomAudit.stacked||mobileRoomAudit.unitRows<1||mobileRoomAudit.documentWidth>mobileRoomAudit.viewportWidth+2)
      throw new Error('Mobile room workflow must stack cleanly without horizontal overflow: '+JSON.stringify(mobileRoomAudit));

    const mobileOverlayAudits=[];
    for(const width of [320,360,390,430]){
      await page.setViewportSize({width,height:844});
      await page.waitForTimeout(100);
      await page.locator('#pv [data-room-scene]:visible').evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));
      await page.waitForTimeout(50);
      const visibleRoomControls=page.locator('#pv [data-room-scene]:visible .hw-room-view-controls');
      if(!await visibleRoomControls.isVisible())await page.locator('#pv [data-room-scene]:visible [data-room-tools-toggle]').click();
      await visibleRoomControls.waitFor({state:'visible',timeout:3000});
      const audit=await page.evaluate(()=> {
        const rect=el=>{const r=el?.getBoundingClientRect();return r?{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}:null};
        const overlap=(a,b)=>!!a&&!!b&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5;
        const root=document.querySelector('#pv .hw3d-real:has(.hw-room-panel)'),stage=root?.querySelector(':scope > .hw3d-real-stage'),scene=stage?.querySelector('[data-room-scene]');
        const tools=stage?.querySelector(':scope > .hw-room-preview-tools'),controls=scene?.querySelector('.hw-room-view-controls'),size=scene?.querySelector('.hw-room-size-label');
        const boxes={tools:rect(tools),controls:rect(controls),size:rect(size),stage:rect(stage),scene:rect(scene)};
        const buttons=[...(controls?.querySelectorAll('button')||[])].map((el,i)=>({index:i,...rect(el)}));
        const toolButtons=[...(tools?.querySelectorAll('button')||[])].map(el=>rect(el));
        const toolContentWidth=toolButtons.reduce((sum,b)=>sum+(b?.width||0),0);
        const buttonOverlaps=[];
        for(let i=0;i<buttons.length;i++)for(let j=i+1;j<buttons.length;j++)if(overlap(buttons[i],buttons[j]))buttonOverlaps.push([i,j]);
        return {width:innerWidth,documentWidth:document.documentElement.scrollWidth,boxes,buttons,buttonOverlaps,
          toolsControlsOverlap:overlap(boxes.tools,boxes.controls),toolsSizeOverlap:overlap(boxes.tools,boxes.size),
          controlsSizeOverlap:overlap(boxes.controls,boxes.size),
          controlsWithinScene:!!boxes.controls&&!!boxes.scene&&boxes.controls.left>=boxes.scene.left-1&&boxes.controls.right<=boxes.scene.right+1,
          toolsWithinScene:!!boxes.tools&&!!boxes.scene&&boxes.tools.left>=boxes.scene.left-1&&boxes.tools.right<=boxes.scene.right+1&&boxes.tools.top>=boxes.scene.top-1&&boxes.tools.bottom<=boxes.scene.bottom+1,
          toolbarCompact:!!boxes.tools&&toolButtons.length>0&&boxes.tools.width<=toolContentWidth+20};
      });
      mobileOverlayAudits.push(audit);
    }
    await page.setViewportSize(originalViewport);
    await page.waitForTimeout(120);
    for(const audit of mobileOverlayAudits){
      if(!audit.boxes.tools||!audit.boxes.controls||audit.documentWidth>audit.width+2||
         audit.toolsControlsOverlap||audit.toolsSizeOverlap||audit.controlsSizeOverlap||
         audit.buttonOverlaps.length||!audit.controlsWithinScene||!audit.toolsWithinScene||!audit.toolbarCompact)
        throw new Error('Mobile room preview controls must stay separated, fully visible and non-overlapping at every phone width: '+JSON.stringify(audit));
    }
    console.log('MOBILE_ROOM_PREVIEW_OVERLAY_AUDIT '+JSON.stringify(mobileOverlayAudits));

    // Keep pointer coordinates inside the viewport after the larger room canvas changes the page scroll position.
    await page.locator('[data-room-scene]').evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));
    await page.waitForTimeout(120);
    // The floating design panel is intentionally overlaid on the right edge of the scene.
    // Collapse it before testing a cabinet drag so the pointer can reach the 3D canvas underneath.
    const designToolsPanel=page.locator('#pv [data-room-side-panel]').first();
    if(await designToolsPanel.count()){
      await designToolsPanel.locator('[data-room-side-close]').evaluate(el=>el.click());
      await page.waitForFunction(()=>!!document.querySelector('#pv [data-room-side-panel].is-collapsed'));
    }
    // Exercise a real browser pointer gesture on the room canvas, not only the placement API.
    const realDragSetup=await page.evaluate(async()=>{
      const state=window.hwRoom3dState?.(),item=state?.items?.find(x=>!x.floor);
      if(!item)return {error:'no wall-mounted unit in room state',items:state?.items?.map(x=>({key:x.key,floor:x.floor,wall:x.wall}))||[]};
      let audit=window.hwRoom3dAudit?.().find(x=>x.key===item.key);
      if(!audit)return {error:'room geometry audit missing',key:item.key};
      // Put the test fixture on a genuinely visible, collision-free wall first.
      // The room camera can hide a valid unit on the far wall behind the cutaway.
      if(!audit.screenCenter?.visible){
        // The initial unit can be valid but below the camera's visible area.
        // Place the fixture around the same height as the visible wall markers.
        // Try collision-free positions on walls that are actually in view.
        const visibleWalls=[...new Set((audit.wallDropPoints||[]).map(p=>p.wall))];
        const preferredHeight=Math.max(0,Math.min(state.H-item.h,state.H*.55-item.h/2));
        const heights=[preferredHeight,state.H*.7-item.h/2,state.H*.4-item.h/2,0]
          .map(y=>Math.max(0,Math.min(state.H-item.h,y))).filter((y,i,a)=>a.findIndex(v=>Math.abs(v-y)<.01)===i);
        const placementAttempts=[];
        for(const wall of visibleWalls){
          const limit=(wall==='back'||wall==='front'?state.W:state.L);
          for(const height of heights){
            for(const fraction of [.2,.4,.6,.8]){
              const along=Math.max(0,Math.min(limit-item.w,limit*fraction-item.w/2));
              const can=window.hwRoom3dCanPlace?.(item.key,wall,along,height,item.rotation)!==false;
              placementAttempts.push({wall,along,height,can});
              if(!can)continue;
              window.hwRoom3dMove?.(item.key,wall,along,height,item.rotation);
              // rmUpdatePlacement rebuilds the room panel and refreshes the
              // Three.js scene on the next animation frame. Wait for that
              // refresh before auditing the rendered cabinet position.
              await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
              audit=window.hwRoom3dAudit?.().find(x=>x.key===item.key);
              if(audit?.screenCenter?.visible)break;
            }
            if(audit?.screenCenter?.visible)break;
          }
          if(audit?.screenCenter?.visible)break;
        }
        if(!audit?.screenCenter?.visible)return {error:'no visible wall-mounted unit after trying visible collision-free walls',item:{key:item.key,wall:item.wall,x:item.x,y:item.y},openings:state.openings,items:state.items.map(x=>({key:x.key,wall:x.wall,x:x.x,y:x.y,w:x.w,h:x.h,d:x.d})),placementAttempts,audit};
      }
      const center=audit.screenCenter,rect=audit.canvasRect;
      let source=null,sourceHits=[];
      // Search the rendered cabinet surface because an open-shelf unit's geometric center can be empty.
      for(let radius=0;radius<=120&&!source;radius+=8){
        for(let dy=-radius;dy<=radius&&!source;dy+=8)for(let dx=-radius;dx<=radius&&!source;dx+=8){
          if(radius&&Math.max(Math.abs(dx),Math.abs(dy))!==radius)continue;
          const x=center.x+dx,y=center.y+dy;if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)continue;
          const domTarget=document.elementFromPoint(x,y);
          if(!domTarget?.closest?.('[data-room-canvas] canvas'))continue;
          const hits=window.hwRoom3dPointerAudit?.(x,y)||[];
          if(hits.some(h=>h.key===item.key)){source={x,y};sourceHits=hits}
        }
      }
      if(!source)return {error:'no rendered cabinet surface could be picked',center,rect};
      const sourceWall=window.hwRoom3dWallHitAudit?.(source.x,source.y)?.chosen;
      if(!sourceWall)return {error:'source wall ray did not resolve',source,wallAudit:window.hwRoom3dWallHitAudit?.(source.x,source.y),state:window.hwRoom3dState?.()?.items?.map(v=>({key:v.key,wall:v.wall,floor:v.floor,x:v.x,y:v.y,w:v.w,h:v.h,d:v.d}))};
      const sign=w=>w==='front'||w==='left'?-1:1;
      const targets=(audit.wallDropPoints||[]).filter(p=>p.wall!==item.wall).map(p=>({point:p,hit:window.hwRoom3dWallHitAudit?.(p.x,p.y)?.chosen})).filter(x=>x.hit?.wall===x.point.wall).map(x=>{
        const a=x.hit.along==='x'?x.hit.point[0]:x.hit.point[2],b=sourceWall.along==='x'?sourceWall.point[0]:sourceWall.point[2];
        const off=(item.x+item.w/2-b*100)*sign(item.wall)*sign(x.point.wall),along=a*100-item.w/2+off;
        return {...x,along,valid:window.hwRoom3dCanPlace?.(item.key,x.point.wall,along,item.y,item.rotation)!==false};
      }).filter(x=>x.valid);
      const target=targets[0];if(!target)return {error:'no visible collision-free target wall',source,sourceWall,targets:targets.length};
      return {key:item.key,original:{wall:item.wall,x:item.x,y:item.y,rotation:item.rotation},source:{x:source.x,y:source.y},target:{x:target.point.x,y:target.point.y,wall:target.point.wall}};
    });
    if(realDragSetup.error)throw new Error('Real room drag setup failed: '+JSON.stringify(realDragSetup));
    // In normal mode a tap selects the unit but dragging it must not change its placement.
    await page.evaluate(()=>{S.room.hwMoveMode=false;sv()});
    await page.mouse.move(realDragSetup.source.x,realDragSetup.source.y);
    await page.mouse.down();
    await page.mouse.move(realDragSetup.target.x,realDragSetup.target.y,{steps:14});
    await page.mouse.up();
    await page.waitForTimeout(120);
    const moveModeOffAudit=await page.evaluate(key=>{const p=S.room?.p?.[key];return {mode:S.room?.hwMoveMode===true,wall:p?.wall,x:p?.x,z:p?.z,selected:rmSel===key}},realDragSetup.key);
    if(moveModeOffAudit.mode||moveModeOffAudit.wall!==realDragSetup.original.wall||Math.abs(moveModeOffAudit.x-realDragSetup.original.x)>.01||Math.abs(moveModeOffAudit.z-realDragSetup.original.y)>.01||!moveModeOffAudit.selected)
      throw new Error('Normal mode must select a room unit without moving it: '+JSON.stringify({setup:realDragSetup,moveModeOffAudit}));
    await page.locator('#pv [data-room-side-reopen]').evaluate(el=>el.click());
    await page.locator('#pv [data-room-side-move]').evaluate(el=>el.click());
    await page.waitForFunction(()=>S.room?.hwMoveMode===true);
    await page.locator('#pv [data-room-side-close]').evaluate(el=>el.click());
    await page.waitForFunction(()=>document.querySelector('#pv [data-room-side-panel]')?.classList.contains('is-collapsed'));
    await page.mouse.move(realDragSetup.source.x,realDragSetup.source.y);
    await page.mouse.down();
    await page.mouse.move(realDragSetup.target.x,realDragSetup.target.y,{steps:14});
    await page.mouse.up();
    await page.waitForTimeout(180);
    const realDragResult=await page.evaluate(key=>{
      const item=window.hwRoom3dState?.()?.items?.find(x=>x.key===key),history=(window.hwRoom3dDragHistory||[]).slice(-8),finish=[...history].reverse().find(x=>x.phase==='finish'&&x.key===key);
      return {item:item?{wall:item.wall,x:item.x,y:item.y}:null,finish,history,dragMetrics:{queued:window.hwRoom3dDragDebug?.queuedMoves||0,frames:window.hwRoom3dDragDebug?.frameUpdates||0,flushes:window.hwRoom3dDragDebug?.flushUpdates||0}};
    },realDragSetup.key);
    const realDragChecks={finished:!!realDragResult.finish,validMove:realDragResult.finish?.valid===true,finishWall:realDragResult.finish?.wall,targetWall:realDragSetup.target.wall,itemWall:realDragResult.item?.wall};
    if(realDragChecks.finished!==true||realDragChecks.validMove!==true||realDragChecks.finishWall!==realDragChecks.targetWall||realDragChecks.itemWall!==realDragChecks.targetWall)      throw new Error('A real mouse drag must move a selected cabinet to the visible target wall: '+JSON.stringify({setup:realDragSetup,result:realDragResult,checks:realDragChecks}));
    if((realDragResult.finish?.frameUpdates||0)+(realDragResult.finish?.flushUpdates||0)<1||(realDragResult.finish?.frameUpdates||0)>(realDragResult.finish?.queuedMoves||0)||Math.abs(realDragResult.item.x-Math.round((realDragResult.finish?.x??NaN)*10)/10)>.01)
      throw new Error('Room drag must coalesce pointer updates by animation frame and persist the final pointer position: '+JSON.stringify({setup:realDragSetup,result:realDragResult}));
    // Keep the unit on the visible target wall for the following touch test.
    // Repeat the cross-wall move through the touch-pointer path used on phones.
    const realTouchSetup=await page.evaluate(()=>{
      const state=window.hwRoom3dState?.(),audits=window.hwRoom3dAudit?.()||[],item=state?.items?.find(x=>!x.floor&&audits.some(a=>a.key===x.key&&a.screenCenter?.visible)),audit=item&&audits.find(x=>x.key===item.key);
      if(!item||!audit?.screenCenter?.visible)return {error:'no visible touch-drag unit',candidates:state?.items?.filter(x=>!x.floor).map(x=>({key:x.key,wall:x.wall,visible:audits.find(a=>a.key===x.key)?.screenCenter?.visible||false}))};
      const center=audit.screenCenter,rect=audit.canvasRect;let source=null;
      for(let radius=0;radius<=120&&!source;radius+=8)for(let dy=-radius;dy<=radius&&!source;dy+=8)for(let dx=-radius;dx<=radius&&!source;dx+=8){
        if(radius&&Math.max(Math.abs(dx),Math.abs(dy))!==radius)continue;
        const x=center.x+dx,y=center.y+dy;if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)continue;
        if((window.hwRoom3dPointerAudit?.(x,y)||[]).some(h=>h.key===item.key))source={x,y};
      }
      if(!source)return {error:'no touch-pickable cabinet surface'};
      const sourceWall=window.hwRoom3dWallHitAudit?.(source.x,source.y)?.chosen;if(!sourceWall)return {error:'touch source wall unavailable'};
      const sign=w=>w==='front'||w==='left'?-1:1;
      const targets=(audit.wallDropPoints||[]).filter(p=>p.wall!==item.wall).map(p=>({point:p,hit:window.hwRoom3dWallHitAudit?.(p.x,p.y)?.chosen})).filter(x=>x.hit?.wall===x.point.wall).map(x=>{
        const a=x.hit.along==='x'?x.hit.point[0]:x.hit.point[2],b=sourceWall.along==='x'?sourceWall.point[0]:sourceWall.point[2];
        const along=a*100-item.w/2+(item.x+item.w/2-b*100)*sign(item.wall)*sign(x.point.wall);
        return {...x,valid:window.hwRoom3dCanPlace?.(item.key,x.point.wall,along,item.y,item.rotation)!==false};
      }).filter(x=>x.valid);
      const target=targets[0];if(!target)return {error:'no collision-free visible touch target'};
      return {key:item.key,original:{wall:item.wall,x:item.x,y:item.y,rotation:item.rotation},source,target:{x:target.point.x,y:target.point.y,wall:target.point.wall}};
    });
    if(realTouchSetup.error)throw new Error('Real touch drag setup failed: '+JSON.stringify(realTouchSetup));
    const touchHistoryStart=await page.evaluate(()=>window.hwRoom3dDragHistory?.length||0);
    await page.evaluate(({source,target})=>{
      const host=document.querySelector('[data-room-canvas]'),canvas=host?.querySelector('canvas');if(!host||!canvas)throw new Error('Active room canvas missing for touch drag');
      /* Dispatch from the actual canvas, not its DIV wrapper: a real phone touch targets the drawing surface, and bubbled sibling/container events must be rejected by the production gesture guard. */
      const send=(type,x,y)=>canvas.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:29,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,button:0}));
      send('pointerdown',source.x,source.y);
      for(let i=1;i<=14;i++){const t=i/14;send('pointermove',source.x+(target.x-source.x)*t,source.y+(target.y-source.y)*t)}
      send('pointerup',target.x,target.y);
    },realTouchSetup);
    await page.waitForTimeout(180);
    const realTouchResult=await page.evaluate(({key,historyStart})=>{
      const item=window.hwRoom3dState?.()?.items?.find(x=>x.key===key),history=(window.hwRoom3dDragHistory||[]).slice(historyStart),finish=history.find(x=>x.phase==='finish'&&x.key===key);
      return {item:item?{wall:item.wall,x:item.x,y:item.y}:null,finish,history};
    },{key:realTouchSetup.key,historyStart:touchHistoryStart});
    if(realTouchResult.finish?.valid!==true||realTouchResult.finish?.wall!==realTouchSetup.target.wall||realTouchResult.item?.wall!==realTouchSetup.target.wall)
      throw new Error('A real touch drag must move a selected cabinet to the visible target wall: '+JSON.stringify({setup:realTouchSetup,result:realTouchResult,debug:await page.evaluate(()=>({touchDown:window.hwRoom3dDragDebug?.touchDown,touchMove:window.hwRoom3dDragDebug?.touchMove,finish:window.hwRoom3dDragDebug?.finish,lastDown:window.hwRoom3dDragDebug?.lastDown,active:window.__hwRoom3dActiveDrag,trace:(window.__hwRoom3dOwnershipTrace||[]).slice(-12),history:(window.hwRoom3dDragHistory||[]).slice(-12)}))}));
    await page.evaluate(async({key,original})=>{window.hwRoom3dMove?.(key,original.wall,original.x,original.y,original.rotation);await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));},{key:realTouchSetup.key,original:realDragSetup.original});
    const wallFaceAudit=floorMeshAudit.filter(x=>!x.floor);
    if(wallFaceAudit.some(x=>!Number.isFinite(x.wallClearance)||Math.abs(x.wallClearance-.002)>.0015))throw new Error('Every wall-mounted unit must remain flush to the interior wall face after rotation: '+JSON.stringify(wallFaceAudit));
    const longDoorGeometryAudit=await page.evaluate(()=>{
      const old=showDoors,checked=[],failures=[];
      try{showDoors=true;for(const [name,t] of Object.entries(TPL)){if(!t||t.ty==='door'||(+t.h||0)<180||(+t.doors||0)<1)continue;const u=nu(name,t),m=window.hwGetDesignModel(u),doors=m.parts.filter(p=>p.kind==='door'||p.kind==='glass'||p.id==='sliding');if(!doors.length)continue;const W=m.dimensions.width,H=m.dimensions.height;const bad=doors.filter(p=>!(p.width>0&&p.height>0&&p.width<=W+.01&&p.height<=H+.01&&p.x>=-W/2-.01&&p.x+p.width<=W/2+.01&&p.y>=-.01&&p.y+p.height<=H+.01));checked.push({name,width:W,height:H,doors:doors.length,bad:bad.map(p=>({id:p.id,x:p.x,y:p.y,w:p.width,h:p.height}))});if(bad.length)failures.push(checked[checked.length-1])}}finally{showDoors=old}return {checked:checked.length,failures};
    });
    if(longDoorGeometryAudit.checked<5||longDoorGeometryAudit.failures.length)throw new Error('Long door leaves must keep correct dimensions and stay inside their unit in every library design: '+JSON.stringify(longDoorGeometryAudit));
    const roomCollisionCheck=await page.evaluate(()=>{
      const items=window.hwRoom3dState?.()?.items||[],collisions=[];
      for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
        const a=items[i],b=items[j];if(a.wall!==b.wall)continue;
        const x=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);
        const y=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
        if(x>.01&&y>.01)collisions.push({a:a.key,b:b.key,wall:a.wall,x,y});
      }
      return {items:items.map(x=>({key:x.key,wall:x.wall,x:x.x,y:x.y,w:x.w,h:x.h})),collisions};
    });
    if(roomCollisionCheck.collisions.length)throw new Error('Room units overlap and cannot be selected independently: '+JSON.stringify(roomCollisionCheck));
    const wallBoundsAudit=await page.evaluate(()=>{const item=window.hwRoom3dState()?.items?.[0];if(!item)return[];return ['back','front','left','right'].map(wall=>{window.hwRoom3dMove(item.key,wall,99999,99999);const state=window.hwRoom3dState(),current=state.items.find(x=>x.key===item.key),limit=(wall==='back'||wall==='front'?state.W:state.L);return {wall,x:current.x,maxX:Math.max(0,limit-current.w),y:current.y,maxY:Math.max(0,state.H-current.h)}})});
    if(wallBoundsAudit.some(x=>x.x>x.maxX+0.01||x.y>x.maxY+0.01))throw new Error('Room units must be clamped inside all four wall ends and below the ceiling: '+JSON.stringify(wallBoundsAudit));
    // Exhaustive room placement matrix: every non-door catalog template on all four walls,
    // plus every bed template on the floor. This exercises the production placement API.
    const exhaustiveRoomPlacementAudit=await page.evaluate(()=>{
      const saved=JSON.parse(JSON.stringify(S)),walls=['back','front','left','right'],failures=[];
      let templates=0,wallPlacements=0,floorPlacements=0;
      try{
        for(const [name,template] of Object.entries(TPL)){
          if(!template||template.ty==='door')continue;
          const u=nu(name,template);u.q=1;
          S.u=[u];S.sel=0;
          const model=window.hwGetDesignModel?.(u),dims=model?.dimensions||{width:+u.w||60,height:+u.h||80,depth:+FD(u)||55};
          const W=Math.max(500,dims.width+80),L=Math.max(500,dims.width+80),H=Math.max(320,dims.height+80);
          S.room={W,L,H,p:{},openings:[],hwOpeningsInitialized:true};rmInit();
          const key='0:0',bed=u.ty==='bed',sides=bed?['floor']:walls;
          for(const wall of sides){
            window.hwRoom3dMove?.(key,wall,999999,999999);
            const state=window.hwRoom3dState?.(),item=state?.items?.find(x=>x.key===key);
            if(!item){failures.push({template:name,wall,error:'room item missing'});continue}
            const limit=wall==='back'||wall==='front'?state.W:wall==='left'||wall==='right'?state.L:state.W;
            const depthLimit=wall==='floor'?state.L:state.H;
            const maxAlong=Math.max(0,limit-item.w),maxHeight=Math.max(0,depthLimit-(wall==='floor'?item.d:item.h));
            if(item.wall!==wall||!Number.isFinite(item.x)||!Number.isFinite(item.y)||item.x<-.001||item.y<-.001||item.x>maxAlong+.01||item.y>maxHeight+.01)
              failures.push({template:name,wall,item:{wall:item.wall,x:item.x,y:item.y,w:item.w,h:item.h,d:item.d},maxAlong,maxHeight});
            if(wall==='floor')floorPlacements++;else wallPlacements++;
          }
          templates++;
        }
      }finally{S=saved;sv();r();requestAnimationFrame(()=>window.hwRoom3dRefresh?.())}
      return {templates,wallPlacements,floorPlacements,failures};
    });
    if(exhaustiveRoomPlacementAudit.templates<170||exhaustiveRoomPlacementAudit.wallPlacements<650||exhaustiveRoomPlacementAudit.floorPlacements<1||exhaustiveRoomPlacementAudit.failures.length)
      throw new Error('Exhaustive room movement matrix failed: '+JSON.stringify(exhaustiveRoomPlacementAudit));
    await page.evaluate(()=>{const item=window.hwRoom3dState()?.items?.[0];if(item)window.hwRoom3dMove?.(item.key,'back',150,0)});
    // Reproduce the exact touch gesture paths used on phones: one finger orbits;
    // two fingers pan and pinch; touching a unit and moving it drags that unit.
    const roomTouchCanvas=page.locator('[data-room-canvas] canvas');
    if(await roomTouchCanvas.count()!==1)throw new Error('Three.js room canvas was not mounted');
    const roomTouchAudit=await page.evaluate(()=>{
      const c=document.querySelector('[data-room-canvas] canvas');if(!c)return {error:'canvas missing'};
      const rect=c.getBoundingClientRect();
      let cx=rect.left+rect.width*.12,cy=rect.top+rect.height*.12,found=false;
      for(const fx of [.12,.2,.8,.9,.5])for(const fy of [.12,.2,.8,.9,.5]){const x=rect.left+rect.width*fx,y=rect.top+rect.height*fy;if(!(window.hwRoom3dPointerAudit?.(x,y)||[]).length){cx=x;cy=y;found=true;break}if(found)break}
      if(!found)return {error:'no empty room canvas point available for orbit gesture'};
      // Synthetic PointerEvents are not trusted browser pointers and cannot own
      // native pointer capture. OrbitControls nevertheless releases capture on
      // pointerup; guard that browser API in this synthetic-gesture harness while
      // leaving the app's own pointer/touch cleanup listeners fully active.
      const safeRelease=id=>{try{if(c.hasPointerCapture(id))Element.prototype.releasePointerCapture.call(c,id)}catch(error){if(error?.name!=='NotFoundError')throw error}};
      c.releasePointerCapture=safeRelease;
      const send=(type,id,x,y)=>c.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',isPrimary:id===1,clientX:x,clientY:y,button:0}));
      const before=window.hwRoom3dGestureAudit();
      send('pointerdown',31,cx,cy);send('pointermove',31,cx+65,cy+28);send('pointerup',31,cx+65,cy+28);
      const orbit=window.hwRoom3dGestureAudit();
      const oneFingerChanged=before.camera.some((v,i)=>Math.abs(v-orbit.camera[i])>.001);
      const p1={x:cx-40,y:cy},p2={x:cx+40,y:cy};
      send('pointerdown',41,p1.x,p1.y);send('pointerdown',42,p2.x,p2.y);
      const pinchStart=window.hwRoom3dGestureAudit();
      send('pointermove',41,cx-65,cy+20);send('pointermove',42,cx+65,cy+20);
      const pinchMove=window.hwRoom3dGestureAudit();
      send('pointerup',42,cx+65,cy+20);send('pointerup',41,cx-65,cy+20);
      // Keep the guard for subsequent synthetic canvas gestures in this page.
      const twoFingerChanged=Math.abs(pinchStart.distance-pinchMove.distance)>.001||pinchStart.target.some((v,i)=>Math.abs(v-pinchMove.target[i])>.001);
      return {oneFingerChanged,twoFingerChanged,before,orbit,pinchStart,pinchMove,final:window.hwRoom3dGestureAudit()};
    });
    if(roomTouchAudit.error||!roomTouchAudit.oneFingerChanged||!roomTouchAudit.twoFingerChanged)throw new Error('Room touch orbit/pan/zoom gestures did not move the camera: '+JSON.stringify(roomTouchAudit));
    if(roomTouchAudit.final.activeTouches!==0||!roomTouchAudit.final.controlsEnabled)throw new Error('Room touch gestures did not release pointer state cleanly: '+JSON.stringify(roomTouchAudit.final));
    const cameraPresetAudit=await page.evaluate(()=>{
      const views={};
      for(const name of ['front','side','top','home']){
        window.hwRoom3dControl?.(name);
        views[name]=window.hwRoom3dGestureAudit?.().camera||[];
      }
      return views;
    });
    const cameraSignatures=Object.values(cameraPresetAudit).map(v=>v.map(n=>n.toFixed(3)).join(','));
    if(await page.locator('[data-rm-camera]').count()!==4||new Set(cameraSignatures).size!==4)
      throw new Error('Room front/side/top/free camera presets are missing or do not produce distinct views: '+JSON.stringify(cameraPresetAudit));
    const cameraLimits=roomTouchAudit.final;
    if(!(cameraLimits.minDistance>0&&cameraLimits.minDistance<cameraLimits.maxDistance&&cameraLimits.minDistance<2.0))
      throw new Error('Room camera cannot approach furniture closely enough for detail inspection: '+JSON.stringify(cameraLimits));
    // A genuinely user-driven orbit must survive a room preview rebuild.
    const manualOrbitPoint=await page.evaluate(()=>{
      const c=document.querySelector('[data-room-canvas] canvas'),r=c?.getBoundingClientRect();if(!r)return null;
      for(const fx of [.12,.2,.8,.9,.5])for(const fy of [.12,.2,.8,.9,.5]){
        const x=r.left+r.width*fx,y=r.top+r.height*fy;
        if(!(window.hwRoom3dPointerAudit?.(x,y)||[]).length)return {x,y};
      }
      return null;
    });
    if(!manualOrbitPoint)throw new Error('Could not find an empty canvas point to test manual camera orbit');
    await page.mouse.move(manualOrbitPoint.x,manualOrbitPoint.y);
    await page.mouse.down();
    await page.mouse.move(manualOrbitPoint.x+83,manualOrbitPoint.y+37,{steps:6});
    await page.mouse.up();
    await page.waitForTimeout(180);
    const cameraBeforeRefresh=await page.evaluate(()=>window.hwRoom3dGestureAudit?.().camera||[]);
    await page.evaluate(()=>window.hwRoom3dRefresh?.());
    await page.waitForTimeout(650);
    const cameraAfterRefresh=await page.evaluate(()=>window.hwRoom3dGestureAudit?.().camera||[]);
    if(cameraBeforeRefresh.length!==cameraAfterRefresh.length||cameraBeforeRefresh.some((v,i)=>Math.abs(v-cameraAfterRefresh[i])>.02))
      throw new Error('Manual room camera angle must persist when the 3D preview refreshes: '+JSON.stringify({cameraBeforeRefresh,cameraAfterRefresh}));
    await page.evaluate(()=>window.hwRoom3dControl?.('home'));
    await page.waitForTimeout(450);
    const sideClose=page.locator('#pv [data-room-side-close]');if(await sideClose.count()){await page.evaluate(()=>document.querySelector('#pv [data-room-side-close]')?.click());await page.waitForFunction(()=>document.querySelector('#pv [data-room-side-panel]')?.classList.contains('is-collapsed'))}
    const dragAfterCamera=await page.evaluate(()=>{
      const audit=window.hwRoom3dAudit?.()||[];
      const candidates=audit.map(x=>({...x,pointerHits:window.hwRoom3dPointerAudit?.(x.screenCenter?.x,x.screenCenter?.y)||[]}));
      const canvas=document.querySelector('[data-room-canvas] canvas');
      const start=candidates.find(x=>x.screenCenter?.visible&&x.pointerHits?.[0]?.key===x.key);
      if(!start||!canvas)return {error:'no visible unit face after camera reset',audit};
      /* The projected center can be covered by a floating DIV overlay. Choose an exposed canvas pixel that still ray-picks the selected unit. */
      let startPoint=null;for(let radius=0;radius<=100&&!startPoint;radius+=4)for(let dy=-radius;dy<=radius&&!startPoint;dy+=4)for(let dx=-radius;dx<=radius&&!startPoint;dx+=4){if(radius&&Math.max(Math.abs(dx),Math.abs(dy))!==radius)continue;const x=start.screenCenter.x+dx,y=start.screenCenter.y+dy;if(document.elementFromPoint(x,y)!==canvas)continue;if((window.hwRoom3dPointerAudit?.(x,y)||[]).some(h=>h.key===start.key))startPoint={x,y}}
      if(!startPoint)return {error:'no exposed canvas pixel on the selected unit',start:start.key,center:start.screenCenter};
      const points=(start.wallDropPoints||[]).map(x=>({...x,hit:window.hwRoom3dWallHitAudit?.(x.x,x.y)||null}));
      const st=window.hwRoom3dState?.(),item=st?.items?.find(v=>v.key===start.key);
      const startHit=window.hwRoom3dWallHitAudit?.(startPoint.x,startPoint.y)?.chosen;
      const startAlong=startHit?(start.wall==='back'||start.wall==='front'?startHit.point[0]:startHit.point[2])*100:null;
      const startOffset=item&&Number.isFinite(startAlong)?(item.x+(item.layoutW||item.w)/2-startAlong):0;
      const wallSign=wall=>wall==='front'||wall==='left'?-1:1;
      const target=points.find(x=>{
        if(!st||!item||x.wall===start.wall||!x.visible||x.hit?.chosen?.wall!==x.wall)return false;
        const wallLength=(x.wall==='back'||x.wall==='front'?st.W:st.L)||0;
        const width=item.layoutW||item.w;
        const along=(x.wall==='back'||x.wall==='front'?x.hit.chosen.point[0]:x.hit.chosen.point[2])*100;
        // Match the production drag's preserved grab offset when crossing wall planes.
        const offset=startOffset*wallSign(start.wall)*wallSign(x.wall);
        const placeX=Math.round(Math.max(0,Math.min(Math.max(0,wallLength-width),along-width/2+offset))*10)/10;
        return window.hwRoom3dCanPlace?.(item.key,x.wall,placeX,item.y,item.rotation)!==false;
      });
      return {start:{...start,startPoint},points,target};
    });
    if(dragAfterCamera.error||!dragAfterCamera.target)throw new Error('Room drag target could not be projected from the current camera: '+JSON.stringify(dragAfterCamera));
    const liveDragStart=dragAfterCamera.start,liveDragTarget=dragAfterCamera.target,liveDragKey=liveDragStart.key;
    await page.mouse.move(liveDragStart.startPoint.x,liveDragStart.startPoint.y);
    await page.mouse.down();
    await page.mouse.move(liveDragTarget.x,liveDragTarget.y,{steps:8});
    await page.mouse.up();
    await page.waitForTimeout(180);
    const dragged=await page.evaluate(key=>window.hwRoom3dState?.()?.items?.find(x=>x.key===key)||null,liveDragKey);
    const draggedPlacement=await page.evaluate(key=>S.room?.p?.[key]||null,liveDragKey);
    if(!dragged||dragged.wall!==liveDragTarget.wall||draggedPlacement?.wall!==liveDragTarget.wall||draggedPlacement?.manual!==true)throw new Error('Dragging a room unit to another visible wall did not persist its validated placement in canonical project state: '+JSON.stringify({liveDragKey,liveDragStart,liveDragTarget,dragged,draggedPlacement,commitAudit:await page.evaluate(()=>window.hwRoom3dCommitAudit||null),moveAudit:await page.evaluate(()=>window.hwRoom3dMoveAudit||null),debug:await page.evaluate(()=>window.hwRoom3dDragDebug),history:await page.evaluate(()=>window.hwRoom3dDragHistory),ownershipTrace:await page.evaluate(()=>window.__hwRoom3dOwnershipTrace||[])}));
    if(!Number.isFinite(dragged.x)||!Number.isFinite(dragged.y)||dragged.x<0||dragged.y<0)throw new Error('Room drag produced invalid unit coordinates: '+JSON.stringify(dragged));
    await page.evaluate(key=>window.hwRoom3dMove?.(key,'back',150,0),liveDragKey);
    await page.waitForTimeout(180); // Let the room renderer sync the reset placement before the next pointer sequence.
    // Exercise the same one-finger unit-drag path used by touch devices.
    await page.waitForTimeout(220);
    const touchUnitDrag=await page.evaluate(()=>{
      const c=document.querySelector('[data-room-canvas] canvas'),audit=window.hwRoom3dAudit?.()||[];
      if(!c)return {error:'canvas missing'};
      const rect=c.getBoundingClientRect();let choice=null,checks=[];
      for(const unit of audit){
        const points=(unit.wallDropPoints||[]).map(x=>({...x,hit:window.hwRoom3dWallHitAudit?.(x.x,x.y)||null}));
        const placed=window.hwRoom3dState?.()?.items?.find(x=>x.key===unit.key);const target=points.find(x=>{if(!placed||x.wall===unit.wall||!x.visible||x.hit?.chosen?.wall!==x.wall)return false;const st=window.hwRoom3dState?.(),wallLength=(x.wall==='back'||x.wall==='front'?st?.W:st?.L)||0,edge=Math.min(5,Math.max(0,(wallLength-placed.w)/2)),along=(x.wall==='back'||x.wall==='front'?x.hit.chosen.point[0]:x.hit.chosen.point[2])*100,placeX=Math.max(edge,Math.min(Math.max(edge,wallLength-placed.w-edge),along-placed.w/2));return window.hwRoom3dCanPlace?.(placed.key,x.wall,placeX,placed.y,placed.rotation)!==false;});
        if(!target)continue;
        // Keep the intended item draggable when another unit shares its ray.
        window.hwRoom3dSelect?.(unit.key);
        const center=unit.screenCenter;
        for(let radius=0;radius<=120&&!choice;radius+=15){
          for(let dx=-radius;dx<=radius&&!choice;dx+=15){
            for(let dy=-radius;dy<=radius;dy+=15){
              const candidate={x:center.x+dx,y:center.y+dy};
              if(candidate.x<rect.left+2||candidate.x>rect.right-2||candidate.y<rect.top+2||candidate.y>rect.bottom-2)continue;
              const hits=window.hwRoom3dPointerAudit?.(candidate.x,candidate.y)||[];
              if(hits.some(h=>h.key===unit.key)){choice={unit,target,start:candidate,startHits:hits};break}
            }
          }
        }
        checks.push({key:unit.key,wall:unit.wall,found:!!choice});
        if(choice)break;
      }
      if(!choice)return {error:'no unobstructed unit face and visible alternate wall',checks,audit};
      const {unit,target,start,startHits}=choice,send=(type,x,y)=>c.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:77,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,button:0}));
      send('pointerdown',start.x,start.y);
      for(let i=1;i<=8;i++)send('pointermove',start.x+(target.x-start.x)*i/8,start.y+(target.y-start.y)*i/8);
      send('pointerup',target.x,target.y);
      const selectedKey=window.hwRoom3dDragDebug?.touchDown?.hit||null;
      const moved=window.hwRoom3dState?.()?.items?.find(x=>x.key===selectedKey);
      return {key:selectedKey,requestedKey:unit.key,expectedWall:target.wall,actualWall:moved?.wall,x:moved?.x,y:moved?.y,start,startHits,gesture:window.hwRoom3dGestureAudit?.(),dragDebug:window.hwRoom3dDragDebug,wallHit:window.hwRoom3dWallHitAudit?.(target.x,target.y)};
    });
    if(touchUnitDrag.error||touchUnitDrag.actualWall!==touchUnitDrag.expectedWall||touchUnitDrag.dragDebug?.lastFinish?.key!==touchUnitDrag.key||!Number.isFinite(touchUnitDrag.x)||!Number.isFinite(touchUnitDrag.y))
      throw new Error('One-finger touch dragging did not place a visible unit on the target wall: '+JSON.stringify({...touchUnitDrag,debug:await page.evaluate(()=>window.hwRoom3dDragDebug)}));
    await page.evaluate(key=>window.hwRoom3dMove?.(key,'back',150,0),touchUnitDrag.key);
        const roomModel=await page.evaluate(()=>{const state=window.hwRoom3dState?.(),item=state?.items?.[0];return {parts:item?.parts?.length||0,finish:state?.finish?.key,expectedFinish:window.hwGetRoomFinishData?.().key}});
    if(!roomModel.parts) throw new Error('Room unit is missing canonical design parts');
    if(roomModel.finish!==roomModel.expectedFinish) throw new Error('Room finish does not match the active unit finish');
    if(await page.locator('[data-rm-turn]').count()) throw new Error('Obsolete room rotation buttons should be replaced by direct gestures');
    if(await page.locator('.hw-room-svg').count()!==1) throw new Error('Room scene is missing after selecting a unit');
    await page.locator('[data-hw-room-toggle]').click();
    if(!(await page.locator('.hw3d-real-stage svg').count())) throw new Error('Returning from room mode did not restore the original unit preview');
    const stage=page.locator('.hw3d-real-stage');
    await stage.evaluate(el=>{
      const r=el.getBoundingClientRect(),send=(type,id,x,y)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:id,pointerType:'touch',isPrimary:id===8,clientX:x,clientY:y}));
      send('pointerdown',8,r.left+r.width*.35,r.top+r.height*.5);send('pointerdown',9,r.left+r.width*.65,r.top+r.height*.5);
      send('pointermove',9,r.left+r.width*.72,r.top+r.height*.5);send('pointerup',9,r.left+r.width*.72,r.top+r.height*.5);
      send('pointermove',8,r.left+r.width*.4,r.top+r.height*.5);send('pointerup',8,r.left+r.width*.4,r.top+r.height*.5);
    });
    await page.waitForTimeout(150);
    const pinchAngle=await page.locator('.hw3d-angle').innerText();
    if(/NaN|undefined/.test(pinchAngle)) throw new Error('Angle invalid after pinch-to-rotate transition: '+pinchAngle);
    if(!(await page.locator('#pv .hw3d-real-stage svg polygon').count())) throw new Error('3D quality/render disappeared after pinch gesture');
    await page.evaluate(()=>{for(let i=0;i<12;i++)document.querySelector('[data-hw-rotate="15"]')?.click()});
    const turnedFaces=await stage.locator('[data-hw-face]').evaluateAll(nodes=>[...new Set(nodes.map(n=>n.dataset.hwFace))]);
    if(turnedFaces.includes('front')||!turnedFaces.includes('back'))throw new Error('Hidden cabinet front face remained visible from the back: '+turnedFaces.join(','));
    await page.locator('[data-hw-home]').evaluate(el=>el.click());
    await page.evaluate(()=>{const name='وحدة أرضية ضلفتين';S.u=[nu(name,{...TPL[name],q:1})];S.sel=0;S.tab='u';sv();r()});

    const workbench=await page.evaluate(()=>({
      views:['front','side','iso'].every(v=>!!document.querySelector('[data-hw-view="'+v+'"]')),
      grid:!!document.querySelector('[data-hw-grid-toggle]'),
      dimensions:!!document.querySelector('[data-hw-dims-toggle]')&&!!document.querySelector('.hw3d-dimension-strip'),
      dimensionText:document.querySelector('.hw3d-dimension-strip')?.textContent||''
    }));
    if(!workbench.views||!workbench.grid||!workbench.dimensions||!/العرض/.test(workbench.dimensionText))throw new Error('Unit preview workbench must expose camera presets, grid and live dimensions: '+JSON.stringify(workbench));
    assert(appSource.includes('<details class="hw3d-edit-panel">') && appSource.includes('class="hw3d-part-delete" data-hw-delete'), 'Part sizing and deletion must live in one compact expandable editor');
    // Audit the actual rendered unit stage, not only the catalog thumbnail.
    await page.evaluate(()=>{showDoors=true;S.hwShowDoors=true;sv();r()});
    await page.waitForFunction(()=>{
      const host=document.querySelector('#pv [data-hw-stage] [data-hw-unit-canvas]');
      return !!host&&(host.classList.contains('hw-unit-3d-ready')||!!host.dataset.hwUnitError);
    },null,{timeout:15000}).catch(async()=>{
      throw new Error('Unit preview Three.js renderer did not initialize after the stage was mounted: '+JSON.stringify(await page.evaluate(()=>{const host=document.querySelector('#pv [data-hw-stage] [data-hw-unit-canvas]');return {host:!!host,ready:host?.dataset.hwUnitReady,error:host?.dataset.hwUnitError,canvas:!!host?.querySelector('canvas'),moduleScripts:[...document.scripts].filter(x=>x.type==='module').map(x=>({id:x.id,src:x.src}))}})));
    });
    const renderedDoorAudit=await page.evaluate(()=>{
      const stage=document.querySelector('#pv [data-hw-stage]');
      const model=window.hwGetDesignModel(U(),{includeDoors:true});
      const expected=model.parts.filter(p=>p.kind==='door'||p.kind==='glass'||/^door\\d+$/.test(p.id)||/^sliding\\d+$/.test(p.id)).length;
      const leaves=[...(stage?.querySelectorAll('[data-hw-door-leaf]')||[])].map(node=>{
        const shape=node.querySelector('polygon'),rect=shape?.getBoundingClientRect(),style=getComputedStyle(node),fallback=node.closest('.hw3d-svg-fallback');
        return {id:node.getAttribute('data-hw-door-leaf'),width:rect?.width||0,height:rect?.height||0,visibility:style.visibility,display:style.display,opacity:style.opacity,fallbackVisible:!!fallback&&getComputedStyle(fallback).display!=='none'&&getComputedStyle(fallback).visibility!=='hidden'};
      });
      const canvas=stage?.querySelector('.hw3d-unit-canvas'),engineReady=!!canvas?.classList.contains('hw-unit-3d-ready')&&!!canvas.querySelector('canvas'),actual3DMeshes=Number(canvas?.dataset.hwUnitDoorMeshes||0);
      return {expected,actual:leaves.length,leaves,stageFound:!!stage,engineReady,actual3DMeshes,canvasFound:!!canvas};
    });
    if(!renderedDoorAudit.stageFound||!renderedDoorAudit.canvasFound||!renderedDoorAudit.engineReady||renderedDoorAudit.actual3DMeshes!==renderedDoorAudit.expected||renderedDoorAudit.expected<1||renderedDoorAudit.actual!==renderedDoorAudit.expected||renderedDoorAudit.leaves.some(x=>x.width<2||x.height<2||x.visibility==='hidden'||x.display==='none'||Number(x.opacity)===0))
      throw new Error('Actual 3D unit preview must render every door leaf as a Three.js mesh, not only as an SVG fallback: '+JSON.stringify(renderedDoorAudit));
    console.log('ACTUAL_3D_DOOR_VISIBILITY_AUDIT '+JSON.stringify(renderedDoorAudit));
    for(const width of [390,1280]){
      await page.setViewportSize({width,height:900});
      const layout=await page.evaluate(()=>{
        const selectors=['.hw3d-real-stage','.hw3d-additions','.hw3d-view-tools','.hw3d-real-toolbar'];
        const boxes=Object.fromEntries(selectors.map(sel=>{const el=document.querySelector('#pv '+sel),r=el?.getBoundingClientRect();return [sel,el&&r?{x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,display:getComputedStyle(el).display,visibility:getComputedStyle(el).visibility}:null]}));
        const visible=Object.entries(boxes).filter(([,r])=>r&&r.width>0&&r.height>0&&r.display!=='none'&&r.visibility!=='hidden');
        const overlaps=[];
        for(let i=0;i<visible.length;i++)for(let j=i+1;j<visible.length;j++){
          const [a,x]=visible[i],[b,y]=visible[j];
          if(x.x<y.right-1&&x.right>y.x+1&&x.y<y.bottom-1&&x.bottom>y.y+1)overlaps.push([a,b]);
        }
        return {boxes,overlaps,requiredTools:['[data-hw-add-toggle]','[data-hw-parts-toggle]','[data-hw-door-toggle]','[data-hw-interior-toggle]','[data-hw-view="front"]','[data-hw-view="side"]','[data-hw-view="iso"]'].map(sel=>({selector:sel,visible:!![...document.querySelectorAll('#pv '+sel)].find(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).display!=='none'} )}))};
      });
      if(layout.overlaps.length||layout.requiredTools.some(x=>!x.visible)||Object.values(layout.boxes).some(x=>!x||x.width<1||x.height<1))
        throw new Error('Preview toolbar and model must remain separate and all design tools visible at viewport '+width+': '+JSON.stringify(layout));
      console.log('PREVIEW_LAYOUT_NO_OVERLAP_'+width+' '+JSON.stringify(layout));
    }
    await page.locator('[data-hw-view="front"]').evaluate(el=>el.click());
    if(!/0°/.test(await page.locator('.hw3d-angle').innerText()))throw new Error('Front camera preset did not reset the view to 0 degrees');
    await page.locator('[data-hw-grid-toggle]').evaluate(el=>el.click());
    if(!(await page.locator('.hw3d-real').evaluate(el=>el.classList.contains('hw-grid-on'))))throw new Error('Preview grid toggle did not activate the measurement grid');
    await page.locator('[data-hw-grid-toggle]').evaluate(el=>el.click());
    await page.locator('[data-hw-dims-toggle]').evaluate(el=>el.click());
    if(await page.locator('.hw3d-dimension-strip').isVisible())throw new Error('Dimension strip toggle did not hide dimensions');
    await page.locator('[data-hw-dims-toggle]').evaluate(el=>el.click());
    const addToggleStyle=await page.locator('[data-hw-add-toggle]').evaluate(el=>({height:el.getBoundingClientRect().height,fontSize:getComputedStyle(el).fontSize}));
    await page.locator('[data-hw-add-toggle]').evaluate(el=>el.click());
    const additionsDropdown=page.locator('[data-hw-add-select]');
    if(await additionsDropdown.count()!==1||!await additionsDropdown.isVisible()||await additionsDropdown.locator('option').count()<8)
      throw new Error('Structural tools must be offered through one compact dropdown instead of a visible icon grid');
    await page.locator('[data-hw-add-toggle]').evaluate(el=>el.click());
    if(addToggleStyle.height>36||parseFloat(addToggleStyle.fontSize)>12)throw new Error('Additions toggle should be compact: '+JSON.stringify(addToggleStyle));
    const additionsPlacement=await page.evaluate(()=>{
      const stage=document.querySelector('#pv .hw3d-real-stage'),menu=document.querySelector('#pv .hw3d-real>.hw3d-additions');
      const rect=menu?menu.getBoundingClientRect():null,toggle=menu?.querySelector('[data-hw-add-toggle]'),toggleRect=toggle?toggle.getBoundingClientRect():null;
      return {stageFound:!!stage,menuFound:!!menu,stageBeforeMenu:!!stage&&!!menu&&!!(stage.compareDocumentPosition(menu)&Node.DOCUMENT_POSITION_FOLLOWING),
        samePreview:!!stage&&!!menu&&stage.parentElement===menu.parentElement,menuOutsideStage:!!stage&&!!menu&&!stage.contains(menu),
        menuVisible:!!menu&&getComputedStyle(menu).display!=='none'&&!!rect&&rect.width>0&&rect.height>0,
        toggleVisible:!!toggle&&getComputedStyle(toggle).display!=='none'&&!!toggleRect&&toggleRect.width>0&&toggleRect.height>0,
        gridAreas:getComputedStyle(menu.parentElement).gridTemplateAreas};
    });
    if(!additionsPlacement.stageFound||!additionsPlacement.menuFound||!additionsPlacement.stageBeforeMenu||!additionsPlacement.samePreview||!additionsPlacement.menuOutsideStage||!additionsPlacement.menuVisible||!additionsPlacement.toggleVisible||!additionsPlacement.gridAreas.includes('additions'))
      throw new Error('3D structural-edit actions must remain visible in a dedicated row below the unit preview on mobile and desktop: '+JSON.stringify(additionsPlacement));
    const unitPreviewMobileViewport=await page.evaluate(()=>({width:innerWidth,height:innerHeight}));
    await page.setViewportSize({width:390,height:844});
    await page.waitForTimeout(80);
    const mobileTools=await page.evaluate(()=>{
      const root=document.querySelector('#pv .hw3d-real'),groups=[...root.querySelectorAll(':scope>.hw3d-view-tools>.hw3d-tool-group')];
      const buttons=[...root.querySelectorAll(':scope>.hw3d-view-tools button')].filter(b=>getComputedStyle(b).display!=='none');
      const rects=buttons.map(b=>{const r=b.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height,text:b.textContent.trim()}});
      const overlaps=[];for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){const a=rects[i],b=rects[j];if(Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1)overlaps.push([a.text,b.text])}
      return {groupCount:groups.length,buttonCount:buttons.length,overlaps,offscreen:rects.filter(r=>r.x<0||r.right>innerWidth+1||r.w<28),columns:getComputedStyle(root.querySelector(':scope>.hw3d-view-tools')).gridTemplateColumns};
    });
    if(mobileTools.groupCount!==4||mobileTools.buttonCount<10||mobileTools.overlaps.length||mobileTools.offscreen.length)
      throw new Error('Mobile unit workbench controls must be visible, separated and tappable without overlap: '+JSON.stringify(mobileTools));
    await page.setViewportSize(unitPreviewMobileViewport);
    await page.waitForTimeout(50);

    const previewToggleStyle=await page.locator('[data-hw-room-toggle]').evaluate(el=>({height:el.getBoundingClientRect().height,fontSize:getComputedStyle(el).fontSize}));
    if(previewToggleStyle.height>34||parseFloat(previewToggleStyle.fontSize)>11)throw new Error('Room preview toggle should remain compact and legible: '+JSON.stringify(previewToggleStyle));
    await page.locator('[data-hw-parts-toggle]').evaluate(el=>el.click());
    const parts=page.locator('.hw3d-real-parts button');
    if(!(await parts.count())) throw new Error('No selectable parts');
    await parts.first().evaluate(el=>el.click());
    await page.locator('[data-hw-delete]').evaluate(el=>el.click());
    await page.waitForTimeout(200);
    const sideQty=await page.locator('#pv table tr').evaluateAll(rows=>{const row=rows.find(r=>r.children[0]?.textContent.trim()==='جنب');return row?.children[3]?.textContent.trim()||null});
    if(sideQty!=='1') throw new Error('Removing one side did not update the cut list quantity; got '+sideQty);
    // A standard-unit 3D dimension edit must split the corresponding cut-list row
    // and feed the same edited dimensions into the calculation model.
    await page.evaluate(()=>{const name='وحدة أرضية ضلفتين';S.u[S.sel]=nu(name,{...TPL[name]});S.tab='u';sv();r()});
    await page.locator('[data-hw-parts-toggle]').evaluate(el=>el.click());
    await page.locator('[data-hw-pick="left"]').evaluate(el=>el.click());
    const partEditor=page.locator('.hw3d-edit-panel');
    if(!(await partEditor.count())||await partEditor.evaluate(el=>el.open))throw new Error('Part dimensions must stay collapsed until the user opens the compact editor');
    await partEditor.locator('summary').click();
    const originalSideHeight=Number(await page.locator('[data-hw-dim="height"]').inputValue());
    const originalCutSideHeight=await page.evaluate(()=>gen(U(),S.sel).find(x=>x.n==='جنب').l);
    const editedSideHeight=Math.max(20,originalSideHeight-7);
    await page.locator('[data-hw-dim="height"]').fill(String(editedSideHeight));
    await page.locator('[data-hw-apply-dims]').evaluate(el=>el.click());
    const dimensionSync=await page.evaluate((target)=>{
      const u=U(),rows=gen(u,S.sel).filter(x=>x.n==='جنب'),parts=calc().parts.filter(x=>x.u===S.sel&&x.n==='جنب');
      return {rows:rows.map(x=>({l:x.l,w:x.w,q:x.q,grainAlongL:x.grainAlongL})),rowQty:rows.reduce((s,x)=>s+x.q,0),parts:parts.map(x=>({l:x.l,w:x.w,q:x.q,grainAlongL:x.grainAlongL})),target,depth:u.d};
    },editedSideHeight);
    if(!dimensionSync.rows.some(x=>Math.abs(x.l-editedSideHeight)<0.01))throw new Error('Edited 3D side height did not reach the cut list: '+JSON.stringify(dimensionSync));
    if(!dimensionSync.rows.some(x=>Math.abs(x.l-editedSideHeight)<0.01&&x.grainAlongL===(editedSideHeight>=dimensionSync.depth)))throw new Error('Edited 3D side grain direction was not recalculated from the edited height: '+JSON.stringify(dimensionSync));
    if(dimensionSync.rowQty!==2*Number(await page.evaluate(()=>U().q)))throw new Error('Edited side split changed the total side quantity: '+JSON.stringify(dimensionSync));
    if(!dimensionSync.parts.some(x=>Math.abs(x.l-editedSideHeight)<0.01))throw new Error('Edited 3D side height did not reach project costing: '+JSON.stringify(dimensionSync));
    if(!dimensionSync.rows.some(x=>Math.abs(x.l-originalCutSideHeight)<0.01))throw new Error('Untouched side lost its original cut-list dimensions: '+JSON.stringify({...dimensionSync,originalCutSideHeight}));
    const canonicalModel=await page.evaluate(()=>{
      const model=window.hwGetDesignModel(U());
      const left=model.parts.find(p=>p.id==='left');
      const cut=gen(U(),S.sel).find(x=>x.hwPartId==='left');
      return {version:model.version,dimensions:model.dimensions,left,cut,rendered:!!document.querySelector('#pv [data-hw-part="left"]'),editor:!!document.querySelector('[data-hw-pick="left"]')};
    });
    if(canonicalModel.version!==1||!canonicalModel.left||!canonicalModel.cut||!canonicalModel.rendered||!canonicalModel.editor)throw new Error('Canonical design model is not shared by 3D, editor and cutting: '+JSON.stringify(canonicalModel));
    if(Math.abs(canonicalModel.left.height-editedSideHeight)>0.01||Math.abs(canonicalModel.cut.l-editedSideHeight)>0.01)throw new Error('Canonical part dimensions diverged between 3D model and cut row: '+JSON.stringify(canonicalModel));
    if(canonicalModel.cut.grainAlongL!==(editedSideHeight>=Number(await page.evaluate(()=>U().d))))throw new Error('Canonical edited side grain metadata is inconsistent: '+JSON.stringify(canonicalModel));
    const synchronizedViews=await page.evaluate(()=>{
      const model=window.hwGetDesignModel(U()),sig=model.parts.map(p=>p.id).join(',');
      const stage=document.querySelector('#pv [data-hw-stage] svg');
      const orthos=[...document.querySelectorAll('#pv .hw3d-canonical-preview svg')];
      const thumbText=qprev(U()),thumbDoc=new DOMParser().parseFromString(thumbText,'text/html'),thumb=thumbDoc.querySelector('svg[data-hw-thumbnail]');
      return {modelCount:model.parts.length,signature:sig,stageSig:stage?.dataset.hwModelSignature,orthoCount:orthos.length,orthoSigs:orthos.map(x=>x.dataset.hwModelSignature),thumbSig:thumb?.getAttribute('data-hw-model-signature'),thumbCount:thumb?.getAttribute('data-hw-part-count'),catalogModelToken:thumbDoc.querySelector('[data-hw-unit-token]')?.getAttribute('data-hw-unit-token')};
    });
    if(synchronizedViews.orthoCount!==3||synchronizedViews.stageSig!==synchronizedViews.signature||synchronizedViews.orthoSigs.some(x=>x!==synchronizedViews.signature)||synchronizedViews.thumbSig!==synchronizedViews.signature||Number(synchronizedViews.thumbCount)!==synchronizedViews.modelCount)throw new Error('3D, lower orthographic preview and quote/catalog thumbnail are not using the same canonical model: '+JSON.stringify(synchronizedViews));
    const backSync=await page.evaluate(()=>{
      const u=U(),model=window.hwGetDesignModel(u),back=model.parts.find(p=>p.id==='back');
      if(!back)return {skipped:true};
      u.hw3dDims=u.hw3dDims||{};u.hw3dDims.back={width:back.width-3,height:back.height-4};
      sv();r();
      const edited=window.hwGetDesignModel(U()).parts.find(p=>p.id==='back');
      const row=gen(U(),S.sel).find(x=>x.hwPartId==='back');
      return {edited,row,expectedL:Math.max(edited.width,edited.height),expectedW:Math.min(edited.width,edited.height),grainAlongL:row?.grainAlongL};
    });
    if(!backSync.skipped&&(!backSync.row||Math.abs(backSync.row.l-backSync.expectedL)>.01||Math.abs(backSync.row.w-backSync.expectedW)>.01||backSync.grainAlongL!==true))throw new Error('Edited back panel dimensions do not match cut list (back is width × height, not depth × height): '+JSON.stringify(backSync));
    const allStandardPartsSync=await page.evaluate(()=>{
      const u=U();u.hw3dDims={};u.ty='';u.divs=1;u.shelves=1;u.drawers=1;u.doors=2;u.sd=0;u.back=1;u.pl=0;
      sv();r();
      const expected={
        left:['جنب','height','depth'],right:['جنب','height','depth'],
        top:['سقف/قاعدة','width','depth'],bottom:['سقف/قاعدة','width','depth'],
        back:['ظهر','height','width'],divider0:['قائم رأسي (فاصل)','height','depth'],
        'shelf0-0':['رف','width','depth'],'shelf0-1':['رف','width','depth'],door0:['ضلفة','height','width'],
        door1:['ضلفة','height','width'],drawer0:['وش درج','width','height']
      };
      const results=[];
      for(const p of window.hwGetDesignModel(u).parts){
        if(!expected[p.id])continue;
        const [rowName,aKey,bKey]=expected[p.id],dims={width:Math.max(1,p.width-1),height:Math.max(1,p.height-1),depth:Math.max(1,p.depth-1)};
        u.hw3dDims[p.id]=dims;sv();r();
        const edited=window.hwGetDesignModel(U()).parts.find(x=>x.id===p.id),row=gen(U(),S.sel).find(x=>x.hwPartId===p.id&&x.n===rowName),costRow=calc().parts.find(x=>x.hwPartId===p.id&&x.n===rowName);
        const offset=p.id==='drawer0'?.3:0,a=edited[aKey]-offset,b=edited[bKey]-offset,wantL=Math.max(a,b),wantW=Math.min(a,b);
        results.push({id:p.id,rowName,row:row&&{l:row.l,w:row.w,q:row.q},costRow:costRow&&{l:costRow.l,w:costRow.w,q:costRow.q},wantL,wantW,ok:!!row&&!!costRow&&Math.abs(row.l-wantL)<.01&&Math.abs(row.w-wantW)<.01&&Math.abs(costRow.l-wantL)<.01&&Math.abs(costRow.w-wantW)<.01});
      }
      return results;
    });
    if(allStandardPartsSync.length<10||allStandardPartsSync.some(x=>!x.ok))throw new Error('One or more standard cabinet part edits failed to synchronize with cutting/costing: '+JSON.stringify(allStandardPartsSync));
    // Standard built-in drawer internals must follow the selected 3D drawer front.
    const baseDrawerInternalsAudit=await page.evaluate(()=>{
      const u=U();u.ty='';u.divs=0;u.shelves=0;u.drawers=2;u.doors=0;u.hw3dAdds=[];u.hw3dDims={};sv();r();
      const before=window.hwGetDesignModel(u).parts.find(p=>p.id==='drawer0');
      u.hw3dDims.drawer0={width:before.width-6,height:before.height-5};sv();r();
      const p=window.hwGetDesignModel(U()).parts.find(x=>x.id==='drawer0'),rows=gen(U(),S.sel),cost=calc().parts;
      const expected={
        'وش درج':[Math.max(p.width-.3,p.height-.3),Math.min(p.width-.3,p.height-.3),1],
        'جنب درج':[Math.max((+U().d||55)-5,p.height-4),Math.min((+U().d||55)-5,p.height-4),2],
        'وش/ظهر درج داخلي':[Math.max(p.width-5,p.height-4),Math.min(p.width-5,p.height-4),2],
        'قاع درج':[Math.max(p.width-5,(+U().d||55)-6),Math.min(p.width-5,(+U().d||55)-6),1]
      };
      const result=Object.entries(expected).map(([n,w])=>{
        const a=rows.find(x=>x.hwPartId==='drawer0'&&x.n===n),b=cost.find(x=>x.hwPartId==='drawer0'&&x.n===n);
        return {n,w,row:a&&[a.l,a.w,a.q],cost:b&&[b.l,b.w,b.q],ok:!!a&&!!b&&Math.abs(a.l-w[0])<.01&&Math.abs(a.w-w[1])<.01&&a.q===w[2]&&Math.abs(b.l-w[0])<.01&&Math.abs(b.w-w[1])<.01&&b.q===w[2]};
      });
      return {result,visible:document.querySelector('#pv')?.innerText||''};
    });
    if(baseDrawerInternalsAudit.result.length!==4||baseDrawerInternalsAudit.result.some(x=>!x.ok))throw new Error('Built-in drawer internal cut rows did not follow the edited 3D drawer: '+JSON.stringify(baseDrawerInternalsAudit.result));
    if(!baseDrawerInternalsAudit.visible.includes('جنب درج')||!baseDrawerInternalsAudit.visible.includes('قاع درج'))throw new Error('Updated drawer internal pieces are not visible in the live cutting preview');

    const orthographicDimensions=await page.evaluate(()=>{
      const m=window.hwGetDesignModel(U()),p=m.parts.find(x=>x.id==='left'),views=[...document.querySelectorAll('#pv .hw3d-canonical-preview .hw3d-ortho-view svg')];
      if(!p||views.length!==3)return {error:'expected exactly three orthographic views'};
      const rects=views.map(v=>v.querySelector('[data-hw-model-part="left"]'));
      return {front:rects[0]&&[+rects[0].getAttribute('width'),+rects[0].getAttribute('height')],side:rects[1]&&[+rects[1].getAttribute('width'),+rects[1].getAttribute('height')],expected:[[p.width,p.height],[p.depth,p.height]]};
    });
    if(orthographicDimensions.error||orthographicDimensions.expected.some((e,i)=>!orthographicDimensions[['front','side'][i]]||Math.abs(orthographicDimensions[['front','side'][i]][0]-e[0])>.01||Math.abs(orthographicDimensions[['front','side'][i]][1]-e[1])>.01))throw new Error('Lower front/side/top previews do not share the edited 3D part dimensions: '+JSON.stringify(orthographicDimensions));
    const persistedBefore=await page.evaluate(()=>({dims:JSON.stringify(U().hw3dDims||{}),parts:gen(U(),S.sel).map(x=>({id:x.hwPartId||'',n:x.n,l:x.l,w:x.w,q:x.q}))}));
    await page.reload({waitUntil:'networkidle'});
    await page.waitForFunction(()=>!!document.querySelector('#pv .hw3d-unit-canvas.hw-unit-3d-ready canvas')||!!document.querySelector('#pv .hw3d-svg-fallback svg'),{timeout:15000});
    const persistedAfter=await page.evaluate(()=>({dims:JSON.stringify(U().hw3dDims||{}),parts:gen(U(),S.sel).map(x=>({id:x.hwPartId||'',n:x.n,l:x.l,w:x.w,q:x.q}))}));
    if(persistedBefore.dims!==persistedAfter.dims||JSON.stringify(persistedBefore.parts)!==JSON.stringify(persistedAfter.parts))throw new Error('3D edits were not preserved consistently after refresh: '+JSON.stringify({persistedBefore,persistedAfter}));

    // Free design additions: select a tool in the 3D preview, then tap a compartment.
    await page.evaluate(()=>{
      window.__hwTestOriginalUnit=JSON.parse(JSON.stringify(U()));
      const u=U();showDoors=true;u.ty='free';u.w=100;u.h=200;u.d=50;u.back=1;u.tree={k:'c',c:'open',n:2};u.doors=0;u.drawers=0;
      S.cat=CAT.findIndex(c=>c[0]==='تصميم حر');S.tab='u';frS='';sv();r();
    });
    await page.locator('[data-hw-add-toggle]').evaluate(el=>el.click());
    await page.locator('[data-hw-add="drawer"]').evaluate(el=>el.click());
    await page.locator('#pv [data-hw-cell][data-hw-bay="1"]').first().evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
    let treeState=await page.evaluate(()=>U().tree);
    if(treeState.k!=='s'||treeState.B?.k!=='s'||treeState.B.A?.c!=='drawers')throw new Error('3D additions did not add a drawer into the selected bay: '+JSON.stringify(treeState));
    await page.locator('[data-hw-add-toggle]').evaluate(el=>el.click());
    await page.locator('[data-hw-add="divider"]').evaluate(el=>el.click());
    await page.locator('#pv [data-hw-cell]').first().evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
    treeState=await page.evaluate(()=>U().tree);
    if(!JSON.stringify(treeState).includes('"d":"v"'))throw new Error('3D upright/swas divider was not inserted: '+JSON.stringify(treeState));
    if(!(await page.locator('.hw3d-real-stage [data-hw-part^="free-"]').count()))throw new Error('3D preview did not follow the free-design tree');
    const freeShelfSync=await page.evaluate(()=>{      const path=frS,node=frGet(U(),path);if(!node||node.k!=='c')return {error:'selected free-design leaf is unavailable'};
      node.c='open';node.n=1;sv();r();
      const u=U(),modelNow=window.hwGetDesignModel(u),part=modelNow.parts.find(p=>/^free-\d+-shelf-1$/.test(p.id));
      if(!part)return {error:'shelf board missing from canonical model',path,node:frGet(u,path),tree:u.tree,free:modelNow.geometry.free,leaves:frLay(u).lv.map(x=>({p:x.p,c:x.n.c,n:x.n.n})) ,parts:modelNow.parts.map(p=>p.id)};
      u.hw3dDims=u.hw3dDims||{};u.hw3dDims[part.id]={width:part.width-4,depth:part.depth-2};
      sv();r();
      const edited=window.hwGetDesignModel(U()).parts.find(p=>p.id===part.id);
      const row=gen(U(),S.sel).find(x=>x.hwPartId===part.id);
      return {part:edited,row,expectedL:Math.max(edited.width,edited.depth),expectedW:Math.min(edited.width,edited.depth)};
    });
    if(freeShelfSync.error||!freeShelfSync.row||Math.abs(freeShelfSync.row.l-freeShelfSync.expectedL)>.01||Math.abs(freeShelfSync.row.w-freeShelfSync.expectedW)>.01)throw new Error('Free-design shelf edit did not synchronize with cutting dimensions: '+JSON.stringify(freeShelfSync));
    // Free designer: adding a shelf inside an already open bay must retain both the existing divider and the new shelf.
    const freeShelfPlacementAudit=await page.evaluate(()=>{
      const u=U();u.ty='free';u.w=100;u.h=200;u.d=50;u.tree={k:'c',c:'open',n:1};frS='';sv();r();
      const applied=window.hwStudioApply('',0,'shelf'),F=frLay(U()),model=window.hwGetDesignModel(U());
      const shelves=model.parts.filter(p=>String(p.id).includes('shelf')||String(p.id).includes('free-sep-'));
      return {applied,tree:U().tree,leaves:F.lv.map(l=>({path:l.p,kind:l.n.k,content:l.n.c,shelves:l.n.n||0})),parts:shelves.map(p=>({id:p.id,label:p.label})),shelfParts:model.parts.filter(p=>/^free-\d+-shelf-\d+$/.test(p.id)).length};
    });
    if(!freeShelfPlacementAudit.applied||freeShelfPlacementAudit.leaves.length!==2||freeShelfPlacementAudit.shelfParts!==1||freeShelfPlacementAudit.parts.length<2)
      throw new Error('Adding a shelf inside an existing open bay did not preserve the original shelf and create the new shelf: '+JSON.stringify(freeShelfPlacementAudit));
    // A free-design shelf added from the room tool is measured upward from the selected compartment base.
    const freeShelfFromBaseAudit=await page.evaluate(()=>{
      const u=U();u.ty='free';u.w=100;u.h=200;u.d=50;u.tree={k:'c',c:'open',n:1};frS='';sv();r();
      const F=frLay(u),leaf=F.lv[0],d=frDD(leaf,F.t),rise=25,topGap=F.H-F.t-(d.y+d.h);
      frSh(0,topGap+d.h-rise);
      const model=window.hwGetDesignModel(u),shelf=model.parts.find(p=>p.kind==='shelf');
      return {rise,baseY:d.y,expectedY:d.y+rise,actualY:shelf?.y,ok:!!shelf&&Math.abs(shelf.y-(d.y+rise))<.01};
    });
    if(!freeShelfFromBaseAudit.ok)throw new Error('Free-design shelf height must be measured from the selected compartment base: '+JSON.stringify(freeShelfFromBaseAudit));
    // Individually positioned free-design shelves must agree across editor, 3D model, cut list and costing.
    const freeShelfHeightAudit=await page.evaluate(()=>{
      const u=U();u.ty='free';u.w=100;u.h=200;u.d=50;u.tree={k:'c',c:'open',n:2,shelfHeights:[40,110]};u.doors=0;u.drawers=0;S.tab='u';frS='';sv();r();
      const F=frLay(u),leaf=F.lv[0],d=frDD(leaf,F.t),levels=frShelfLevels(leaf,d,2,F.t,u,F),model=window.hwGetDesignModel(u);
      const p1=model.parts.find(p=>p.id==='free-0-shelf-1'),p2=model.parts.find(p=>p.id==='free-0-shelf-2');
      /* Cut-list rows intentionally aggregate identical shelves; cost is calculated per unit, not per geometry part ID. */
      const cut1=gen(u,S.sel).find(p=>p.n==='رف'),cost1=calc().rows.find(p=>p.u===u);
      return {levels,p1,p2,expectedY1:d.y+d.h-levels[0],expectedY2:d.y+d.h-levels[1],cut1,cost1,inputs:document.querySelectorAll('#frc input[onchange^="frSh("]').length};
    });
    if(!freeShelfHeightAudit.p1||!freeShelfHeightAudit.p2||Math.abs(freeShelfHeightAudit.p1.y-freeShelfHeightAudit.expectedY1)>.01||Math.abs(freeShelfHeightAudit.p2.y-freeShelfHeightAudit.expectedY2)>.01||!freeShelfHeightAudit.cut1||freeShelfHeightAudit.cut1.q!==2||!freeShelfHeightAudit.cost1||!(freeShelfHeightAudit.cost1.cost>0)||freeShelfHeightAudit.inputs!==2)
      throw new Error('Individual shelf heights did not synchronize across editor, 3D, cutting and costing: '+JSON.stringify(freeShelfHeightAudit));

    // Shelf references: base, previous shelf, and a selected drawer element must resolve to absolute cabinet heights.
    const freeShelfReferenceAudit=await page.evaluate(()=>{
      const u=U();u.ty='free';u.w=120;u.h=200;u.d=55;u.tree={k:'s',d:'v',a:60,A:{k:'c',c:'open',n:3},B:{k:'c',c:'drawers',n:2}};u.doors=0;u.drawers=0;S.tab='u';frS='A';sv();r();
      frSh(0,'40');
      frSr(1,'previous');frSh(1,'35');
      let F=frLay(u),leaf=F.lv.find(x=>x.p==='A'),d=frDD(leaf,F.t),beforeDrawer=frShelfAbsLevels(u,leaf,d,3,F.t,F),opts=frShelfAnchorOptions(u,leaf,2,beforeDrawer[1],F),drawerRef=opts.find(x=>x.id==='drawer:B:1');
      if(!drawerRef)return {error:'drawer reference missing',options:opts};
      frSr(2,drawerRef.id);frSh(2,'15');
      F=frLay(u);leaf=F.lv.find(x=>x.p==='A');d=frDD(leaf,F.t);
      const abs=frShelfAbsLevels(u,leaf,d,3,F.t,F),local=frShelfLevels(leaf,d,3,F.t,u,F),model=hwGetDesignModel(u),p3=model.parts.find(p=>p.id==='free-0-shelf-3'),cuts=gen(u,S.sel),cut=cuts.filter(p=>p.n==='رف').reduce((s,p)=>s+p.q,0),/* Free-design shelf cut rows are aggregated by equal dimensions, so match the shelf row by label. */cutPart=cuts.find(p=>p.n==='رف'),expectedY=d.y+d.h-local[2],expectedWidth=d.w-.2;
      const selected=frShelfAnchorOptions(u,leaf,2,abs[1],F).find(x=>x.id===drawerRef.id);
      return {abs,refs:leaf.n.shelfRefs,offsets:leaf.n.shelfOffsets,drawerRef:selected?.height,p3,expectedY,expectedWidth,cut,cutPart,referenceSelectors:document.querySelectorAll('#frc select[onchange^="frSr("]').length,heightInputs:document.querySelectorAll('#frc input[onchange^="frSh("]').length};
    });
    if(freeShelfReferenceAudit.error||Math.abs(freeShelfReferenceAudit.abs[0]-40)>.1||Math.abs(freeShelfReferenceAudit.abs[1]-75)>.1||Math.abs(freeShelfReferenceAudit.abs[2]-(freeShelfReferenceAudit.drawerRef+15))>.1||freeShelfReferenceAudit.refs[1]!=='previous'||freeShelfReferenceAudit.refs[2]!=='drawer:B:1'||!freeShelfReferenceAudit.p3||Math.abs(freeShelfReferenceAudit.p3.y-freeShelfReferenceAudit.expectedY)>.01||Math.abs(freeShelfReferenceAudit.p3.w-freeShelfReferenceAudit.expectedWidth)>.01||!freeShelfReferenceAudit.cutPart||Math.abs(Math.max(freeShelfReferenceAudit.cutPart.l,freeShelfReferenceAudit.cutPart.w)-freeShelfReferenceAudit.expectedWidth)>.01||freeShelfReferenceAudit.cut!==3||freeShelfReferenceAudit.referenceSelectors!==3||freeShelfReferenceAudit.heightInputs!==3)
      throw new Error('Shelf reference heights or synchronized 3D/cut geometry are incorrect: '+JSON.stringify(freeShelfReferenceAudit));


    // Adding a door in the open bay above an existing drawer bay must preserve the drawer bay and all partitions.
    const doorAboveDrawerAudit=await page.evaluate(()=>{
      const u=U();u.ty='free';u.w=100;u.h=200;u.d=50;
      u.tree={k:'s',d:'h',a:90,A:{k:'c',c:'open',n:1},B:{k:'c',c:'drawers',n:2}};
      frS='A';sv();r();
      const applied=window.hwStudioApply('A',0,'door'),F=frLay(U()),leaves=F.lv.map(l=>({path:l.p,content:l.n.c,count:l.n.n||0}));
      return {applied,tree:U().tree,leaves,drawerLeaves:leaves.filter(l=>l.content==='drawers').length,doorLeaves:leaves.filter(l=>l.content==='door').length};
    });
    if(!doorAboveDrawerAudit.applied||doorAboveDrawerAudit.drawerLeaves!==1||doorAboveDrawerAudit.doorLeaves!==1||doorAboveDrawerAudit.leaves.length!==3)
      throw new Error('Adding a door above an existing drawer bay removed the drawer or a compartment: '+JSON.stringify(doorAboveDrawerAudit));

    // Drag-to-split regression: vertical sawas from the right, then horizontal shelf from the base.
    await page.evaluate(()=>{
      const u=U();u.tree={k:'c',c:'empty'};frS='';sv();r();window.hwStudioDragBegin('v');
    });
    await page.waitForFunction(()=>!!document.querySelector('[data-fr-drag-line]'));
    const pointerDrag=await page.evaluate(()=>{
      const svg=[...document.querySelectorAll('#pv svg')].find(x=>x.querySelector('[data-fr-drag-hit]'));
      const hit=svg?.querySelector('rect[data-fr-drag-hit]');if(!svg||!hit)return {error:'drag surface missing'};
      const b=hit.getBoundingClientRect(),x=b.left+b.width*.5,y=b.top+b.height*.5,initial=frDrag.pos;
      const event=(type,cx,cy)=>new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:41,pointerType:'mouse',isPrimary:true,clientX:cx,clientY:cy});
      hit.dispatchEvent(event('pointerdown',x,y));svg.dispatchEvent(event('pointermove',x+36,y));
      return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{svg.dispatchEvent(event('pointerup',x+36,y));resolve({initial,after:frDrag.pos,distance:frDragDistance(),line:!!document.querySelector('[data-fr-drag-line]')})})));
    });
    if(pointerDrag.error||Math.abs(pointerDrag.after-pointerDrag.initial)<1||!pointerDrag.line)throw new Error('Pointer dragging the vertical sawas did not move the visible line: '+JSON.stringify(pointerDrag));
    await page.evaluate(()=>window.hwStudioDragCommit());
    const verticalSplit=await page.evaluate(()=>({kind:U().tree.k,axis:U().tree.d,leaves:frLay(U()).lv.length,selected:frS}));
    if(verticalSplit.kind!=='s'||verticalSplit.axis!=='v'||verticalSplit.leaves!==2)throw new Error('Confirming vertical sawas did not split the real bay: '+JSON.stringify(verticalSplit));
    await page.evaluate(()=>{frS='A';window.hwStudioDragBegin('h');window.hwStudioDragSetPosition(55)});
    const horizontalPreview=await page.evaluate(()=>({axis:frDrag.axis,distance:frDragDistance(),line:!!document.querySelector('[data-fr-drag-line]')}));
    if(horizontalPreview.axis!=='h'||!horizontalPreview.line)throw new Error('Horizontal shelf preview did not appear: '+JSON.stringify(horizontalPreview));
    await page.evaluate(()=>window.hwStudioDragCommit());
    const horizontalSplit=await page.evaluate(()=>({kind:U().tree.A.k,axis:U().tree.A.d,leaves:frLay(U()).lv.length}));
    if(horizontalSplit.kind!=='s'||horizontalSplit.axis!=='h'||horizontalSplit.leaves!==3)throw new Error('Confirming horizontal shelf did not split the selected bay: '+JSON.stringify(horizontalSplit));


    await page.evaluate(()=>{S.u[S.sel]=window.__hwTestOriginalUnit;delete window.__hwTestOriginalUnit;frS='';sv();r()});
    await page.evaluate(()=>{const name='وحدة أرضية ضلفتين';S.u[S.sel]=nu(name,{...TPL[name]});S.tab='u';sv();r()});
    if(!(await page.locator('[data-hw-add-toggle]').count())) throw new Error('3D additions toolbar missing on a standard catalog unit');
    await page.locator('[data-hw-add-toggle]').evaluate(el=>el.click());
    await page.locator('[data-hw-add="drawer"]').evaluate(el=>el.click());
    const standardZone=page.locator('#pv [data-hw-zone]').first();
    if(!(await standardZone.count())) throw new Error('Standard unit did not expose selectable 3D compartments');
    await standardZone.evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
    const standardAdds=await page.evaluate(()=>U().hw3dAdds||[]);
    if(standardAdds.length!==1||standardAdds[0].type!=='drawer') throw new Error('Drawer was not saved in the selected standard-unit compartment: '+JSON.stringify(standardAdds));
    if(!(await page.locator('#pv [data-hw-part="hwadd-1"]').count())) throw new Error('Added drawer is missing from the standard-unit 3D model');
    await page.locator('#pv [data-hw-part="hwadd-1"]').first().evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
    if(!(await page.locator('#pv [data-hw-part="hwadd-1"].selected').count())) throw new Error('Added drawer selection highlight is missing');
    const standardCut=await page.locator('#pv table').innerText();
    if(!standardCut.includes('وش درج')) throw new Error('Added drawer parts were not included in the cut list');
    const addedDrawerSync=await page.evaluate(()=>{
      const u=U(),part=window.hwGetDesignModel(u).parts.find(p=>p.id==='hwadd-1');if(!part)return {error:'added drawer missing'};
      u.hw3dDims=u.hw3dDims||{};u.hw3dDims['hwadd-1']={width:part.width-3,height:part.height-2,depth:part.depth-2};sv();r();
      const edited=window.hwGetDesignModel(U()).parts.find(p=>p.id==='hwadd-1'),rows=gen(U(),S.sel).filter(x=>x.hwPartId==='hwadd-1'),front=rows.find(x=>x.n==='وش درج'),cost=calc().parts.find(x=>x.hwPartId==='hwadd-1'&&x.n==='وش درج');
      return {edited,front,cost,expectedL:Math.max(edited.width-.3,edited.height-.3),expectedW:Math.min(edited.width-.3,edited.height-.3)};
    });
    if(addedDrawerSync.error||!addedDrawerSync.front||!addedDrawerSync.cost||Math.abs(addedDrawerSync.front.l-addedDrawerSync.expectedL)>.01||Math.abs(addedDrawerSync.front.w-addedDrawerSync.expectedW)>.01||Math.abs(addedDrawerSync.cost.l-addedDrawerSync.expectedL)>.01)throw new Error('Added drawer dimension edit did not reach cutting and costing: '+JSON.stringify(addedDrawerSync));
    await page.locator('#pv [data-hw-part="hwadd-1"]').first().evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
    await page.locator('[data-hw-delete]').evaluate(el=>el.click());
    const deletedDrawerSync=await page.evaluate(()=>({model:window.hwGetDesignModel(U()).parts.some(p=>p.id==='hwadd-1'),cuts:gen(U(),S.sel).some(x=>x.hwPartId==='hwadd-1'),cost:calc().parts.some(x=>x.hwPartId==='hwadd-1')}));
    if(deletedDrawerSync.model||deletedDrawerSync.cuts||deletedDrawerSync.cost)throw new Error('Deleting the added drawer did not remove it from all design/cutting/cost models: '+JSON.stringify(deletedDrawerSync));



    // Added double doors: each leaf must keep its own 3D dimensions in cutting and costing.
    const doubleDoorAudit=await page.evaluate(()=>{
      const u=U();u.hw3dAdds=[{id:992,type:'door2',zone:'zone-0-0'}];u.hw3dDims={};sv();r();
      const before=window.hwGetDesignModel(u).parts.filter(p=>p.id==='hwadd-992-a'||p.id==='hwadd-992-b');
      const edits={};
      before.forEach((p,i)=>{u.hw3dDims[p.id]={width:p.width-3-i,height:p.height-4-i,depth:p.depth};edits[p.id]=true});
      sv();r();
      const model=window.hwGetDesignModel(U()),rows=gen(U(),S.sel),cost=calc().parts;
      return ['hwadd-992-a','hwadd-992-b'].map(id=>{
        const p=model.parts.find(x=>x.id===id),row=rows.find(x=>x.hwPartId===id),cr=cost.find(x=>x.hwPartId===id);
        const want=[Math.max(p.width-.3,p.height-.3),Math.min(p.width-.3,p.height-.3)];
        return {id,p,row:row&&[row.l,row.w,row.q],cost:cr&&[cr.l,cr.w,cr.q],want,ok:!!p&&!!row&&!!cr&&Math.abs(row.l-want[0])<.01&&Math.abs(row.w-want[1])<.01&&Math.abs(cr.l-want[0])<.01&&Math.abs(cr.w-want[1])<.01};
      });
    });
    if(doubleDoorAudit.length!==2||doubleDoorAudit.some(x=>!x.ok))throw new Error('Added double-door leaves do not synchronize individually with cutting and costing: '+JSON.stringify(doubleDoorAudit));

    // An edited added drawer must update the front, both side pairs, inner front/back pair and bottom.
    const drawerInternalsAudit=await page.evaluate(()=>{
      const u=U();u.hw3dAdds=[{id:993,type:'drawer',zone:'zone-0-0'}];u.hw3dDims={};sv();r();
      const p=window.hwGetDesignModel(u).parts.find(x=>x.id==='hwadd-993');
      u.hw3dDims['hwadd-993']={width:p.width-4,height:p.height-3,depth:p.depth-2};sv();r();
      const edited=window.hwGetDesignModel(U()).parts.find(x=>x.id==='hwadd-993');
      const rows=gen(U(),S.sel).filter(x=>x.hwPartId==='hwadd-993'),cost=calc().parts.filter(x=>x.hwPartId==='hwadd-993');
      const find=n=>rows.find(x=>x.n===n),cf=n=>cost.find(x=>x.n===n);
      const want={
        'وش درج':[Math.max(edited.width-.3,edited.height-.3),Math.min(edited.width-.3,edited.height-.3),1],
        'جنب درج':[Math.max(edited.depth-5,edited.height-4),Math.min(edited.depth-5,edited.height-4),2],
        'وش/ظهر درج داخلي':[Math.max(edited.width-5,edited.height-4),Math.min(edited.width-5,edited.height-4),2],
        'قاع درج':[Math.max(edited.width-5,edited.depth-6),Math.min(edited.width-5,edited.depth-6),1]
      };
      return Object.entries(want).map(([n,w])=>{const a=find(n),b=cf(n);return {n,w,row:a&&[a.l,a.w,a.q],cost:b&&[b.l,b.w,b.q],ok:!!a&&!!b&&Math.abs(a.l-w[0])<.01&&Math.abs(a.w-w[1])<.01&&a.q===w[2]&&Math.abs(b.l-w[0])<.01&&Math.abs(b.w-w[1])<.01&&b.q===w[2]}});
    });
    if(drawerInternalsAudit.length!==4||drawerInternalsAudit.some(x=>!x.ok))throw new Error('Added drawer internal parts are not synchronized with the edited 3D drawer: '+JSON.stringify(drawerInternalsAudit));


    // Glass dimensions edited in 3D must update glass area and aluminium edging.
    const standardGlassAudit=await page.evaluate(()=>{
      const u=U();showDoors=true;u.ty='';u.sd=0;u.doors=2;u.drawers=0;u.dg=[1,0];u.hw3dAdds=[];u.hw3dDims={};sv();r();
      const p=window.hwGetDesignModel(u).parts.find(x=>x.id==='door0');
      if(!p)return {error:'standard glass leaf missing from design model'};
      u.hw3dDims.door0={width:p.width-5,height:p.height-7};sv();r();
      const edited=window.hwGetDesignModel(U()).parts.find(x=>x.id==='door0'),ex=extra(U(),S.sel).L;
      const glass=ex.find(x=>x.unit==='م²'&&x.key.includes('زجاج')),al=ex.find(x=>x.unit==='متر'&&x.key.includes('قطاع'));
      const fw=(SM(U().am)||firstK('a'))?.sw||3;
      const wantArea=Math.max(edited.width-2*fw,0)*Math.max(edited.height-2*fw,0)/1e4*(+U().q||1);
      const wantEdge=2*(edited.width+edited.height)/100*(+U().q||1)*(1+(+S.p.aw||0)/100);
      return {kind:edited.kind,glass:glass?.qty,al:al?.qty,wantArea,wantEdge,ok:edited.kind==='glass'&&!!glass&&!!al&&Math.abs(glass.qty-wantArea)<.001&&Math.abs(al.qty-wantEdge)<.001};
    });
    if(standardGlassAudit.error||!standardGlassAudit.ok)throw new Error('Standard glass edit did not update glass area and aluminium edging: '+JSON.stringify(standardGlassAudit));

    const freeGlassAudit=await page.evaluate(()=>{
      const u=U();u.ty='free';u.w=100;u.h=200;u.d=50;u.back=1;u.tree={k:'c',c:'glass'};u.doors=0;u.drawers=0;u.hw3dDims={};sv();r();
      const p=window.hwGetDesignModel(u).parts.find(x=>x.id==='free-0-door');
      if(!p)return {error:'free glass leaf missing from design model'};
      u.hw3dDims[p.id]={width:p.width-6,height:p.height-8};sv();r();
      const edited=window.hwGetDesignModel(U()).parts.find(x=>x.id==='free-0-door'),ex=extra(U(),S.sel).L;
      const glass=ex.find(x=>x.unit==='م²'&&x.key.includes('زجاج')),al=ex.find(x=>x.unit==='متر'&&x.key.includes('قطاع'));
      const fw=(SM(U().am)||firstK('a'))?.sw||3;
      const wantArea=Math.max(edited.width-2*fw,0)*Math.max(edited.height-2*fw,0)/1e4*(+U().q||1);
      const wantEdge=2*(edited.width+edited.height)/100*(+U().q||1)*(1+(+S.p.aw||0)/100);
      return {kind:edited.kind,glass:glass?.qty,al:al?.qty,wantArea,wantEdge,ok:edited.kind==='glass'&&!!glass&&!!al&&Math.abs(glass.qty-wantArea)<.001&&Math.abs(al.qty-wantEdge)<.001};
    });
    if(freeGlassAudit.error||!freeGlassAudit.ok)throw new Error('Free-design glass edit did not update glass area and aluminium edging: '+JSON.stringify(freeGlassAudit));


    const addedGlassAudit=await page.evaluate(()=>{
      const u=U();showDoors=true;u.ty='';delete u.tree;u.doors=0;u.drawers=0;u.dg=[];u.hw3dAdds=[{id:994,type:'glass',zone:'zone-0-0'}];u.hw3dDims={};sv();r();
      const p=window.hwGetDesignModel(u).parts.find(x=>x.id==='hwadd-994');
      if(!p)return {error:'added glass panel missing from 3D model'};
      u.hw3dDims[p.id]={width:p.width-4,height:p.height-5};sv();r();
      const edited=window.hwGetDesignModel(U()).parts.find(x=>x.id==='hwadd-994'),rows=gen(U(),S.sel).filter(x=>x.hwPartId==='hwadd-994'),cost=calc().parts.filter(x=>x.hwPartId==='hwadd-994'),ex=extra(U(),S.sel).L;
      const glass=ex.find(x=>x.unit==='م²'&&x.key.includes('زجاج')),al=ex.find(x=>x.unit==='متر'&&x.key.includes('قطاع'));
      const fw=(SM(U().am)||firstK('a'))?.sw||3,wantArea=Math.max(edited.width-2*fw,0)*Math.max(edited.height-2*fw,0)/1e4*(+U().q||1),wantEdge=2*(edited.width+edited.height)/100*(+U().q||1)*(1+(+S.p.aw||0)/100);
      return {kind:edited.kind,rows:rows.length,cost:cost.length,glass:glass?.qty,al:al?.qty,wantArea,wantEdge,ok:edited.kind==='glass'&&rows.length===0&&cost.length===0&&!!glass&&!!al&&Math.abs(glass.qty-wantArea)<.001&&Math.abs(al.qty-wantEdge)<.001};
    });
    if(addedGlassAudit.error||!addedGlassAudit.ok)throw new Error('Added glass panel must be costed as glass and aluminium, not as a wood door: '+JSON.stringify(addedGlassAudit));

    await page.evaluate(()=>{const name='وحدة أرضية ضلفتين';S.u[S.sel]=nu(name,{...TPL[name]});S.cat=0;S.tab='u';sv();r()});

    await page.locator('[data-hw-home]').evaluate(el=>el.click());
    await page.locator('.hw3d-real-stage').scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>!!window.hwUnit3dProjectPart?.('door0'),{timeout:10000});
    const visibleFace=await page.evaluate(()=>window.hwUnit3dProjectPart?.('door0')||null);
    const viewport=page.viewportSize();if(!visibleFace||visibleFace.x<0||visibleFace.x>viewport.width||visibleFace.y<0||visibleFace.y>viewport.height)throw new Error('No projected clickable 3D mesh is available inside the mobile viewport: '+JSON.stringify(visibleFace));
    await page.mouse.click(visibleFace.x,visibleFace.y);
    await page.waitForTimeout(100);
    if(!(await page.locator('.hw3d-real-stage .hw-part.selected').count())||!(await page.locator('.hw3d-edit-panel').count()))throw new Error('Mouse click did not select a visible 3D part and open its dimension editor: '+JSON.stringify({visibleFace,selected:await page.locator('.hw3d-real-stage .hw-part.selected').count()}));

    await page.locator('[data-hw-add="glass"]').evaluate(el=>el.click());
    await page.waitForFunction(()=>!!window.hwUnit3dProjectPart?.('door0'),{timeout:10000});
    const doorPoint=await page.evaluate(()=>window.hwUnit3dProjectPart?.('door0')||null);
    if(!doorPoint||doorPoint.x<0||doorPoint.x>viewport.width||doorPoint.y<0||doorPoint.y>viewport.height)throw new Error('Door mesh has no projected clickable point inside the mobile viewport: '+JSON.stringify(doorPoint));
    await page.mouse.click(doorPoint.x,doorPoint.y);
    await page.waitForTimeout(100);
    const glassState=await page.evaluate(()=>({kind:window.hwGetDesignModel(U()).parts.find(p=>p.id==='door0')?.kind,glass:!!U().dg?.[0]}));
    if(glassState.kind!=='glass'||!glassState.glass)throw new Error('Glass action did not convert the clicked door: '+JSON.stringify(glassState));

    await page.locator('[data-hw-add="shelf"]').evaluate(el=>el.click());
    await page.waitForSelector('#pv .hw3d-interior-svg [data-hw-zone]',{state:'visible',timeout:10000});
    const addWorkflowMode=await page.evaluate(()=>({interior:!!document.querySelector('[data-hw-interior-toggle][aria-pressed="true"]'),selected:document.querySelector('[data-hw-add="shelf"]')?.getAttribute('aria-pressed')}));
    if(!addWorkflowMode.interior||addWorkflowMode.selected!=='true')throw new Error('Choosing an addition must automatically enter the interior editing workspace and arm the selected tool: '+JSON.stringify(addWorkflowMode));
    const shelfHeightInput=page.locator('[data-hw-shelf-height]');
    if(!(await shelfHeightInput.count()))throw new Error('Shelf tool must expose a height input before selecting its compartment');
    const zoneHit=page.locator('#pv .hw3d-interior-svg [data-hw-cell][data-hw-zone]').first();
    const zoneId=await zoneHit.getAttribute('data-hw-zone');
    if(!zoneId)throw new Error('No selectable cabinet zone was rendered for the shelf tool');
    const shelfRise=await page.evaluate(id=>{const model=window.hwGetDesignModel(U()),zone=model.geometry.zones.find(z=>z.id===id);return zone?Math.max(1,Math.min(5,Math.floor((zone.h-model.geometry.t)*2)/2)):null},zoneId);
    if(!shelfRise)throw new Error('Selected compartment has no usable shelf height: '+zoneId);
    await shelfHeightInput.fill(String(shelfRise));
    /* Filling the height field can scroll the mobile viewport. Re-measure the actual cell after focus/scroll. */
    await zoneHit.scrollIntoViewIfNeeded();
    const zoneBox=await zoneHit.locator('rect').boundingBox();
    if(!zoneBox)throw new Error('The selected cabinet compartment has no visible hit area after entering its shelf height');
    const zonePoint={x:zoneBox.x+zoneBox.width/2,y:zoneBox.y+zoneBox.height/2};
    if(zonePoint.x<0||zonePoint.y<0||zonePoint.x>viewport.width||zonePoint.y>viewport.height)throw new Error('Interior compartment center is outside the mobile viewport: '+JSON.stringify({rect:zoneBox,point:zonePoint,viewport}));
    await page.mouse.click(zonePoint.x,zonePoint.y);
    await page.waitForTimeout(100);
    const addState=await page.evaluate(()=>({count:(U().hw3dAdds||[]).length,type:U().hw3dAdds?.at(-1)?.type,zone:U().hw3dAdds?.at(-1)?.zone,heightFromBottom:U().hw3dAdds?.at(-1)?.heightFromBottom,shelfInput:document.querySelector('[data-hw-shelf-height]')?.value,status:document.querySelector('[data-hw-add-status]')?.textContent,previews:document.querySelectorAll('#pv .hw3d-ortho-view').length}));
    if(addState.type!=='shelf'||addState.zone!==zoneId||Math.abs(addState.heightFromBottom-shelfRise)>.001||addState.previews!==3)throw new Error('Shelf placement must use the exact tapped child compartment, preserve its height and keep all three live previews: '+JSON.stringify({...addState,expectedHeight:shelfRise,expectedZone:zoneId}));

    await page.locator('[data-hw-interior-toggle]').evaluate(el=>el.click());
    await page.evaluate(()=>{S.room=S.room||{};S.room.view=true;S.room.uiStep='room';sv();r()});
    await page.waitForTimeout(120);
    const tabChecks=[['التقطيع','تقطيع'],['التكلفة','تفصيل التكلفة'],['طلب خامات','طلب خامات'],['الأسعار','الخامات والألواح'],['الإعدادات والأرشيف','إعدادات التصميم والغرفة'],['التصميم','معاينة الغرفة']];
    for(const [tab,expected] of tabChecks){await page.locator('#nv button').filter({hasText:tab}).evaluate(el=>el.click());await page.waitForTimeout(100);const txt=await page.locator('#m').innerText();if(!txt.includes(expected))throw new Error('Navigation did not render '+tab+': '+txt.slice(0,180));const finishCount=await page.locator('#hw-global-finish').count();if(tab==='الإعدادات والأرشيف'&&finishCount!==1)throw new Error('Finish picker missing from Settings');if(tab!=='التصميم'&&tab!=='الإعدادات والأرشيف'&&finishCount)throw new Error('Finish picker leaked into '+tab);if(tab==='التصميم'){if(!(await page.locator('#m [data-room-scene]').count()))throw new Error('Room preview missing from the unified design workspace')}else if(await page.locator('#m .hw3d-real-stage').count()||await page.locator('#hw-global-unit-preview').count())throw new Error('3D preview leaked into '+tab)}
    await page.locator('#nv button').evaluateAll(els=>{const el=els.find(x=>x.textContent.trim()==='التصميم');if(!el)throw new Error('Design tab missing');el.click()});
    await page.waitForTimeout(250);
    await page.waitForTimeout(120);
    await page.locator('#m [data-hw-room-toggle]').click();
    await page.waitForFunction(()=>!!document.querySelector('#m .hw3d-unit-canvas.hw-unit-3d-ready canvas')||!!document.querySelector('#m .hw3d-svg-fallback svg'),{timeout:10000});
    await page.locator('#uf').evaluate(el=>{el.open=true});
    const handleSelect=page.locator('#uf label').filter({hasText:'نوع المقابض'}).locator('select');
    if(!(await handleSelect.count())) throw new Error('Handle type selector missing from unit editor');
    await handleSelect.selectOption('builtin');
    await page.waitForTimeout(120);
    await page.locator('#nv button').evaluateAll(els=>{const el=els.find(x=>x.textContent.trim()==='الأسعار');if(!el)throw new Error('Prices tab missing');el.click()});
    await page.waitForTimeout(150);
    const pricesText=await page.locator('#m').innerText();
    for(const label of ['الخامات والألواح','الإكسسوارات','مقبض عادي','مقبض بلت إن','الأسعار','تقطيع اللوح']) {
      if(!pricesText.includes(label)) throw new Error('Unified price page missing '+label);
    }
    if(pricesText.includes('إعداد التقطيع')) throw new Error('Cutting controls leaked into the unified price page');
    await page.locator('#nv button').filter({hasText:'التقطيع'}).evaluate(el=>el.click());
    await page.waitForTimeout(120);
    if(!(await page.locator('#m').innerText()).includes('إعداد التقطيع')) throw new Error('Cutting settings are missing from the cutting page');
    const cuttingAudit=await page.evaluate(()=>{
      const saved={mode:S.cutMode,strategy:S.cutStrategy,mat:S.cutMat,kerf:S.p.kerf,trim:S.p.trim,manual:S.cutManual,calculated:S.cutCalculated,output:S.cutOutput,tab:S.tab};
      try{
        S.cutMode='manual';S.cutStrategy='waste';S.cutMat=1;S.p.kerf=.3;S.p.trim=1;
        S.cutManual=[{width:120,height:60,qty:4}];
        const good=cutBuildResults()[0]?.result;
        if(!good)return {error:'No cutting result for valid pieces'};
        const placed=good.s.flatMap(sh=>sh.pl),count=placed.length;
        let kerfErrors=0;
        good.s.forEach(sh=>sh.pl.forEach((a,i)=>sh.pl.slice(i+1).forEach(b=>{
          const separated=a.x+a.w+.3<=b.x+1e-6||b.x+b.w+.3<=a.x+1e-6||a.y+a.h+.3<=b.y+1e-6||b.y+b.h+.3<=a.y+1e-6;
          if(!separated)kerfErrors++;
        })));
        S.cutManual=[{width:243,height:60,qty:1}];
        const oversized=cutBuildResults()[0]?.result;
        return {boards:good.s.length,count,errors:verify(good),kerfErrors,unfit:oversized?.un.length??-1,placedOversized:oversized?.s.reduce((n,sh)=>n+sh.pl.length,0)??-1};
      }finally{S.cutMode=saved.mode;S.cutStrategy=saved.strategy;S.cutMat=saved.mat;S.p.kerf=saved.kerf;S.p.trim=saved.trim;S.cutManual=saved.manual;S.cutCalculated=saved.calculated;S.cutOutput=saved.output;S.tab=saved.tab}
    });
    if(cuttingAudit.error||cuttingAudit.boards!==1||cuttingAudit.count!==4||cuttingAudit.errors!==0||cuttingAudit.kerfErrors!==0||cuttingAudit.unfit!==1||cuttingAudit.placedOversized!==0)
      throw new Error('Cutting optimizer validation failed: '+JSON.stringify(cuttingAudit));

    // 10,000-piece deterministic stress test across six distinct rectangular sizes.
    const stressCuttingAudit=await page.evaluate(()=>{
      const saved={mode:S.cutMode,strategy:S.cutStrategy,mat:S.cutMat,kerf:S.p.kerf,trim:S.p.trim,first:S.p.first,manual:S.cutManual,calculated:S.cutCalculated,output:S.cutOutput,tab:S.tab};
      const started=performance.now();
      try{
        S.cutMode='manual';S.cutStrategy='waste';S.cutMat=1;S.p.kerf=.3;S.p.trim=1;S.p.first='H';
        S.cutManual=[
          {width:120,height:60,qty:1200},
          {width:80,height:40,qty:2000},
          {width:60,height:30,qty:2000},
          {width:45,height:35,qty:2000},
          {width:30,height:20,qty:1800},
          {width:15,height:15,qty:1000}
        ];
        const results=cutBuildResults(),elapsedMs=Math.round(performance.now()-started);
        if(!results.length)return {error:'No stress result',elapsedMs};
        const result=results[0].result,placed=result.s.flatMap(sh=>sh.pl),all=[...placed.map(x=>x.p),...result.un];
        const ids=all.map(x=>x.cutId),uniqueIds=new Set(ids);
        const dimensionTypes=new Set(all.map(x=>x.l+'x'+x.w));
        let freeRegionErrors=0,freeRegions=0;
        result.s.forEach(sh=>sh.f.forEach((q,i)=>{
          freeRegions++;
          if(q.x< -1e-6||q.y< -1e-6||q.w<=0||q.h<=0||q.x+q.w>result.UL+1e-6||q.y+q.h>result.UW+1e-6)freeRegionErrors++;
          sh.pl.forEach(p=>{if(Math.min(q.x+q.w,p.x+p.w)-Math.max(q.x,p.x)>1e-6&&Math.min(q.y+q.h,p.y+p.h)-Math.max(q.y,p.y)>1e-6)freeRegionErrors++});
          sh.f.slice(i+1).forEach(other=>{if(Math.min(q.x+q.w,other.x+other.w)-Math.max(q.x,other.x)>1e-6&&Math.min(q.y+q.h,other.y+other.h)-Math.max(q.y,other.y)>1e-6)freeRegionErrors++});
        }));
        return {expected:10000,placed:placed.length,unfit:result.un.length,seenIds:uniqueIds.size,allIds:ids.length,dimensionTypes:dimensionTypes.size,boards:result.s.length,verifyErrors:verify(result),freeRegions,freeRegionErrors,elapsedMs};
      }finally{
        S.cutMode=saved.mode;S.cutStrategy=saved.strategy;S.cutMat=saved.mat;S.p.kerf=saved.kerf;S.p.trim=saved.trim;S.p.first=saved.first;S.cutManual=saved.manual;S.cutCalculated=saved.calculated;S.cutOutput=saved.output;S.tab=saved.tab;
      }
    });
    if(stressCuttingAudit.error||stressCuttingAudit.placed!==10000||stressCuttingAudit.unfit!==0||stressCuttingAudit.allIds!==10000||stressCuttingAudit.seenIds!==10000||stressCuttingAudit.dimensionTypes<6||stressCuttingAudit.verifyErrors!==0)
      throw new Error('10,000-piece cutting stress test failed: '+JSON.stringify(stressCuttingAudit));
    console.log('CUTTING_10K_STRESS_OK '+JSON.stringify(stressCuttingAudit));

    const offcutVisualAudit=await page.evaluate(()=>{
      const saved={mode:S.cutMode,strategy:S.cutStrategy,mat:S.cutMat,kerf:S.p.kerf,trim:S.p.trim,first:S.p.first,manual:S.cutManual};
      try{
        S.cutMode='manual';S.cutStrategy='waste';S.cutMat=1;S.p.kerf=.3;S.p.trim=1;S.p.first='H';
        S.cutManual=[{width:111,height:50,qty:1}];
        const result=cutBuildResults()[0]?.result;if(!result)return {error:'No visual audit result'};
        const svg=sheetSvg(result.s[0],0,result);
        const paletteSvg=sheetSvg({pl:result.s[0].pl,f:[{x:0,y:0,w:20,h:20},{x:20,y:20,w:5,h:5}]},0,result);
        return {pieceCount:result.s[0].pl.length,hasBoardDimensions:svg.includes(' سم — الصافي'),hasReusableOffcut:paletteSvg.includes('fill=\"#eee5d6\"'),hasSmallOffcut:paletteSvg.includes('fill=\"#ffe3ad\"'),hasPieceDimensions:svg.includes('111')&&svg.includes('50')};
      }finally{S.cutMode=saved.mode;S.cutStrategy=saved.strategy;S.cutMat=saved.mat;S.p.kerf=saved.kerf;S.p.trim=saved.trim;S.p.first=saved.first;S.cutManual=saved.manual}
    });
    if(offcutVisualAudit.error||offcutVisualAudit.pieceCount!==1||!offcutVisualAudit.hasBoardDimensions||!offcutVisualAudit.hasReusableOffcut||!offcutVisualAudit.hasSmallOffcut||!offcutVisualAudit.hasPieceDimensions)
      throw new Error('Cutting board/offcut visualization audit failed: '+JSON.stringify(offcutVisualAudit));
    console.log('CUTTING_OFFCUT_VISUAL_OK '+JSON.stringify(offcutVisualAudit));
    const autoFreshness=await page.evaluate(()=>{
      const saved={u:S.u,sel:S.sel,mode:S.cutMode,strategy:S.cutStrategy,calculated:S.cutCalculated,output:S.cutOutput,tab:S.tab};
      try{
        S.u=[nu('اختبار تحديث المقاس',TPL['وحدة أرضية ضلفتين'])];S.sel=0;S.cutMode='auto';S.cutStrategy='waste';S.cutCalculated=true;S.tab='c';
        S.cutOutput=cutBuildResults();
        const area=()=>S.cutOutput.reduce((sum,g)=>sum+g.result.s.reduce((a,sh)=>a+sh.pl.reduce((b,p)=>b+p.w*p.h,0),0),0);
        const before=area();S.u[0].w+=20;r();const after=area();
        return {before,after};
      }finally{S.u=saved.u;S.sel=saved.sel;S.cutMode=saved.mode;S.cutStrategy=saved.strategy;S.cutCalculated=saved.calculated;S.cutOutput=saved.output;S.tab=saved.tab;r()}
    });
    if(!(autoFreshness.after>autoFreshness.before))throw new Error('Automatic cutting did not refresh after a unit dimension edit: '+JSON.stringify(autoFreshness));
    const strategyParity=await page.evaluate(()=>{
      const saved={u:S.u,sel:S.sel,mode:S.cutMode,strategy:S.cutStrategy,calculated:S.cutCalculated,output:S.cutOutput,tab:S.tab};
      try{
        S.u=[nu('اختبار توافق الخطة والتكلفة',TPL['دولاب ضلفتين'])];S.sel=0;S.cutMode='auto';S.cutCalculated=true;S.tab='c';
        const audit=strategy=>{
          S.cutStrategy=strategy;const shown=cutBuildResults(),cost=calc();
          return shown.map(x=>({id:x.id,shown:x.result.s.length,cost:cost.A[x.id]?.s.length??-1,unfit:x.result.un.length,errors:verify(x.result)}));
        };
        return {waste:audit('waste'),grain:audit('grain')};
      }finally{S.u=saved.u;S.sel=saved.sel;S.cutMode=saved.mode;S.cutStrategy=saved.strategy;S.cutCalculated=saved.calculated;S.cutOutput=saved.output;S.tab=saved.tab;r()}
    });
    if(['waste','grain'].some(k=>strategyParity[k].some(x=>x.shown!==x.cost||x.unfit||x.errors)))
      throw new Error('Displayed cutting plan and cost board count disagree: '+JSON.stringify(strategyParity));
    await page.locator('#nv button').filter({hasText:'الأسعار'}).evaluate(el=>el.click());await page.waitForTimeout(120);
    await page.waitForTimeout(120);
    if(await page.locator('#nv button').filter({hasText:'الخامات'}).count()) throw new Error('Legacy separate materials tab is still visible');
    if(await page.locator('#m .hw3d-real-stage').count()) throw new Error('3D preview should be absent from the unified prices page');
    await page.locator('#nv button').evaluateAll(els=>{const el=els.find(x=>x.textContent.trim()==='التصميم');if(!el)throw new Error('Design tab missing before catalog tests');el.click()});
    await page.waitForTimeout(180);

    // Legacy unit details must no longer duplicate the catalog above the dimensions.
    await page.evaluate(()=>{S.room=S.room||{};S.room.view=false;sv();r()});
    await page.waitForTimeout(120);
    const legacyPickerAudit=await page.evaluate(()=>({
      oldCatalog:!![...document.querySelectorAll('#m h3')].find(x=>x.textContent.includes('اختار شكل الوحدة')),
      addButtons:[...document.querySelectorAll('#m button')].filter(x=>x.textContent.includes('إضافة وحدة')).length,
      toolbar:!!document.querySelector('#m .hw-units-toolbar'),
      dimensions:!!document.querySelector('#m .hw-unit-dimensions')
    }));
    if(legacyPickerAudit.oldCatalog||!legacyPickerAudit.toolbar||!legacyPickerAudit.addButtons||!legacyPickerAudit.dimensions)
      throw new Error('Legacy details page must show one add action and one dimensions panel, not a duplicate catalog: '+JSON.stringify(legacyPickerAudit));
    await page.locator('#m .hw-units-toolbar button').filter({hasText:'إضافة وحدة'}).click();
    await page.waitForTimeout(100);
    if(!(await page.locator('.hw-room-wizard .hw-wizard-category-grid').count())||!(await page.locator('.hw-wizard-category').count()))throw new Error('Add unit must open the dedicated room category step');
    const categoryIndex=await page.evaluate(()=>CAT.findIndex(c=>c[1].includes('وحدة أرضية ضلفتين')));
    await page.locator('.hw-wizard-category').nth(categoryIndex).click();
    await page.waitForTimeout(80);
    const sequentialPickerAudit=await page.evaluate(()=>({
      categoryStep:S.room.uiStep,
      shapes:document.querySelectorAll('body>.hw-room-wizard .hw-wizard-shapes .hw-wizard-shape').length,
      categoryList:document.querySelectorAll('body>.hw-room-wizard .hw-wizard-category-grid').length,
      labeledShapes:document.querySelectorAll('body>.hw-room-wizard .hw-wizard-shapes .hw-wizard-shape svg').length
    }));
    if(sequentialPickerAudit.categoryStep!=='shapes'||!sequentialPickerAudit.shapes||sequentialPickerAudit.categoryList||!sequentialPickerAudit.labeledShapes) throw new Error('Choosing a category must replace the list with only its unit shapes: '+JSON.stringify(sequentialPickerAudit));
    await page.evaluate(()=>rmBackToRoom());
    await page.waitForTimeout(80);
    await page.evaluate(()=>{S.room.view=false;sv();r()});
    await page.waitForTimeout(100);
    if(!(await page.locator('#m .hw-unit-dimensions').count()))throw new Error('Returning to unit details must restore the dimension editor');
    // Selecting a 3D component must never leak its gold selection state into catalog thumbnails.
    await page.locator('[data-hw-parts-toggle]').evaluate(el=>el.click());
    await page.locator('[data-hw-pick="left"]').evaluate(el=>el.click());
    const leakedSelection=await page.locator('.hw-room-library-card svg[data-hw-thumbnail]').evaluateAll(nodes=>nodes.filter(n=>n.querySelector('.hw-part.selected')).length);
    if(leakedSelection)throw new Error('3D selected-part highlight leaked into '+leakedSelection+' library drawings');
    // A 50x50 nightstand must expose both sides, top, base, optional back and drawers, with no timber-rod extra.
    const nightstandAudit=await page.evaluate(()=>{
      applyTpl('كومودينو');const u=U();u.w=50;u.h=50;u.d=40;u.shelves=0;u.back=1;sv();r();
      const rows=gen(U(),S.sel),ex=extra(U(),S.sel);
      return {rows:rows.map(x=>({n:x.n,q:x.q,l:x.l,w:x.w})),extras:ex.L.map(x=>x.key)};
    });
    for(const n of ['جنب كومودينو','سقف كومودينو','قاعدة كومودينو','ظهر كومودينو','وش درج','جنب درج','قاع درج'])
      if(!nightstandAudit.rows.some(x=>x.n===n))throw new Error('Nightstand cut list is missing '+n+': '+JSON.stringify(nightstandAudit));
    if(nightstandAudit.extras.some(x=>/عيدان|زان/.test(x)))throw new Error('Nightstand incorrectly generated a timber-rod special material: '+JSON.stringify(nightstandAudit.extras));
    // Built-in and standard handles must produce visibly different geometry.
    const handlePriceAudit=await page.evaluate(()=>{
      applyTpl('كومودينو ضلفة ودرج');const u=U();showDoors=true;u.handle='builtin';sv();r();
      const built=document.querySelector('#pv .hw-door-overlay')?.innerHTML||'',builtDrawer=document.querySelector('#pv .hw3d-real-stage svg')?.innerHTML||'',doorModes=window.hwGetDesignModel(u).parts.filter(p=>p.kind==='door').map(p=>p.handle);
      u.handle='normal';sv();r();
      const normal=document.querySelector('#pv .hw-door-overlay')?.innerHTML||'';
      return {built,normal,builtDrawer,doorModes};
    });
    if(!handlePriceAudit.doorModes.length||handlePriceAudit.doorModes.some(x=>x!=='builtin')||!handlePriceAudit.built.includes(' Q')||!handlePriceAudit.normal.includes('<line'))throw new Error('Built-in door handle does not visibly differ from normal handle: '+JSON.stringify({modes:handlePriceAudit.doorModes,built:handlePriceAudit.built.slice(-500),normal:handlePriceAudit.normal.slice(-500)}));
    if(!handlePriceAudit.builtDrawer.includes('stroke-width="1.8"')||handlePriceAudit.builtDrawer.includes('stroke="#e7d4b3"'))throw new Error('Built-in drawer groove must retain its dark shape without the unwanted pale highlight: '+handlePriceAudit.builtDrawer.slice(-500));
    // Beds must be built from bed-specific parts rather than cabinet side panels.
    const bedAudit=await page.evaluate(()=>{applyTpl('سرير مزدوج (راسية عالية)');return window.hwGetDesignModel(U()).parts.map(x=>x.id)});
    // Beds are floor furniture, not wall cabinets. Check room footprint,
    // placement state and collision-free quantity placement independently.
    const bedRoomPlacementAudit=await page.evaluate(()=>{
      const saved={units:S.u,room:S.room,sel:S.sel};
      try{
        applyTpl('سرير مزدوج (راسية عالية)');
        const bed=U();bed.q=2;S.u=[bed];S.sel=0;S.room={W:500,L:450,H:270,p:{}};
        const units=rmInit(),state=window.hwRoom3dState(),placements=units.map(it=>({key:it.key,...S.room.p[it.key]}));
        const dims=rmDim(units[0]),collisions=[];
        for(let i=0;i<placements.length;i++)for(let j=i+1;j<placements.length;j++){
          const a=placements[i],b=placements[j];
          if(!(a.x+dims.w+2<=b.x||b.x+dims.w+2<=a.x||a.z+dims.h+2<=b.z||b.z+dims.h+2<=a.z))collisions.push([a.key,b.key]);
        }
        return {type:bed.ty,floor:state.items.every(x=>x.floor),placements,dims,collisions,within:placements.every(p=>p.wall==='floor'&&p.x>=0&&p.z>=0&&p.x+dims.w<=S.room.W+.01&&p.z+dims.h<=S.room.L+.01)};
      }finally{S.u=saved.units;S.room=saved.room;S.sel=saved.sel;rmInit()}
    });
    if(bedRoomPlacementAudit.type!=='bed'||!bedRoomPlacementAudit.floor||!bedRoomPlacementAudit.within||bedRoomPlacementAudit.collisions.length||bedRoomPlacementAudit.placements.length!==2)
      throw new Error('Beds must rest on the room floor, stay within its footprint and avoid other beds: '+JSON.stringify(bedRoomPlacementAudit));
    if(!appSource.includes('if(item.floor)')||!appSource.includes('intersectPlane(floorPlane')||!appSource.includes('wall:\'floor\''))
      throw new Error('3D room renderer is missing floor placement or direct floor dragging for beds');

    for(const id of ['bed-headboard','bed-side-left','bed-side-right','bed-footboard'])
      if(!bedAudit.includes(id))throw new Error('Bed geometry is missing '+id+': '+bedAudit.join(','));
    // Sweep every visible library category and validate every template's canonical 3D parts.
    const fullCatalogAudit=await page.evaluate(()=>{
      const rows=[],missing=[],cutFailures=[];
      const savedUnits=S.u,savedSel=S.sel;
      try{
        for(const [category,names] of CAT){
          for(const name of names){
            if(!Object.prototype.hasOwnProperty.call(TPL,name)){missing.push(category+': '+name);continue}
            applyTpl(name);const u=U(),m=window.hwGetDesignModel(u);
            const invalid=m.parts.filter(p=>![p.x,p.y,p.z,p.width,p.height,p.depth].every(Number.isFinite)||p.width<=0||p.height<=0||p.depth<=0);
            if(!m.parts.length||invalid.length)rows.push({category,name,type:u.ty,partCount:m.parts.length,invalid:invalid.map(p=>p.id)});
            S.u=[u];S.sel=0;
            const cut=gen(u,0),cost=calc(),badCut=cut.filter(x=>![x.l,x.w,x.q].every(Number.isFinite)||x.l<=0||x.w<=0||x.q<=0);
            const rowTotal=cost.rows.reduce((sum,x)=>sum+x.cost,0);
            if(badCut.length||!Number.isFinite(cost.cost)||!Number.isFinite(cost.sell)||Math.abs(rowTotal-cost.cost)>.02)
              cutFailures.push({category,name,cutCount:cut.length,badCut:badCut.map(x=>x.n),cost:cost.cost,sell:cost.sell,rowTotal});
            S.u=savedUnits;S.sel=savedSel;
          }
        }
      }finally{S.u=savedUnits;S.sel=savedSel}
      return {categories:CAT.length,templates:CAT.reduce((n,c)=>n+c[1].length,0),missing,invalid:rows,cutFailures};
    });
    if(fullCatalogAudit.missing.length||fullCatalogAudit.invalid.length||fullCatalogAudit.cutFailures.length)
      throw new Error('Full catalog geometry/cutting/cost audit failed: '+JSON.stringify(fullCatalogAudit));
    // Dimension stress sweep: every catalog design must keep valid 3D geometry and cut rows
    // across compact, standard and wide/tall real-world sizes, not only its default dimensions.
    const catalogDimensionSweep=await page.evaluate(()=>{
      const saved={units:S.u,sel:S.sel},failures=[];let cases=0,partsChecked=0,cutRowsChecked=0;
      const sizes=[{w:60,h:70,d:35},{w:122,h:200,d:58},{w:240,h:240,d:60}];
      try{
        for(const [name,definition] of Object.entries(TPL)){
          if(!definition||typeof definition!=='object')continue;
          for(const size of sizes){
            const u=nu(name,definition);
            u.w=size.w;u.h=size.h;u.d=size.d;
            if(u.ty==='corner')u.w2=Math.max(90,size.w+20);
            u.q=1;u.hw3dDims={};u.hw3dAdds=[];u.hwRemoved={};
            S.u=[u];S.sel=0;
            const model=window.hwGetDesignModel(u),rows=gen(u,0);
            const invalidParts=(model?.parts||[]).filter(p=>![p.x,p.y,p.z,p.width,p.height,p.depth].every(Number.isFinite)||p.width<=0||p.height<=0||p.depth<=0);
            const invalidRows=rows.filter(p=>![p.l,p.w,p.q].every(Number.isFinite)||p.l<=0||p.w<=0||p.q<=0||typeof p.grainAlongL!=='boolean');
            if(!model?.parts?.length||invalidParts.length||invalidRows.length)
              failures.push({template:name,size,partCount:model?.parts?.length||0,invalidParts:invalidParts.map(p=>p.id),invalidRows:invalidRows.map(p=>({name:p.n,l:p.l,w:p.w,q:p.q,grainAlongL:p.grainAlongL}))});
            partsChecked+=(model?.parts||[]).length;cutRowsChecked+=rows.length;cases++;
          }
        }
      }finally{S.u=saved.units;S.sel=saved.sel;sv();r()}
      return {cases,partsChecked,cutRowsChecked,failures};
    });
    if(catalogDimensionSweep.cases<540||catalogDimensionSweep.failures.length)
      throw new Error('Catalog dimension stress sweep failed: '+JSON.stringify(catalogDimensionSweep));
    console.log('CATALOG_DIMENSION_STRESS_AUDIT '+JSON.stringify(catalogDimensionSweep));
    // A real mixed-furniture project must calculate ten different units together,
    // preserve every unit's geometry/cut rows, and keep one consistent total cost.
    const tenUnitProjectAudit=await page.evaluate(()=>{
      const saved={units:S.u,sel:S.sel,strategy:S.cutStrategy,mode:S.cutMode};
      const names=['مكتب بدرجين','سرير 140 (راسية عالية)','دولاب 4 ضلف','جزامة (أحذية)','مكتبة بأدراج سفلية','كونسول بدرجين','بوفيه بأدراج','وحدة تلفزيون معلقة','كاونتر كاشير','نيش ضلف زجاج'];
      try{
        const missing=names.filter(name=>!Object.prototype.hasOwnProperty.call(TPL,name));
        if(missing.length)return {missing,units:0,failures:[]};
        S.u=names.map(name=>{const u=nu(name,TPL[name]);u.q=1;u.hw3dDims={};u.hw3dAdds=[];u.hwRemoved={};return u});
        S.sel=0;S.cutMode='auto';S.cutStrategy='grain';
        const failures=[],models=S.u.map((u,i)=>({name:u.n,parts:window.hwGetDesignModel(u)?.parts||[],cuts:gen(u,i)}));
        models.forEach(m=>{
          if(!m.parts.length)failures.push({name:m.name,error:'missing 3D parts'});
          if(!m.cuts.length||m.cuts.some(p=>![p.l,p.w,p.q].every(Number.isFinite)||p.l<=0||p.w<=0||p.q<=0))failures.push({name:m.name,error:'invalid cut rows'});
        });
        const result=calc(),verified=Object.entries(result.A).map(([id,plan])=>({material:id,boards:plan?.s?.length||0,unfit:plan?.un?.length||0,errors:plan?verify(plan):-1}));
        if(result.rows.length!==10||!Number.isFinite(result.cost)||result.cost<=0||!Number.isFinite(result.sell)||result.unfitCount!==0||result.rows.some(x=>!Number.isFinite(x.cost))||Math.abs(result.rows.reduce((sum,x)=>sum+x.cost,0)-result.cost)>.02)
          failures.push({error:'mixed project costing/cut totals mismatch',rows:result.rows.length,cost:result.cost,sell:result.sell,unfit:result.unfitCount,rowTotal:result.rows.reduce((sum,x)=>sum+x.cost,0)});
        if(verified.some(x=>x.unfit||x.errors))failures.push({error:'mixed project cut plan invalid',verified});
        return {units:S.u.length,uniqueNames:new Set(S.u.map(u=>u.n)).size,parts:models.reduce((n,m)=>n+m.parts.length,0),cutRows:models.reduce((n,m)=>n+m.cuts.length,0),boards:result.nS,cost:result.cost,sell:result.sell,unfit:result.unfitCount,verified,failures};
      }finally{S.u=saved.units;S.sel=saved.sel;S.cutStrategy=saved.strategy;S.cutMode=saved.mode;sv();r()}
    });
    if(tenUnitProjectAudit.units!==10||tenUnitProjectAudit.uniqueNames!==10||tenUnitProjectAudit.failures.length)
      throw new Error('Ten-unit mixed furniture project audit failed: '+JSON.stringify(tenUnitProjectAudit));
    console.log('TEN_UNIT_PROJECT_AUDIT '+JSON.stringify(tenUnitProjectAudit));
    // Audit every office/library catalog entry: all must resolve to a real template,
    // and desks/tables must use dedicated, furniture-appropriate geometry.
    const officeAudit=await page.evaluate(()=>{
      const office=CAT.find(c=>c[0]==='مكاتب')[1];
      const missing=office.filter(n=>!Object.prototype.hasOwnProperty.call(TPL,n));
      const deskNames=[...new Set([...office,...Object.keys(TPL).filter(n=>TPL[n].ty==='desk'||TPL[n].ty==='table')])];
      const desks=[];
      for(const name of deskNames){
        if(!TPL[name])continue;
        applyTpl(name);const u=U(),m=window.hwGetDesignModel(u);
        const ids=m.parts.map(p=>p.id);
        if(u.ty==='desk'&&u.drawers>0&&ids.includes('desk-pedestal-side'))throw new Error('Desk drawer pedestal contains a duplicate outer side panel: '+name);
        desks.push({name,type:u.ty,ids});
      }
      return {count:office.length,missing,desks};
    });
    if(officeAudit.missing.length)throw new Error('Office catalog entries without templates: '+officeAudit.missing.join(','));
    for(const name of ['مكتب موظف','مكتب مدير','مكتب بدرجين','مكتب بدون أدراج','مكتب أطفال','تسريحة بدون مراية']){
      const row=officeAudit.desks.find(x=>x.name===name);
      if(!row||row.type!=='desk'||!row.ids.includes('desk-top')||!row.ids.includes('desk-side-left')||!row.ids.includes('desk-side-right'))
        throw new Error('Desk template does not use correct desk construction: '+JSON.stringify(row));
    }
    for(const name of ['مكتب بأرجل','ترابيزة اجتماعات','ترابيزة كمبيوتر','كونسول مدخل']){
      const row=officeAudit.desks.find(x=>x.name===name);
      if(!row||row.type!=='table'||!row.ids.includes('table-top')||!row.ids.includes('table-leg-0')||!row.ids.includes('table-leg-3'))
        throw new Error('Table template does not use four-leg table geometry: '+JSON.stringify(row));
    }
    // Standard floor-unit side and back cut sizes must match the canonical 3D panel dimensions.
    const standardPanelAudit=await page.evaluate(()=>{
      const name='وحدة أرضية ضلفتين';S.u=[nu(name,{...TPL[name],w:90,h:82,d:58,pl:10,back:1,doors:2,drawers:1,dg:[]})];S.sel=0;
      const u=U(),model=window.hwGetDesignModel(u),rows=gen(u,S.sel),left=model.parts.find(p=>p.id==='left'),back=model.parts.find(p=>p.id==='back'),doors=model.parts.filter(p=>/^door\d+$/.test(p.id)),drawers=model.parts.filter(p=>/^drawer\d+$/.test(p.id));
      const side=rows.find(x=>x.n==='جنب'),backRow=rows.find(x=>x.n==='ظهر'||x.n==='ظهر (مقسوم لأجزاء)'),doorRow=rows.find(x=>x.n==='ضلفة'),drawerRow=rows.find(x=>x.n==='وش درج');
      return {bodyHeight:model.geometry.bodyH,side,sideExpected:left?[Math.max(left.height,left.depth),Math.min(left.height,left.depth)]:null,
        back,backRow,backExpected:back?[Math.max(back.width,back.height),Math.min(back.width,back.height)]:null,
        doorRow,doorCount:doors.length,doorExpected:doors[0]?[Math.max(doors[0].height,doors[0].width),Math.min(doors[0].height,doors[0].width)]:null,
        drawerRow,drawerCount:drawers.length,drawerExpected:drawers[0]?[Math.max(drawers[0].height-.3,drawers[0].width-.3),Math.min(drawers[0].height-.3,drawers[0].width-.3)]:null};
    });
    if(!standardPanelAudit.side||standardPanelAudit.side.q!==2||!standardPanelAudit.sideExpected||
      Math.abs(standardPanelAudit.side.l-standardPanelAudit.sideExpected[0])>.01||Math.abs(standardPanelAudit.side.w-standardPanelAudit.sideExpected[1])>.01)
      throw new Error('Floor-unit side cut dimensions do not match 3D panels after plinth subtraction: '+JSON.stringify(standardPanelAudit));
    if(!standardPanelAudit.backRow||!standardPanelAudit.backExpected||
      Math.abs(standardPanelAudit.backRow.l-standardPanelAudit.backExpected[0])>.01||Math.abs(standardPanelAudit.backRow.w-standardPanelAudit.backExpected[1])>.01)
      throw new Error('Standard back panel cut dimensions do not match the 3D panel: '+JSON.stringify(standardPanelAudit));
    if(standardPanelAudit.doorCount!==2||!standardPanelAudit.doorRow||!standardPanelAudit.doorExpected||
      Math.abs(standardPanelAudit.doorRow.l-standardPanelAudit.doorExpected[0])>.01||Math.abs(standardPanelAudit.doorRow.w-standardPanelAudit.doorExpected[1])>.01)
      throw new Error('Standard door cut dimensions do not match the 3D door leaves: '+JSON.stringify(standardPanelAudit));
    if(standardPanelAudit.drawerCount!==1||!standardPanelAudit.drawerRow||!standardPanelAudit.drawerExpected||
      Math.abs(standardPanelAudit.drawerRow.l-standardPanelAudit.drawerExpected[0])>.01||Math.abs(standardPanelAudit.drawerRow.w-standardPanelAudit.drawerExpected[1])>.01)
      throw new Error('Standard drawer-front cut dimensions do not match the 3D drawer face: '+JSON.stringify(standardPanelAudit));
    // L-shaped kitchen corner must have a true two-arm footprint in the canonical 3D model.
    const cornerAudit=await page.evaluate(()=>{
      applyTpl('وحدة ركنية أرضية');const u=U();u.w=100;u.w2=120;u.d=58;u.h=82;u.pl=10;u.doors=2;u.shelves=1;u.back=1;u.hw3dDims={'corner-top-a':{width:72,depth:45},'corner-door-b':{depth:48}};sv();r();
      u.back=1;
      const model=window.hwGetDesignModel(u),rows=gen(u,S.sel);
      const plane=p=>{
        if(/^corner-(side|end)-/.test(p.id))return [p.h,p.d];
        if(/^corner-(top|base|shelf)-/.test(p.id))return [p.w,p.d];
        if(p.id==='corner-back-a')return [p.w,p.h];
        if(p.id==='corner-back-b')return [p.h,p.d];
        if(p.id==='corner-door-a')return [p.h,p.w];
        if(p.id==='corner-door-b')return [p.h,p.d];
        if(p.id==='corner-plinth-a')return [p.w,p.h];
        if(p.id==='corner-plinth-b')return [p.d,p.h];
        return null;
      };
      const mismatches=model.parts.map(p=>{
        const row=rows.find(x=>x.hwPartId===p.id),dims=plane(p);
        if(!dims)return {id:p.id,reason:'unmapped 3D part'};
        if(!row)return {id:p.id,reason:'missing cut row'};
        const expected=[Math.max(...dims),Math.min(...dims)].sort((a,b)=>b-a);
        return Math.abs(row.l-expected[0])>.01||Math.abs(row.w-expected[1])>.01
          ?{id:p.id,expected,actual:[row.l,row.w]}:null;
      }).filter(Boolean);
      const orphanRows=rows.filter(x=>x.hwPartId&&!model.parts.some(p=>p.id===x.hwPartId)).map(x=>x.hwPartId);
      const secondArmTopBase=['corner-top-b','corner-base-b'].map(id=>{const part=model.parts.find(p=>p.id===id),row=rows.find(x=>x.hwPartId===id);return {id,expectedWidth:u.d-model.geometry.t,modelWidth:part?.width??null,cutWidth:row?.w??null,modelDepth:part?.depth??null,cutLength:row?.l??null}});
      const dimensionSweep=[];
      for(const dims of [{w:90,w2:120,d:58},{w:120,w2:90,d:55},{w:160,w2:140,d:60},{w:80,w2:150,d:45}]){
        u.w=dims.w;u.w2=dims.w2;u.d=dims.d;
        const m=window.hwGetDesignModel(u),cut=gen(u,S.sel);
        for(const id of ['corner-top-b','corner-base-b']){
          const part=m.parts.find(p=>p.id===id),row=cut.find(x=>x.hwPartId===id),expectedWidth=dims.d-m.geometry.t,expectedDepth=dims.w2-dims.d-m.geometry.t,expectedCut=[Math.max(expectedWidth,expectedDepth),Math.min(expectedWidth,expectedDepth)];
          dimensionSweep.push({dims,id,expectedWidth,expectedCut,modelWidth:part?.width??null,modelDepth:part?.depth??null,cut:[row?.l??null,row?.w??null],pass:!!part&&!!row&&Math.abs(part.width-expectedWidth)<.01&&Math.abs(part.depth-expectedDepth)<.01&&Math.abs(row.l-expectedCut[0])<.01&&Math.abs(row.w-expectedCut[1])<.01});
        }
      }
      u.w=100;u.w2=120;u.d=58;
      return {type:u.ty,ids:model.parts.map(p=>p.id),bounds:model.geometry,cutRows:rows.length,mismatches,orphanRows,secondArmTopBase,dimensionSweep};
    });
    if(cornerAudit.type!=='corner'||!cornerAudit.ids.includes('corner-side-a')||!cornerAudit.ids.includes('corner-side-b')||!cornerAudit.ids.includes('corner-door-a')||!cornerAudit.ids.includes('corner-door-b'))
      throw new Error('L-corner kitchen did not render both arms and both front panels: '+JSON.stringify({type:cornerAudit.type,ids:cornerAudit.ids}));
    if(Number(cornerAudit.bounds.D)<=58)throw new Error('L-corner second arm length was not represented in the 3D footprint: '+JSON.stringify(cornerAudit.bounds));
    if(cornerAudit.dimensionSweep.some(x=>!x.pass))throw new Error('L-corner arm-depth dimensional sweep failed: '+JSON.stringify(cornerAudit.dimensionSweep));
    if(cornerAudit.secondArmTopBase.some(x=>Math.abs(x.modelWidth-x.expectedWidth)>.01||Math.abs(x.cutWidth-x.expectedWidth)>.01))
      throw new Error('L-corner second-arm top/base must follow the actual arm depth, not the first-arm length: '+JSON.stringify(cornerAudit.secondArmTopBase));
    if(cornerAudit.mismatches.length||cornerAudit.orphanRows.length)
      throw new Error('L-corner 3D parts and cut-list dimensions diverged: '+JSON.stringify({mismatches:cornerAudit.mismatches,orphanRows:cornerAudit.orphanRows}));

    await page.locator('[data-hw-parts-toggle]').evaluate(el=>el.click());
    let removedParts=0;
    while(await page.locator('.hw3d-real-parts button[data-hw-pick]').count()){
      if(++removedParts>40) throw new Error('Unexpectedly large parts list while testing empty-unit recovery');
      await page.locator('.hw3d-real-parts button[data-hw-pick]').first().evaluate(el=>el.click());
      await page.locator('[data-hw-delete]').evaluate(el=>el.click());
    }
    if(!(await page.locator('.hw3d-real-stage svg text').filter({hasText:'لا توجد أجزاء'}).count())) throw new Error('Empty-unit 3D fallback did not render after deleting all parts');
    await page.locator('[data-hw-restore]').evaluate(el=>el.click());
    if(!(await page.locator('#pv .hw3d-real-stage [data-hw-part]').count())) throw new Error('Restore parts did not recover the 3D model');
    // Project archive must be reachable, render asynchronously, save, autosave, duplicate and reopen.
    await page.locator('#nv button').filter({hasText:'الأرشيف'}).evaluate(el=>el.click());
    await page.waitForFunction(()=>document.querySelector('#m')?.innerText.includes('الأرشيف'),null,{timeout:10000});
    const archiveEntry=await page.evaluate(async()=>{
      const input=document.querySelector('#hwArchiveName');if(!input)throw new Error('Archive project-name field missing');
      input.value='اختبار أرشيف شامل';input.dispatchEvent(new Event('input',{bubbles:true}));
      S.u=[nu('وحدة أرشيف اختبار',{...TPL['وحدة أرضية ضلفتين'],w:88})];S.sel=0;S.cl='عميل اختبار الأرشيف';S.clPhone='01000000000';sv();
      await hwArchiveSave(true);
      const all=await hwArchiveAll(),p=all.find(x=>x.name==='اختبار أرشيف شامل');
      if(!p)throw new Error('Saved project is missing from IndexedDB/fallback archive');
      return {id:p.id,units:p.state.u.length,width:p.state.u[0].w,customer:p.customer,boards:p.summary.boards};
    });
    if(archiveEntry.units!==1||archiveEntry.width!==88||archiveEntry.customer!=='عميل اختبار الأرشيف')
      throw new Error('Archive save did not capture project data and customer: '+JSON.stringify(archiveEntry));
    await page.evaluate(()=>{S.u[0].w=101;sv()});
    await page.waitForTimeout(1300);
    const archiveAuto=await page.evaluate(async id=>{const p=(await hwArchiveAll()).find(x=>x.id===id);return p?.state?.u?.[0]?.w},archiveEntry.id);
    if(archiveAuto!==101)throw new Error('Archive autosave did not persist a later design edit: '+archiveAuto);
    const archiveUi=page.locator('.hw-archive-item').filter({hasText:'اختبار أرشيف شامل'});
    await archiveUi.locator('button').filter({hasText:'نسخة جديدة'}).click();
    await page.waitForFunction(async()=> (await hwArchiveAll()).some(x=>x.name==='اختبار أرشيف شامل - نسخة'),null,{timeout:10000});
    await page.evaluate(async id=>{await hwArchiveOpen(id)},archiveEntry.id);
    const archiveReopen=await page.evaluate(()=>({name:S.projectName,width:S.u[0]?.w,customer:S.cl,phone:S.clPhone,current:S._archiveId}));
    if(archiveReopen.name!=='اختبار أرشيف شامل'||archiveReopen.width!==101||archiveReopen.customer!=='عميل اختبار الأرشيف'||archiveReopen.current!==archiveEntry.id)
      throw new Error('Opening an archived project did not restore its latest edited state: '+JSON.stringify(archiveReopen));
    const archiveMigration=await page.evaluate(async()=>{
      const id='legacy-archive-migration-test',state=JSON.parse(JSON.stringify(S)),legacy={id,name:'مشروع أرشيف قديم',customer:'عميل قديم',phone:'',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),state,summary:{boards:0}};
      localStorage.setItem('hw_project_archive_v1',JSON.stringify([legacy]));
      const all=await hwArchiveAll();
      return {found:all.some(x=>x.id===id),fallback:localStorage.getItem('hw_project_archive_v1'),db:(await new Promise((resolve,reject)=>{const q=indexedDB.open('HammidiStudioLocalArchive',1);q.onsuccess=()=>{const tx=q.result.transaction('projects','readonly'),g=tx.objectStore('projects').get(id);g.onsuccess=()=>resolve(!!g.result);g.onerror=()=>reject(g.error)};q.onerror=()=>reject(q.error)}))};
    });
    if(!archiveMigration.found||!archiveMigration.db||archiveMigration.fallback!==null)
      throw new Error('Legacy localStorage archive was not safely migrated to IndexedDB: '+JSON.stringify(archiveMigration));
    // Property-style cutting checks over varied sizes: every input piece is either placed once or explicitly unfit.
    const cuttingPropertyAudit=await page.evaluate(()=>{
      const saved={mode:S.cutMode,strategy:S.cutStrategy,mat:S.cutMat,manual:S.cutManual,calculated:S.cutCalculated,output:S.cutOutput,trim:S.p.trim,kerf:S.p.kerf};
      const failures=[];let cases=0;
      try{
        S.cutMode='manual';S.cutMat=S.mats.find(x=>x.k==='b')?.id;S.p.trim=0;S.p.kerf=.3;
        S.cutStrategy='grain';S.cutManual=[{width:80,height:30,qty:1}];const manualProbe=cutBuildResults()[0]?.result.s.flatMap(sh=>sh.pl)[0];if(!manualProbe||manualProbe.p.grainAlongL!==true)failures.push({error:'manual grain direction must default along the longest piece dimension'});
        for(const strategy of ['waste','grain'])for(let batch=0;batch<50;batch++){
          S.cutStrategy=strategy;
          const rows=Array.from({length:1+(batch%7)},(_,i)=>({width:12+((batch*17+i*23)%96),height:10+((batch*31+i*19)%72),qty:1+((batch+i)%3),grainAxis:(i+batch)%2?'height':'width'}));
          S.cutManual=rows;
          const expected=rows.reduce((n,x)=>n+x.qty,0),groups=cutBuildResults(),g=groups[0],placed=g?.result.s.flatMap(sh=>sh.pl)||[],unfit=g?.result.un||[];
          if(!g){failures.push({strategy,batch,error:'missing material group'});continue}
          if(placed.length+unfit.length!==expected)failures.push({strategy,batch,error:'piece count mismatch',expected,placed:placed.length,unfit:unfit.length});
          const verified=verify(g.result);if(verified)failures.push({strategy,batch,error:'final verifier errors',verified});
          const {UL,UW}=g.result;
          for(let si=0;si<g.result.s.length;si++){
            const sh=g.result.s[si],a=sh.pl;
            for(let i=0;i<a.length;i++){
              const x=a[i];
              if(x.x<-.001||x.y<-.001||x.x+x.w>UL+.001||x.y+x.h>UW+.001)failures.push({strategy,batch,error:'out of board'});
              for(let j=i+1;j<a.length;j++){
                const y=a[j],gapX=Math.max(y.x-(x.x+x.w),x.x-(y.x+y.w)),gapY=Math.max(y.y-(x.y+x.h),x.y-(y.y+y.h));
                if(gapX<-.001&&gapY<-.001)failures.push({strategy,batch,error:'overlap'});
                if(gapX>=-.001&&gapY<-.001&&gapX<.299)failures.push({strategy,batch,error:'kerf clearance'});if(gapY>=-.001&&gapX<-.001&&gapY<.299)failures.push({strategy,batch,error:'kerf clearance'});if(gapX>=-.001&&gapY>=-.001&&gapX<.299&&gapY<.299)failures.push({strategy,batch,error:'diagonal kerf clearance'});
              }
            }
          }
          if(strategy==='grain'&&placed.some(x=>Math.abs(x.w-(x.p.grainAlongL===false?x.p.w:x.p.l))>.001||Math.abs(x.h-(x.p.grainAlongL===false?x.p.l:x.p.w))>.001))failures.push({strategy,batch,error:'piece grain axis not parallel to board grain'});
          cases++;
        }
      }finally{S.cutMode=saved.mode;S.cutStrategy=saved.strategy;S.cutMat=saved.mat;S.cutManual=saved.manual;S.cutCalculated=saved.calculated;S.cutOutput=saved.output;S.p.trim=saved.trim;S.p.kerf=saved.kerf}
      return {cases,failures};
    });
    if(cuttingPropertyAudit.cases!==100||cuttingPropertyAudit.failures.length)
      throw new Error('Cutting property tests failed: '+JSON.stringify(cuttingPropertyAudit));
    // Full catalog grain-locked manufacturing audit: no piece may be rotated against its declared grain axis.
    const catalogGrainAudit=await page.evaluate(()=>{
      const failures=[];let templates=0,pieces=0,placed=0,unfit=0,materialGroups=0;
      for(const [name,definition] of Object.entries(TPL)){
        const unit=nu(name,definition);
        const generated=gen(unit,0),byMaterial=new Map();
        generated.forEach((part,partIndex)=>{
          const count=Math.max(0,Math.floor(Number(part.q)||0));
          for(let copy=0;copy<count;copy++){
            const item={...part,q:1,cutId:'grain-'+templates+'-'+partIndex+'-'+copy};
            if(!byMaterial.has(item.mid))byMaterial.set(item.mid,[]);
            byMaterial.get(item.mid).push(item);pieces++;
          }
        });
        for(const [materialId,items] of byMaterial){
          materialGroups++;
          const material=MT(Number(materialId));
          if(!material){failures.push({template:name,error:'missing material',materialId});continue}
          const candidates=opt(items,material,false),plan=Array.isArray(candidates)?candidates[0]:null;
          if(!plan){failures.push({template:name,error:'optimizer returned no grain-locked plan',material:material.n});continue}
          const placedItems=plan.s.flatMap(sheet=>sheet.pl),unfitItems=plan.un||[];
          placed+=placedItems.length;unfit+=unfitItems.length;
          if(placedItems.length+unfitItems.length!==items.length)
            failures.push({template:name,error:'piece count mismatch',expected:items.length,placed:placedItems.length,unfit:unfitItems.length});
          const ids=[...placedItems,...unfitItems].map(item=>item.p?.cutId||item.cutId);
          const expected=new Set(items.map(item=>item.cutId)),actual=new Set(ids);
          if(actual.size!==expected.size||[...expected].some(id=>!actual.has(id)))
            failures.push({template:name,error:'piece identity mismatch'});
          const errors=verify(plan);
          if(errors)failures.push({template:name,error:'grain/geometry/kerf verification',count:errors,material:material.n});
          for(const item of placedItems){
            const p=item.p,expectedW=p.grainAlongL===false?p.w:p.l,expectedH=p.grainAlongL===false?p.l:p.w;
            if(Math.abs(item.w-expectedW)>.001||Math.abs(item.h-expectedH)>.001)
              failures.push({template:name,error:'grain axis rotated',piece:p.n,expected:[expectedW,expectedH],actual:[item.w,item.h]});
          }
        }
        templates++;
      }
      return {templates,pieces,placed,unfit,materialGroups,failures};
    });
    if(catalogGrainAudit.templates<180||catalogGrainAudit.pieces<1000||catalogGrainAudit.failures.length)
      throw new Error('Full catalog grain-locked audit failed: '+JSON.stringify(catalogGrainAudit));
    console.log('FULL_CATALOG_GRAIN_AUDIT '+JSON.stringify(catalogGrainAudit));
    // Negative numeric inputs must never create negative costs, dimensions or quantities.
    const negativeInputAudit=await page.evaluate(()=>{
      const saved=JSON.parse(JSON.stringify(S)),pricebook=localStorage.getItem('hw_device_pricebook_v1');
      try{
        S.u=[nu('اختبار منع القيم السالبة',{...TPL['وحدة أرضية ضلفتين']})];S.sel=0;
        const mat=S.mats.find(x=>x.k==='b'),acc=S.acc.find(x=>x.rule==='m')||S.acc[0];
        setM(mat.id,'price',-123);setM(mat.id,'L',-244);
        setA(acc.id,'price',-35);setAo(acc.id,-4);
        upd('q',-2);setP('cut',-50);
        return {materialPrice:mat.price,boardLength:mat.L,accessoryPrice:acc.price,manualAccessoryQty:U().ao?.[acc.id],unitQty:U().q,cutPrice:S.p.cut};
      }finally{
        S=saved;
        if(pricebook===null)localStorage.removeItem('hw_device_pricebook_v1');else localStorage.setItem('hw_device_pricebook_v1',pricebook);
        sv();r();
      }
    });
    if(Object.values(negativeInputAudit).some(x=>typeof x==='number'&&x<0))
      throw new Error('Negative numeric input was not safely rejected: '+JSON.stringify(negativeInputAudit));
    // Count fields must be integers; unit and board dimensions must remain positive.
    const integerAndPositiveAudit=await page.evaluate(()=>{
      const saved=JSON.parse(JSON.stringify(S)),pricebook=localStorage.getItem('hw_device_pricebook_v1');
      try{
        S.u=[nu('اختبار الأعداد والمقاسات',{...TPL['وحدة أرضية ضلفتين']})];S.sel=0;
        const mat=S.mats.find(x=>x.k==='b'),acc=S.acc.find(x=>x.rule==='m')||S.acc[0];
        upd('q',2.8);upd('doors',1.7);upd('drawers',1.2);upd('shelves',3.9);setAo(acc.id,2.7);
        upd('w',0);upd('h',-5);upd('d',0);
        setM(mat.id,'L',0);setM(mat.id,'W',-122);setM(mat.id,'t',0);
        gen(U(),S.sel);const model=window.hwGetDesignModel(U());return {unitQty:U().q,doors:U().doors,drawers:U().drawers,shelves:U().shelves,accessoryQty:U().ao?.[acc.id],width:U().w,height:U().h,depth:U().d,modelWidth:model.dimensions.width,modelHeight:model.dimensions.height,modelDepth:model.dimensions.depth,boardLength:mat.L,boardWidth:mat.W,thickness:mat.t};
      }finally{
        S=saved;
        if(pricebook===null)localStorage.removeItem('hw_device_pricebook_v1');else localStorage.setItem('hw_device_pricebook_v1',pricebook);
        sv();r();
      }
    });
    if(integerAndPositiveAudit.unitQty!==2||integerAndPositiveAudit.doors!==1||integerAndPositiveAudit.drawers!==1||integerAndPositiveAudit.shelves!==3||integerAndPositiveAudit.accessoryQty!==2)
      throw new Error('Fractional piece/accessory counts were not normalized to whole units: '+JSON.stringify(integerAndPositiveAudit));
    if([integerAndPositiveAudit.width,integerAndPositiveAudit.height,integerAndPositiveAudit.depth,integerAndPositiveAudit.boardLength,integerAndPositiveAudit.boardWidth,integerAndPositiveAudit.thickness].some(x=>!(x>0))||integerAndPositiveAudit.width!==10||integerAndPositiveAudit.height!==10||integerAndPositiveAudit.depth!==10||integerAndPositiveAudit.modelWidth!==10||integerAndPositiveAudit.modelHeight!==10||integerAndPositiveAudit.modelDepth!==10)
      throw new Error('Zero/negative geometry reached the design or board model: '+JSON.stringify(integerAndPositiveAudit));
    // Corrupt legacy board dimensions/thickness must be surfaced instead of silently trusted.
    const materialGeometryAudit=await page.evaluate(()=>{
      const saved=JSON.parse(JSON.stringify(S));
      try{
        S.u=[nu('اختبار خامة غير صالحة',{...TPL['وحدة أرضية ضلفتين']})];S.sel=0;
        const mat=S.mats.find(x=>x.k==='b');mat.t=0;
        const warnings=calc().warn||[];
        return {warning: warnings.some(x=>x.includes('مقاسات أو سمك لوح')&&x.includes(mat.n)),thickness:mat.t};
      }finally{S=saved;sv();r()}
    });
    if(!materialGeometryAudit.warning)throw new Error('Invalid legacy board thickness was not surfaced as a calculation warning: '+JSON.stringify(materialGeometryAudit));
    // Legacy saved projects and direct AI actions must obey the same integer-count rules.
    const legacyStateNormalizationAudit=await page.evaluate(()=>{
      const saved=JSON.parse(JSON.stringify(S));
      try{
        S.u=[nu('اختبار بيانات قديمة',{...TPL['وحدة أرضية ضلفتين']})];S.sel=0;
        const u=U(),acc=S.acc.find(x=>x.rule==='m')||S.acc[0];u.q=2.8;u.doors=1.7;u.drawers=1.2;u.shelves=3.9;u.ao={[acc.id]:2.7};
        gen(u,S.sel);const accessory=accL(u).find(x=>x.a.id===acc.id);
        const missing=nu('اختبار حقول ناقصة',{...TPL['وحدة أرضية ضلفتين']});['q','doors','drawers','shelves','divs','sl','mr'].forEach(k=>delete missing[k]);gen(missing,0);return {unitQty:u.q,doors:u.doors,drawers:u.drawers,shelves:u.shelves,accessoryQty:accessory?.q,finiteCost:Number.isFinite(calc().cost),missingQty:missing.q,missingCounts:[missing.doors,missing.drawers,missing.shelves,missing.divs,missing.sl,missing.mr]};
      }finally{S=saved;sv();r()}
    });
    if(legacyStateNormalizationAudit.unitQty!==2||legacyStateNormalizationAudit.doors!==1||legacyStateNormalizationAudit.drawers!==1||legacyStateNormalizationAudit.shelves!==3||legacyStateNormalizationAudit.accessoryQty!==2||!legacyStateNormalizationAudit.finiteCost||legacyStateNormalizationAudit.missingQty!==1||legacyStateNormalizationAudit.missingCounts.some(x=>x!==0))
      throw new Error('Legacy or AI-supplied fractional counts were not normalized before calculation: '+JSON.stringify(legacyStateNormalizationAudit));
    // Independently recompute a controlled project's full cost from source quantities.
    const costReferenceAudit=await page.evaluate(()=>{
      const saved=JSON.parse(JSON.stringify(S)),pricebook=localStorage.getItem('hw_device_pricebook_v1');
      try{
        S.u=[nu('اختبار مرجعي للتكلفة',{...TPL['وحدة أرضية ضلفتين']})];S.sel=0;S.plan=0;S.cutStrategy='waste';
        const u=U(),body=S.mats.find(x=>x.k==='b'),back=S.mats.find(x=>x.k==='k');
        u.w=90;u.h=80;u.d=58;u.q=2;u.doors=2;u.drawers=1;u.shelves=2;u.back=1;u.bm=body.id;u.km=back.id;u.acc=0;
        S.mats.forEach(m=>{if(m.k==='b')m.price=1450;if(m.k==='k')m.price=500});
        S.acc.forEach(a=>a.price=0);
        const handle=S.acc.find(a=>a.rule==='g'),hinge=S.acc.find(a=>a.rule==='h'),slide=S.acc.find(a=>a.rule==='s');
        if(handle)handle.price=12;if(hinge)hinge.price=3;if(slide)slide.price=15;
        S.p={...DEF,cut:45,edge:17,asm:590,drw:1.5,mg:20,fin:0,trim:0,kerf:.3};
        const actual=calc(),parts=S.u.flatMap((x,i)=>gen(x,i));
        const boardCost=actual.mats.reduce((sum,x)=>sum+x.n*x.mt.price,0);
        const cuttingCost=actual.nS*S.p.cut;
        const edgeCost=parts.reduce((sum,x)=>sum+x.E*x.q,0)/100*S.p.edge;
        const assemblyCost=S.u.reduce((sum,x)=>sum+x.w*x.h/1e4*x.q*(x.ty==='door'?(+S.p.dl||0):S.p.asm)*(x.drawers>0?S.p.drw:1),0);
        const accessoryCost=S.u.reduce((sum,x)=>sum+(accL(x).reduce((z,a)=>z+a.t,0)+(+x.acc||0))*x.q,0);
        const finishCost=parts.reduce((sum,x)=>sum+(MT(x.mid).pt?x.l*x.w*x.q:0),0)*2/1e4*S.p.fin;
        const extraCost=S.u.reduce((sum,x,i)=>sum+extra(x,i).t,0);
        const expected=boardCost+cuttingCost+edgeCost+assemblyCost+accessoryCost+finishCost+extraCost;
        return {actual:actual.cost,expected,selling:actual.sell,expectedSelling:expected*(1+S.p.mg/100),boardCost,cuttingCost,edgeCost,assemblyCost,accessoryCost,finishCost,extraCost,rowTotal:actual.rows.reduce((sum,x)=>sum+x.cost,0)};
      }finally{
        S=saved;
        if(pricebook===null)localStorage.removeItem('hw_device_pricebook_v1');else localStorage.setItem('hw_device_pricebook_v1',pricebook);
        sv();r();
      }
    });
    if(Math.abs(costReferenceAudit.actual-costReferenceAudit.expected)>.02||Math.abs(costReferenceAudit.selling-costReferenceAudit.expectedSelling)>.02||Math.abs(costReferenceAudit.rowTotal-costReferenceAudit.expected)>.02)
      throw new Error('Project price calculation does not match the independent reference formula: '+JSON.stringify(costReferenceAudit));
    // Desktop and tablet smoke coverage complements the mobile touch regression run.
    const desktopPage=await browser.newPage({viewport:{width:1440,height:900}});
    const desktopErrors=[];
    desktopPage.on('pageerror',e=>desktopErrors.push(e.message));
    desktopPage.on('console',m=>{if(m.type()==='error')desktopErrors.push(m.text())});
    await desktopPage.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle',timeout:60000});
    await desktopPage.waitForFunction(()=>!!document.querySelector('#m')?.innerHTML.trim(),null,{timeout:15000});
    // The first-page startup audit already verifies the splash lifecycle. Reveal the independently opened
    // desktop test page after its app markup has rendered so the responsive checks measure the real layout.
    await desktopPage.evaluate(()=>document.body.classList.add('hw-app-ready'));
    await desktopPage.waitForSelector('#m',{timeout:15000});
    await desktopPage.evaluate(()=>{S.u=[nu('وحدة أرضية ضلفتين',TPL['وحدة أرضية ضلفتين'])];S.sel=0;S.room=S.room||{};S.room.view=true;sv();r()});
    await desktopPage.locator('#nv button').evaluateAll(els=>{const el=els.find(x=>x.textContent.trim()==='التصميم');if(!el)throw new Error('Design tab missing from desktop test');el.click()});
    await desktopPage.waitForSelector('#pv .hw3d-real-stage [data-room-scene]',{state:'visible',timeout:15000});
    await desktopPage.waitForFunction(()=>{const scene=document.querySelector('#pv .hw3d-real-stage [data-room-scene]');return !!scene&&scene.getBoundingClientRect().width>300&&scene.getBoundingClientRect().height>300},{timeout:15000});
    const responsiveAudits=[];
    for(const viewport of [{width:768,height:1024},{width:1440,height:900}]){
      await desktopPage.setViewportSize(viewport);await desktopPage.waitForTimeout(120);
      const audit=await desktopPage.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,mainWidth:document.querySelector('main')?.getBoundingClientRect().width||0,tabs:document.querySelectorAll('#nv button').length}));
      responsiveAudits.push(audit);
      if(audit.documentWidth>viewport.width+2||audit.bodyWidth>viewport.width+2||!audit.tabs||!audit.mainWidth)
        throw new Error('Tablet/desktop layout overflow or missing app controls: '+JSON.stringify({viewport,audit}));
    }
    if(desktopErrors.length)throw new Error('Desktop browser errors: '+desktopErrors.join(' | '));
    await desktopPage.close();
    // Audit every built-in template: all generated pieces must declare and preserve their intended grain axis.
    const allTemplateGrainAudit=await page.evaluate(()=>{
      const failures=[],summary=[],unfitDetails=[];let templateCount=0,pieceCount=0,unfitCount=0;
      for(const [name,template] of Object.entries(TPL)){
        if(!template||typeof template!=='object')continue;
        const u=nu(name,template),parts=gen(u,0),groups={};let templateUnfit=0;templateCount++;
        parts.forEach((part,pi)=>{if(typeof part.grainAlongL!=='boolean')failures.push({template:name,part:part.n,error:'missing grain axis'});const id=part.mid;if(!groups[id])groups[id]=[];for(let q=0;q<Math.max(0,Math.floor(+part.q||0));q++)groups[id].push({...part,q:1,cutId:name+'-'+pi+'-'+q})});
        for(const [id,items] of Object.entries(groups)){
          pieceCount+=items.length;const choices=opt(items,MT(+id),false),result=choices?.[0];
          if(!result){failures.push({template:name,material:id,error:'optimizer returned no plan'});continue}
          const model=window.hwGetDesignModel?.(u),backModel=model?.parts?.find(part=>part.id==='back');
          if(backModel&&(!u.ty||u.ty==='free')){
            const backRows=parts.filter(part=>part.n==='ظهر'||part.n==='ظهر (مقسوم لأجزاء)');
            const expectedArea=backModel.width*backModel.height*Math.max(1,+u.q||1);
            const actualArea=backRows.reduce((sum,part)=>sum+part.l*part.w*part.q,0);
            if(Math.abs(actualArea-expectedArea)>1e-4)failures.push({template:name,material:id,error:'back-panel cut area mismatch',expectedArea,actualArea});
          }
          const unfitBack=result.un.filter(part=>part.n==='ظهر'||part.n==='ظهر (مقسوم لأجزاء)');
          if(unfitBack.length)failures.push({template:name,material:id,error:'split back-panel parts still unfit',parts:unfitBack.map(part=>({length:part.l,width:part.w,grainAlongL:part.grainAlongL}))});
          const errors=verify(result);unfitCount+=result.un.length;templateUnfit+=result.un.length;
          if(result.un.length){const board=MT(+id),backBoard=MT(u.km,'k'),backA=Math.max(Math.max(10,+u.h-Math.max(0,+u.pl||0)),+u.w-2*MT(u.bm,'b').t/10),backB=Math.min(Math.max(10,+u.h-Math.max(0,+u.pl||0)),+u.w-2*MT(u.bm,'b').t/10),backUL=backBoard.L-2*S.p.trim,backUW=backBoard.W-2*S.p.trim;let splitA=backA,splitB=backB,splitCount=1;if(splitB>backUW){splitCount=Math.ceil(splitB/backUW);splitB=splitB/splitCount}if(splitA>backUL){const k=Math.ceil(splitA/backUL);splitA=splitA/k;splitCount*=k}unfitDetails.push({template:name,material:id,boardLength:board.L-2*S.p.trim,boardWidth:board.W-2*S.p.trim,unit:{w:u.w,h:u.h,back:u.back,km:u.km},backBoard:{id:backBoard.id,L:backBoard.L,W:backBoard.W,trim:S.p.trim},backSplit:{A:backA,B:backB,splitA,splitB,splitCount},parts:result.un.map(p=>({name:p.n,length:p.l,width:p.w,grainAlongL:p.grainAlongL,thickness:p.th}))});}
          if(errors)failures.push({template:name,material:id,error:'final grain/geometry verifier',errors});
          if(result.s.reduce((n,sh)=>n+sh.pl.length,0)+result.un.length!==items.length)failures.push({template:name,material:id,error:'piece count mismatch'});
        }
        summary.push({name,parts:parts.length,unfit:templateUnfit});
      }
      return {templateCount,pieceCount,unfitCount,failures,summary,unfitDetails};
    });
    const impossibleUnfit=allTemplateGrainAudit.unfitDetails.flatMap(group=>group.parts.filter(part=>{
      const requiredLength=part.grainAlongL===false?part.width:part.length;
      const requiredWidth=part.grainAlongL===false?part.length:part.width;
      return requiredLength<=group.boardLength+1e-6&&requiredWidth<=group.boardWidth+1e-6;
    }).map(part=>({template:group.template,material:group.material,part:part.name,requiredLength:part.grainAlongL===false?part.width:part.length,requiredWidth:part.grainAlongL===false?part.length:part.width,boardLength:group.boardLength,boardWidth:group.boardWidth})));
    if(impossibleUnfit.length)throw new Error('Optimizer left grain-compatible parts unplaced: '+JSON.stringify(impossibleUnfit));
    const visibleDoorLeafAudit=await page.evaluate(()=>{
      const oldShowDoors=showDoors,oldSavedShowDoors=S.hwShowDoors;showDoors=true;S.hwShowDoors=true;
      try{
        const cases=[],names=['دولاب 3 ضلف',...Object.entries(TPL).filter(([,t])=>t?.sd).map(([name])=>name)];
        for(const name of [...new Set(names)]){
          const template=TPL[name];if(!template)continue;
          const u=nu(name,template),model=window.hwGetDesignModel(u,{includeDoors:true});
          const expected=model.parts.filter(p=>p.kind==='door'||p.kind==='glass'||/^door\\d+$/.test(p.id)||/^sliding\\d+$/.test(p.id)).length;
          const svg=String(window.hwUnifiedThumbnailRenderer?.(u)||'');
          const visible=(svg.match(/data-hw-door-leaf=/g)||[]).length;
          cases.push({name,expected,visible});
        }
        return {cases,failures:cases.filter(x=>x.expected>0&&x.visible!==x.expected)};
      }finally{showDoors=oldShowDoors;S.hwShowDoors=oldSavedShowDoors}
    });
    if(!visibleDoorLeafAudit.cases.length||visibleDoorLeafAudit.failures.length)
      throw new Error('Unit preview must visibly render every modeled hinged/glass/sliding door leaf when doors are enabled: '+JSON.stringify(visibleDoorLeafAudit));
    console.log('VISIBLE_UNIT_DOOR_LEAF_AUDIT '+JSON.stringify(visibleDoorLeafAudit));
    const slidingDoorAudit=await page.evaluate(()=>{
      const cases=[],failures=[],oldShowDoors=showDoors,oldSavedShowDoors=S.hwShowDoors;showDoors=false;S.hwShowDoors=false;
      for(const [name,template] of Object.entries(TPL).filter(([,t])=>t?.sd)){
        const u=nu(name,template),expected=Math.max(0,Math.round(+u.doors||0)),model=window.hwGetDesignModel(u,{includeDoors:true});
        const leaves=model.parts.filter(p=>/^sliding\d+$/.test(p.id)),previewLeaves=window.hwGetDesignModel(u).parts.filter(p=>/^sliding\d+$/.test(p.id)).length,material=MT(+u.fm||u.bm,'b');
        const cutCount=gen(u,0).filter(p=>p.n==='ضلفة سحاب').reduce((n,p)=>n+(+p.q||0),0);
        const hiddenDims=rmPhysicalDims({u}),oldVisible=showDoors;showDoors=true;const visibleDims=rmPhysicalDims({u});showDoors=oldVisible;
        const placementDimsStable=['w','h','d'].every(k=>Math.abs(hiddenDims[k]-visibleDims[k])<1e-6);
        const fits=leaves.every(p=>p.height<=material.L+1e-6&&p.width<=material.W+1e-6);
        const removed={...u,hwRemoved:{sliding0:true}};
        const remaining=gen(removed,0).filter(p=>p.n==='ضلفة سحاب').reduce((n,p)=>n+(+p.q||0),0);
        if(leaves.length!==expected||previewLeaves!==0||cutCount!==expected||!fits||!placementDimsStable||remaining!==Math.max(0,expected-1))
          failures.push({name,expected,modelLeaves:leaves.length,previewLeaves,cutCount,fits,placementDimsStable,remainingAfterRemovingOne:remaining});
        cases.push({name,expected,modelLeaves:leaves.length,previewLeaves,cutCount,fits,placementDimsStable,remainingAfterRemovingOne:remaining});
      }
      showDoors=oldShowDoors;S.hwShowDoors=oldSavedShowDoors;
      return {cases,failures};
    });
    if(!slidingDoorAudit.cases.length||slidingDoorAudit.failures.length)
      throw new Error('Sliding door leaves must match the real door count, fit the board with grain preserved, and remove individually: '+JSON.stringify(slidingDoorAudit));
    console.log('SLIDING_DOOR_LEAF_CUT_AUDIT '+JSON.stringify(slidingDoorAudit));
    const firstUnfitTemplate=allTemplateGrainAudit.summary.find(x=>x.unfit>0)?.name;
    if(firstUnfitTemplate){
      const warningAudit=await page.evaluate(name=>{const old={u:S.u,sel:S.sel,strategy:S.cutStrategy};try{S.u=[nu(name,TPL[name])];S.sel=0;S.cutStrategy='grain';const c=calc();return {hasUnfit:Object.values(c.A).some(x=>x.un.length>0),warned:c.warn.some(x=>x.includes('قطع أكبر من اللوح'))}}finally{S.u=old.u;S.sel=old.sel;S.cutStrategy=old.strategy}},firstUnfitTemplate);
      if(!warningAudit.hasUnfit||!warningAudit.warned)throw new Error('Oversized pieces are not clearly surfaced to the user: '+JSON.stringify({firstUnfitTemplate,warningAudit}));
    }
    const incompleteQuoteGuardAudit=await page.evaluate(()=>{
      const old={u:S.u,sel:S.sel,cust:S.cust,strategy:S.cutStrategy,ord:S.ord};
      try{
        const name='دولاب 6 ضلف';
        S.u=[nu(name,{...TPL[name],w:400,divs:0,q:1})];S.sel=0;S.cutStrategy='grain';S.cust=1;S.ord='';
        const c=calc(),html=tCost(),order=ordAuto(),archive=hwArchiveSummary(),orderHtml=tOrder();
        return {
          unfitCount:c.unfitCount,
          cutPlanComplete:c.cutPlanComplete,
          quoteBlocked:html.includes('لا يمكن إصدار عرض سعر نهائي')&&!html.includes('<h3>عرض سعر</h3>'),
          printDisabled:html.includes('disabled title="التقطيع غير مكتمل؛ لا يمكن طباعة عرض سعر"'),
          orderBlocked:order.includes('لا يمكن إنشاء طلب خامات تلقائي'),
          staleOrderLinkBlocked:ordLink()==='#'&&!orderHtml.includes('id="ordA"'),
          archiveMarkedIncomplete:archive.estimateComplete===false&&archive.unfitPieces===c.unfitCount
        };
      }finally{S.u=old.u;S.sel=old.sel;S.cust=old.cust;S.cutStrategy=old.strategy;S.ord=old.ord}
    });
    if(!(incompleteQuoteGuardAudit.unfitCount>0&&!incompleteQuoteGuardAudit.cutPlanComplete&&incompleteQuoteGuardAudit.quoteBlocked&&incompleteQuoteGuardAudit.printDisabled&&incompleteQuoteGuardAudit.orderBlocked&&incompleteQuoteGuardAudit.staleOrderLinkBlocked&&incompleteQuoteGuardAudit.archiveMarkedIncomplete))
      throw new Error('Incomplete cutting plan was allowed to produce a final quote/order: '+JSON.stringify(incompleteQuoteGuardAudit));
    if(allTemplateGrainAudit.failures.length)throw new Error('Built-in template grain audit failed: '+JSON.stringify(allTemplateGrainAudit));
    const bedPanelGrainAudit=await page.evaluate(()=>{
      const tested=[],failures=[];
      for(const [name,template] of Object.entries(TPL).filter(([name,t])=>t?.ty==='bed')){
        const u=nu(name,template),parts=gen(u,0).filter(part=>part.n==='راسية السرير'||part.n==='قاعدة القدم');
        for(const part of parts){
          tested.push({template:name,name:part.n,length:part.l,width:part.w,quantity:part.q,grainAlongL:part.grainAlongL});
          if(part.grainAlongL!==true)failures.push({template:name,part:part.n,error:'bed-width grain axis not preserved'});
          const items=Array.from({length:Math.max(1,Math.floor(+part.q||1))},(_,i)=>({...part,q:1,cutId:'bed-'+name+'-'+part.n+'-'+i}));
          const plan=opt(items,MT(+part.mid),false)[0];
          if(!plan||plan.un.length)failures.push({template:name,part:part.n,error:'bed panel does not fit with grain locked',unfit:plan?.un?.map(x=>({l:x.l,w:x.w,grainAlongL:x.grainAlongL}))??null});
          if(plan&&verify(plan))failures.push({template:name,part:part.n,error:'bed panel placement verifier failed'});
        }
      }
      return {tested,failures};
    });
    if(!bedPanelGrainAudit.tested.length||bedPanelGrainAudit.failures.length)
      throw new Error('Bed headboard/footboard grain orientation or fit failed: '+JSON.stringify(bedPanelGrainAudit));
    const dividedTopPanelAudit=await page.evaluate(()=>{
      const tested=[],failures=[];
      for(const [name,template] of Object.entries(TPL)){
        if(!template||template.ty==='door'||template.ty==='corner')continue;
        const u=nu(name,template),t=MT(u.bm,'b').t/10,divs=Math.max(0,Math.round(+u.divs||0)),insideWidth=u.w-2*t,board=MT(u.bm,'b'),usableLength=board.L-2*S.p.trim;
        if(!(divs>0&&insideWidth>usableLength+1e-6))continue;
        const parts=gen(u,0),segments=parts.filter(part=>part.n.startsWith('سقف/قاعدة - خانة '));
        const expectedBayWidth=(insideWidth-divs*t)/(divs+1);
        const measuredWidth=segments.reduce((sum,part)=>sum+(part.grainAlongL?part.l:part.w),0);
        const expanded=segments.flatMap((part,i)=>Array.from({length:Math.max(0,Math.floor(+part.q||0))},(_,q)=>({...part,q:1,cutId:'topbay-'+name+'-'+i+'-'+q})));
        const plan=opt(expanded,board,false)[0];
        const unfit=plan?.un?.length??null;
        const ok=segments.length===divs+1&&segments.every(part=>part.q===2)&&Math.abs(measuredWidth+divs*t-insideWidth)<1e-4&&segments.every(part=>Math.max(part.l,part.w)<=usableLength+1e-6)&&!!plan&&unfit===0&&verify(plan)===0;
        tested.push({template:name,dividers:divs,segments:segments.length,expectedSegments:divs+1,expectedBayWidth,measuredWidth,insideWidth,unfit});
        if(!ok)failures.push(tested[tested.length-1]);
      }
      return {tested,failures};
    });
    if(!dividedTopPanelAudit.tested.length||dividedTopPanelAudit.failures.length)
      throw new Error('Wide top/base panels were not segmented at supported divider bays: '+JSON.stringify(dividedTopPanelAudit));
    const backEditQuantityAudit=await page.evaluate(()=>{
      const u=nu('دولاب 4 ضلف',TPL['دولاب 4 ضلف']);u.q=2;u.hw3dDims={back:{width:180,height:210,depth:5}};
      const model=window.hwGetDesignModel?.(u),back=model?.parts?.find(part=>part.id==='back'),rows=gen(u,0).filter(part=>part.n==='ظهر'||part.n==='ظهر (مقسوم لأجزاء)');
      if(!back||!rows.length)return {ok:false,reason:'edited back panel or cut rows missing'};
      const expectedArea=back.width*back.height*2,actualArea=rows.reduce((sum,part)=>sum+part.l*part.w*part.q,0);
      const expanded=rows.flatMap((part,i)=>Array.from({length:Math.max(0,Math.floor(+part.q||0))},(_,q)=>({...part,q:1,cutId:'edited-back-'+i+'-'+q})));
      const plan=opt(expanded,MT(expanded[0]?.mid,'k'),false)[0];
      return {ok:Math.abs(actualArea-expectedArea)<1e-4&&!!plan&&plan.un.length===0,expectedArea,actualArea,back:{width:back.width,height:back.height},rows:rows.map(part=>({length:part.l,width:part.w,q:part.q,grainAlongL:part.grainAlongL})),unfit:plan?.un?.length??null};
    });
    if(!backEditQuantityAudit.ok)throw new Error('Edited back-panel dimensions/quantity were not reconciled safely: '+JSON.stringify(backEditQuantityAudit));
    const grainOrientationRegression=await page.evaluate(()=>{
      const saved={mode:S.cutMode,strategy:S.cutStrategy,mat:S.cutMat,manual:S.cutManual,calculated:S.cutCalculated,output:S.cutOutput,trim:S.p.trim,kerf:S.p.kerf};
      try{
        S.cutMode='manual';S.cutMat=S.mats.find(x=>x.k==='b')?.id;S.p.trim=0;S.p.kerf=.3;
        const run=(width,height,strategy='grain')=>{S.cutStrategy=strategy;S.cutManual=[{width,height,qty:1}];const g=cutBuildResults()[0];return {placed:g?.result.s.flatMap(sh=>sh.pl)||[],unfit:g?.result.un||[],errors:g?verify(g.result):null,locked:g?.result.grainLocked};};
        return {landscape:run(200,100),portraitInput:run(100,200),freeRotation:run(100,200,'waste')};
      }finally{S.cutMode=saved.mode;S.cutStrategy=saved.strategy;S.cutMat=saved.mat;S.cutManual=saved.manual;S.cutCalculated=saved.calculated;S.cutOutput=saved.output;S.p.trim=saved.trim;S.p.kerf=saved.kerf}
    });
    for(const [label,result] of [['landscape',grainOrientationRegression.landscape],['portraitInput',grainOrientationRegression.portraitInput]]){
      if(result.placed.length!==1||result.unfit.length!==0||result.errors!==0||!result.locked)
        throw new Error('Manual grain lock must automatically align the grain with the long side ('+label+'): '+JSON.stringify(grainOrientationRegression));      const piece=result.placed[0];
      if(piece.p.grainAlongL!==true||piece.w!==piece.p.l||piece.h!==piece.p.w)
        throw new Error('Manual piece grain is not aligned with its longest dimension ('+label+'): '+JSON.stringify(grainOrientationRegression));
    }
    if(grainOrientationRegression.landscape.placed[0].w!==grainOrientationRegression.portraitInput.placed[0].w||grainOrientationRegression.landscape.placed[0].h!==grainOrientationRegression.portraitInput.placed[0].h)
      throw new Error('Swapping manual width/height must not change the automatic grain orientation: '+JSON.stringify(grainOrientationRegression));
    if(grainOrientationRegression.freeRotation.placed.length!==1||grainOrientationRegression.freeRotation.unfit.length!==0||grainOrientationRegression.freeRotation.locked)
      throw new Error('Waste mode no longer permits rotation: '+JSON.stringify(grainOrientationRegression));
    // Regression: each base unit appears once, and the last unit can be deleted.
    await page.evaluate(()=>{
      const name=CAT[0][1][0];S.tab='u';S.u=[nu(name,TPL[name])];S.sel=0;
      S.room=S.room||{};S.room.view=true;S.room.uiStep='room';S.room.p={};rmSel='0:0';sv();r();
    });
    const deleteUi=await page.evaluate(()=>({
      rows:document.querySelectorAll('.hw-room-panel .hw-room-unit-row').length,
      deleteButtons:document.querySelectorAll('.hw-room-panel .hw-rflow-delete').length,
      clearButton:!!document.querySelector('.hw-room-panel .hw-rflow-clear')
    }));
    if(deleteUi.rows!==1||deleteUi.deleteButtons!==1||!deleteUi.clearButton)
      throw new Error('Each room unit must have its own delete action and a clear-all action: '+JSON.stringify(deleteUi));
    await page.locator('.hw-room-panel .hw-rflow-delete').first().click();
    const lastDelete=await page.evaluate(()=>({units:S.u.length,roomItems:window.hwRoom3dState?.().items?.length||0,empty:rmPanelHTML().includes('hw-rflow-empty')}));
    if(lastDelete.units!==0||lastDelete.roomItems!==0||!lastDelete.empty)
      throw new Error('Deleting the final unit must leave a valid empty room: '+JSON.stringify(lastDelete));
    await page.evaluate(()=>{
      const name=CAT[0][1][0];S.tab='u';S.u=[nu(name,TPL[name]),nu(name,TPL[name])];S.sel=0;
      S.room=S.room||{};S.room.view=true;S.room.uiStep='room';S.room.p={};rmSel='0:0';sv();r();
    });
    await page.locator('.hw-room-panel .hw-rflow-clear').click();
    const clearAll=await page.evaluate(()=>({units:S.u.length,roomItems:window.hwRoom3dState?.().items?.length||0}));
    if(clearAll.units!==0||clearAll.roomItems!==0)
      throw new Error('Clear all must remove every unit and placement: '+JSON.stringify(clearAll));
    console.log('ROOM_UNIT_DELETE_REGRESSION '+JSON.stringify({deleteUi,lastDelete,clearAll}));

    // Regression: room-editor dimensions must feed the manufacturing part generator.
    const linkedDimensions=await page.evaluate(()=>{
      const name=CAT[0][1][0],unit=nu(name,TPL[name]);S.tab='u';S.u=[unit];S.sel=0;
      /* Isolate the dimension-to-manufacturing contract from stale room geometry and default openings. */
      S.room={W:400,L:300,H:270,p:{},openings:[],hwOpeningsInitialized:true,view:true,uiStep:'room',editKey:'0:0',editDraft:{w:123,h:88,depth:61}};rmSel='0:0';
      rmInit();rmSaveEdit();
      const parts=gen(S.u[0],0),side=parts.find(p=>p.n==='جنب');
      return {unit:{w:S.u[0].w,h:S.u[0].h,d:S.u[0].d,pl:S.u[0].pl||0},side:side?{length:side.l,width:side.w,quantity:side.q}:null,allPositive:parts.every(p=>p.l>0&&p.w>0&&p.q>0)};
    });
    if(linkedDimensions.unit.w!==123||linkedDimensions.unit.h!==88||linkedDimensions.unit.d!==61||
       !linkedDimensions.side||linkedDimensions.side.length!==88-Math.max(0,Number(linkedDimensions.unit.pl)||0)||linkedDimensions.side.width!==61||!linkedDimensions.allPositive)
      throw new Error('Room dimensions must recalculate side and all manufacturing pieces: '+JSON.stringify(linkedDimensions));
    console.log('ROOM_DIMENSIONS_LINKED_PARTS_REGRESSION '+JSON.stringify(linkedDimensions));



    // Regression: the design workspace keeps unit selection and room preview only; room dimensions/colors are managed from Settings.
    await page.setViewportSize({width:1440,height:900});
    await page.evaluate(()=>{
      const name=CAT[0][1][0];S.tab='u';S.u=[nu(name,TPL[name])];S.sel=0;
      S.room=S.room||{};S.room.view=true;S.room.uiStep='room';S.room.p={};S.room.W=420;S.room.L=310;S.room.H=275;
      S.room.wallColor='#d8d0c2';S.room.floorColor='#806448';rmSel='0:0';sv();r();
    });
    await page.waitForFunction(()=>!!document.querySelector('#pv .hw-room-panel-v3.hw-design-panel-v4 .hw-design-unit-picker'));
    const roomLayoutAudit=await page.evaluate(()=>{
      const panel=document.querySelector('#pv .hw-room-panel-v3.hw-design-panel-v4'),unit=panel?.querySelector('.hw-design-unit-picker');
      return {unitCard:!!unit,unitHeading:unit?.innerText.includes('اختيار وحدة'),
        inlineRoomDimensions:panel?.querySelectorAll('.hw-room-dims input[type=number],.hw-design-room-dims input[type=number]').length||0,inlineColors:panel?.querySelectorAll('input[type=color]').length||0,
        staleRoomSettingsCard:!!panel?.querySelector('.hw-design-room-settings'),
        duplicateDimensionMenus:panel?.querySelectorAll('.hw-room-dim-menu').length??-1,
        duplicateTopbarAdd:[...document.querySelectorAll('.hw-design-topbar button')].some(b=>b.textContent.includes('إضافة وحدة')),
        secondaryUnitPreview:document.querySelectorAll('#pv > svg.hw3d-ortho-view').length,
        roomModeToggle:panel?.querySelectorAll('[data-hw-room-toggle]').length??-1,
        roomSceneCount:document.querySelectorAll('#pv [data-room-scene]').length};
    });
    if(!roomLayoutAudit.unitCard||!roomLayoutAudit.unitHeading||roomLayoutAudit.staleRoomSettingsCard||
       roomLayoutAudit.inlineRoomDimensions!==0||roomLayoutAudit.inlineColors!==0||
       roomLayoutAudit.duplicateDimensionMenus!==0||roomLayoutAudit.duplicateTopbarAdd||roomLayoutAudit.secondaryUnitPreview!==0||roomLayoutAudit.roomModeToggle!==0||roomLayoutAudit.roomSceneCount!==1)
      throw new Error('Design page must show unit selection and room preview only, with room setup controls kept in Settings: '+JSON.stringify(roomLayoutAudit));
    await page.locator('#nv button').filter({hasText:'الإعدادات'}).evaluate(el=>el.click());
    await page.waitForFunction(()=>document.querySelector('#m')?.innerText.includes('إعدادات التصميم والغرفة'));
    const archiveTimeoutFallback=await page.evaluate(async()=>{
      const originalOpen=window.hwArchiveOpenDB,previous=localStorage.getItem('hw_project_archive_v1');
      const marker={id:'archive-timeout-fallback-regression',name:'اختبار الرجوع للتخزين المحلي',state:{u:[]},updatedAt:new Date().toISOString()};
      localStorage.setItem('hw_project_archive_v1',JSON.stringify([marker]));
      window.hwArchiveOpenDB=()=>new Promise(()=>{});
      const started=performance.now();
      try{
        const rows=await hwArchiveAll();
        return {found:rows.some(x=>x.id===marker.id),elapsed:Math.round(performance.now()-started)};
      }finally{
        window.hwArchiveOpenDB=originalOpen;
        if(previous===null)localStorage.removeItem('hw_project_archive_v1');else localStorage.setItem('hw_project_archive_v1',previous);
        hwArchiveDbPromise=null;
      }
    });
    if(!archiveTimeoutFallback.found||archiveTimeoutFallback.elapsed>4500)
      throw new Error('Archive page must fall back to local storage when IndexedDB hangs: '+JSON.stringify(archiveTimeoutFallback));
    await page.locator('#m button').filter({hasText:'ألوان الحوائط والأرضية'}).click();
    await page.waitForSelector('#hwColorsModal');
    await page.locator('#hwColorsCard .hw-room-color-fields input[type=color]').nth(0).evaluate(el=>{el.value='#c9d4df';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))});
    await page.locator('#hwColorsCard .hw-room-color-fields input[type=color]').nth(1).evaluate(el=>{el.value='#6e563f';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))});
    const roomColors=await page.evaluate(()=>({wall:S.room.wallColor,floor:S.room.floorColor,state:window.hwRoom3dState?.()}));
    if(roomColors.wall!=='#c9d4df'||roomColors.floor!=='#6e563f'||roomColors.state?.wallColor!=='#c9d4df'||roomColors.state?.floorColor!=='#6e563f')
      throw new Error('Room wall/floor color controls must update the persisted room and 3D renderer state: '+JSON.stringify(roomColors));
    console.log('ROOM_SETUP_LAYOUT_AND_FINISH_REGRESSION '+JSON.stringify({roomLayoutAudit,colors:{wall:roomColors.wall,floor:roomColors.floor}}));
    await page.locator('#hwColorsClose').click();
    await page.locator('#nv button').filter({hasText:'التصميم'}).click();
    await page.waitForSelector('#pv .hw3d-real-stage .hw-room-preview-tools');

    // Regression: preview toolbar, room/unit palettes, and archive settings.
    const toolbarAudit=await page.evaluate(()=>{
      const stage=document.querySelector('#pv .hw3d-real-stage'),panel=document.querySelector('#pv .hw-room-panel'),list=panel?.querySelector('.hw-room-unit-list');
      return {
        add:[...document.querySelectorAll('#pv .hw3d-real-stage > .hw-room-preview-tools .hw-room-add-unit-top')].length,
        colors:[...document.querySelectorAll('#pv .hw3d-real-stage > .hw-room-preview-tools .hw-room-open-colors')].length,
        unitPreview:[...document.querySelectorAll('#pv .hw3d-real-stage > .hw-room-preview-tools .hw-room-unit-preview')].length,
        otherAdd:[...document.querySelectorAll('#pv .hw-room-panel .hw-rm-add-main,#pv .hw-design-topbar .hw-room-add-unit-top,#pv .hw-design-topbar .b')].filter(x=>/إضافة وحدة|تفاصيل التصنيع/.test(x.textContent)).length,
        unitList:!!list,
        roomBeforeUnitList:!!stage&&!!panel&&!!(stage.compareDocumentPosition(panel)&Node.DOCUMENT_POSITION_FOLLOWING),
        unitRows:list?.querySelectorAll('.hw-room-unit-row').length??0,
        desktopStack:getComputedStyle(document.querySelector('#pv .hw3d-real')).gridTemplateColumns
      };
    });
    if(toolbarAudit.add!==1||toolbarAudit.colors!==0||toolbarAudit.unitPreview!==0||toolbarAudit.otherAdd!==0||!toolbarAudit.unitList||!toolbarAudit.roomBeforeUnitList)
      throw new Error('Room workspace must have one Add Unit button above the room, with the unit list directly below the full-width room and no duplicate large buttons: '+JSON.stringify(toolbarAudit));
    await page.locator('#nv button').filter({hasText:'الإعدادات'}).evaluate(el=>el.click());
    await page.waitForFunction(()=>document.querySelector('#m')?.innerText.includes('إعدادات التصميم والغرفة'));
    await page.locator('#m button').filter({hasText:'ألوان الوحدات'}).click();
    await page.waitForSelector('#hwColorsModal');
    await page.locator('#hwColorsCard [data-mode="unit"]').click();
    await page.locator('#hwColorsCard .hw-room-color-swatch').first().click();
    const unitColorAudit=await page.evaluate(()=>({saved:S.room.unitColors,rendered:window.hwRoom3dState?.()?.finish?.colors}));
    if(!Array.isArray(unitColorAudit.saved)||unitColorAudit.saved.length!==3||JSON.stringify(unitColorAudit.saved)!==JSON.stringify(unitColorAudit.rendered))
      throw new Error('Unit palette must update saved colors and 3D material colors: '+JSON.stringify(unitColorAudit));
    await page.evaluate(()=>{S.tab='s';r()});
    await page.waitForFunction(()=>document.querySelector('#m')?.innerText.includes('إعدادات التصميم والغرفة'));
    await page.waitForFunction(()=>document.querySelector('#m')?.innerText.includes('حفظ المشروع الحالي'));
    const settingsAudit=await page.locator('#m').innerText();
    if(!settingsAudit.includes('ألوان الحوائط والأرضية')||!settingsAudit.includes('ألوان الوحدات')||!settingsAudit.includes('مقاسات الغرفة')||!settingsAudit.includes('الأرشيف')||!settingsAudit.includes('حفظ المشروع الحالي'))
      throw new Error('Unified settings/archive page is missing room appearance, dimensions, or saved-project controls: '+settingsAudit.slice(0,900));
    await page.evaluate(()=>{S.tab='s';r()});
    await page.waitForFunction(()=>document.querySelector('#m')?.innerText.includes('الأرشيف'));
    const archiveAudit=await page.locator('#m').innerText();
    if(!archiveAudit.includes('ألوان الحوائط والأرضية')||!archiveAudit.includes('ألوان الوحدات')||!archiveAudit.includes('حفظ المشروع الحالي')||archiveAudit.includes('الخامات والألواح'))
      throw new Error('Settings and archive must share one page while prices remain separate: '+archiveAudit.slice(0,700));
    console.log('DESIGN_TOOLBAR_COLORS_ARCHIVE_REGRESSION '+JSON.stringify({toolbarAudit,unitColorAudit:{saved:unitColorAudit.saved,rendered:unitColorAudit.rendered},settingsArchiveUnified:true,pricesSeparated:true}));
    // Close the unit-colors modal before returning to the room; otherwise it correctly blocks pointer input.
    await page.locator('#hwColorsClose').click();
    await page.waitForSelector('#hwColorsModal',{state:'hidden'});

    // Regression: the one Add Unit control above the room opens the mobile picker;
    // selecting a unit name selects it and its pencil opens the edit flow.
    await page.setViewportSize({width:390,height:844});
    await page.evaluate(()=>{
      const name=CAT[0][1][0],unit=nu(name,TPL[name]);unit.w=90;unit.h=180;unit.d=55;unit.q=1;
      S.u=[unit];S.sel=0;S.tab='u';
      S.room={W:400,L:300,H:270,p:{},openings:[],hwOpeningsInitialized:true,view:true,uiStep:'room',wizardStep:null};
      rmSel='0:0';sv();r();
    });
    await page.waitForSelector('#pv .hw3d-real-stage .hw-room-add-unit-top');
    const visibleAddCount=await page.locator('#pv .hw-room-preview-tools .hw-room-add-unit-top').count();
    if(visibleAddCount!==1)throw new Error('Exactly one Add Unit button must appear above the room: '+visibleAddCount);
    await page.locator('#pv .hw-room-preview-tools .hw-room-add-unit-top').click();
    await page.waitForSelector('.hw-room-wizard');
    const wizardMobile=await page.locator('.hw-room-wizard').evaluate(el=>{
      const c=getComputedStyle(el),r=el.getBoundingClientRect(),card=el.querySelector('.hw-room-wizard-card'),cc=getComputedStyle(card),cr=card.getBoundingClientRect();
      return {position:c.position,overflowY:c.overflowY,maxHeight:c.maxHeight,overlayWidth:r.width,left:r.left,right:r.right,cardWidth:cr.width,cardLeft:cr.left,cardRight:cr.right,cardMaxHeight:cc.maxHeight,cardOverflowY:cc.overflowY};
    });
    if(wizardMobile.position!=='fixed'||wizardMobile.overflowY!=='auto'||wizardMobile.maxHeight==='none'||
       wizardMobile.left<0||wizardMobile.right>390||wizardMobile.cardWidth>374.5||
       wizardMobile.cardLeft<7||wizardMobile.cardRight>383||wizardMobile.cardOverflowY!=='auto')
      throw new Error('Mobile unit wizard overlay/card must fit the viewport and the card must scroll: '+JSON.stringify(wizardMobile));
    await page.locator('.hw-wizard-category').first().click();
    if(!(await page.locator('.hw-wizard-shape').count())||await page.locator('.hw-wizard-category').count())
      throw new Error('Mobile unit picker did not advance from categories to shapes');
    await page.locator('.hw-room-wizard').evaluate(el=>el.click());
    await page.waitForFunction(()=>!document.querySelector('.hw-room-wizard')&&S.room?.wizardStep==null);
    await page.locator('#pv .hw-room-unit-row [data-rm-select]').first().click();
    const selectedUnit=await page.evaluate(()=>({selected:rmSel,expected:'0:0',name:S.u[0]?.n}));
    if(selectedUnit.selected!==selectedUnit.expected)throw new Error('Selecting the unit name must select that room unit: '+JSON.stringify(selectedUnit));
    await page.locator('#pv .hw-room-unit-row .hw-rflow-pen').first().click();
    await page.waitForFunction(()=>S.room?.uiStep==='edit'&&!!document.querySelector('#pv .hw-room-panel .hw-rflow-dims'));
    console.log('ROOM_UNIT_WIZARD_MOBILE_LAYOUT '+JSON.stringify({...wizardMobile,categoryToShapes:true,backdropCloseAfterInteraction:true,oneAddButton:true,unitNameSelects:true,editPencilOpensEditor:true}));

    // Room preview must render unit doors even when the saved unit-interior toggle hid them.
    const roomDoorVisibilityAudit=await page.evaluate(()=>{
      const unit=nu('دولاب 3 ضلف',TPL['دولاب 3 ضلف']);
      S.u=[unit];S.sel=0;S.tab='u';showDoors=false;S.hwShowDoors=false;
      S.room={W:400,L:300,H:270,p:{},openings:[],hwOpeningsInitialized:true,view:true,uiStep:'room'};
      rmInit();r();
      requestAnimationFrame(()=>window.hwRoom3dMount?.(document.querySelector('#pv [data-room-scene]')));
      const state=window.hwRoom3dState?.(),parts=state?.items?.[0]?.parts||[];
      const doors=parts.filter(p=>p.kind==='door'||p.kind==='glass'||/^door\d+$/.test(p.id));
      return {doorCount:doors.length,doorIds:doors.map(p=>p.id),savedInteriorHidden:S.hwShowDoors===false};
    });
    if(roomDoorVisibilityAudit.doorCount<1)throw new Error('Room model did not include doors while interior doors were hidden: '+JSON.stringify(roomDoorVisibilityAudit));
    await page.waitForFunction(()=>typeof window.hwRoom3dTextureAudit==='function'&&window.hwRoom3dTextureAudit().doorMeshCount>=1,{timeout:15000});
    const renderedRoomDoorAudit=await page.evaluate(()=>window.hwRoom3dTextureAudit());
    if(renderedRoomDoorAudit.doorMeshCount<1)throw new Error('Three.js room preview did not render any door meshes: '+JSON.stringify(renderedRoomDoorAudit));
    console.log('ROOM_DOOR_VISIBILITY_AUDIT '+JSON.stringify({model:roomDoorVisibilityAudit,rendered:renderedRoomDoorAudit}));

    // Keep the shelf-picking fixture last so it cannot disturb the earlier room drag/touch tests.
    await page.locator('#nv button').filter({hasText:'التصميم'}).click();
    await page.waitForSelector('#pv [data-room-scene]');
    await page.waitForFunction(()=>!!document.querySelector('#pv [data-room-canvas] canvas'),{timeout:15000});
    // Use a deterministic wardrobe fixture with three shelves for direct 3D picking.
    await page.evaluate(()=>{
      const unit=nu('دولاب 3 ضلف',TPL['دولاب 3 ضلف']);
      const initialModel=window.hwGetDesignModel?.(unit),initialZone=initialModel?.zones?.[0];
      if(!initialZone)throw new Error('shelf fixture has no interior compartment');
      unit.hw3dAdds=[{id:'995',zone:initialZone.id,type:'shelf',heightFromBottom:Math.min(20,initialZone.h-initialModel.geometry.t)}];
      S.u=[unit];S.sel=0;S.tab='u';
      S.room={W:400,L:300,H:270,p:{},openings:[],hwOpeningsInitialized:true,view:true,uiStep:'room'};
      rmInit();sv();r();requestAnimationFrame(()=>window.hwRoom3dMount?.(document.querySelector('#pv [data-room-scene]')));
    });
    await page.waitForFunction(()=>!!document.querySelector('#pv [data-room-canvas] canvas'),{timeout:15000});
    // Room 3D shelf selection must reach the existing parametric dimension editor.
    await page.locator('#pv [data-room-canvas] canvas').scrollIntoViewIfNeeded();
    await page.evaluate(()=>document.querySelector('#pv [data-room-side-close]')?.click());
    await page.waitForFunction(()=>document.querySelector('#pv [data-room-side-panel]')?.classList.contains('is-collapsed'));
    const roomShelfTarget=await page.evaluate(()=>{
      const state=window.hwRoom3dState?.(),canvas=document.querySelector('#pv [data-room-canvas] canvas');
      if(!state||!canvas)return {error:'room canvas/state unavailable'};
      const shelfParts=[];
      for(const item of state.items||[]){
        const m=String(item.key).match(/^(\d+):/),owner=m?S.u[Number(m[1])]:null;
        if(!owner)continue;
        const model=window.hwGetDesignModel?.(owner);
        for(const part of model?.parts||[])if(part.id==='hwadd-995')shelfParts.push({key:item.key,id:part.id,label:part.label});
      }
      if(!shelfParts.length)return {error:'no shelf parts in current room unit',items:state.items?.map(x=>x.key)};
      const rect=canvas.getBoundingClientRect(),left=Math.max(8,rect.left),right=Math.min(innerWidth-8,rect.right),top=Math.max(8,rect.top),bottom=Math.min(innerHeight-8,rect.bottom);let target=null;
      for(let y=top;y<bottom&&!target;y+=5){
        for(let x=left;x<right&&!target;x+=5){
          if(document.elementFromPoint(x,y)!==canvas)continue;
          const hits=window.hwRoom3dPointerAudit?.(x,y)||[];
          const firstShelf=hits.find(h=>['shelf','shelf-edge'].includes(h.kind));
          const hit=firstShelf&&shelfParts.some(p=>p.key===firstShelf.key&&p.id===firstShelf.partId)?firstShelf:null;
          if(hit)target={x,y,hit};
        }
      }
      return target?{...target,shelfParts,button:document.querySelector('#pv .hw-room-add-unit-top')?{height:document.querySelector('#pv .hw-room-add-unit-top').getBoundingClientRect().height,width:document.querySelector('#pv .hw-room-add-unit-top').getBoundingClientRect().width,count:document.querySelectorAll('#pv .hw-room-add-unit-top').length}:null}: {error:'no visible shelf surface could be picked',shelfParts,rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height}};
    });
    if(roomShelfTarget.error)throw new Error('Room shelf selection target failed: '+JSON.stringify(roomShelfTarget));
    if(roomShelfTarget.button&&(roomShelfTarget.button.height>34||roomShelfTarget.button.width>150||roomShelfTarget.button.count!==1))throw new Error('Add Unit control must remain a single compact button: '+JSON.stringify(roomShelfTarget.button));
    await page.mouse.click(roomShelfTarget.x,roomShelfTarget.y);
    await page.waitForTimeout(250);
    const roomShelfSelectionAudit=await page.evaluate(()=>({selected:window.__hwRoomSelectedPart,editor:!!document.querySelector('#pv .hw3d-edit-panel'),fields:[...document.querySelectorAll('#pv .hw3d-edit-panel [data-hw-dim]')].map(x=>x.dataset.hwDim),shelfHeightField:!!document.querySelector('#pv .hw3d-edit-panel [data-hw-shelf-height]'),gesture:window.hwRoom3dDragDebug,canvas:document.querySelector('#pv [data-room-canvas] canvas')?.getBoundingClientRect().toJSON?.()}));
    if(roomShelfSelectionAudit.selected?.key!==roomShelfTarget.hit.key||roomShelfSelectionAudit.selected?.partId!==roomShelfTarget.hit.partId||!roomShelfSelectionAudit.editor)throw new Error('3D room shelf click did not reach the parametric editor: '+JSON.stringify({target:roomShelfTarget,afterClick:roomShelfSelectionAudit}));
    if(!roomShelfSelectionAudit.editor||!['width','height','depth'].every(k=>roomShelfSelectionAudit.fields.includes(k))||!roomShelfSelectionAudit.shelfHeightField)
      throw new Error('Selecting a shelf in the 3D room must expose its width, height and depth editor: '+JSON.stringify(roomShelfSelectionAudit));
    console.log('ROOM_3D_SHELF_SELECTION_AUDIT '+JSON.stringify({selected:roomShelfSelectionAudit.selected,fields:roomShelfSelectionAudit.fields,button:roomShelfTarget.button}));
    const shelfHeightPlacementAudit=await page.evaluate(()=>{const unit=S.u[0],model=window.hwGetDesignModel?.(unit),zone=model?.geometry?.zoneLookup?.[0]||model?.zones?.[0];if(!unit||!model||!zone)return {error:'standard unit compartment unavailable'};const rise=Math.min(35,Math.max(1,zone.h-model.geometry.t));unit.hw3dAdds=[{id:'height-audit',zone:zone.id,type:'shelf',heightFromBottom:rise}];const updated=window.hwGetDesignModel(unit),shelf=updated.parts.find(p=>p.id==='hwadd-height-audit');return {zone:zone.id,zoneBottom:zone.y,heightFromBottom:rise,actualY:shelf?.y,expectedY:zone.y+rise,partFound:!!shelf};});
    if(shelfHeightPlacementAudit.error||!shelfHeightPlacementAudit.partFound||Math.abs(shelfHeightPlacementAudit.actualY-shelfHeightPlacementAudit.expectedY)>.001)throw new Error('Custom shelf height must be measured from the selected compartment base: '+JSON.stringify(shelfHeightPlacementAudit));
    console.log('ROOM_SHELF_HEIGHT_PLACEMENT_AUDIT '+JSON.stringify(shelfHeightPlacementAudit));
    const grooveMachiningAudit=await page.evaluate(()=>{
      const original={units:S.u,sel:S.sel,params:{...S.p},mats:S.mats.map(m=>({...m})),cutMode:S.cutMode,cutStrategy:S.cutStrategy};
      try{
        const u=nu('وحدة أرضية ضلفتين',TPL['وحدة أرضية ضلفتين']);u.back=1;u.drawers=2;u.km=7;u.q=1;
        S.u=[u];S.sel=0;S.p.grooveAuto=1;S.p.grooveClearance=.05;S.p.grooveDepth=.8;S.p.grooveInset=1;S.cutMode='auto';S.cutStrategy='grain';
        const parts=gen(u,0),find=n=>parts.find(p=>p.n===n),side=find('جنب'),top=find('سقف/قاعدة'),back=find('ظهر'),drawerSide=find('جنب درج'),drawerInner=find('وش/ظهر درج داخلي'),drawerBottom=find('قاع درج');
        const results=cutBuildResults(),board=results.find(x=>x.result.s?.some(sh=>sh.pl.some(x=>x.p.machining?.kind==='groove'))),grooveSheet=board?.result?.s?.find(sh=>sh.pl.some(x=>x.p.machining?.kind==='groove')),svg=grooveSheet?sheetSvg(grooveSheet,0,board.result):'';
        const markup=tCut();
        S.p.grooveDepth=2;const invalid=hwGrooveConfigErrors();S.p.grooveDepth=.8;S.mats.push({id:99,n:'لوح اختبار 18 مم',t:18,L:244,W:122,price:1,k:'k'});const thickStock=hwGrooveConfigErrors();S.u=[{...u,back:0,drawers:0,km:99}];const irrelevantStock=hwGrooveConfigErrors();
        return {thickStock,irrelevantStock,backBoardThickness:S.mats.find(m=>m.id===7)?.t,side:side?.machining,top:top?.machining,back:back?.machining,drawerSide:drawerSide?.machining,drawerInner:drawerInner?.machining,drawerBottom:drawerBottom?.machining,svgMarked:svg.includes('cut-groove-mark'),svgCode:svg.includes('BACK-6')||svg.includes('DRAWER-BOTTOM'),controls:markup.includes('تعليم المفاحير')&&markup.includes('خلوص المفحار')&&markup.includes('عمق المفحار'),invalid};
      }finally{S.u=original.units;S.sel=original.sel;S.p=original.params;S.mats=original.mats;S.cutMode=original.cutMode;S.cutStrategy=original.cutStrategy;}
    });
    if(grooveMachiningAudit.backBoardThickness!==6||grooveMachiningAudit.side?.kind!=='groove'||grooveMachiningAudit.top?.kind!=='groove'||grooveMachiningAudit.back?.kind!=='insert'||grooveMachiningAudit.drawerSide?.kind!=='groove'||grooveMachiningAudit.drawerInner?.kind!=='groove'||grooveMachiningAudit.drawerBottom?.kind!=='insert'||!grooveMachiningAudit.svgMarked||!grooveMachiningAudit.controls||!grooveMachiningAudit.invalid.length||grooveMachiningAudit.thickStock.length||grooveMachiningAudit.irrelevantStock.length)throw new Error('Automatic back/drawer groove machining audit failed: '+JSON.stringify(grooveMachiningAudit));
    console.log('AUTOMATIC_GROOVE_MACHINING_AUDIT '+JSON.stringify(grooveMachiningAudit));

    const manualCutMarkAudit=await page.evaluate(()=>{
      const original={units:S.u,sel:S.sel,params:{...S.p},mats:S.mats,cutMode:S.cutMode,cutStrategy:S.cutStrategy,cutCalculated:S.cutCalculated,cutOutput:S.cutOutput,tab:S.tab,cutMarks:S.cutMarks,cutMarkOverrides:S.cutMarkOverrides,cutSelected:S.cutSelected,manualMode:S.cutManualMarkMode};
      try{
        const u=nu('وحدة أرضية ضلفتين',TPL['وحدة أرضية ضلفتين']);u.back=0;u.drawers=0;u.q=1;
        S.u=[u];S.sel=0;S.cutMode='auto';S.cutStrategy='grain';S.cutCalculated=true;S.cutMarks={};S.cutMarkOverrides={};S.cutSelected='';S.cutManualMarkMode=false;S.tab='c';
        S.cutOutput=cutBuildResults();
        const group=S.cutOutput[0],sheet=group?.result?.s?.find(x=>x.pl.length),part=sheet?.pl[0]?.p;
        if(!part)return {error:'No generated part available for manual marking'};
        const id=part.cutId,initial=!!part.edgeBandEdges?.longFront;
        S.cutSelected=id;S.cutManualMarkMode=true;
        cutMarkEdge('longFront');
        cutMarkGroove(true);
        cutMarkGrooveEdge('rear');
        cutMarkGrooveOffset(2.2);
        const mark=S.cutMarks[id],rebuilt=cutBuildResults();
        const found=rebuilt.flatMap(x=>x.result.s.flatMap(sh=>sh.pl)).find(x=>x.p.cutId===id)?.p;
        const outputSheet=rebuilt[0]?.result.s.find(sh=>sh.pl.some(x=>x.p.cutId===id));
        const svg=outputSheet?sheetSvg(outputSheet,0,rebuilt[0].result):'';
        const markup=tCut();
        // Capture the programmatic marking result before the separate UI interaction
        // below mutates the same cutMarks entry and clears the selected piece on finish.
        const programmatic={markEdge:!!mark?.edges?.longFront,foundEdge:!!found?.edgeBandEdges?.longFront,
          overrideEdge:!!S.cutMarkOverrides?.[id]?.edges?.longFront,selected:S.cutSelected===id,
          edgeChanged:!!mark?.edges?.longFront!==initial,
          rebuiltEdge:!!found?.edgeBandEdges?.longFront===!!mark?.edges?.longFront,
          rebuiltGroove:found?.machining?.code==='MANUAL'};
        S.cutSelected='';S.cutManualMarkMode=false;S.tab='c';S.cutCalculated=true;S.cutOutput=cutBuildResults();r();
        const toggle=[...document.querySelectorAll('#cut-print-area .cut-view-tools button')].find(b=>b.textContent.includes('تعليم الشريط'));
        toggle?.click();
        const overlay=document.querySelector('#cut-print-area .hw-cut-overlay');
        const edgeHit=document.querySelector('#cut-print-area .cut-board-svg.hw-cut-manual-active .hw-cut-edge-hit');
        const uiSelectedBefore=S.cutSelected;
        const uiBefore=!!S.cutMarks?.[uiSelectedBefore]?.edges?.longFront;
        edgeHit?.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
        const uiSelected=S.cutSelected,uiEdge=!!S.cutMarks?.[uiSelected]?.edges?.longFront;
        const finish=overlay?.querySelector('footer button');
        const modeWasActive=!!document.querySelector('#cut-print-area .hw-cut-overlay');
        finish?.click();
        const modeExited=!S.cutManualMarkMode&&!document.querySelector('#cut-print-area .hw-cut-overlay');
        return {initialEdge:initial,...programmatic,grooveAdded:mark?.groove?.kind==='groove',grooveEdge:mark?.groove?.edge,grooveOffset:mark?.groove?.offset,svgClickTarget:svg.includes('cutSelectPiece'),svgGroove:svg.includes('data-groove="MANUAL"'),panel:markup.includes('وضع تعليم الشريط')&&markup.includes('تم وحفظ'),duplicatePanel:/class=[\"']([^\"']*\s)?(?:cut-manual-panel|cut-manual-hint)(\s[^\"']*)?[\"']/.test(markup),uiToggle:!!toggle,uiHit:!!edgeHit&&!!overlay,uiEdge:!!uiSelected&&uiEdge!==uiBefore,modeWasActive,modeExited};
      }finally{S.u=original.units;S.sel=original.sel;S.p=original.params;S.mats=original.mats;S.cutMode=original.cutMode;S.cutStrategy=original.cutStrategy;S.cutCalculated=original.cutCalculated;S.cutOutput=original.cutOutput;S.tab=original.tab;S.cutMarks=original.cutMarks;S.cutMarkOverrides=original.cutMarkOverrides;S.cutSelected=original.cutSelected;S.cutManualMarkMode=original.manualMode;sv()}
    });
    if(manualCutMarkAudit.error||!manualCutMarkAudit.selected||!manualCutMarkAudit.edgeChanged||!manualCutMarkAudit.grooveAdded||manualCutMarkAudit.grooveEdge!=='rear'||manualCutMarkAudit.grooveOffset!==2.2||!manualCutMarkAudit.rebuiltEdge||!manualCutMarkAudit.rebuiltGroove||!manualCutMarkAudit.svgClickTarget||!manualCutMarkAudit.svgGroove||!manualCutMarkAudit.panel||manualCutMarkAudit.duplicatePanel||!manualCutMarkAudit.uiToggle||!manualCutMarkAudit.uiHit||!manualCutMarkAudit.uiEdge||!manualCutMarkAudit.modeWasActive||!manualCutMarkAudit.modeExited)throw new Error('Manual edge and groove marking regression failed: '+JSON.stringify(manualCutMarkAudit));
    console.log('MANUAL_CUT_MARKING_AUDIT '+JSON.stringify(manualCutMarkAudit));
    if(errors.length) throw new Error('Browser errors: '+errors.join(' | '));
    console.log(JSON.stringify({ok:true,finishSamples:6,automaticCuttingRefresh:true,finishPaletteSettingsOnly:true,previewOnlyOnUnits:true,emptyUnitRecovery:true,cuttingCases:cuttingPropertyAudit.cases,templateCount:allTemplateGrainAudit.templateCount,templatePieces:allTemplateGrainAudit.pieceCount,cornerParts:cornerAudit.ids.length,standardPanels:true,myUnitsLibrary:myUnitsLibraryAudit,bedPanelChecks:bedPanelGrainAudit.tested.length,dividedTopPanelChecks:dividedTopPanelAudit.tested.length,incompleteQuoteGuard:incompleteQuoteGuardAudit,unfitPieces:allTemplateGrainAudit.unfitCount,templatesWithUnfit:allTemplateGrainAudit.summary.filter(x=>x.unfit>0),unfitDetails:allTemplateGrainAudit.unfitDetails,browserErrors:errors.length}));
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exit(1)});