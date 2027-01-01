// node -r choose-all.cjs <suite>: the older suites see the website as a student who has chosen "all exams"
const pw = require('playwright'), launch = pw.chromium.launch.bind(pw.chromium);
const fix = async c => { await c.route(/assets\/js\/store\.js/, async r => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace("track: 'mix' }", "track: 'mix', field: 'all' }") }); }); return c; };
pw.chromium.launch = async (...a) => { const b = await launch(...a), nc = b.newContext.bind(b); b.newContext = async (...o) => fix(await nc(...o)); b.newPage = async (...o) => (await fix(await nc(...o))).newPage(); return b; };
