# شاهين النجار الذكي — خادم آمن

## النشر
1. أنشئ حساب Cloudflare Workers.
2. من مجلد `shahin-worker` ثبّت Wrangler ثم نفّذ `npx wrangler login`.
3. أضف مفتاح OpenAI كسرّ، ولا تضعه في ملفات الموقع:
   `npx wrangler secret put OPENAI_API_KEY`
4. انشر:
   `npx wrangler deploy`
5. سيظهر رابط Worker مثل `https://hammidi-shahin.<your-subdomain>.workers.dev`. عنوان واجهة المحادثة المطلوب هو الرابط نفسه متبوعًا بـ `/chat`.
6. افتح `shahin-app-preview/shahin-config.js` وعيّن `window.SHAHIN_API_URL` إلى ذلك العنوان كاملًا.
7. من لوحة Cloudflare أضف قاعدة Rate Limiting لمسار `/chat` (مثل 20 طلبًا لكل IP خلال الدقيقة) لتقليل إساءة الاستخدام وتكاليف الـAPI.

النموذج المستخدم: `gpt-4.1-mini`. الاستخدام يخضع لفوترة OpenAI API المنفصلة.
