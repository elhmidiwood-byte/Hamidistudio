
const CACHE_NAME = "hamidi-studio-v19";
const CACHE_PREFIX = "hamidi-studio-";

const APP_SHELL = new URL(
  "./index.html",
  self.registration.scope
).href;

// تثبيت التطبيق وحفظ الصفحة الرئيسية
self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});
self.addEventListener("install", event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      // احفظ أحدث صفحة من الشبكة بدون الاعتماد على نسخة HTTP مخزنة قديمة
      const latestShell = await fetch(APP_SHELL, { cache: "no-store" });
      if (!latestShell.ok) throw new Error("Unable to fetch the latest app shell");
      await cache.put(APP_SHELL, latestShell.clone());

      await self.skipWaiting();
    })()
  );
});

// تفعيل النسخة الجديدة وتنظيف النسخ القديمة
self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(
            key =>
              key.startsWith(CACHE_PREFIX) &&
              key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      );

      await self.clients.claim();

      // Claim open tabs without forcing navigation. The page-level startup
      // guard and fresh navigation fetch handle the new shell safely; forcing
      // client.navigate here can interrupt the first render and destroy active
      // browser execution contexts while the worker is activating.
    })()
  );
});

// تشغيل البرنامج وتخزين ملفاته
self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // لا نتدخل في المواقع الخارجية
  if (url.origin !== self.location.origin) return;

  const isNavigation = request.mode === "navigate";

  const isStaticFile =
    /\.(html?|js|mjs|css|json|svg|png|jpe?g|webp|gif|ico|woff2?|ttf|otf)$/i
      .test(url.pathname);

  if (!isNavigation && !isStaticFile) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      try {
        // محاولة جلب أحدث نسخة من الإنترنت
        const response = await fetch(isNavigation ? new Request(request, { cache: "no-store" }) : request);

        if (response && response.ok) {
          try {
            await cache.put(request, response.clone());
          } catch (error) {
            // لا نوقف البرنامج إذا فشل التخزين
          }
        }

        return response;

      } catch (error) {
        // استخدام الملف المحفوظ عند انقطاع الإنترنت
        const cached = await cache.match(request, {
          ignoreSearch: true
        });

        if (cached) return cached;

        // الرجوع للصفحة الرئيسية عند تعذر فتح صفحة أخرى
        if (isNavigation) {
          const home = await cache.match(APP_SHELL);

          if (home) return home;
        }

        return new Response(
          "لا يوجد اتصال بالإنترنت. حاول مرة أخرى عند توفر الاتصال.",
          {
            status: 503,
            headers: {
              "Content-Type": "text/plain; charset=utf-8"
            }
          }
        );
      }
    })()
  );
});
