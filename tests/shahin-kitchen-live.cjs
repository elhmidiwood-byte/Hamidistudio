const endpoint=process.env.SHAHIN_TEST_ENDPOINT||"https://hammidi-shahin.elhmidiwood.workers.dev/chat";
const templates=[
"وحدة أرضية ضلفتين","وحدة أرضية ضلفة","وحدة أرضية 3 ضلف","وحدة أرضية ضلفتين + درج",
"وحدة أرضية أدراج","وحدة أرضية درجين","وحدة حوض","وحدة بوتاجاز","وحدة علوية ضلفتين",
"وحدة علوية ضلفة","وحدة علوية 3 ضلف","وحدة علوية ضلف زجاج","وحدة علوية مفتوحة",
"وحدة فوق الثلاجة","دولاب مطبخ عالي","وحدة ركنية أرضية","وحدة ركنية علوية",
"وحدة غسالة أطباق","وحدة تخزين سحب"
];
const cases=[
{name:"مستقيم",walls:{A:300},required:["A"],min:4,exact:{"A|lower":300,"A|upper":300},mustHave:[{template:"وحدة حوض",width:80,level:"lower"},{template:"وحدة بوتاجاز",width:60,level:"lower"},{template:"وحدة علوية ضلفة",width:60,level:"upper",wall:"A"}],message:"صمم مطبخ مستقيم على ضلع واحد A طوله 300 سم. نفّذ هذه الوحدات السفلية بالأبعاد المحددة دون تغيير: وحدة حوض 80 سم، وحدة بوتاجاز 60 سم، وحدة أرضية ضلفتين 100 سم، وحدة أرضية ضلفة 60 سم. مجموعها 300 سم. ونفّذ الوحدات العلوية: وحدة علوية ضلفتين 80 سم، وحدة علوية ضلفتين 80 سم، وحدة علوية 3 ضلف 80 سم، وحدة علوية ضلفة 60 سم. مجموعها 300 سم. لا تخترع وحدات أو تغيّر أي عرض أو تحذف وحدة. wall_limits هي A|lower=300 وA|upper=300. أرسل create_batch بهذه الوحدات بالضبط."},
{name:"L",walls:{A:240,B:180},required:["A","B"],min:8,exact:{"A|lower":240,"A|upper":240,"B|lower":180,"B|upper":180},mustHave:[{template:"وحدة حوض",level:"lower",wall:"A"},{template:"وحدة بوتاجاز",level:"lower",wall:"B"},{template:"وحدة ركنية أرضية",level:"lower",wall:"A"},{template:"وحدة ركنية علوية",level:"upper",wall:"A"}],message:"صمم مطبخ حرف L على ضلعين. نفّذ الوحدات التالية حرفيًا. الضلع A طوله 240: سفلي ركنية أرضية 60 + وحدة حوض 80 + أرضية ضلفتين 100. علوي ركنية علوية 60 + علوية ضلفتين 90 + علوية ضلفتين 90. الضلع B طوله 180: سفلي وحدة بوتاجاز 60 + أرضية ضلفتين 120. علوي علوية ضلفتين 60 + علوية 3 ضلف 120. مجموع كل مستوى على كل ضلع يساوي طوله بالضبط. wall_limits: A|lower=240 وA|upper=240 وB|lower=180 وB|upper=180. لا تضف ضلعًا ثالثًا ولا تغيّر المقاسات أو القوالب."},
{name:"U",walls:{A:240,B:180,C:240},required:["A","B","C"],min:12,exact:{"A|lower":240,"A|upper":240,"B|lower":180,"B|upper":180,"C|lower":240,"C|upper":240},mustHave:[{template:"وحدة حوض",level:"lower",wall:"A"},{template:"وحدة بوتاجاز",level:"lower",wall:"B"},{template:"وحدة ركنية أرضية",level:"lower",count:2},{template:"وحدة ركنية علوية",level:"upper",count:2}],message:"صمم مطبخ حرف U بثلاثة أضلاع فقط. نفّذ الوحدات التالية حرفيًا. الضلع A طوله 240: سفلي ركنية أرضية 60 + وحدة حوض 80 + أرضية ضلفتين 100. علوي ركنية علوية 60 + علوية ضلفتين 90 + علوية ضلفتين 90. الضلع B طوله 180: سفلي وحدة بوتاجاز 60 + أرضية ضلفتين 60 + أرضية ضلفتين 60. علوي علوية ضلفتين 60 + علوية 3 ضلف 120. الضلع C طوله 240: سفلي ركنية أرضية 60 + أرضية ضلفتين 100 + أرضية ضلفتين 80. علوي ركنية علوية 60 + علوية 3 ضلف 100 + علوية ضلفتين 80. مجموع كل مستوى على كل ضلع يساوي طوله بالضبط. wall_limits: A|lower=240 وA|upper=240 وB|lower=180 وB|upper=180 وC|lower=240 وC|upper=240. لا تضف ضلعًا رابعًا ولا تغيّر المقاسات أو القوالب."}
];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function run(c){
 const message=c.message+"\nالتزم حرفيًا بهذه القوالب المتاحة فقط ولا تخترع أي اسم قالب: "+templates.join("، ")+". استخدم قالب وحدة حوض للحوض ووحدة بوتاجاز للبوتاجاز. لا تستخدم أي قالب علوي غير موجود بالقائمة، ولا تنشئ أدراجًا علوية لأن قالبها غير متاح. كل وحدة علوية يجب أن تستخدم قالبًا يبدأ بكلمة وحدة علوية أو وحدة ركنية علوية أو وحدة فوق الثلاجة. كل وحدة سفلية يجب أن تستخدم قالبًا سفليًا متاحًا. اكتب height وdepth أرقامًا فقط: السفلية height=72 depth=58، والعلوية height=70 depth=32. لا تكتب عبارات مثل محددة بالقالب. كل عدد doors وdrawers وshelves يجب أن يكون رقمًا صحيحًا. قالب ضلفتين يعني doors=2، قالب ضلفة يعني doors=1، قالب 3 ضلف يعني doors=3، قالب مفتوحة يعني doors=0، ولا توجد أدراج علوية.\n";
 let data=null,lastError=null;
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","Origin":"https://elhmidiwood-byte.github.io"},body:JSON.stringify({message,history:[],context:{connected:true,templates,units:[]}}),signal:AbortSignal.timeout(180000),cache:"no-store"});
   const raw=await response.text();try{data=JSON.parse(raw)}catch{throw Error("non-JSON response "+raw.slice(0,600))}
   if(!response.ok){
    const error=Error("HTTP "+response.status+" "+JSON.stringify(data).slice(0,1000));
    error.retryable=response.status===502&&String(data.detail||"").includes("timed out");
    throw error;
   }
   if(!data.reply||data.fallback===true||data.ai_available===false)throw Error("AI fallback/unavailable: "+JSON.stringify(data).slice(0,1000));
   lastError=null;break;
  }catch(error){
   lastError=error;
   if(!error.retryable||attempt===1)throw error;
   console.log("KITCHEN_RETRY "+c.name+" after transient model timeout");
   await wait(20000);
  }
 }
 if(lastError)throw lastError;
 const a=data.action;console.log("KITCHEN_ACTION "+JSON.stringify(a));if(!a||a.type!=="create_batch"||!Array.isArray(a.units)||a.units.length<c.min)throw Error("Invalid create_batch: "+JSON.stringify(a).slice(0,1600));
 const sums={};const seen=new Set();
 for(const u of a.units){
  if(!c.required.includes(u.wall))throw Error("Unexpected wall "+u.wall);
  if(!["lower","upper","tall"].includes(u.level))throw Error("Bad level "+u.level);
  if(!templates.includes(u.template))throw Error("Bad template "+u.template);
  const upperAllowed=["وحدة علوية ضلفتين","وحدة علوية ضلفة","وحدة علوية 3 ضلف","وحدة علوية ضلف زجاج","وحدة علوية مفتوحة","وحدة ركنية علوية","وحدة فوق الثلاجة"];
  const lowerAllowed=["وحدة أرضية ضلفتين","وحدة أرضية ضلفة","وحدة أرضية 3 ضلف","وحدة أرضية ضلفتين + درج","وحدة أرضية أدراج","وحدة أرضية درجين","وحدة حوض","وحدة بوتاجاز","وحدة ركنية أرضية","وحدة غسالة أطباق","وحدة تخزين سحب"];
  if(u.level==="upper"&&!upperAllowed.includes(u.template))throw Error("Invalid upper template "+u.template);
  if(u.level==="lower"&&!lowerAllowed.includes(u.template))throw Error("Invalid lower template "+u.template);
  // Match the app's safeAction() behavior: omitted count fields inherit the
  // selected catalog template defaults before the unit is added to the project.
  const catalogCounts={
   "وحدة أرضية ضلفتين":{doors:2,shelves:1,drawers:0},
   "وحدة أرضية ضلفة":{doors:1,shelves:1,drawers:0},
   "وحدة أرضية 3 ضلف":{doors:3,shelves:1,drawers:0},
   "وحدة أرضية ضلفتين + درج":{doors:2,shelves:1,drawers:1},
   "وحدة أرضية أدراج":{doors:0,shelves:0,drawers:3},
   "وحدة أرضية درجين":{doors:0,shelves:0,drawers:2},
   "وحدة حوض":{doors:2,shelves:0,drawers:0},
   "وحدة بوتاجاز":{doors:0,shelves:0,drawers:1},
   "وحدة علوية ضلفتين":{doors:2,shelves:1,drawers:0},
   "وحدة علوية ضلفة":{doors:1,shelves:1,drawers:0},
   "وحدة علوية 3 ضلف":{doors:3,shelves:1,drawers:0},
   "وحدة علوية ضلف زجاج":{doors:2,shelves:1,drawers:0},
   "وحدة علوية مفتوحة":{doors:0,shelves:2,drawers:0},
   "وحدة فوق الثلاجة":{doors:2,shelves:0,drawers:0},
   "دولاب مطبخ عالي":{doors:2,shelves:4,drawers:0},
   "وحدة ركنية أرضية":{doors:2,shelves:1,drawers:0},
   "وحدة ركنية علوية":{doors:2,shelves:1,drawers:0},
   "وحدة غسالة أطباق":{doors:0,shelves:0,drawers:0}
  };
  const defaults=catalogCounts[u.template];
  if(!defaults)throw Error("Missing catalog count defaults for "+u.template);
  const counts={};
  for(const key of ["doors","drawers","shelves"]){
   const raw=u[key]===undefined||u[key]===null||u[key]===""?defaults[key]:u[key];
   const value=Number(raw);
   if(!Number.isInteger(value)||value<0)throw Error("Door/drawer/shelf counts must resolve to non-negative integers "+JSON.stringify({unit:u,key,raw}));
   counts[key]=value;
  }
  if(u.level==="upper"&&counts.drawers>0)throw Error("Upper unit unexpectedly has drawers "+JSON.stringify(u));
  if(/ضلفتين/.test(u.template)&&counts.doors!==2)throw Error("Two-door template has wrong door count "+JSON.stringify({unit:u,counts}));
  if(/3 ضلف/.test(u.template)&&counts.doors!==3)throw Error("Three-door template has wrong door count "+JSON.stringify({unit:u,counts}));
  if(/ضلفة/.test(u.template)&&counts.doors!==1)throw Error("Single-door template has wrong door count "+JSON.stringify({unit:u,counts}));
  if(/مفتوحة/.test(u.template)&&counts.doors!==0)throw Error("Open upper template must have zero doors "+JSON.stringify({unit:u,counts}));
  for(const k of ["width","height","depth"])if(!(Number(u[k])>0&&Number(u[k])<=1000))throw Error("Bad "+k+" "+JSON.stringify(u));
  const key=u.wall+"|"+u.level;sums[key]=(sums[key]||0)+Number(u.width);seen.add(u.wall+"|"+u.level);
 }
 for(const wall of c.required)for(const level of ["lower","upper"]){
  const key=wall+"|"+level;
  if(!seen.has(key))throw Error("Missing "+key);
  if(!(Number(a.wall_limits?.[key])>0))throw Error("Missing wall limit "+key);
  if(Number(a.wall_limits[key])!==c.walls[wall])throw Error("Wrong wall limit "+key);
  if(sums[key]>c.walls[wall]+0.5)throw Error("Overrun "+key+": "+sums[key]+" > "+c.walls[wall]);
  if(c.exact&&Math.abs(sums[key]-c.exact[key])>0.5)throw Error("Incomplete wall "+key+": "+sums[key]+" != "+c.exact[key]);
 }
 for(const required of (c.mustHave||[])){const matches=a.units.filter(u=>u.template===required.template&&u.level===required.level&&(required.wall===undefined||u.wall===required.wall)&&(required.width===undefined||Number(u.width)===required.width));if(matches.length<(required.count||1))throw Error("Missing required unit "+JSON.stringify(required));}
 return {units:a.units.length,wall_limits:a.wall_limits,sums};
}
(async()=>{
 const out=[];
 for(const c of cases){
  const start=Date.now();
  try{const result=await run(c);out.push({case:c.name,status:"PASS",elapsed_seconds:Math.round((Date.now()-start)/1000),...result});console.log("KITCHEN_PASS "+JSON.stringify(out.at(-1)))}
  catch(e){out.push({case:c.name,status:"FAIL",elapsed_seconds:Math.round((Date.now()-start)/1000),error:String(e.message||e)});console.error("KITCHEN_FAIL "+JSON.stringify(out.at(-1)));break}
  await wait(15000);
 }
 console.log("KITCHEN_SUMMARY "+JSON.stringify({passed:out.filter(x=>x.status==="PASS").length,failed:out.filter(x=>x.status==="FAIL").length,results:out}));
 if(out.some(x=>x.status==="FAIL")||out.length!==cases.length)process.exitCode=1;
})().catch(e=>{console.error("FATAL",e.stack||e);process.exit(1)});
