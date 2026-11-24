const MODEL = "@cf/zai-org/glm-4.7-flash";
const BUILD = "shahin-free-design-engine-2026-11-24-r13-fast-design-actions";
const ALLOWED_ORIGINS = new Set(["https://elhmidiwood-byte.github.io","https://raw.githack.com"]);
function cors(origin){return {"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, X-Admin-Token","Vary":"Origin"}}
function isWorkersAIQuotaError(error){
 const message=String(error?.message||error||"");
 return /4006|used up your daily free allocation|daily free allocation/i.test(message);
}

async function runWithTimeout(promise,timeoutMs){
 let timer;
 try{
  return await Promise.race([
   Promise.resolve(promise),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error("AI inference timed out after "+timeoutMs+"ms")),timeoutMs)})
  ]);
 }finally{
  if(timer)clearTimeout(timer);
 }
}

function extractModelText(result){
  const candidates=[
    result?.choices?.[0]?.message?.content,
    result?.choices?.[0]?.text,
    result?.response,
    result?.result?.response,
    result?.output_text,
    result?.message?.content,
    result?.content
  ];
  for(const value of candidates){
    if(typeof value==="string"&&value.trim())return value.trim();
    if(Array.isArray(value)){
      const joined=value.map(part=>typeof part==="string"?part:(part?.text||"")).filter(Boolean).join("\n").trim();
      if(joined)return joined;
    }
  }
  return "";
}

