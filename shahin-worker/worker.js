const MODEL = "@cf/zai-org/glm-4.7-flash";
const ALLOWED_ORIGINS = new Set([
  "https://elhmidiwood-byte.github.io",
  "https://raw.githack.com"
]);

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!ALLOWED_ORIGINS.has(origin)) {
      return Response.json({ error: "Origin not allowed" }, { status: 403 });
    }

    const headers = cors(origin);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

    const url = new URL(request.url);
    if (url.pathname !== "/chat" || request.method !== "POST") {
      return Response.json({ error: "Not found" }, { status: 404, headers });
    }
    if (!env.AI) {
      return Response.json({ error: "محرك الذكاء الاصطناعي غير مفعّل على الخادم." }, { status: 503, headers });
    }

    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > 16000) {
      return Response.json({ error: "الرسالة طويلة جدًا. اختصرها وجرب تاني." }, { status: 413, headers });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "صيغة الرسالة غير صحيحة." }, { status: 400, headers });
    }

    const message = String(body.message || "").trim().slice(0, 5000);
    if (!message) return Response.json({ error: "اكتب سؤالك الأول." }, { status: 400, headers });

    const history = Array.isArray(body.history) ? body.history.slice(-8)
      .filter(item => item && ["user", "assistant"].includes(item.role) && typeof item.content === "string")
      .map(item => ({ role: item.role, content: item.content.slice(0, 1500) })) : [];

    const instructions = `أنت شاهين، المساعد الذكي داخل برنامج الحميدي ستوديو.
تحدث دائمًا بالعربية المصرية الواضحة وبأسلوب ودود وعملي ومباشر.
أنت مساعد عام قادر على فهم أي سؤال مفيد، ولست محصورًا في قائمة أسئلة جاهزة.
تخصصك الأقوى هو النجارة والأخشاب والأثاث والمطابخ والتصميم والرسم الهندسي والتسعير.
أجب عن الأسئلة العامة والتقنية والحسابية أيضًا، وإذا كان السؤال خارج معرفتك فاشرح حدود معرفتك بوضوح بدل رفضه لمجرد أنه ليس عن النجارة.
افهم صياغة المستخدم حتى لو كانت عامية أو بها أخطاء إملائية، واطلب توضيحًا فقط عندما تكون المعلومة الناقصة ضرورية.
في الحسابات، اذكر خطوات الحساب والنتيجة والوحدات. لا تخترع أسعارًا أو مخزونًا أو مواصفات خاصة بالحميدي؛ اطلب السعر الحالي أو وضّح أنه يحتاج تأكيدًا.
عند اقتراح تعديل تصميم، اشرح التعديل المطلوب ولا تدّع أنك غيّرت الرسم فعليًا إلا إذا كانت أداة التعديل قد نفذته بالفعل.
استخدم سياق المحادثة السابقة ولا تطلب من المستخدم تكرار ما قاله بالفعل.`;

    try {
      const result = await env.AI.run(MODEL, {
        messages: [
          { role: "system", content: instructions },
          ...history,
          { role: "user", content: message }
        ],
        max_tokens: 1200,
        temperature: 0.45
      });

      const reply = String(
        result?.response ??
        result?.result?.response ??
        result?.output_text ??
        ""
      ).trim();

      if (!reply) {
        console.error("Workers AI returned an empty or unexpected result", JSON.stringify(result).slice(0, 1200));
        return Response.json({ error: "شاهين استقبل السؤال لكن محرك الذكاء لم يرجّع إجابة واضحة. جرّب صياغة السؤال بشكل مختلف." }, { status: 502, headers });
      }

      return Response.json({ reply }, { headers });
    } catch (error) {
      console.error("Shahin Workers AI error:", error?.stack || error);
      return Response.json({ error: "حصل عطل مؤقت أثناء تجهيز الإجابة. جرّب تاني بعد لحظة." }, { status: 502, headers });
    }
  }
};
