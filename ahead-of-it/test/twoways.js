/* The two ways in must never both be on screen, and the gold one must come back
   when the welcome card is genuinely down. */
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
/* Serve the repo itself, so this check can be re-run by anybody with no setup.
   A check that needs a server started by hand is a check that gets skipped. */
const ROOT = path.resolve(__dirname, '..', '..');
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.css':'text/css',
  '.png':'image/png', '.svg':'image/svg+xml', '.m4a':'audio/mp4', '.webmanifest':'application/manifest+json' };
function serve(){
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end('no'); }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(r);
    }).listen(0, () => res({ port: s.address().port, stop: () => s.close() }));
  });
}
let pass = 0, fail = 0;
const ck = (n, ok, extra) => { if (ok) { pass++; console.log('  ok   ' + n); }
  else { fail++; console.log('  FAIL ' + n + (extra !== undefined ? '  <-- ' + JSON.stringify(extra) : '')); } };
const state = p => p.evaluate(() => {
  const q = document.getElementById('qsBtn'), w = document.getElementById('welcome');
  const big = document.querySelector('.welcome .wbig');
  const v = e => !!(e && e.checkVisibility() && e.getBoundingClientRect().height > 2);
  return { gold: v(q), big: v(big), welcome: v(w), hasList: document.body.classList.contains('has-list'),
           items: (()=>{ try { return (JSON.parse(localStorage.getItem('aheadofit_v1')||'{}').items||[]).length; } catch(e){ return -1; } })() };
});
(async () => {
  const srv = await serve();
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  // 1 · a brand-new person
  let ctx = await b.newContext({ ...devices['iPhone 13'], serviceWorkers: 'block' });
  let p = await ctx.newPage();
  p.on('pageerror', e => { fail++; console.log('  FAIL page error: ' + e.message.slice(0, 90)); });
  await p.goto(`http://localhost:${srv.port}/ahead-of-it/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(6000);
  let s = await state(p);
  console.log('\n1 · brand new, nothing saved');
  ck('the welcome card is up', s.welcome, s);
  ck('its big button is the way in', s.big, s);
  ck('the gold button stands aside', !s.gold, s);
  ck('never both at once', !(s.big && s.gold), s);

  // 2 · the welcome card taken down the way the video player takes it down
  await p.evaluate(() => { const w = document.getElementById('welcome'); if (w) w.style.display = 'none'; });
  await p.waitForTimeout(600);
  s = await state(p);
  console.log('\n2 · welcome card down, still nothing saved (what the video shows)');
  ck('the gold button comes back', s.gold, s);
  ck('and the welcome card is really down', !s.welcome, s);

  // 3 · somebody with a list
  await p.evaluate(() => { const bt = document.getElementById('qsBtn'); if (bt) bt.click(); });
  await p.waitForTimeout(1500);
  const saved = await p.evaluate(() => {
    const ov = document.getElementById('qsOv'); if (!ov) return 'no quick setup';
    const boxes = [...ov.querySelectorAll('input[type=checkbox]')].slice(0, 2);
    boxes.forEach(x => { if (!x.checked) x.click(); });
    const save = [...ov.querySelectorAll('button')].find(x => /Save/i.test(x.textContent || ''));
    if (save) save.click();
    return boxes.length + ' ticked';
  });
  await p.waitForTimeout(2000);
  s = await state(p);
  console.log('\n3 · somebody with a list (' + saved + ')');
  ck('the list really saved', s.items >= 2, s);
  ck('the welcome card is gone', !s.welcome, s);
  ck('the gold button is gone too, so it cannot sit across the money row', !s.gold, s);

  await ctx.close(); await b.close(); srv.stop();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