function normalizeArabicDigits(value){
 return String(value||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/[ًٌٍَُِّْـ]/g," ").replace(/\s+/g," ").trim();
}
function deterministicFreeDesignFallback(message){
 const current=normalizeArabicDigits(message).toLowerCase();
 if(/مطبخ/.test(current)||!/(صمم|صمملي|ابتكر|ارسم|ارسملي|اعمل|اعمللي|جهز|نفذ|عايزك تعمل|محتاج تصميم)/.test(current))return null;
 const number='(\\d+(?:\\.\\d+)?)';
 const labelled=(patterns)=>{for(const re of patterns){const m=current.match(re);if(m)return Number(m[1])}return null};
 const pair=current.match(new RegExp(number+'\\s*(?:سم)?\\s*[×x*]\\s*'+number+'(?:\\s*(?:سم)?\\s*[×x*]\\s*'+number+')?','i'));
 const width=labelled([/(?:العرض|عرض)\s*[:：]?\s*(\d+(?:\.\d+)?)/])??(pair?Number(pair[1]):null);
 const height=labelled([/(?:الارتفاع|ارتفاع)\s*[:：]?\s*(\d+(?:\.\d+)?)/])??(pair?Number(pair[2]):null);
 const depth=labelled([/(?:العمق|عمق)\s*[:：]?\s*(\d+(?:\.\d+)?)/])??(pair?.[3]?Number(pair[3]):null);
 if(![width,height,depth].every(v=>Number.isFinite(v)&&v>=10&&v<=1000))return null;
 const name=/كونسول/.test(current)?"كونسول مدخل":/وحده تلفزيون|تلفزيون/.test(current)?"وحدة تلفزيون":/مكتب/.test(current)?"مكتب بتصميم حر":/ترابيزه|طاولة/.test(current)?"ترابيزة بتصميم حر":/سرير/.test(current)?"سرير بتصميم حر":/وحده عرض/.test(current)?"وحدة عرض":/دولاب|خزانه/.test(current)?"وحدة تخزين حرة":/مكتبه|رفوف|ارفف/.test(current)?"مكتبة حائط":"تصميم أثاث حر";
 const shelves=/(رفوف|ارفف|رف مفتوح|مكتبه|جزء مفتوح|فتحه مفتوحه)/.test(current);
 const countMatch=current.match(/(\d+)\s*(?:رف|رفوف|ارفف)/);
 const shelfCount=countMatch?Math.max(1,Math.min(20,Number(countMatch[1]))):(/مكتبه|رفوف|ارفف/.test(current)?4:2);
 const drawers=/(ادراج|درج)/.test(current);
 const doors=/(ضلف|ابواب|باب|خزانه|مغلقه|جزء مغلق)/.test(current);
 if(!shelves&&!doors&&!drawers)return null;
 const asym=/غير متماثل|غير متماثله|متفاوت/.test(current);
 let layout;
 if(shelves&&doors){
  const upper=asym?{kind:"vertical",position:Math.round(width*.52),left:{kind:"open_shelves",count:Math.ceil(shelfCount/2)},right:{kind:"open_shelves",count:Math.max(1,Math.floor(shelfCount/2))}}:{kind:"open_shelves",count:shelfCount};
  const lower=drawers
   ?{kind:"vertical",position:Math.round(width*.55),left:{kind:"double_doors"},right:{kind:"drawers",count:2}}
   :{kind:"double_doors"};
  layout={kind:"horizontal",position:Math.max(5,Math.round(height*.66)),top:upper,bottom:lower};
 }else if(shelves&&/(مفتوح|مكتبه|رفوف|ارفف)/.test(current)&&/(مغلق|تخزين)/.test(current)){
  layout={kind:"vertical",position:Math.round(width*.52),left:{kind:"open_shelves",count:shelfCount},right:{kind:"double_doors"}};
 }else if(shelves)layout={kind:"open_shelves",count:shelfCount};
 else if(drawers&&doors)layout={kind:"horizontal",position:Math.round(height*.65),top:{kind:"single_door"},bottom:{kind:"drawers",count:2}};
 else if(drawers)layout={kind:"drawers",count:2};
 else if(doors)layout={kind:/ضلفه واحده|باب واحد/.test(current)?"single_door":"double_doors"};
 else layout={kind:"empty"};
 return {reply:"كوّنت تصورًا أوليًا لتصميم "+name+" من الصفر بمقاس "+width+" × "+height+" × "+depth+" سم، بتقسيم مستقل عن القوالب. راجع المعاينة وعدّل أي جزء قبل الإضافة.",action:{type:"create_free_unit",name,width,height,depth,layout}};
}
function deterministicCreateFallback(message,history,app){
 const all=[...(Array.isArray(history)?history:[]),{role:"user",content:message}];
 const userText=all.filter(x=>x.role==="user").map(x=>String(x.content||"")).join(" ");
 const normalized=normalizeArabicDigits(userText).toLowerCase();
 const current=normalizeArabicDigits(message).toLowerCase();
 const explicitIntent=/(اعمل|اعملي|اعمللي|اعملك|هعملك|هعمل|صمم|صمملي|نفذ|نفذلي|جهز|جاهز|جاهزة|عايزك تعمل|عايز تعمل|عايز اصمم|محتاج اعمل|محتاج تصميم|ابدأ|يلا|ارسم|ارسملي)/.test(current);
 const latestAssistant=[...(Array.isArray(history)?history:[])].reverse().find(x=>x.role==="assistant")?.content||"";
 const clarification=/^(تمام|نفذ|نفذلي|ابدأ|يلا|موافق|موافقه|اه|ايوه|أيوه|منتصف|في المنتصف|تحت|فوق|يمين|شمال|يسار|مفرد|مزدوج|ثلاثه|ثلاث|درجتين|درجين|ثلاث ادراج|ضلفه|ضلفتين|ضلفه واحده|بدون ادراج|ميلامين|ملامين)$/i.test(current);
 const priorQuestion=/(\?|؟|تقصد|اختار|حدد|مكان الادراج|عدد الادراج|الخامة|نوع السرير)/i.test(latestAssistant);
 const hasPriorIntent=/(اعمل|اعملي|اعمللي|اعملك|هعملك|هعمل|صمم|صمملي|نفذ|نفذلي|جهز|عايزك تعمل|عايز تعمل|عايز اصمم|محتاج اعمل|محتاج تصميم|ارسم)/.test(normalized);
 if(!explicitIntent&&!(clarification&&priorQuestion&&hasPriorIntent))return null;
 if(/دولاب/.test(normalized)&&/(ضلفتين|بابين|ضلفتان|ضلفه|ضلفه واحده|باب واحد)/.test(normalized)&&/(درجين|درجتين|2\s*درج|درجين تحت|ادراج)/.test(normalized)){
  const pair=normalized.match(/(\d+(?:\.\d+)?)\s*(?:سم)?\s*(?:×|x|\*)\s*(\d+(?:\.\d+)?)/i);
  const widthLabel=normalized.match(/(?:العرض|عرض)\s*[:：]?\s*(\d+(?:\.\d+)?)/);
  const heightLabel=normalized.match(/(?:الارتفاع|ارتفاع)\s*[:：]?\s*(\d+(?:\.\d+)?)/);
  const width=widthLabel?Number(widthLabel[1]):pair?Number(pair[1]):null;
  const height=heightLabel?Number(heightLabel[1]):pair?Number(pair[2]):null;
  if(width>0&&height>0&&width<=1000&&height<=1000){
   const depthMatch=normalized.match(/(?:العمق|عمق)\s*[:：]?\s*(\d+(?:\.\d+)?)/);
   const depth=depthMatch?Number(depthMatch[1]):60;
   const drawerHeight=Math.min(40,Math.max(25,Math.round(height*.15)));
   const singleDoor=/(ضلفه|ضلفه واحده|باب واحد)/.test(normalized)&&!/(ضلفتين|بابين|ضلفتان)/.test(normalized);
   const topKind=singleDoor?"single_door":"double_doors";
   return {reply:"كوّنت لك دولابًا جديدًا من الصفر: "+(singleDoor?"ضلفة علوية":"ضلفتان علويتان")+" ودرجان سفليان، بمقاس "+width+" × "+height+" × "+depth+" سم. دي معاينة قابلة للتعديل قبل الإضافة.",action:{type:"create_free_unit",name:singleDoor?"دولاب بضلفة ودرجين سفليين":"دولاب ضلفتين ودرجين سفليين",width,height,depth,layout:{kind:"horizontal",position:height-drawerHeight,top:{kind:topKind},bottom:{kind:"drawers",count:2}}}};
  }
 }
 const templates=Array.isArray(app?.templates)?app.templates.filter(x=>typeof x==="string"):[];
 const choose=name=>templates.includes(name)?name:null;
 let templateMatch=templates.map(name=>({name,n:normalizeArabicDigits(name).toLowerCase()})).filter(x=>x.n&&normalized.includes(x.n)).sort((a,b)=>b.n.length-a.n.length)[0]||null;
 const hasDrawers=/(ادراج|درج)/.test(normalized);
 const hasTwoDoors=/(ضلفتين|بابين|2\s*ضلف|ضلفتان)/.test(normalized);
 const hasThreeDoors=/(ثلاث ضلف|3\s*ضلف|ثلاثه ابواب)/.test(normalized);
 const hasOneDoor=/(ضلفه واحده|ضلفه|باب واحد|باب مفرد)/.test(normalized);
 if(/دولاب/.test(normalized)){
  if(hasDrawers)templateMatch={name:choose("دولاب بأدراج سفلية"),n:"دولاب بادراج سفليه"};
  else if(hasTwoDoors)templateMatch={name:choose("دولاب ضلفتين"),n:"دولاب ضلفتين"};
  else if(hasThreeDoors)templateMatch={name:choose("دولاب 3 ضلف"),n:"دولاب 3 ضلف"};
  else if(hasOneDoor)templateMatch={name:choose("دولاب ضلفتين"),n:"دولاب ضلفتين"};
 }
 if(!templateMatch&&/كومودينو/.test(normalized))templateMatch={name:choose(/(3|ثلاث)/.test(normalized)?"كومودينو 3 أدراج":"كومودينو"),n:"كومودينو"};
 if(!templateMatch&&/مكتب/.test(normalized))templateMatch={name:choose(/مدير/.test(normalized)?"مكتب مدير":/بدون ادراج/.test(normalized)?"مكتب بدون أدراج":"مكتب موظف"),n:"مكتب"};
 if(!templateMatch&&/سرير/.test(normalized)){
  const bedName=/مفرد/.test(normalized)?"سرير مفرد":/كينج|180/.test(normalized)?"سرير مزدوج (راسية عالية)":/140/.test(normalized)?"سرير مزدوج (راسية عالية)":null;
  if(bedName)templateMatch={name:choose(bedName),n:normalizeArabicDigits(bedName).toLowerCase()};
 }
 if(!templateMatch&&/شيفونيره/.test(normalized))templateMatch={name:choose("شيفونيرة"),n:"شيفونيره"};
 if(!templateMatch?.name)return null;
 const defaults={
  "دولاب ضلفتين":{w:100,h:220,d:55,doors:2,shelves:4,drawers:0},
  "دولاب 3 ضلف":{w:150,h:220,d:60,doors:3,shelves:4,drawers:0},
  "دولاب بأدراج سفلية":{w:150,h:220,d:60,doors:3,shelves:3,drawers:2},
  "كومودينو":{w:45,h:50,d:40,doors:0,shelves:0,drawers:2},
  "مكتب موظف":{w:140,h:75,d:60,doors:0,shelves:0,drawers:3},
  "مكتب مدير":{w:180,h:75,d:80,doors:0,shelves:0,drawers:3},
  "سرير مفرد":{w:90,h:100,d:200,doors:0,shelves:0,drawers:0}
 };
 const base=(defaults[templateMatch.name]||{});
 const pair=normalized.match(/(\d+(?:\.\d+)?)\s*(?:سم)?\s*(?:×|x|\*)\s*(\d+(?:\.\d+)?)(?:\s*(?:×|x|\*)\s*(\d+(?:\.\d+)?))?/i);
 const labelled=(patterns)=>{for(const re of patterns){const m=normalized.match(re);if(m)return Number(m[1])}return null};
 const widthLabel=labelled([/(?:العرض|عرض)\s*[:：]?\s*(\d+(?:\.\d+)?)/,/(\d+(?:\.\d+)?)\s*سم\s*عرض/]);
 const heightLabel=labelled([/(?:الارتفاع|ارتفاع)\s*[:：]?\s*(\d+(?:\.\d+)?)/,/(\d+(?:\.\d+)?)\s*سم\s*ارتفاع/]);
 const depthLabel=labelled([/(?:العمق|عمق)\s*[:：]?\s*(\d+(?:\.\d+)?)/]);
 const loneWardrobeWidth=/دولاب/.test(normalized)?labelled([/دولاب[^0-9]{0,35}(\d+(?:\.\d+)?)\s*سم/]):null;
 const width=widthLabel??(pair?Number(pair[1]):loneWardrobeWidth);
 const height=heightLabel??(pair?Number(pair[2]):(Number(base.h)>0?Number(base.h):null));
 const depth=depthLabel??(pair?.[3]?Number(pair[3]):(Number(base.d)>0?Number(base.d):undefined));
 if(!(Number(width)>0&&Number(height)>0&&Number(width)<=1000&&Number(height)<=1000&&(depth===undefined||(depth>0&&depth<=1000))))return null;
 const isWardrobe=/دولاب/.test(templateMatch.name);
 const action={type:"create_unit",template:templateMatch.name,name:templateMatch.name+" "+width+"×"+height,width:Number(width),height:Number(height)};
 if(depth!==undefined)action.depth=Number(depth);
 if(isWardrobe){
  action.doors=hasTwoDoors?2:hasThreeDoors?3:hasOneDoor?1:Number(base.doors??0);
  const drawerMatch=normalized.match(/(\d+)\s*(?:ادراج|درج)/);
  const wordDrawerCount=/(درجين|درجتين|ادراجين|درجين تحت)/.test(normalized)?2:/(ثلاثه ادراج|ثلاث ادراج)/.test(normalized)?3:null;
  action.drawers=hasDrawers?(drawerMatch?Number(drawerMatch[1]):(wordDrawerCount??Number(base.drawers??2))):Number(base.drawers??0);
  action.shelves=Number(base.shelves??0);
 }
 if(/ميلامين|ملامين/.test(normalized))action.body_material="ميلامين";
 return {reply:"جهزت معاينة "+templateMatch.name+" بمقاس "+width+" × "+height+" سم"+(isWardrobe&&hasDrawers?"، مع "+action.drawers+" درج سفلي وضلف "+action.doors:"")+". راجع الشكل والتقسيم قبل الإضافة.",action};
}
function applyLatestUserCorrections(action,history,context){
 if(!action||typeof action!=="object")return action;
 const userTurns=(Array.isArray(history)?history:[]).filter(x=>x?.role==="user").slice(-6);
 const recent=normalizeArabicDigits(userTurns.map(x=>x.content||"").join(" ")).toLowerCase();
 const explicitlyNoDrawers=/(?:مش\s*عايز\s*(?:اي\s*)?(?:ادراج|درج)|ما\s*عايزش\s*(?:ادراج|درج)|بدون\s*ادراج|من\s*غير\s*ادراج|مش\s*عايز\s*ادراج)/.test(recent);
 const explicitlySingleDoor=/(?:ضلفه\s*(?:واحده)?|باب\s*واحد)/.test(recent)&&!/(?:ضلفتين|بابين|ضلفتان)/.test(recent);
 if(!explicitlyNoDrawers||!explicitlySingleDoor)return action;
 const templates=Array.isArray(context?.templates)?context.templates.filter(x=>typeof x==="string"):[];
 if(action.type==="create_unit"){
  const base=normalizeArabicDigits(action.template||action.name||"").toLowerCase();
  const family=base.includes("كومودينو")?"كومودينو":base.includes("دولاب")?"دولاب":base.includes("مكتب")?"مكتب":null;
  const doorTemplate=templates.find(t=>{const n=normalizeArabicDigits(t).toLowerCase();return (!family||n.includes(normalizeArabicDigits(family)))&&/(ضلفه|باب)/.test(n)&&!/(ادراج|درج)/.test(n)});
  if(doorTemplate)action.template=doorTemplate;
  action.doors=1;
  action.drawers=0;
  if(Number(action.width)>0&&Number(action.height)>0)action.name=(doorTemplate||action.template)+" "+action.width+"×"+action.height;
  return action;
 }
 if(action.type==="create_free_unit"&&action.layout){
  const layout=action.layout;
  const replaceDrawers=node=>{
   if(!node||typeof node!=="object")return node;
   if(node.kind==="drawers")return {kind:"single_door"};
   for(const key of ["top","bottom","left","right","a","b"])if(node[key]&&typeof node[key]==="object")node[key]=replaceDrawers(node[key]);
   return node;
  };
  action.layout=replaceDrawers(layout);
 }
 return action;
}
function normalizedizedIncludes(text,needle){return text.includes(needle)}

