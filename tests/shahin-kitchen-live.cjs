const endpoint=process.env.SHAHIN_TEST_ENDPOINT||"https://hammidi-shahin.elhmidiwood.workers.dev/chat";
const templates=[
"وحدة أرضية ضلفتين","وحدة أرضية ضلفة","وحدة أرضية 3 ضلف","وحدة أرضية ضلفتين + درج",
"وحدة أرضية أدراج","وحدة أرضية درجين","وحدة حوض","وحدة بوتاجاز","وحدة علوية ضلفتين",
"وحدة علوية ضلفة","وحدة علوية 3 ضلف","وحدة علوية ضلف زجاج","وحدة علوية مفتوحة",
"وحدة فوق الثلاجة","دولاب مطبخ عالي","وحدة ركنية أرضية","وحدة ركنية علوية",
"وحدة غسالة أطباق","وحدة تخزين سحب"
];
const cases=[
{name:"مستقيم",walls:{A:300},required:["A"],min:4,message:"صمم مطبخ مستقيم على ضلع واحد A طوله 300 سم. أريد وحدات سفلية مجموع عرضها 300 سم بالضبط: وحدة حوض 80 سم، وحدة بوتاجاز 60 سم، ووحدات تخزين تكمل المساحة. وأريد وحدات علوية مجموع عرضها 300 سم بالضبط موزعة فوقها. أرسل create_batch صالحًا بوحدات مستقلة."},
{name:"L",walls:{A:240,B:180},required:["A","B"],min:8,message:"صمم مطبخ حرف L على ضلعين متصلين: A طوله 240 سم للحوض والتخزين، وB طوله 180 سم للبوتاجاز والتخزين. أريد وحدة ركنية أرضية وعلوية عند الزاوية، وباقي الوحدات موزعة على الضلعين. مجموع عروض الوحدات السفلية على كل ضلع لا يتجاوز طوله، وكذلك العلوية. لا تضف ضلعًا ثالثًا. أرسل create_batch صالحًا."},
{name:"U",walls:{A:240,B:180,C:240},required:["A","B","C"],min:12,message:"صمم مطبخ حرف U بثلاثة أضلاع فقط: A طوله 240 سم للحوض، B طوله 180 سم للبوتاجاز، C طوله 240 سم للتخزين والميكروويف. أريد وحدات ركنية عند الزاويتين، ووحدات علوية وسفلية على الأضلاع الثلاثة. لا تضف ضلعًا رابعًا. مجموع عروض كل مستوى على كل ضلع لا يتجاوز طول الضلع. أرسل create_batch صالحًا."}
];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function run(c){
 const message=c.message+"\nالتزم حرفيًا بهذه القوالب المتاحة فقط ولا تخترع أي اسم قالب: "+templates.join("، ")+". استخدم قالب وحدة حوض للحوض ووحدة بوتاجاز للبوتاجاز. لا تستخدم أي قالب علوي غير موجود بالقائمة، ولا تنشئ أدراجًا علوية لأن قالبها غير متاح. كل وحدة علوية يجب أن تستخدم قالبًا يبدأ بكلمة وحدة علوية أو وحدة ركنية علوية أو وحدة فوق الثلاجة. كل وحدة سفلية يجب أن تستخدم قالبًا أرضيًا أو وحدة حوض أو وحدة بوتاجاز أو وحدة ركنية أرضية أو وحدة غسالة أطباق أو وحدة تخزين سحب.\n";\n const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","Origin":"https://elhmidiwood-byte.github.io"},body:JSON.stringify({message,history:[],context:{connected:true,templates,units:[]}}),signal:AbortSignal.timeout(180000),cache:"no-store"});
 const raw=await response.text();let data;try{data=JSON.parse(raw)}catch{throw Error("non-JSON response "+raw.slice(0,600))}
 if(!response.ok)throw Error("HTTP "+response.status+" "+JSON.stringify(data).slice(0,1000));
 if(!data.reply||data.fallback===true||data.ai_available===false)throw Error("AI fallback/unavailable: "+JSON.stringify(data).slice(0,1000));
 const a=data.action;console.log("KITCHEN_ACTION "+JSON.stringify(a));if(!a||a.type!=="create_batch"||!Array.isArray(a.units)||a.units.length<c.min)throw Error("Invalid create_batch: "+JSON.stringify(a).slice(0,1600));
 const sums={};const seen=new Set();
 for(const u of a.units){
  if(!c.required.includes(u.wall))throw Error("Unexpected wall "+u.wall);
  if(!["lower","upper","tall"].includes(u.level))throw Error("Bad level "+u.level);
  if(!templates.includes(u.template))throw Error("Bad template "+u.template);
  for(const k of ["width","height","depth"])if(!(Number(u[k])>0&&Number(u[k])<=1000))throw Error("Bad "+k+" "+JSON.stringify(u));
  const key=u.wall+"|"+u.level;sums[key]=(sums[key]||0)+Number(u.width);seen.add(u.wall+"|"+u.level);
 }
 for(const wall of c.required)for(const level of ["lower","upper"]){
  const key=wall+"|"+level;
  if(!seen.has(key))throw Error("Missing "+key);
  if(!(Number(a.wall_limits?.[key])>0))throw Error("Missing wall limit "+key);
  if(Number(a.wall_limits[key])!==c.walls[wall])throw Error("Wrong wall limit "+key);
  if(sums[key]>c.walls[wall]+0.5)throw Error("Overrun "+key+": "+sums[key]+" > "+c.walls[wall]);
 }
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
