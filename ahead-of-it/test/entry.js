#!/usr/bin/env node
/* What the first second and a half looks like.
 *
 *   node ahead-of-it/test/entry.js
 *
 * Jerry, 29 Nov: "Some backgrounds are set, some aren't … All of them seem to go to a
 * screen, then they go back to the first screen." So this takes a reading at 0.15, 0.4,
 * 0.8, 1.5 and 3 seconds, as a brand-new visitor and as somebody already set up, and
 * asks two things of all five:
 *   · the background is the same at every one of them, and is the slate panel, never
 *     white and never black;
 *   · the page underneath does not change on its own — whatever screen it opens on is
 *     the screen it is still on three seconds later.
 *
 * It also watches for twelve seconds and counts how many times something asks to set the
 * app up. A new visitor should be asked once. Somebody already set up should not be asked
 * at all. (docs/app-design.md §4.)
 */
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = process.env.OUT || path.join(require('os').tmpdir(), 'ahead-entry');
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.css':'text/css',
                '.png':'image/png', '.svg':'image/svg+xml', '.m4a':'audio/mp4', '.webmanifest':'application/manifest+json' };

function serve(){
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
      if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
      if (!p.startsWith(ROOT) || !fs.existsSync(p)) { r.writeHead(404); return r.end('no'); }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(r);
    }).listen(0, () => res({ port: s.address().port, stop: () => s.close() }));
  });
}

const ok = [], bad = [];
const ck = (n, pass, detail) => {
  (pass ? ok : bad).push(n);
  console.log((pass ? '  ok   ' : '  FAIL ') + n + (pass || detail === undefined ? '' : '  <-- ' + JSON.stringify(detail)));
};

const TICKS = [150, 400, 800, 1500, 3000];

/* what the screen is, in the few words that matter */
const READ = () => {
  const bg = getComputedStyle(document.body).backgroundImage || '';
  const flat = getComputedStyle(document.body).backgroundColor || '';
  const view = [...document.querySelectorAll('.view')].find(v => v.classList.contains('on'));
  const over = [...document.querySelectorAll('body > *')]
    .filter(e => e.id && e.offsetParent !== null && (getComputedStyle(e).position === 'fixed' || +getComputedStyle(e).zIndex > 100))
    .map(e => e.id).sort();
  return {
    slate: /gradient/.test(bg),
    flat,
    view: view ? view.id : '(none)',
    over: over.join(','),
    setup: !!document.getElementById('djSetup')
  };
};

async function look(ctx, port, who, seed){
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  if (seed) await p.addInitScript(seed);
  const shots = [];
  const t0 = Date.now();
  await p.goto(`http://localhost:${port}/ahead-of-it/`, { waitUntil: 'commit' });
  for (const at of TICKS) {
    const wait = at - (Date.now() - t0);
    if (wait > 0) await p.waitForTimeout(wait);
    let r = null;
    try { r = await p.evaluate(READ); } catch (e) { r = { error: String(e).slice(0, 60) }; }
    shots.push({ at, ...r });
    try { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: path.join(OUT, `${who}-${at}.png`) }); } catch (e) {}
  }
  console.log('\n' + who);
  shots.forEach(s => console.log('   ' + String(s.at).padStart(4) + 'ms  slate:' + (s.slate ? 'yes' : 'NO ') +
    '  view:' + String(s.view).padEnd(8) + '  over:' + (s.over || '-')));

  const real = shots.filter(s => !s.error);
  ck(who + ': the slate panel is there from the first reading', real.every(s => s.slate), real.map(s => [s.at, s.slate]));
  ck(who + ': nothing falls back to white or black',
     real.every(s => !/rgb\(255, 255, 255\)|rgb\(0, 0, 0\)/.test(s.flat)), real.map(s => [s.at, s.flat]));
  const views = [...new Set(real.map(s => s.view))];
  ck(who + ': it opens on one screen and stays on it', views.length === 1, views);
  ck(who + ': no page errors', errs.length === 0, errs);

  /* twelve seconds, counting how many times it offers to set the app up */
  let offers = 0, wasUp = false;
  for (let i = 0; i < 24; i++) {
    await p.waitForTimeout(500);
    const up = await p.evaluate(() => !!document.getElementById('djSetup')).catch(() => false);
    if (up && !wasUp) offers++;
    wasUp = up;
  }
  return { offers, p };
}

(async () => {
  const s = await serve();
  const b = await chromium.launch();
  const mk = () => b.newContext({ ...devices['iPhone 13'], serviceWorkers: 'block' });

  let ctx = await mk();
  const fresh = await look(ctx, s.port, 'a brand-new visitor', null);
  ck('a brand-new visitor is asked to set up at most once', fresh.offers <= 1, fresh.offers);
  await ctx.close();

  ctx = await mk();
  const back = await look(ctx, s.port, 'somebody already set up', () => {
    try {
      localStorage.setItem('aheadofit_v1', JSON.stringify({ items: [
        { id: 'a', n: 'Car registration', cat: 'Vehicles', due: '2027-03-15', rep: 365, sev: 'm', bite: '',
          lad: [[7, 'Renew']], who: '', amt: '90', where: '', stepsDone: [], hist: [] }
      ], owner: 'Smith home', tell: 'Spouse', modes: ['h'], modeSet: true, migrated: 1 }));
      localStorage.setItem('daraja_intro_aheadofit', '1');
      localStorage.setItem('dj_tour_aheadofit', 'done');
      localStorage.setItem('fs_coach_aheadofit', JSON.stringify({ on: 0, seen: 1, done: { lib: 1, fix: 1, own: 1, year: 1, home: 1 } }));
    } catch (e) {}
  });
  ck('somebody already set up is not asked again', back.offers === 0, back.offers);
  await ctx.close();

  await b.close(); s.stop();
  console.log('\nscreenshots in ' + OUT);
  console.log(`${ok.length} passed, ${bad.length} failed`);
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error('the run itself failed:', e); process.exit(1); });