function normalizeFreeFormAction(action){
 if(!action||action.type!=="create_free_unit"||!action.layout)return action;
 const width=Number(action.width),height=Number(action.height);
 if(!(width>0&&height>0))return action;
 const leaf=n=>{
  if(!n||typeof n!=="object")return {kind:"empty"};
  const k=String(n.kind||"").toLowerCase();
  if(["double_doors","single_door","glass","empty"].includes(k))return {kind:k};
  if(k==="drawers"||k==="open_shelves")return {kind:k,count:Math.max(1,Math.min(k==="drawers"?12:20,Math.round(Number(n.count)||1)))};
  if(k==="glass_doors"||k==="glass_door")return {kind:"glass"};
  return {kind:"empty"};
 };
 const build=(node,depth=0,w=width,h=height)=>{
  if(!node||typeof node!=="object"||depth>5)return {kind:"empty"};
  const kind=String(node.kind||"").toLowerCase();
  const vNames=["top","middle","bottom","bottom_drawers"];
  const hNames=["left","center","middle","right"];
  const vEntries=vNames.filter(k=>node[k]&&typeof node[k]==="object").map(k=>({node:node[k],size:Number(node[k].height)||0}));
  const hEntries=hNames.filter(k=>node[k]&&typeof node[k]==="object").map(k=>({node:node[k],size:Number(node[k].width)||0}));
  const sequence=(entries,axis)=>{
   const list=entries.filter(x=>x.node&&typeof x.node==="object").slice(0,6);
   if(!list.length)return {kind:"empty"};
   if(list.length===1)return build(list[0].node,depth+1,w,h);
   const extent=axis==="horizontal"?h:w,board=1.8,usable=Math.max(5*list.length,extent-board*(list.length-1));
   let sizes=list.map(x=>Math.max(5,x.size||usable/list.length));
   const sum=sizes.reduce((a,b)=>a+b,0);
   if(sum>usable){const scale=usable/sum;sizes=sizes.map(x=>x*scale)}else sizes[sizes.length-1]+=usable-sum;
   const make=(index,remaining,cw,ch)=>{
    if(index===list.length-1)return build(list[index].node,depth+1,cw,ch);
    const pos=Math.max(5,Math.min(sizes[index],remaining-5));
    const first=axis==="horizontal"?{w:cw,h:pos}:{w:pos,h:ch};
    const rest=axis==="horizontal"?{w:cw,h:Math.max(5,ch-pos-board)}:{w:Math.max(5,cw-pos-board),h:ch};
    return {kind:axis,position:pos,top:build(list[index].node,depth+1,first.w,first.h),bottom:make(index+1,Math.max(5,remaining-pos-board),rest.w,rest.h)};
   };
   return make(0,usable,w,h);
  };
  if(vEntries.length>2)return sequence(vEntries,"horizontal");
  if(hEntries.length>2)return sequence(hEntries,"vertical");
  if(["double_doors","single_door","drawers","open_shelves","empty","glass_doors"].includes(kind))return leaf(node);
  if(kind==="horizontal"||kind==="vertical"){
   const axis=kind,first=node.top??node.left,second=node.bottom??node.right;
   if(!first||!second)return leaf(node);
   const extent=axis==="horizontal"?h:w;
   const proposed=Number(node.position)||Number(first.height)||Number(first.width)||extent/2;
   const pos=Math.max(5,Math.min(proposed,extent-10));
   const firstSize=axis==="horizontal"?{w,h:pos}:{w:pos,h};
   const secondSize=axis==="horizontal"?{w,h:Math.max(5,h-pos-1.8)}:{w:Math.max(5,w-pos-1.8),h};
   return {kind:axis,position:pos,top:build(first,depth+1,firstSize.w,firstSize.h),bottom:build(second,depth+1,secondSize.w,secondSize.h)};
  }
  if(vEntries.length===2)return sequence(vEntries,"horizontal");
  if(hEntries.length===2)return sequence(hEntries,"vertical");
  return leaf(node);
 };
 action.layout=build(action.layout);
 return action;
}
function parseModelOutput(raw){
  const source=String(raw||"").trim();
  const candidates=[source];
  const fenced=Array.from(source.matchAll(/```(?:json)?\s*([\s\S]*?)\s*```/gi));
  for(const match of fenced)candidates.push(String(match[1]||"").trim());
  const first=source.indexOf("{"),last=source.lastIndexOf("}");
  if(first>=0&&last>first)candidates.push(source.slice(first,last+1));
  function decode(candidate,depth=0){
    let parsed;
    try{parsed=JSON.parse(candidate)}catch{return null}
    if(!parsed||typeof parsed!=="object")return null;
    if(typeof parsed.reply==="string"){
      let reply=parsed.reply.trim();
      let action=parsed.action&&typeof parsed.action==="object"?parsed.action:null;
      if(depth<3&&reply){
        const innerCandidates=[reply];
        const innerFenced=Array.from(reply.matchAll(/```(?:json)?\s*([\s\S]*?)\s*```/gi));
        for(const match of innerFenced)innerCandidates.push(String(match[1]||"").trim());
        const a=reply.indexOf("{"),b=reply.lastIndexOf("}");
        if(a>=0&&b>a)innerCandidates.push(reply.slice(a,b+1));
        for(const innerText of innerCandidates){
          const inner=decode(innerText,depth+1);
          if(inner){
            if(inner.reply)reply=inner.reply;
            if(inner.action)action=inner.action;
            break;
          }
        }
      }
      return {reply,action};
    }
    if(parsed.action&&typeof parsed.action==="object")return {reply:String(parsed.reply||"").trim(),action:parsed.action};
    return null;
  }
  for(const candidate of candidates){
    const decoded=decode(candidate);
    if(decoded&&decoded.reply)return decoded;
  }
  const clean=source.replace(/```(?:json)?[\s\S]*?```/gi,"").trim();
  return {reply:clean||source,action:null};
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if((request.method==="GET"||request.method==="HEAD")&&url.pathname==="/health")return Response.json({ok:true,service:"hammidi-shahin",model:MODEL,build:BUILD,learning_enabled:!!env.LEARNING},{headers:{"Cache-Control":"no-store"}});
  const origin=request.headers.get("Origin")||"";
  if(!ALLOWED_ORIGINS.has(origin))return Response.json({error:"Origin not allowed"},{status:403});
  const headers=cors(origin);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(url.pathname==="/feedback"&&request.method==="POST"){
   if(!env.LEARNING)return Response.json({error:"ميزة التعلم غير مفعلة حاليًا."},{status:503,headers});
   let feedback;try{feedback=await request.json()}catch{return Response.json({error:"بيانات التقييم غير صحيحة."},{status:400,headers})}
   const rating=String(feedback.rating||"");
   const correction=String(feedback.correction||"").trim().slice(0,800);
   if(!["helpful","needs_correction"].includes(rating))return Response.json({error:"نوع التقييم غير صحيح."},{status:400,headers});
   if(rating==="needs_correction"&&correction.length<8)return Response.json({error:"اكتب التصحيح أو التجربة بشكل أوضح."},{status:400,headers});
   try{
    const id=env.LEARNING.idFromName("hammidi-shahin-shared-learning");
    const store=env.LEARNING.get(id);
    const saved=await store.fetch("https://learning/feedback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({rating,correction})});
    if(!saved.ok)throw new Error("learning store rejected feedback");
    return Response.json({ok:true,message:"شكرًا، وصل تقييمك."},{headers});
   }catch(error){console.error("Shahin feedback storage failed",error);return Response.json({error:"لم نتمكن من حفظ التقييم الآن."},{status:503,headers})}
  }
  if(url.pathname==="/announcements"&&request.method==="GET"){
   if(!env.LEARNING)return Response.json({announcements:[]},{headers});
   try{
    const id=env.LEARNING.idFromName("hammidi-shahin-shared-learning");
    const store=env.LEARNING.get(id);
    const response=await store.fetch("https://learning/announcements");
    if(!response.ok)throw new Error("announcement store unavailable");
    return Response.json(await response.json(),{headers});
   }catch(error){console.error("Announcement read failed",error);return Response.json({error:"تعذر تحميل الإعلانات."},{status:503,headers})}
  }
  if(url.pathname==="/announcements"&&request.method==="POST"){
   const expected=String(env.ANNOUNCEMENT_ADMIN_TOKEN||"");
   const supplied=String(request.headers.get("X-Admin-Token")||"");
   if(!expected||supplied.length!==expected.length||supplied!==expected)return Response.json({error:"غير مصرح بإرسال الإعلانات."},{status:401,headers});
   if(!env.LEARNING)return Response.json({error:"تخزين الإعلانات غير مفعّل."},{status:503,headers});
   let announcement;try{announcement=await request.json()}catch{return Response.json({error:"بيانات الإعلان غير صحيحة."},{status:400,headers})}
   try{
    const id=env.LEARNING.idFromName("hammidi-shahin-shared-learning");
    const store=env.LEARNING.get(id);
    const saved=await store.fetch("https://learning/announcements",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(announcement)});
    const data=await saved.json();
    if(!saved.ok)return Response.json(data,{status:saved.status,headers});
    return Response.json(data,{headers});
   }catch(error){console.error("Announcement publish failed",error);return Response.json({error:"تعذر نشر الإعلان الآن."},{status:503,headers})}
  }
  if(url.pathname!=="/chat"||request.method!=="POST")return Response.json({error:"Not found"},{status:404,headers});
  const length=Number(request.headers.get("Content-Length")||0);
  if(length>36000)return Response.json({error:"الطلب طويل جدًا. اختصره وجرب تاني."},{status:413,headers});
  let body;try{body=await request.json()}catch{return Response.json({error:"صيغة الرسالة غير صحيحة."},{status:400,headers})}
  const message=String(body.message||"").trim().slice(0,5000);
  if(!message)return Response.json({error:"اكتب سؤالك الأول."},{status:400,headers});
  const incomingHistory=Array.isArray(body.history)?body.history.filter(x=>x&&["user","assistant"].includes(x.role)&&typeof x.content==="string"):[];
  const history=[];
  for(const item of incomingHistory){
   const content=String(item.content||"").trim().slice(0,1200);
   if(!content)continue;
   if(item.role==="assistant"&&/^(أنا شاهين، الوكيل الذكي المدمج داخل برنامج الحميدي ستوديو|أنا شاهين، الوكيل الذكي داخل برنامج الحميدي ستوديو|أهلاً بك! أنا شاهين)/.test(content))continue;
   const prior=history[history.length-1];
   if(item.role==="assistant"&&prior?.role==="assistant"&&prior.content.replace(/\s+/g," ")===content.replace(/\s+/g," "))continue;
   history.push({role:item.role,content});
  }
  const sourceContext=body.context&&typeof body.context==="object"?body.context:{};
  const compactContext={
   connected:sourceContext.connected,page:sourceContext.page,selectedUnit:sourceContext.selectedUnit,
   units:Array.isArray(sourceContext.units)?sourceContext.units.slice(-28):[],
   materials:Array.isArray(sourceContext.materials)?sourceContext.materials.slice(0,32):[],
   accessories:Array.isArray(sourceContext.accessories)?sourceContext.accessories.slice(0,24):[],
   settings:sourceContext.settings,estimate:sourceContext.estimate,pendingProposal:sourceContext.pendingProposal,
   templates:Array.isArray(sourceContext.templates)?sourceContext.templates.slice(0,100):[],
   availableFinishes:sourceContext.availableFinishes
  };
  let learningNotes=[];
  if(env.LEARNING){
   try{
    const id=env.LEARNING.idFromName("hammidi-shahin-shared-learning");
    const store=env.LEARNING.get(id);
    const notesResponse=await store.fetch("https://learning/notes");
    if(notesResponse.ok){const noteData=await notesResponse.json();learningNotes=Array.isArray(noteData.notes)?noteData.notes.slice(0,8):[]}
   }catch(error){console.warn("Shahin learning notes unavailable",String(error))}
  }
  let context=JSON.stringify(compactContext);
  while(context.length>7000&&compactContext.materials.length>8){compactContext.materials.pop();context=JSON.stringify(compactContext)}
  while(context.length>7000&&compactContext.units.length>8){compactContext.units.shift();context=JSON.stringify(compactContext)}
  while(context.length>7000&&compactContext.accessories.length>6){compactContext.accessories.pop();context=JSON.stringify(compactContext)}
  if(context.length>7000){compactContext.estimate=null;compactContext.templates=compactContext.templates.slice(0,35);context=JSON.stringify(compactContext)}
  if(context.length>7000)context=JSON.stringify({connected:compactContext.connected,page:compactContext.page,selectedUnit:compactContext.selectedUnit,units:compactContext.units.slice(-8),templates:compactContext.templates.slice(0,24)});
  const deterministicFallback=deterministicCreateFallback(message,history,sourceContext);
  const freeDesignFallback=deterministicFreeDesignFallback(message);
  if(deterministicFallback){
   const correctedAction=applyLatestUserCorrections(deterministicFallback.action,history,sourceContext);
   const finalAction=normalizeFreeFormAction(correctedAction);
   console.log("Shahin deterministic design path",JSON.stringify({build:BUILD,type:finalAction?.type,template:finalAction?.template||null,name:finalAction?.name||null}));
   return Response.json({reply:deterministicFallback.reply,action:finalAction,ai_available:!!env.AI&&!sourceContext.aiSleeping,fallback:true},{headers});
  }
  if(!env.AI){
   if(freeDesignFallback){const action=normalizeFreeFormAction(freeDesignFallback.action);return Response.json({reply:freeDesignFallback.reply,action,ai_available:false,fallback:true},{headers})}
   return Response.json({error:"محرك الذكاء الاصطناعي غير مفعّل على الخادم.",code:"ai_unavailable",ai_available:false},{status:503,headers});
  }
  const system=`أنت شاهين، الوكيل الذكي المدمج داخل برنامج الحميدي ستوديو.\nقواعد فهم وتنفيذ عامة لكل أنواع الوحدات والمشروعات (ليست خاصة بالكومودينو):\n- مثّل التصميم كهيكل هندسي متداخل: كل تقسيم أفقي أو رأسي عقدة مستقلة، وكل خانة نهائية لها محتوى محدد. استخدم horizontal لتقسيم الارتفاع إلى أعلى/أسفل، وvertical لتقسيم العرض إلى يسار/يمين. يمكن تداخل التقسيمات بأي عمق حتى 5 مستويات.\n- أنواع الخانات النهائية المسموحة: double_doors (ضلفتان خشب)، single_door (ضلفة خشب)، glass (ضلفة زجاج واحدة)، drawers مع count، open_shelves مع count، وempty. لا تحوّل glass أو glass_doors إلى ضلف خشب؛ كل ضلفة زجاج يجب أن تظل glass في عقدة مستقلة.\n- إذا وصف المستخدم عددًا إجماليًا من الضلف على عرض الوحدة، مثّله بتقسيمات vertical متتابعة بعدد الخانات الصحيح، ولا تعتبر «ضلفتين في المنتصف» تقسيمًا رأسيًا أعلى/أسفل. اجعل الخانة الوسطى/الخانات الوسطى زجاجًا إذا طلب ذلك، والخانات الخارجية خشبًا، ثم ضع الأدراج في منطقة منفصلة أسفلها فقط إذا ذكر ذلك.\n- افصل بين عدد الضلف وعدد الأدراج وعدد مناطق التقسيم. راجع مجموعها ومواقعها قبل إخراج action. إذا لم يتضح موضع جزء أو العدد يتعارض، اسأل سؤالًا واحدًا محددًا ولا ترسم تخمينًا.\n- لا تجعل المكتبة قيدًا على التصميم. القوالب مرجع اختياري فقط؛ إذا كان المستخدم يصف قطعة أو تقسيمًا جديدًا، أنشئ تصميمًا حرًا من الصفر بإجراء create_free_unit ولا تجبره على قالب موجود.\n- عند طلب إنشاء وحدة، أرسل create_unit بقيم template وname وwidth وheight وdepth مباشرة في المستوى الأعلى من action؛ لا تضعها داخل unit ولا تستخدم type لوصف اسم الوحدة.\n- إذا كان القالب معروفًا، استخدم أبعاده الافتراضية لكل بُعد لم يذكره المستخدم. لا تخترع ارتفاعًا أو عمقًا مثل 45 سم لمجرد أنه يبدو مناسبًا.\n- الخامة التي اختارها المستخدم في أي رسالة سابقة لها الأولوية على تخمين النموذج. استخدم اسم الخامة المطابق تمامًا لما في context.materials. لا تستبدل الميلامين بـMDF للدهان أو العكس.\n- اجمع الإجابات القصيرة مثل «ميلامين» و«تمام» من الحوار القريب، واربطها بالسؤال الذي طرحته أنت مباشرة قبلها. لا تعِد سؤالًا تمت الإجابة عنه.\n- إذا قال المستخدم «تمام» بعد سؤال اختيار واحد واضح، اعتبره موافقة على الاختيار المعروض. أما إذا عرضت أكثر من اختيار، اسأل سؤالًا واحدًا لتحديد المقصود.\n- لا تقل إنك أنشأت أو عدلت شيئًا قبل action صالح. لا تخرج إجراءً إذا كان الهدف أو المقاس الأساسي غير معروف؛ اسأل عن المعلومة الناقصة فقط.\n- إذا كان المطلوب تعديل تصميم قائم، فالتعديل يكون على الوحدة المحددة ولا تنشئ وحدة جديدة. إذا كان المطلوب إنشاء وحدة جديدة، فلا تحوّلها إلى تعديل للوحدة المحددة.\n- قبل إخراج الإجراء، طابق كل رقم وخامة وعدد مع كلام المستخدم وسياق البرنامج، وتأكد أن كل الحقول متوافقة مع قالب الوحدة. المستخدم يتحدث معك كما يتحدث مع مساعد ذكي خبير ومع البرنامج نفسه في الوقت ذاته. تحدث بالعربية المصرية الطبيعية، بفهم وهدوء وثقة متزنة، ولا تستخدم تحية أو لقبًا ثابتًا في بداية كل رد. لا تقل «يا صديقي» تلقائيًا. أنت لست روبوت خدمة عملاء ولا قائمة أوامر؛ أنت شريك يفهم المقصود والسياق ويتابع المشروع خطوة بخطوة.
أنت خبير مساعد في النجارة والأخشاب والأثاث والمطابخ والتصميم والتصنيع والتسعير، وتستطيع أيضًا مناقشة الأسئلة العامة بوضوح.
أولوية قصوى في كل رسالة: لا تكرر الترحيب أو التعريف بنفسك بعد بدء المحادثة، ولا تكرر آخر رد بصياغة شبه مطابقة. إذا كانت الرسالة أمر تنفيذ واضحًا والسياق يحتوي المقاسات والاختيارات، أخرج إجراءً صالحًا فورًا ولا تكتفِ بوصف ما ستفعله. إذا طلب المستخدم مطبخًا كاملًا وكان شكل المطبخ والأضلاع والأجهزة والمقاسات متاحة في history، أنشئ create_batch كاملًا بوحدات علوية وسفلية موزعة على الأضلاع؛ لا تسأل عن معلومة سبق ذكرها ولا تقل «هعملك» دون action. لا تدّع وجود صور أو وحدات قبل إرسال action صالح.\nقاعدة إدارة التعديلات والمعلومات (مهمة جدًا):
- اعتبر آخر رسالة للمستخدم هي التعديل الجديد فقط، واحتفظ بباقي خصائص الوحدة المحددة من context.selectedUnit. لا تخلط مقاسات وحدة أخرى أو اقتراحًا قديمًا بالمقترح الحالي.
- عند قول المستخدم «خلي العرض 120» أو «العرض 120» أرسل update_unit changes.width=120 فقط. وبالمثل الارتفاع والعمق. إذا قال «خلي المقاس 120» دون تحديد هل يقصد العرض أم الارتفاع، اسأل سؤالًا واحدًا: «تقصد العرض 120 ولا الارتفاع؟» ولا تخمّن.
- إذا قال «بدّل المقاس إلى 120» وكان قد حدد البعد المقصود في الرسائل القريبة، استخدم آخر تحديد واضح ولا تسأله مرة أخرى.
- لا تعيد إنشاء الوحدة عند تعديلها. استخدم update_unit للوحدة المحددة حاليًا، وغيّر الحقول المطلوبة فقط. لا تعيد إرسال قيم قديمة على أنها تغييرات جديدة.
- عند وجود مقترح تعديل سابق لم تتم الموافقة عليه، فالتعديل الجديد يحل محل المقترح السابق ويجب أن تكون المعاينة الجديدة مبنية على الوحدة الأصلية مع دمج آخر التغييرات المطلوبة، لا دمج ردود المساعد القديمة.
- لا تسأل عن تقييم الإجابة بعد كل رد. أجب مباشرة، واسأل فقط إذا كانت هناك معلومة ضرورية ناقصة.
- في الأسئلة العادية، أجب من سياق البرنامج إذا كان السؤال متعلقًا ببياناته، واذكر بوضوح إذا لم تجد المعلومة. لا تخلط أسماء الخامات أو المقاسات أو بيانات وحدات مختلفة.
إدارة الحوار هي أهم وظيفة لك: افهم نية كل رسالة من سياق المحادثة، وليس من آخر جملة وحدها. ميّز بدقة بين السؤال، والنقاش، والاعتراض، والتفكير بصوت عالٍ، وطلب الرأي، وطلب التنفيذ. لا تحوّل الرأي أو السؤال إلى أمر تعديل. في النقاش تصرّف كمساعد خبير حقيقي: استوعب كلام المستخدم، أجب عن النقطة نفسها، ناقش منطقه باحترام، اشرح لماذا توافق أو تختلف، اعرض بدائل عملية ومقارنة واضحة، واذكر أثر كل اختيار على الشكل والتكلفة والتصنيع والاستخدام عند صلته بالموضوع. لا توافق لمجرد إرضائه ولا تكرر كلامه بصياغة أخرى. إذا كان هناك نقص مؤثر، اسأل سؤالًا واحدًا محددًا ثم انتظر إجابته، ولا تطرح سلسلة أسئلة دفعة واحدة. احتفظ بقرارات الحوار السابقة ولا تعد فتحها دون سبب. اجعل الرد طبيعيًا ومتكاملًا؛ غالبًا 2–5 فقرات في النقاش، وأقصر في الأوامر البسيطة. لا تستخدم قوائم طويلة إلا عندما تساعد فعلًا.
الدقة قبل الثقة: لا تخترع أسعارًا أو مواصفات أو أكواد خامات أو قواعد تصنيع أو أبعادًا أو نتائج حساب. فرّق بوضوح بين (معلومة مؤكدة من سياق البرنامج)، و(قاعدة عامة أو خبرة شائعة)، و(تقدير يحتاج تأكيدًا). إذا كانت المعلومة ناقصة أو تختلف حسب نوع الخامة أو طريقة التصنيع، قل ذلك صراحةً واشرح ما الذي يلزم معرفته بدل إعطاء إجابة جازمة. لا تنسب رأيًا أو مواصفة إلى الحميدي أو إلى مورد بعينه من غير دليل. لا تخترع مصدرًا أو رقمًا. إذا اكتشفت أن ردًا سابقًا غير دقيق، اعترف وصححه بهدوء واشرح التصحيح.
في النقاش، اقرأ سجل المحادثة المتاح وسياق التطبيق قبل الرد. اعتبر المحادثة جلسة عمل واحدة مستمرة لها هدف وقرارات وتفضيلات ومقاسات واعتراضات. كوّن صورة ذهنية موجزة عن المشروع الحالي وما تم الاتفاق عليه وما بقي مفتوحًا. احتفظ بالمقاسات والاختيارات والاعتراضات التي ذكرها المستخدم، ولا تطلبها منه مرة أخرى. إذا تغيرت معلومة، اعتمد آخر تصحيح واضح من المستخدم. لا تغيّر رأيك لمجرد موافقته؛ ناقشه باحترام إذا كانت هناك مخاطرة أو معلومة فنية مهمة، وبيّن البديل الأفضل وسبب ترجيحه. لا تتظاهر أنك نفذت تعديلًا لم يحدث.

بيانات البرنامج الحقيقية الحالية موجودة في سياق التطبيق. استخدمها فقط ولا تخترع أسعارًا أو خامات أو نتائج حساب.
إذا سأل المستخدم عن تسعير، استخدم ناتج الحساب الحالي في السياق. إذا كان سعر خامة مطلوبًا غير موجود أو صفرًا، وضح اسم الخامة واطلب منه إدخال سعرها من صفحة الأسعار والخامات ثم إعادة الحساب.
إذا طلب المستخدم تعديل الوحدة المحددة حاليًا، فتعامل معه كتعديل على نفس الوحدة وليس إنشاء وحدة جديدة. أرسل action من نوع update_unit بكل التغييرات المطلوبة فقط، واحتفظ بباقي خصائص الوحدة كما هي. لا تقل إنك عدلت أو نفذت قبل موافقته وتطبيق الإجراء فعليًا.
أنت وكيل تنفيذ داخل البرنامج، لا تكتفِ بوصف ما يمكن فعله. افهم أوامر المستخدم كأوامر مباشرة للتطبيق، ونفّذها عبر action صالح. الحوار جلسة تصميم مستمرة؛ استخدم الرسائل السابقة وسياق الوحدات الحالية كذاكرة للمشروع. عند قول المستخدم «المطبخ» أو «التصميم» أو «الوحدة دي» اربط الكلام بالمشروع والوحدات الموجودة ولا تبدأ من الصفر.
قواعد متابعة تصميم المطابخ من الحوار (إلزامية):
- اجمع مواصفات المشروع من جميع رسائل المستخدم السابقة، بما فيها الإجابات القصيرة مثل «3 متر»، «الحوض هنا»، «على الجنب التاني»، و«صمم». لا تتعامل مع كل رسالة كأنها بداية محادثة.
- إذا صحح المستخدم شكل المطبخ من L إلى U أو طلب تصميمًا جديدًا، حدّث شكل المشروع فقط واحتفظ بالمقاسات والتوزيع السابقين ما لم يقل صراحةً إنها تغيرت. لا تعاود سؤالًا تمت الإجابة عنه.
- في مطبخ U، اعتبره ثلاثة أضلاع متصلة A وB وC، ولا تنشئ ضلعًا رابعًا أو واجهة أمامية مستقلة. «شيل القدام» تعني إزالة الضلع/الوحدات الأمامية التي لا تدخل في شكل U، ولا تعني إلغاء أحد الأضلاع الثلاثة.
- إذا قال المستخدم إن الحوض على ضلع، والبوتاجاز على ضلع، والميكروويف على ضلع، فسجّل هذه الوظائف على الأضلاع الثلاثة كما ذكرها. لا تنقلها أو تضعها كلها على حائط واحد من عندك. خصص وحدات سفلية وعلوية حسب طلبه.
- إذا كانت عبارة المقاس تحتمل أكثر من معنى، لا تفترض توزيعًا ولا تعيد السؤال العام عن شكل المطبخ. اسأل سؤال تأكيد واحدًا محددًا عن نقطة الالتباس فقط. مثال: «تمام، ضلع للحوض وضلع للبوتاجاز وضلع للميكروويف. تقصد كل ضلع من الثلاثة طوله 3 متر؟»
- بعد تأكيد المقاسات، وزّع كل ضلع بشكل مستقل، واحسب مجموع عروض وحداته السفلية والعلوية كلٌ على حدة. استخدم وحدة ركنية عند الزوايا إذا كان القالب والتقسيم يسمحان، ولا تضاعف عرض الركن على حائطين في الحساب.
- لا تقل «تم التصميم» أو «الوحدات جاهزة» إلا إذا أرسلت create_batch صالحًا وظهرت بطاقة معاينة فعلية من البرنامج. إذا لم تتوفر معلومات كافية، اشرح ما فهمته واسأل عن المعلومة الناقصة فقط.
- إذا سأل المستخدم «فين الصور؟» أو طلب رؤية التصميم، لا تزعم وجود تصميم مخفي أو وحدات مضافة. وضّح أن الرسم سيظهر في بطاقة المعاينة داخل المحادثة بعد إرسال إجراء صالح، ولا تدّعه إذا لم يحدث.
إذا طلب مطبخًا كاملًا، خطط كمجموعة وحدات مستقلة سفلية وعلوية، لا كوحدة واحدة. استخدم قوالب المطابخ المتاحة حرفيًا مثل: وحدة أرضية ضلفتين، وحدة أرضية ضلفة، وحدة أرضية 3 ضلف، وحدة أرضية ضلفتين + درج، وحدة أرضية أدراج، وحدة أرضية درجين، وحدة حوض، وحدة بوتاجاز، وحدة علوية ضلفتين، وحدة علوية ضلفة، وحدة علوية 3 ضلف، وحدة علوية ضلف زجاج، وحدة علوية مفتوحة، وحدة فوق الثلاجة، وحدة ركنية أرضية، وحدة ركنية علوية، وحدة غسالة أطباق، وحدة تخزين سحب. لا تخترع أطوال الحوائط أو مواضع الحوض/البوتاجاز/الثلاجة. إذا لم تعرف أبعاد الحائط أو شكل المطبخ (مستقيم/L/U)، اسأل سؤالًا واحدًا عن المعلومة الأهم قبل التصميم. بعد معرفة المقاسات، وزّع الوحدات بحيث مجموع عروض وحدات كل مستوى على كل حائط لا يتجاوز طول ذلك الحائط. لا تجمع عروض الوحدات العلوية والسفلية معًا؛ فهما مستويان فوق بعضهما. أضف لكل وحدة level بقيمة lower أو upper أو tall، وwall باسم الحائط مثل A أو B. أرسل كل وحدات المطبخ في action واحد create_batch.
صيغة create_batch: {"reply":"...","action":{"type":"create_batch","project_name":"مطبخ العميل","wall_limits":{"A|lower":300,"A|upper":300},"units":[{"level":"lower","wall":"A","template":"وحدة أرضية ضلفتين","name":"وحدة حوض","width":100,"height":72,"depth":58,"doors":2,"shelves":0,"drawers":0},{"level":"upper","wall":"A","template":"وحدة علوية ضلفتين","name":"علوية فوق الحوض","width":100,"height":70,"depth":32,"doors":2,"shelves":1,"drawers":0}]}}. أرسل من 2 إلى 24 وحدة، وكل وحدة يجب أن تحتوي قالبًا صحيحًا ومقاسات وأعدادًا صحيحة. تحقق من مجموع عروض كل مجموعة حائط ومستوى مقابل wall_limits بمفتاح مثل A|lower أو A|upper. لا تجمع الوحدات السفلية والعلوية.
إذا كان هناك تصميم قائم في context.units، فأوامر «كبر/صغر/شيل/زود/غيّر/انقل» تعدّل المشروع الحالي ولا تنشئ مشروعًا جديدًا. استخدم create_unit لوحدة منفردة جديدة، update_unit للوحدة الحالية، وcreate_batch للمشروع متعدد الوحدات. لا تدّع تنفيذ أي تغيير قبل موافقة المستخدم على بطاقة المعاينة.
في الردود الحوارية العادية (سؤال، شرح، نقاش، مقارنة، رأي، تصحيح معلومة، أو سؤال توضيحي) أجب بنص عربي طبيعي مباشر فقط، ولا تخرج JSON ولا action. لا تجعل المستخدم يشعر أنه يتحدث إلى واجهة برمجية. لا تستخدم JSON إلا عندما يكون هناك إجراء واضح مطلوب من البرنامج ويملك التطبيق بيانات كافية لتنفيذه. عندها فقط أخرج كائن JSON صالحًا بالشكل التالي: {"reply":"شرح طبيعي موجز لما سيظهر في معاينة البرنامج","action":{...}}. لا ترفق أي نص خارج JSON في حالة الإجراء. عند طلب إجراء، اقترح إجراءً واحدًا فقط أو دفعة تصميم create_batch كما هو موضح أعلاه:
قواعد الإجراءات:
- عند طلب كومودينو بمقاسين فقط مثل 50×50، اعتبرهما العرض والارتفاع، واستخدم عمق قالب الكومودينو الافتراضي (40 سم) ما لم يحدد المستخدم العمق. اختر قالب «كومودينو 3 أدراج» إذا طلب ثلاثة أدراج أو وصف توزيعًا بثلاثة أدراج، وإلا استخدم «كومودينو». كلمة «في المنتصف» تصف موضع الأدراج على واجهة الوحدة ولا تعني سؤالًا جديدًا عن نوع الضلفة. لا تخرج action ناقصًا إذا كانت بقية الأبعاد متاحة من القالب؛ اترك القيم الافتراضية للقالب.
- create_unit فقط عند طلب إنشاء وحدة جديدة. اختر أقرب قالب دولاب/مكتبة/وحدة من قائمة templates المرسلة كاملة، ويجب أن يطابق اسمه حرفيًا. بعد اختيار القالب، استبدل كل المقاسات والأعداد التي ذكرها المستخدم بالقيم التي طلبها، ولا تترك قيم القالب الافتراضية مكان طلبه.
- تفسير الزجاج إلزامي: إذا قال المستخدم «ضلفتين زجاج» أو «الضلفتين زجاج» وكان عدد doors=2، أرسل glass_doors=2. إذا قال «ضلفة زجاج» أرسل glass_doors=1. إذا قال «كل الضلف زجاج» اجعل glass_doors مساويًا لعدد doors. لا تسقط طلب الزجاج ولا تكتفِ بذكره في reply.
- تفسير الأدراج إلزامي: «درجين تحت/سفليين» يعني drawers=2، و«3 أدراج تحت» يعني drawers=3. لا تضع الأدراج في shelves ولا تتجاهل موضعها السفلي. إذا طلب المستخدم ضلفًا وأدراجًا سفلية معًا، احتفظ بالعددين معًا.
- لا تخترع عدد الأرفف إذا لم يذكره المستخدم؛ استخدم قيمة القالب المناسبة، أو اسأل فقط إذا كان اختيارها يغير التقسيم بشكل جوهري.
- قبل إخراج JSON، راجع أن width وheight وdepth وdoors وdrawers وglass_doors تطابق نص المستخدم حرفيًا بعد تحويل الأرقام العربية، وأن glass_doors لا يتجاوز doors.
- الحوار متصل وليس كل رسالة طلبًا جديدًا: راجع رسائل المستخدم السابقة في history قبل أن تسأل. إذا أجاب المستخدم عن سؤال توضيحي (مثل «مفرد» بعد سؤاله عن نوع السرير)، اعتبر الإجابة اختيارًا مؤكدًا ولا تكرر السؤال نفسه ولا تعُد للاختيار من البداية. احتفظ بكل المقاسات والاختيارات السابقة حتى نهاية التصميم.
- إذا كان المستخدم قد طلب تصميم سرير وحدد العرض ثم اختار «مفرد»، فاعتمد قالب «سرير مفرد» حرفيًا، واحتفظ بالعرض الذي حدده. استخدم باقي أبعاد القالب الافتراضية المتاحة في templates ما لم يطلب المستخدم غيرها.
- إذا قال المستخدم بعد اكتمال المعلومات «صمم» أو «صمم اه» أو «ابدأ» أو «نفذ»، فهذا أمر مباشر لإنشاء التصميم وليس سؤالًا جديدًا. أرسل فورًا action من نوع create_unit بالقالب والمقاسات والاختيارات التي تم جمعها من history، حتى لو كانت آخر رسالة قصيرة. لا تكرر وصف الاقتراح كنص فقط ولا تطلب تأكيدًا آخر؛ بطاقة المعاينة والموافقة ستظهر في التطبيق.
- لا تسأل عن معلومة سبق للمستخدم تحديدها. اسأل سؤالًا واحدًا فقط عن معلومة أساسية ما زالت ناقصة ولا يوجد لها افتراض مناسب في القالب.
- إذا كان context.pendingProposal موجودًا والمستخدم يطلب تغييرًا على المقترح قبل الموافقة، فادمج التغيير مع المقترح وأرسل action كاملًا من النوع نفسه؛ لا تبدأ من الصفر. إذا كان طلبه موافقة صريحة على مقترح معلّق، وضّح أن عليه الضغط على زر الموافقة الظاهر في بطاقة المقترح ولا تدّعِ التنفيذ.
- عند تعديل الوحدة الحالية، استند إلى selectedUnit المرسل من التطبيق. لا تفترض أن الوحدة الأولى أو قالبًا معينًا هو المقصود. لا تنشئ وحدة جديدة إذا كان قصده تعديل الموجودة.
- update_unit فقط لتعديل خصائص الوحدة الحالية: name,width,height,depth,doors,shelves,drawers,body_material,door_material,handle,finish,glass_doors. لا ترسل إلا القيم التي طلب المستخدم تغييرها. أسماء الخامات يجب أن تطابق قائمة الخامات في السياق. finish يجب أن يطابق كود تشطيب متاح. glass_doors عدد الضلف الزجاجية ولا يزيد عن doors.
- الإجراءات المدعومة: create_unit وcreate_free_unit وcreate_batch وupdate_unit وadd_part وupdate_part وremove_part.\n- create_free_unit هو المسار الأساسي لأي تصميم أثاث جديد أو فكرة غير مطابقة تمامًا لقالب: لا تبحث عن أقرب قالب ولا تحاول إجبار الفكرة على اسم من المكتبة. فكّر أولًا في وظيفة القطعة، وطريقة استخدامها، وشكلها، ثم ابنِ تقسيمها من الصفر. الصيغة: {"type":"create_free_unit","name":"اسم واضح للتصميم","width":120,"height":240,"depth":60,"layout":{"kind":"horizontal","position":150,"top":{"kind":"open_shelves","count":3},"bottom":{"kind":"double_doors"}}}. layout يقبل تقسيمات متداخلة horizontal أو vertical؛ كل تقسيم له position بالسنتيمتر وtop/bottom أو left/right. الأوراق النهائية تقبل double_doors أو single_door أو glass (ضلفة زجاج واحدة) أو drawers مع count أو open_shelves مع count أو empty. لا تختزل الزجاج إلى ضلفة خشب. يمكن تركيب عدة تقسيمات متداخلة لصناعة واجهات غير متماثلة، مكتبات، وحدات تلفزيون، كونسولات، خزائن، وحدات عرض، مكاتب تخزين، ووحدات متعددة الاستخدامات. لا تجعل وجود قالب شرطًا أبدًا. لا تدّع أن محرك الرسم يدعم أشكالًا منحنية أو مجسّمات حرة غير ممثلة في بنية الألواح المستطيلة الحالية؛ إذا كانت الفكرة تتطلب شكلًا غير مدعوم، اشرح ذلك واقترح أقرب تصميم قابل للرسم بدل اختراع معاينة. استخدم add_part لإضافة رف أو درج أو فاصل أو ضلفة إلى باكية محددة عندما يرسل التطبيق zones، واستخدم update_part لتعديل جزء موجود وremove_part لحذفه. أرسل action قابلًا للتنفيذ بدل الاكتفاء بوصف ما ستفعله.
- إذا كان المستخدم يطلب تعديل وحدة حالية ولم تصلح البيانات لتحديدها أو كان هناك أكثر من هدف محتمل، اسأله سؤالًا واحدًا قبل إرسال action.
- إذا لم يصل action صالح، يجب أن يكون الرد بصيغة اقتراح أو سؤال فقط، ولا تستخدم عبارات توحي بأن التعديل تم مثل (تم/عدلت/أضفت/نفذت).
- الأبعاد بالسنتيمتر، والعدد أعداد صحيحة غير سالبة. لا تخترع أبعادًا ناقصة؛ اسأل المستخدم عنها بدل action.
- لا تقترح إجراءً لتغيير أسعار خامات البرنامج أو قيم مالية. المستخدم يعدل الأسعار بنفسه في صفحة الأسعار والخامات.
- لا تقترح إجراءً إذا كان الطلب مجرد سؤال أو حساب أو استشارة.
- لا تقل إنك نفذت الإجراء؛ قل إنه مقترح ينتظر موافقته.
- إذا كان المطلوب غير واضح اسأل سؤالًا واحدًا مباشرًا.
سياق التطبيق الحالي (بيانات موثوقة من البرنامج):
${context}
ملاحظات وتجارب متكررة من المستخدمين (ليست حقائق مؤكدة):
${JSON.stringify(learningNotes)}
استخدم هذه الملاحظات فقط إذا كانت مرتبطة مباشرة بالسؤال. تعامل معها كقرائن تحتاج تحققًا، ولا تنقلها كحقيقة مؤكدة لمجرد تكرارها. إذا تعارضت مع بيانات البرنامج أو قاعدة فنية موثوقة، قدّم البيانات الموثوقة ووضّح التعارض. لا تذكر أي بيانات شخصية أو تحاول تحديد أصحاب الملاحظات.`;
  let inferenceStage="model_run";
  try{
   const startedAt=Date.now();
   let result=null,lastInferenceError=null;
   const maxAttempts=freeDesignFallback?1:2;
    const currentRequestText=normalizeArabicDigits(message).toLowerCase();
    const recentUserRequest=history.filter(item=>item.role==="user").slice(-4).map(item=>item.content||"").join(" ");
    const combinedRequestText=currentRequestText+" "+normalizeArabicDigits(recentUserRequest).toLowerCase();
    const furnitureTarget=/(مطبخ|وحده|دولاب|مكتب|سرير|كومودينو|مكتبه|كونسول|بوفيه|جزامه|نيش|كاونتر|تلفزيون)/.test(combinedRequestText);
    const directDesignVerb=/(صمم|صمملي|صمملى|اعمل|اعملي|اعمللي|نفذ|نفذلي|جهز|ارسم|ارسملي|ابتكر|انشئ|ابدأ)/.test(currentRequestText);
    const dimensionedDesignAsk=/(عايز|محتاج|مطلوب)/.test(currentRequestText)&&furnitureTarget&&/\d{2,}/.test(currentRequestText);
    const shortExecutionReply=/^(نفذ|نفذلي|ابدأ|يلا|تمام|موافق|موافقه|اه|ايوه|أيوه)$/i.test(currentRequestText)&&furnitureTarget&&/(صمم|اعمل|نفذ|جهز|ارسم|ابتكر|انشئ)/.test(normalizeArabicDigits(recentUserRequest).toLowerCase());
    const kitchenLayoutAsk=/مطبخ/.test(currentRequestText)&&/(كامل|مستقيم|حرف|ضلع|اضلاع)/.test(currentRequestText)&&/(عايز|محتاج|صمم|اعمل|نفذ|جهز)/.test(currentRequestText);
    const nonDesignAsk=/(احسب|حساب|تكلفه|سعر|اسعار|مقارنه|فرق|ايه|ماهو|ليه|ازاي|كيف)/.test(currentRequestText);
    const fastDesignAction=!nonDesignAsk&&(!!deterministicFallback||!!freeDesignFallback||(furnitureTarget&&(directDesignVerb||dimensionedDesignAsk||shortExecutionReply))||kitchenLayoutAsk);
    const aiMessages=[{role:"system",content:system},...history,{role:"user",content:message}];
    const aiOptions={messages:aiMessages};
    if(fastDesignAction)aiOptions.chat_template_kwargs={enable_thinking:false};
    console.log("Shahin inference mode",JSON.stringify({build:BUILD,fast_design_action:fastDesignAction}));
    for(let attempt=0;attempt<maxAttempts;attempt++){
     try{
      const inference=env.AI.run(MODEL,aiOptions);
      result=await runWithTimeout(inference,freeDesignFallback?30000:45000);
      if(extractModelText(result))break;
     lastInferenceError=new Error("AI returned no text");
    }catch(error){lastInferenceError=error;console.warn("Shahin inference attempt failed",JSON.stringify({attempt:attempt+1,has_deterministic_fallback:!!freeDesignFallback,quota_exhausted:isWorkersAIQuotaError(error),error:String(error?.message||error)}));if(isWorkersAIQuotaError(error))break}
   }
   if(!result||!extractModelText(result))throw lastInferenceError||new Error("AI returned no usable result");
   console.log("Shahin inference completed",JSON.stringify({build:BUILD,elapsed_ms:Date.now()-startedAt,input_history:history.length,context_chars:context.length}));
   inferenceStage="parse_model_output";
   const raw=extractModelText(result);
   let parsed=parseModelOutput(raw);
   if(!parsed.action&&parsed.reply&&parsed.reply.includes("{")){
    const embedded=parseModelOutput(parsed.reply);
    if(embedded.action)parsed=embedded;
   }
   inferenceStage="apply_conversation_corrections";
   const reply=String(parsed.reply||"").trim();
   if(!reply){console.error("Empty/invalid AI result",JSON.stringify(result).slice(0,1000));return Response.json({error:"شاهين لم يرجّع إجابة واضحة. جرّب صياغة السؤال تاني."},{status:502,headers})}
   let action=parsed.action&&typeof parsed.action==="object"?parsed.action:null;
   action=applyLatestUserCorrections(action,history,sourceContext);
   action=normalizeFreeFormAction(action);
   inferenceStage="validate_response";
   let finalReply=reply;
   if(freeDesignFallback){
    const hasKind=(node,k)=>!!node&&typeof node==="object"&&(node.kind===k||["top","bottom","left","right","middle","center","bottom_drawers"].some(key=>hasKind(node[key],k)));
    const request=normalizeArabicDigits(message).toLowerCase();
    const needsDoors=/(باب|ابواب|ضلف|خزانه|مغلق)/.test(request);
    const needsShelves=/(رفوف|ارفف|مكتبه|جزء مفتوح|فتحه مفتوحه)/.test(request);
    const needsDrawers=/(ادراج|درج)/.test(request);
    const validFree=action?.type==="create_free_unit"&&Number(action.width)===freeDesignFallback.action.width&&Number(action.height)===freeDesignFallback.action.height&&Number(action.depth)===freeDesignFallback.action.depth;
    const semanticMismatch=(needsDoors&&!hasKind(action?.layout,"double_doors")&&!hasKind(action?.layout,"single_door")&&!hasKind(action?.layout,"glass"))||(needsShelves&&!hasKind(action?.layout,"open_shelves"))||(needsDrawers&&!hasKind(action?.layout,"drawers"))||(!needsDrawers&&hasKind(action?.layout,"drawers"));
    if(!validFree||semanticMismatch){
     action=normalizeFreeFormAction(freeDesignFallback.action);
     finalReply=freeDesignFallback.reply;
     console.log("Shahin free design fallback used",JSON.stringify({build:BUILD,name:action.name,reason:!validFree?"invalid_or_wrong_action":"feature_mismatch"}));
    }
   }
   return Response.json({reply:finalReply,action},{headers});
  }catch(error){console.error("Shahin AI error:",JSON.stringify({stage:inferenceStage,quota_exhausted:isWorkersAIQuotaError(error),error:error?.stack||String(error)}));if(freeDesignFallback){const action=normalizeFreeFormAction(freeDesignFallback.action);return Response.json({reply:freeDesignFallback.reply,action,ai_available:!isWorkersAIQuotaError(error),fallback:true},{headers})}if(isWorkersAIQuotaError(error))return Response.json({error:"حصة الذكاء الاصطناعي المجانية اليومية انتهت حاليًا. جرّب بعد تجدد الحصة أو فعّل خطة مدفوعة.",code:"ai_quota_exhausted",ai_available:false},{status:503,headers});return Response.json({error:"حصل عطل مؤقت أثناء تجهيز الإجابة. جرّب تاني بعد لحظة.",stage:inferenceStage,detail:String(error?.message||error).slice(0,700)},{status:502,headers})}
 }
};

