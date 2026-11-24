const endpoint = "https://hammidi-shahin.elhmidiwood.workers.dev/chat";
const kitchenTemplates = [
  "وحدة أرضية ضلفتين","وحدة أرضية ضلفة","وحدة أرضية 3 ضلف",
  "وحدة أرضية ضلفتين + درج","وحدة أرضية أدراج","وحدة أرضية درجين",
  "وحدة حوض","وحدة بوتاجاز","وحدة علوية ضلفتين","وحدة علوية ضلفة",
  "وحدة علوية 3 ضلف","وحدة علوية ضلف زجاج","وحدة علوية مفتوحة",
  "وحدة فوق الثلاجة","دولاب مطبخ عالي","وحدة ركنية أرضية",
  "وحدة ركنية علوية","وحدة غسالة أطباق","وحدة تخزين سحب"
];
const allTemplates = [
  ...kitchenTemplates,
  "مكتب بدرجين","سرير 140 (راسية عالية)","دولاب 4 ضلف",
  "جزامة (أحذية)","مكتبة بأدراج سفلية","كونسول بدرجين",
  "بوفيه بأدراج","وحدة تلفزيون معلقة","كاونتر كاشير",
  "نيش ضلف زجاج","كومودينو ضلفة ودرج"
];
const scenarios = [
  {name:"كونسول بدرجين",template:"كونسول بدرجين",w:110,h:82,d:35},
  {name:"بوفيه بأدراج",template:"بوفيه بأدراج",w:160,h:90,d:45},
  {name:"وحدة تلفزيون معلقة",template:"وحدة تلفزيون معلقة",w:180,h:35,d:38},
  {name:"كاونتر كاشير",template:"كاونتر كاشير",w:150,h:105,d:60},
  {name:"نيش ضلف زجاج",template:"نيش ضلف زجاج",w:100,h:200,d:40}
];
const kitchenScenarios = [
  {
    name:"مطبخ مستقيم",
    walls:{A:300},
    requiredWalls:["A"],
    minUnits:4,
    history:[
      {role:"user",content:"عايز مطبخ كامل مستقيم على ضلع واحد."},
      {role:"assistant",content:"تمام، ابعت طول الضلع ومكان الحوض والبوتاجاز والثلاجة."},
      {role:"user",content:"الضلع A طوله 300 سم. الحوض 80 سم ناحية الشمال، والبوتاجاز 60 سم في المنتصف، والثلاجة في نهاية اليمين وخارج طول الوحدات. عايز وحدات سفلية وعلوية."}
    ]
  },
  {
    name:"مطبخ حرف L",
    walls:{A:240,B:180},
    requiredWalls:["A","B"],
    minUnits:6,
    history:[
      {role:"user",content:"عايز مطبخ كامل حرف L على ضلعين."},
      {role:"assistant",content:"تمام، حدد طول كل ضلع ومكان الحوض والبوتاجاز."},
      {role:"user",content:"الضلع A طوله 240 سم وعليه الحوض ناحية الطرف، والضلع B طوله 180 سم وعليه البوتاجاز. عايز وحدة ركنية عند الزاوية ووحدات سفلية وعلوية على الضلعين."}
    ]
  },
  {
    name:"مطبخ حرف U",
    walls:{A:240,B:180,C:240},
    requiredWalls:["A","B","C"],
    minUnits:8,
    history:[
      {role:"user",content:"عايز مطبخ كامل حرف U بثلاثة أضلاع متصلة."},
      {role:"assistant",content:"تمام، ابعت طول الأضلاع ووظيفة كل ضلع."},
      {role:"user",content:"الضلع A طوله 240 سم للحوض، والضلع B طوله 180 سم للبوتاجاز، والضلع C طوله 240 سم للميكروويف والتخزين. عايز وحدات سفلية وعلوية على الأضلاع الثلاثة، ووحدات ركنية مناسبة عند الزوايا، من غير ضلع رابع."}
    ]
  }
];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function ask(message, history, context) {
  const response = await fetch(endpoint, {
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      "Origin":"https://elhmidiwood-byte.github.io"
    },
    body:JSON.stringify({message,history,context}),
    signal:AbortSignal.timeout(180000),
    cache:"no-store"
  });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); } catch { throw new Error("Worker returned non-JSON: "+raw.slice(0,500)); }
  if (!response.ok) throw new Error("HTTP "+response.status+": "+JSON.stringify(data).slice(0,900));
  if (!data || typeof data.reply !== "string" || !data.reply.trim()) throw new Error("Missing Arabic reply: "+JSON.stringify(data).slice(0,900));
  if (data.ai_available === false || data.fallback === true) throw new Error("AI did not run; fallback response cannot count as a live AI scenario.");
  return data;
}
function assertDimensions(action, scenario) {
  if (!action || !["create_unit","create_free_unit"].includes(action.type)) {
    throw new Error("Expected a unit creation action; got "+JSON.stringify(action).slice(0,900));
  }
  for (const [key, expected] of [["width",scenario.w],["height",scenario.h],["depth",scenario.d]]) {
    if (Number(action[key]) !== expected) throw new Error("Wrong "+key+"; expected "+expected+", got "+action[key]);
  }
  const normalizeName = value => String(value||"").normalize("NFKC").replace(/[أإآ]/g,"ا").replace(/ی/g,"ي").replace(/ک/g,"ك").replace(/\\s+/g," ").trim();
  if (action.type === "create_unit" && normalizeName(action.template) !== normalizeName(scenario.template)) {
    throw new Error("Wrong template; expected "+scenario.template+", got "+action.template);
  }
  if (action.type === "create_free_unit" && (!action.layout || typeof action.layout !== "object")) {
    throw new Error("Free design is missing its layout tree.");
  }
}
function validateKitchen(action, scenario) {
  if (!action || action.type !== "create_batch") throw new Error("Expected create_batch; got "+JSON.stringify(action).slice(0,1200));
  if (!Array.isArray(action.units) || action.units.length < scenario.minUnits) throw new Error("Too few kitchen units: "+(action.units?.length||0));
  if (!action.wall_limits || typeof action.wall_limits !== "object") throw new Error("Kitchen batch omitted wall_limits.");
  const totals = {};
  const walls = new Set();
  const levels = new Set();
  for (const unit of action.units) {
    if (!["lower","upper","tall"].includes(unit.level)) throw new Error("Invalid kitchen level: "+JSON.stringify(unit));
    if (!scenario.requiredWalls.includes(unit.wall)) throw new Error("Unexpected/fourth wall: "+unit.wall);
    if (!kitchenTemplates.includes(unit.template)) throw new Error("Unknown kitchen template: "+unit.template);
    for (const key of ["width","height","depth"]) if (!(Number(unit[key]) > 0 && Number(unit[key]) <= 1000)) throw new Error("Invalid "+key+" in "+JSON.stringify(unit));
    const key = unit.wall+"|"+unit.level;
    totals[key] = (totals[key] || 0) + Number(unit.width);
    walls.add(unit.wall);
    levels.add(unit.level);
  }
  for (const wall of scenario.requiredWalls) {
    if (!walls.has(wall)) throw new Error("Missing required wall "+wall);
    for (const level of ["lower","upper"]) {
      if (![...action.units].some(u=>u.wall===wall&&u.level===level)) throw new Error("Missing "+level+" units on wall "+wall);
    }
  }
  for (const [key,total] of Object.entries(totals)) {
    const limit = Number(action.wall_limits[key]);
    if (!(limit > 0)) throw new Error("Missing positive wall limit for "+key);
    if (total > limit + 0.5) throw new Error("Wall overrun "+key+": "+total+" > "+limit);
    if (limit !== scenario.walls[key.split("|")[0]]) throw new Error("Wrong declared wall length for "+key+": "+limit);
  }
  return {units:action.units.length,walls:[...walls].sort(),levels:[...levels].sort(),totals};
}
(async()=>{
  const results=[];
  for (const scenario of scenarios) {
    try {
      const message = 'صمم وحدة جديدة من قالب "'+scenario.template+'" بمقاس العرض '+scenario.w+' سم والارتفاع '+scenario.h+' سم والعمق '+scenario.d+' سم. استخدم القالب المحدد والمقاسات كما هي، وأرسل إجراء معاينة صالحًا الآن.';
      const data = await ask(message, [], {connected:true,templates:[scenario.template]});
      assertDimensions(data.action,scenario);
      results.push({scenario:scenario.name,status:"PASS",type:data.action.type,template:data.action.template||data.action.name,dimensions:[data.action.width,data.action.height,data.action.depth]});
      console.log("PASS UNIT "+JSON.stringify(results.at(-1)));
    } catch(error) {
      results.push({scenario:scenario.name,status:"FAIL",error:String(error?.message||error)});
      console.error("FAIL UNIT "+JSON.stringify(results.at(-1)));
    }
    await sleep(350);
  }
  for (const scenario of kitchenScenarios) {
    try {
      const data = await ask("صمم المطبخ الآن اعتمادًا على كل تفاصيل الحوار السابق. أرسل create_batch واحدًا يضم الوحدات السفلية والعلوية موزعة على الأضلاع، ولا تتجاوز أطوال أي ضلع، ولا تضف ضلعًا غير مذكور.",scenario.history,{connected:true,templates:kitchenTemplates,units:[]});
      const audit=validateKitchen(data.action,scenario);
      results.push({scenario:scenario.name,status:"PASS",...audit});
      console.log("PASS KITCHEN "+JSON.stringify(results.at(-1)));
    } catch(error) {
      results.push({scenario:scenario.name,status:"FAIL",error:String(error?.message||error)});
      console.error("FAIL KITCHEN "+JSON.stringify(results.at(-1)));
    }
    await sleep(350);
  }
  const passed=results.filter(x=>x.status==="PASS").length;
  const failed=results.length-passed;
  console.log("SUMMARY "+JSON.stringify({passed,failed,results}));
  if(failed)process.exitCode=1;
})().catch(error=>{console.error("LIVE_SCENARIO_FAILURE",error.stack||error);process.exit(1);});
