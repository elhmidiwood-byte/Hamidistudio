const MODEL = "gpt-4.1-mini";
const ALLOWED_ORIGINS = new Set([
  "https://elhmidiwood-byte.github.io",
  "https://raw.githack.com"
]);
function cors(origin) {
  const allowed = ALLOWED_ORIGINS.has(origin) ? origin : "https://elhmidiwood-byte.github.io";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);
    if (!ALLOWED_ORIGINS.has(origin)) return Response.json({ error: "Origin not allowed" }, { status: 403, headers });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    if (url.pathname !== "/chat" || request.method !== "POST")
      return Response.json({ error: "Not found" }, { status: 404, headers });
    if (!env.OPENAI_API_KEY)
      return Response.json({ error: "OPENAI_API_KEY secret is not configured" }, { status: 503, headers });
    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > 10000) return Response.json({ error: "Request too large" }, { status: 413, headers });
    let body;
    try { body = await request.json(); } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400, headers });
    }
    const message = String(body.message || "").trim().slice(0, 6000);
    if (!message) return Response.json({ error: "اكتب سؤالك الأول" }, { status: 400, headers });
    const instructions = `أنت شاهين، مساعد الحميدي ستوديو المتخصص في النجارة والأخشاب والأثاث والمطابخ والتصميم والتسعير.
تحدث بالعربية المصرية الواضحة وبأسلوب عملي محترم. أجب عن الأسئلة العامة أيضًا، ولا تحصر نفسك في النجارة.
في أسئلة الخامات والتصنيع قدم إرشادات دقيقة، واذكر احتياطات السلامة عند اللزوم.
لا تخترع أسعارًا أو مخزونًا أو ضمانات أو مواصفات خاصة بالحميدي. إذا لم تتوفر بيانات كتالوج حديثة، قل ذلك واطلب المقاس/النوع أو وضح أن السعر يحتاج تأكيدًا من الحميدي.
لا تدّع أنك نفذت إجراءً داخل الموقع. إذا كان السؤال خارج معرفتك فقل ذلك بوضوح.`;
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, instructions, input: message, max_output_tokens: 900 })
    });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return Response.json({ error: result.error?.message || "OpenAI request failed" }, { status: upstream.status, headers });
    }
    const reply = (result.output || []).flatMap(item => item.content || [])
      .filter(part => part.type === "output_text").map(part => part.text).join("\n").trim();
    return Response.json({ reply: reply || "مش قادر أجهز رد دلوقتي، جرّب تاني." }, { headers });
  }
};