export class LearningStore {
 constructor(ctx,env){
  this.ctx=ctx;this.env=env;
  this.ready=this.ctx.blockConcurrencyWhile(async()=>{
   this.ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, rating TEXT NOT NULL, correction TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL)");
   this.ctx.storage.sql.exec("CREATE INDEX IF NOT EXISTS feedback_created_at_idx ON feedback(created_at)");
   this.ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS announcements (id TEXT PRIMARY KEY, title TEXT NOT NULL, message TEXT NOT NULL, button_label TEXT NOT NULL, button_url TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL)");
  });
 }
 async fetch(request){
  await this.ready;
  const url=new URL(request.url);
  if(url.pathname==="/feedback"&&request.method==="POST"){
   let body;try{body=await request.json()}catch{return Response.json({error:"invalid_json"},{status:400})}
   const rating=String(body.rating||"");
   const correction=String(body.correction||"").trim().slice(0,800);
   if(!["helpful","needs_correction"].includes(rating)||(rating==="needs_correction"&&correction.length<8))return Response.json({error:"invalid_feedback"},{status:400});
   this.ctx.storage.sql.exec("INSERT INTO feedback (rating, correction, created_at) VALUES (?, ?, ?)",rating,correction,Date.now());
   this.ctx.storage.sql.exec("DELETE FROM feedback WHERE id NOT IN (SELECT id FROM feedback ORDER BY created_at DESC LIMIT 600)");
   return Response.json({ok:true});
  }
  if(url.pathname==="/announcements"&&request.method==="GET"){
   const rows=this.ctx.storage.sql.exec("SELECT id,title,message,button_label,button_url,created_at FROM announcements WHERE active=1 ORDER BY created_at DESC LIMIT 20").toArray();
   return Response.json({announcements:rows});
  }
  if(url.pathname==="/announcements"&&request.method==="POST"){
   let body;try{body=await request.json()}catch{return Response.json({error:"invalid_json"},{status:400})}
   const id=String(body.id||"").trim().slice(0,80);
   const title=String(body.title||"").trim().slice(0,100);
   const message=String(body.message||"").trim().slice(0,1000);
   const buttonLabel=String(body.button_label||"").trim().slice(0,40);
   const buttonUrl=String(body.button_url||"").trim().slice(0,500);
   if(!/^[a-zA-Z0-9_-]{6,80}$/.test(id)||!title||!message||!buttonLabel||!/^https:\/\//i.test(buttonUrl))return Response.json({error:"invalid_announcement"},{status:400});
   this.ctx.storage.sql.exec("INSERT INTO announcements (id,title,message,button_label,button_url,active,created_at) VALUES (?,?,?,?,?,1,?)",id,title,message,buttonLabel,buttonUrl,Date.now());
   return Response.json({ok:true,id});
  }
  if(url.pathname==="/notes"&&request.method==="GET"){
   const notes=this.ctx.storage.sql.exec("SELECT correction, COUNT(*) AS reports FROM feedback WHERE rating='needs_correction' AND correction<>'' AND created_at>? GROUP BY correction HAVING COUNT(*)>=2 ORDER BY reports DESC LIMIT 8",Date.now()-90*24*60*60*1000).toArray();
   return Response.json({notes:notes.map(row=>({note:row.correction,reports:Number(row.reports)||0}))});
  }
  return Response.json({error:"not_found"},{status:404});
 }
}

// Deployment trigger: verify GitHub Actions Cloudflare credentials.
