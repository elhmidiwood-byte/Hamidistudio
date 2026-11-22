# شاهين النجار الذكي — استضافة مجانية مبدئيًا

اخترنا Cloudflare Workers + Workers AI بدل OpenAI API:
- لا تحتاج إلى إنشاء مفتاح OpenAI أو إدخاله في الموقع.
- خطة Workers Free تسمح حتى 100,000 طلب Worker يوميًا.
- Workers AI تمنح 10,000 Neurons يوميًا مجانًا؛ عند نفاد الحصة اليومية تتوقف طلبات الذكاء حتى إعادة التعيين. بعض النماذج تتطلب خطة مدفوعة؛ النموذج المختار هنا GLM-4.7-Flash متاح ضمن المجاني حسب كتالوج Cloudflare الحالي.
- الحصة المجانية محدودة وليست وعدًا باستخدام غير محدود.

## المطلوب مرة واحدة من صاحب الحساب
1. أنشئ/سجّل الدخول إلى حساب Cloudflare: https://dash.cloudflare.com/sign-up
2. فعّل Workers AI من لوحة Cloudflare.
3. من جهاز كمبيوتر، ثبّت Node.js ثم نفّذ:
   `npm install -g wrangler`
4. افتح هذا المجلد في الطرفية:
   `cd shahin-worker`
5. سجّل الدخول:
   `wrangler login`
6. انشر الخادم:
   `wrangler deploy`
7. انسخ رابط Worker الذي يظهر، ثم افتح `shahin-app-preview/shahin-config.js` واجعل:
   `window.SHAHIN_API_URL = "https://اسم-الخادم.اسم-حسابك.workers.dev/chat";`
8. ارفع التعديل إلى فرع التجربة. لا تضع أي مفتاح سري في ملفات الموقع.

الموديل: `@cf/zai-org/glm-4.7-flash`.
