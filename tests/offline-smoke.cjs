const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ serviceWorkers: 'allow' });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('http://127.0.0.1:8765/index.html?offline_smoke=online', {
    waitUntil: 'domcontentloaded',
    timeout: 60000
  });
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker?.getRegistration();
    return !!registration?.active && !!navigator.serviceWorker.controller;
  }, null, { timeout: 30000 });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
  await page.waitForFunction(() => window.__HAMMIDI_APP_READY === true, null, { timeout: 30000 });

  const online = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return {
      ready: window.__HAMMIDI_APP_READY === true,
      controlled: !!navigator.serviceWorker.controller,
      workerState: registration?.active?.state || null,
      manifest: !!document.querySelector('link[rel="manifest"]'),
      title: document.title
    };
  });
  console.log('OFFLINE_ONLINE_BASELINE ' + JSON.stringify(online));
  assert(online.ready && online.controlled && !!online.workerState && online.manifest,
    'The online app must install and control its app shell before offline testing');

  await context.setOffline(true);
  const offlineResponse = await page.goto('http://127.0.0.1:8765/index.html?offline_smoke=offline', {
    waitUntil: 'domcontentloaded',
    timeout: 30000
  });
  await page.waitForFunction(() => window.__HAMMIDI_APP_READY === true, null, { timeout: 30000 });

  const offline = await page.evaluate(() => {
    const name = CAT[0][1][0], unit = nu(name, TPL[name]);
    S.tab = 'u'; S.cat = 0; S.u = [unit]; S.sel = 0;
    S.room = { W: 400, L: 300, H: 270, p: {}, openings: [], hwOpeningsInitialized: true, view: true, uiStep: 'room' };
    rmSel = '0:0'; rmInit(); sv(); r();
    const model = hwGetDesignModel(unit, { includeDoors: true });
    const scene = document.querySelector('#pv [data-room-scene]');
    const fallback = scene?.querySelector('svg');
    return {
      ready: window.__HAMMIDI_APP_READY === true,
      controlled: !!navigator.serviceWorker.controller,
      manifest: !!document.querySelector('link[rel="manifest"]'),
      nav: !!document.querySelector('#nv'),
      modelParts: model?.parts?.length || 0,
      roomScene: !!scene,
      svgFallback: !!fallback && fallback.outerHTML.length > 100
    };
  });

  assert.equal(offlineResponse?.status(), 200, 'Offline navigation must return the cached app shell');
  assert.equal(offlineResponse?.fromServiceWorker(), true, 'Offline navigation must be served by the service worker cache');
  assert(offline.ready && offline.controlled && offline.manifest && offline.nav,
    'The application shell and navigation must remain available offline');
  assert(offline.modelParts > 0 && offline.roomScene && offline.svgFallback,
    'The room and furniture model must retain a usable SVG fallback when network-only 3D resources are unavailable');
  assert.deepEqual(pageErrors, [], 'Offline startup and room rendering must not raise browser runtime errors');

  console.log('OFFLINE_APP_SHELL_REGRESSION_PASSED ' + JSON.stringify({ online, offline, offlineResponseFromServiceWorker: offlineResponse.fromServiceWorker() }));
  await context.setOffline(false);
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});
