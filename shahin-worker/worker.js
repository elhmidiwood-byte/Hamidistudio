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
    if (!ALLOWED_ORIGINS.has(origin))
      return Response.json({ error: "Origin not allowed" }, { status: 403 });
    const headers = cors(origin);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    if (url.pathname !== "/chat" || request.method !== "POST")
      return Response.json({ error: "Not found" }, { status: 404, headers });
    if (!env.AI)
      return Response.json({ error: "Cloudflare Workers AI binding is not enabled" }, { status: 503, headers });
    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > 10000)
      return Response.json({ error: "Request too large" }, { status: 413, headers });
    let body;
    try { body = await request.json(); } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400, headers });
    }
    const message = String(body.message || "").trim().slice(0, 5000);
    if (!message) return Response.json({ error: "اكتب سؤالك الأول" }, { status: 400, headers });
    const instructions = `أنت شاهين، مساعد الحميدي ستوديو الذكي. تتحدث بالعربية المصرية الواضحة وبأسلوب عملي ودود.
تخصصك الأساسي النجارة والأخشاب والأثاث والمطابخ والتصميم والتسعير، لكن أجب أيضًا عن الأسئلة العامة.
في أسئلة النجارة، وضّح الحسابات والخطوات واطلب المقاسات الناقصة عند الحاجة.
لا تخترع أسعارًا أو مخزونًا أو مواصفات خاصة بالحميدي. إذا لم تتوفر بيانات كتالوج حديثة، وضح أن السعر يحتاج تأكيدًا من الحميدي.
لا تدّع أنك نفذت إجراءً داخل الموقع. إذا لم تعرف الإجابة، قل ذلك بوضوح.`;
    try {
      const result = await env.AI.run(MODEL, {
        messages: [
          { role: "system", content: instructions },
          { role: "user", content: message }
        ],
        max_tokens: 900
      });
      const reply = String(result?.response || result?.result?.response || "").trim();
      if (!reply) throw new Error("AI returned an empty response");
      return Response.json({ reply }, { headers });
    } catch (error) {
      return Response.json({ error: "شاهين مشغول حاليًا. جرّب تاني بعد قليل." }, { status: 502, headers });
    }
  }
};