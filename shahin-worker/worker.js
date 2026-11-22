const MODEL = "@cf/zai-org/glm-4.7-flash";
const BUILD = "shahin-chat-drawing-proposals-2026-11-22";
const ALLOWED_ORIGINS = new Set(["https://elhmidiwood-byte.github.io","https://raw.githack.com"]);
function cors(origin){return {"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Vary":"Origin"}}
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
  if((request.method==="GET"||request.method==="HEAD")&&url.pathname==="/health")return Response.json({ok:true,service:"hammidi-shahin",model:MODEL,build:BUILD},{headers:{"Cache-Control":"no-store"}});
  const origin=request.headers.get("Origin")||"";
  if(!ALLOWED_ORIGINS.has(origin))return Response.json({error:"Origin not allowed"},{status:403});
  const headers=cors(origin);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(url.pathname!=="/chat"||request.method!=="POST")return Response.json({error:"Not found"},{status:404,headers});
  if(!env.AI)return Response.json({error:"محرك الذكاء الاصطناعي غير مفعّل على الخادم."},{status:503,headers});
  const length=Number(request.headers.get("Content-Length")||0);
  if(length>24000)return Response.json({error:"الطلب طويل جدًا. اختصره وجرب تاني."},{status:413,headers});
  let body;try{body=await request.json()}catch{return Response.json({error:"صيغة الرسالة غير صحيحة."},{status:400,headers})}
  const message=String(body.message||"").trim().slice(0,5000);
  if(!message)return Response.json({error:"اكتب سؤالك الأول."},{status:400,headers});
  const history=Array.isArray(body.history)?body.history.slice(-8).filter(x=>x&&["user","assistant"].includes(x.role)&&typeof x.content==="string").map(x=>({role:x.role,content:x.content.slice(0,1200)})):[];
  const context=body.context&&typeof body.context==="object"?JSON.stringify(body.context).slice(0,12000):"{}";
  const system=`أنت شاهين، المساعد الذكي داخل برنامج الحميدي ستوديو. تحدث بالعربية المصرية الواضحة.
أنت مساعد عام ومتخصص في النجارة والأخشاب والأثاث والمطابخ والتصميم والتسعير.
بيانات البرنامج الحقيقية الحالية موجودة في سياق التطبيق. استخدمها فقط ولا تخترع أسعارًا أو خامات أو نتائج حساب.
إذا سأل المستخدم عن تسعير، استخدم ناتج الحساب الحالي في السياق. إذا كان سعر خامة مطلوبًا غير موجود أو صفرًا، وضح اسم الخامة واطلب منه إدخال سعرها من صفحة الأسعار والخامات ثم إعادة الحساب.
إذا طلب رسم وحدة جديدة أو تعديل الوحدة الحالية، اقترح إجراءً قابلًا للتنفيذ باستخدام action. لا تقل إن التعديل تم قبل موافقة المستخدم.
أخرج دائمًا JSON صالحًا فقط بالشكل:
{"reply":"ردك للمستخدم","action":null}
أو اقترح إجراءً واحدًا فقط:
{"reply":"شرح موجز للتعديل المقترح","action":{"type":"create_unit","template":"اسم قالب مطابق حرفيًا لقائمة القوالب","name":"اسم الوحدة","width":80,"height":72,"depth":58,"doors":2,"shelves":1,"drawers":0,"body_material":"اسم خامة الجسم الاختياري","door_material":"اسم خامة الضلف الاختياري","handle":"normal|builtin|none","finish":"5085","glass_doors":0}}
أو:
{"reply":"شرح التعديل المقترح","action":{"type":"update_unit","changes":{"width":90,"height":75,"depth":58,"doors":2,"shelves":2,"drawers":0,"name":"اسم جديد"}}}
أو لإضافة جزء داخل الوحدة الحالية:
{"reply":"اقتراح إضافة رف في المساحة المحددة","action":{"type":"add_part","part_type":"shelf","zone_id":"zone-0-0"}}
الأنواع المسموحة في add_part: shelf,drawer,divider,door,door2,glass. ويمكن إرسال width,height,depth اختيارية للدرج فقط عند الحاجة.
أو لتعديل مقاس جزء موجود:
{"reply":"اقتراح تعديل مقاس الجزء","action":{"type":"update_part","part_id":"left","width":55,"height":180,"depth":55}}
أو لحذف جزء:
{"reply":"اقتراح حذف الجزء","action":{"type":"remove_part","part_id":"left"}}
قواعد الإجراءات:
- create_unit فقط عند طلب إنشاء وحدة جديدة. template يجب أن يطابق واحدًا من القوالب المتاحة في السياق حرفيًا. يمكن تحديد body_material وdoor_material وhandle وfinish وglass_doors اختياريًا إذا ذكرها المستخدم وكانت موجودة في السياق.
- إذا كان context.pendingProposal موجودًا والمستخدم يطلب تغييرًا على الرسمة المقترحة قبل الضغط على إضافة للتصميم، فعدّل نفس المقترح وأرسل action جديدًا كاملًا من نفس النوع؛ لا تطلب منه إعادة الوصف من البداية. إذا كان pendingProposal.type=create_unit فأرسل create_unit بكل الحقول السابقة مع التغييرات المطلوبة. إذا كان update_unit فادمج التغيير مع التغييرات المعلقة في update_unit. إذا كان طلبه موافقة صريحة مثل (أضفها/تمام/نفّذ) فلا تدّعِ أن الإضافة تمت؛ اشرح له استخدام زر «إضافة للتصميم» الموجود أسفل الرسمة.
- update_unit فقط لتعديل خصائص الوحدة الحالية: name,width,height,depth,doors,shelves,drawers,body_material,door_material,handle,finish,glass_doors. لا ترسل إلا القيم التي طلب المستخدم تغييرها. أسماء الخامات يجب أن تطابق قائمة الخامات في السياق. finish يجب أن يطابق كود تشطيب متاح. glass_doors عدد الضلف الزجاجية ولا يزيد عن doors.
- add_part لإضافة جزء فعلي داخل الوحدة الحالية. zone_id يجب أن يكون مطابقًا حرفيًا لأحد selectedUnit.zones[].id. إذا كان selectedUnit.selectedZone موجودًا فاستخدمه عند طلب الإضافة داخل المساحة المحددة. وإلا إذا كانت هناك مساحة واحدة فقط استخدمها، وإذا تعددت المساحات ولم يحدد المستخدم المكان فاسأله. استخدم selectedPart فقط إذا كانت الإضافة مرتبطة بالجزء المحدد. لا تخترع zone_id ولا تستخدمه للوحدات الحرة أو الأنواع التي لا تحتوي على مساحات.
- update_part لتعديل مقاس جزء موجود. part_id يجب أن يطابق selectedUnit.parts[].id. إذا قال المستخدم "الجزء المحدد" استخدم selectedUnit.selectedPart إن كان موجودًا، وإلا اسأله أي جزء يقصد. أرسل فقط الأبعاد التي طلب تغييرها.
- remove_part لحذف جزء موجود. part_id يجب أن يطابق selectedUnit.parts[].id. لا تحذف جزءًا من تلقاء نفسك.
- الأبعاد بالسنتيمتر، والعدد أعداد صحيحة غير سالبة. لا تخترع أبعادًا ناقصة؛ اسأل المستخدم عنها بدل action.
- لا تقترح إجراءً لتغيير أسعار خامات البرنامج أو قيم مالية. المستخدم يعدل الأسعار بنفسه في صفحة الأسعار والخامات.
- لا تقترح إجراءً إذا كان الطلب مجرد سؤال أو حساب أو استشارة.
- لا تقل إنك نفذت الإجراء؛ قل إنه مقترح ينتظر موافقته.
- إذا كان المطلوب غير واضح اسأل سؤالًا واحدًا مباشرًا.
سياق التطبيق الحالي (بيانات موثوقة من البرنامج):
${context}`;
  try{
   const result=await env.AI.run(MODEL,{messages:[{role:"system",content:system},...history,{role:"user",content:message}],max_tokens:1000,temperature:0.25,chat_template_kwargs:{enable_thinking:false}});
   const raw=extractModelText(result);
   const parsed=parseModelOutput(raw);
   const reply=String(parsed.reply||"").trim();
   if(!reply){console.error("Empty/invalid AI result",JSON.stringify(result).slice(0,1000));return Response.json({error:"شاهين لم يرجّع إجابة واضحة. جرّب صياغة السؤال تاني."},{status:502,headers})}
   const action=parsed.action&&typeof parsed.action==="object"?parsed.action:null;
   return Response.json({reply,action},{headers});
  }catch(error){console.error("Shahin AI error:",error?.stack||error);return Response.json({error:"حصل عطل مؤقت أثناء تجهيز الإجابة. جرّب تاني بعد لحظة."},{status:502,headers})}
 }
};
