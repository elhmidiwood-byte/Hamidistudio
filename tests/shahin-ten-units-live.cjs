const endpoint=process.env.SHAHIN_TEST_ENDPOINT||"https://hammidi-shahin-speed-test.elhmidiwood.workers.dev/chat";
const scenarios=[
{name:"مكتب بدرجين",template:"مكتب بدرجين",w:120,h:75,d:60},
{name:"سرير 140",template:"سرير 140 (راسية عالية)",w:140,h:120,d:200},
{name:"دولاب 4 ضلف",template:"دولاب 4 ضلف",w:200,h:240,d:60},
{name:"جزامة",template:"جزامة (أحذية)",w:80,h:110,d:30},
{name:"مكتبة بأدراج",template:"مكتبة بأدراج سفلية",w:100,h:200,d:35},
{name:"كونسول بدرجين",template:"كونسول بدرجين",w:110,h:82,d:35},
{name:"بوفيه بأدراج",template:"بوفيه بأدراج",w:160,h:90,d:45},
{name:"وحدة تلفزيون معلقة",template:"وحدة تلفزيون معلقة",w:180,h:35,d:38},
{name:"كاونتر كاشير",template:"كاونتر كاشير",w:150,h:105,d:60},
{name:"نيش ضلف زجاج",template:"نيش ضلف زجاج",w:100,h:200,d:40}
];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function run(s){
 const message='صمم وحدة جديدة من قالب "'+s.template+'" بمقاس العرض '+s.w+' سم والارتفاع '+s.h+' سم والعمق '+s.d+' سم. استخدم القالب المحدد والمقاسات كما هي، وأرسل إجراء معاينة صالحًا الآن.';
 const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","Origin":"https://elhmidiwood-byte.github.io"},body:JSON.stringify({message,history:[],context:{connected:true,templates:[s.template]}}),signal:AbortSignal.timeout(30000),cache:"no-store"});
 const raw=await response.text();let data;try{data=JSON.parse(raw)}catch{throw Error("Non-JSON response "+raw.slice(0,500))}
 if(!response.ok)throw Error("HTTP "+response.status+" "+JSON.stringify(data).slice(0,700));
 const a=data.action;
 if(!a||a.type!=="create_unit")throw Error("No usable create_unit action: "+JSON.stringify(data).slice(0,1000));
 if(a.template!==s.template)throw Error("Wrong template expected "+s.template+" got "+a.template);
 for(const [key,value] of [["width",s.w],["height",s.h],["depth",s.d]])if(Number(a[key])!==value)throw Error("Wrong "+key+" expected "+value+" got "+a[key]);
 return {type:a.type,template:a.template,dimensions:[a.width,a.height,a.depth],path:data.fallback?"deterministic":"AI"};
}
(async()=>{
 const results=[];
 for(const s of scenarios){
  const start=Date.now();
  try{const result=await run(s);results.push({name:s.name,status:"PASS",elapsed_seconds:Math.round((Date.now()-start)/1000),...result});console.log("UNIT_PASS "+JSON.stringify(results.at(-1)))}
  catch(e){results.push({name:s.name,status:"FAIL",error:String(e.message||e)});console.error("UNIT_FAIL "+JSON.stringify(results.at(-1)));break}
  await sleep(500);
 }
 const passed=results.filter(x=>x.status==="PASS").length,failed=results.length-passed;
 console.log("UNIT_SUMMARY "+JSON.stringify({passed,failed,total:scenarios.length,results}));
 if(failed||passed!==scenarios.length)process.exitCode=1;
})().catch(e=>{console.error("UNIT_FATAL",e.stack||e);process.exit(1)});
