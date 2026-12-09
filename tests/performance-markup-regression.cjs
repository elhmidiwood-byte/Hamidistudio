const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');
const assert = (ok, message) => { if (!ok) throw new Error(message); };
assert(html.includes('<meta name="description" content="Hammidi Studio'), 'Page description is missing');
assert(html.includes('rel="stylesheet" media="print" onload="this.media=\'all\'"'), 'Google Fonts must not block first paint');
assert(html.includes('<noscript><link href="https://fonts.googleapis.com/css2?'), 'No-script font fallback is missing');
assert(html.includes('id="HW_UNIT_THREE_ENGINE"') && html.includes('id="HW_ROOM_THREE_ENGINE"'), 'Both 3D engines must remain available');
assert(!/<script\s+src=/i.test(html), 'Unexpected external script tag; review loading order before changing it');
console.log('MOBILE_FIRST_PAINT_MARKUP_AUDIT_OK');
