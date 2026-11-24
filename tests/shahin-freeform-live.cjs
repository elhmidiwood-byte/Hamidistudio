const endpoint=process.env.SHAHIN_TEST_ENDPOINT||"https://hammidi-shahin-speed-test.elhmidiwood.workers.dev/chat";
const cases=[
{name:"مكتبة حائط غير متماثلة",message:"صمم مكتبة حائط عائمة غير متماثلة من الصفر، عرض 180 سم وارتفاع 210 سم وعمق 30 سم، فيها رفوف مفتوحة متفاوتة وخزانة سفلية بأبواب. ابتكر تقسيمًا عمليًا ومتوازنًا ولا تستخدم قالبًا جاهزًا.",w:180,h:210,d:30,needsShelves:true,needsDoors:true},
{name:"كونسول مدخل",message:"ابتكر وحدة كونسول مدخل منزل بعرض 140 سم وارتفاع 95 سم وعمق 35 سم، بتقسيم غير متماثل: جزء مفتوح للمفاتيح والديكور وجزء مغلق للتخزين. التصميم جديد وليس من المكتبة.",w:140,h:95,d:35,needsShelves:true,needsDoors:true},
{name:"دولاب بضلفتين ودرجين",message:"دولاب ضلفتين مع درجين سفليين 120×240 سم جاهز",w:120,h:240,d:60,needsShelves:false,needsDoors:true,needsDrawers:2,doorKind:"double_doors"},
{name:"دولاب بضلفة ودرجين",message:"اعمل دولاب 120×220 سم بضلفة فوق ودرجين تحت",w:120,h:220,d:60,needsShelves:false,needsDoors:true,needsDrawers:2,doorKind:"single_door"}
];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function hasKind(node,kind){if(!node||typeof node!=="object")return false;if(node.kind===kind)return true;return ["top","bottom","left","right","a","b","middle","center"].some(k=>hasKind(node[k],kind))}
async function run(c){
 const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","Origin":"https://elhmidiwood-byte.github.io"},body:JSON.stringify({message:c.message,history:[],context:{connected:true,templates:[]}}),signal:AbortSignal.timeout(180000),cache:"no-store"});
 const raw=await response.text();let data;try{data=JSON.parse(raw)}catch{throw Error("Non-JSON response "+raw.slice(0,500))}
 if(!response.ok)throw Error("HTTP "+response.status+" "+JSON.stringify(data).slice(0,900));
 const a=data.action;
 if(!a||a.type!=="create_free_unit")throw Error("No create_free_unit action: "+JSON.stringify(data).slice(0,1200));
 for(const [key,value] of [["width",c.w],["height",c.h],["depth",c.d]])if(Number(a[key])!==value)throw Error("Wrong "+key+" expected "+value+" got "+a[key]);
 if(!a.layout||typeof a.layout!=="object")throw Error("Missing layout tree");
 if(c.needsShelves&&!hasKind(a.layout,"open_shelves"))throw Error("Missing open shelves");
 if(c.needsDoors&&!hasKind(a.layout,"double_doors")&&!hasKind(a.layout,"single_door")&&!hasKind(a.layout,"glass"))throw Error("Missing closed storage");
 if(c.needsDrawers){const drawerNodes=[];const visit=n=>{if(!n||typeof n!=="object")return;if(n.kind==="drawers")drawerNodes.push(n);for(const k of ["top","bottom","left","right","a","b"])visit(n[k])};visit(a.layout);if(!drawerNodes.some(n=>Number(n.count)===c.needsDrawers))throw Error("Wrong drawer count "+JSON.stringify(drawerNodes));}
 if(c.doorKind&&!hasKind(a.layout,c.doorKind))throw Error("Wrong door type");
 return {type:a.type,dimensions:[a.width,a.height,a.depth],layout:a.layout,source:data.fallback?"fallback":"AI"};
}
(async()=>{
 const results=[];
 for(const c of cases){
  const start=Date.now();
  try{const result=await run(c);results.push({name:c.name,status:"PASS",elapsed_seconds:Math.round((Date.now()-start)/1000),...result});console.log("FREEFORM_PASS "+JSON.stringify(results.at(-1)))}
  catch(e){results.push({name:c.name,status:"FAIL",error:String(e.message||e)});console.error("FREEFORM_FAIL "+JSON.stringify(results.at(-1)));break}
  await wait(10000);
 }
 console.log("FREEFORM_SUMMARY "+JSON.stringify({passed:results.filter(x=>x.status==="PASS").length,failed:results.filter(x=>x.status==="FAIL").length,results}));
 if(results.length!==cases.length||results.some(x=>x.status==="FAIL"))process.exitCode=1;
})().catch(e=>{console.error("FREEFORM_FATAL",e.stack||e);process.exit(1)});
