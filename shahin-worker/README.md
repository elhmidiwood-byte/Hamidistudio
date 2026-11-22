# شاهين النجار الذكي — خادم آمن

## النشر
1. أنشئ حساب Cloudflare Workers.
2. من مجلد `shahin-worker` ثبّت Wrangler ثم نفّذ `npx wrangler login`.
3. أضف مفتاح OpenAI كسرّ، ولا تضعه في ملفات الموقع:
   `npx wrangler secret put OPENAI_API_KEY`
4. انشر:
   `npx wrangler deploy`
5. سيظهر رابط Worker مثل `https://hammidi-shahin.<your-subdomain>.workers.dev`. عنوان واجهة المحادثة المطلوب هو الرابط نفسه متبوعًا بـ `/chat`.
6. عيّن `window.SHAHIN_API_URL` في نسخة الموقع إلى ذلك العنوان قبل سكربت الواجهة.

النموذج المستخدم: `gpt-4.1-mini`. الاستخدام يخضع لفوترة OpenAI API المنفصلة.
