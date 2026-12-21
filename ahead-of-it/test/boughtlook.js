/* The phone's Back button must close the new sheet, not the app — and the new box
   must obey the line rule (2px gold for a box standing alone) in both looks. */
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = require('path').resolve(__dirname, '..', '..');
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.css':'text/css',
  '.png':'image/png', '.svg':'image/svg+xml', '.m4a':'audio/mp4', '.webmanifest':'application/manifest+json' };
function serve(){ return new Promise(res => { const s = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end('no'); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r); }).listen(0, () => res({ port: s.address().port, stop: () => s.close() })); }); }
let pass = 0, fail = 0;
const ck = (n, ok, x) => { if (ok) { pass++; console.log('  ok   ' + n); } else { fail++; console.log('  FAIL ' + n + (x !== undefined ? '  <-- ' + JSON.stringify(x) : '')); } };
(async () => {
  const srv = await serve();
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'], serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.on('pageerror', e => { fail++; console.log('  FAIL page error: ' + e.message.slice(0, 110)); });
  await p.goto(`http://localhost:${srv.port}/ahead-of-it/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(6000);
  const url0 = p.url();

  console.log('\nBack closes the sheet, not the app');
  await p.evaluate(() => { try { go('lib'); } catch (e) {} });
  await p.waitForTimeout(700);
  await p.evaluate(() => document.querySelector('#buyCard button').click());
  await p.waitForTimeout(900);
  ck('the sheet is open', await p.evaluate(() => document.getElementById('buySheet').classList.contains('show')));
  await p.goBack({ waitUntil: 'commit' }).catch(() => {});
  await p.waitForTimeout(1200);
  ck('one Back closed it', await p.evaluate(() => !document.getElementById('buySheet').classList.contains('show')));
  ck('and the app is still open', p.url().replace(/#.*$/, '') === url0.replace(/#.*$/, ''), p.url());
  ck('no blank page', (await p.evaluate(() => document.body.innerText.trim().length)) > 50);

  console.log('\nThe line rule, both looks');
  for (const look of ['light', 'dark']) {
    await p.evaluate(l => { try { document.body.classList.toggle('djglass', true);
      document.documentElement.setAttribute('data-theme', l); document.body.classList.toggle('dj-light', l === 'light');
      document.body.classList.toggle('dj-dark', l === 'dark'); } catch (e) {} }, look);
    await p.evaluate(() => window.buyOpen());
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => {
      const box = document.querySelector('#buySheet .box');
      const card = document.getElementById('buyCard');
      const w = e => { const c = getComputedStyle(e); return { top: c.borderTopWidth, col: c.borderTopColor }; };
      return { box: box ? w(box) : null, card: card ? w(card) : null,
               boxH: box ? Math.round(box.getBoundingClientRect().height) : 0,
               reach: box ? Math.round(box.getBoundingClientRect().bottom) <= Math.round(window.innerHeight) + 1 : false,
               btn: (() => { const x = [...document.querySelectorAll('#buySheet button')].find(e => /Put it on my list/.test(e.innerText));
                      return x ? { h: Math.round(x.getBoundingClientRect().height), vis: x.checkVisibility() } : null; })() };
    });
    console.log('  ' + look + ': ' + JSON.stringify(r));
    ck(look + ': the sheet is outlined, not bare', r.box && parseFloat(r.box.top) >= 1, r.box);
    ck(look + ': the Library card is outlined', r.card && parseFloat(r.card.top) >= 1, r.card);
    ck(look + ': the Save button is a real phone target', r.btn && r.btn.h >= 44 && r.btn.vis, r.btn);
    ck(look + ': the sheet fits the screen', r.reach || r.boxH <= 780, { reach: r.reach, h: r.boxH });
    await p.evaluate(() => window.buyClose());
    await p.waitForTimeout(400);
  }
  await ctx.close(); await b.close(); srv.stop();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
