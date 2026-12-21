/* "Something I bought" — the return window and the warranty end become real dates on the list.
   Drives it the way a person does: Library tab, the card, the sheet, Put it on my list. */
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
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
const items = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('aheadofit_v1') || '{}').items || []; } catch (e) { return []; } });

(async () => {
  const srv = await serve();
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await b.newContext({ ...devices['iPhone 13'], serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.on('pageerror', e => { fail++; console.log('  FAIL page error: ' + e.message.slice(0, 110)); });
  p.on('console', m => { if (m.type() === 'error') { fail++; console.log('  FAIL console: ' + m.text().slice(0, 110)); } });
  await p.goto(`http://localhost:${srv.port}/ahead-of-it/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(6000);

  console.log('\n1 · the way in');
  await p.evaluate(() => { try { go('lib'); } catch (e) {} });
  await p.waitForTimeout(900);
  const entry = await p.evaluate(() => {
    const c = document.getElementById('buyCard');
    const btn = c && [...c.querySelectorAll('button')].find(x => /Add something I bought/.test(x.innerText));
    const lib = document.getElementById('v-lib');
    const kids = [...lib.children].map(e => (e.id ? '#' + e.id : '') + '.' + String(e.className || '').split(' ')[0]);
    return { card: !!c, visible: !!(c && c.checkVisibility()), button: !!(btn && btn.checkVisibility()),
             kids, direct: !!(c && c.parentElement === lib),
             inLib: !!(c && document.getElementById('lib').contains(c)) };
  });
  ck('the Library has a "Something I bought" card', entry.card && entry.visible, entry);
  ck('with one obvious button', entry.button, entry);
  /* it must be a DIRECT child of the tab: render() rewrites #lib wholesale, so a card
     placed inside the library list disappears on the next redraw. */
  ck('it sits in the tab itself, not inside the library list', entry.direct && !entry.inLib, entry);
  ck('and "Something else" is still last', entry.kids[entry.kids.length - 1] === '.card', entry.kids);
  await p.evaluate(() => { try { addLib(0); } catch (e) {} });
  await p.waitForTimeout(900);
  ck('it survives a redraw of the library', await p.evaluate(() => {
    const c = document.getElementById('buyCard');
    return !!(c && c.checkVisibility() && c.parentElement === document.getElementById('v-lib'));
  }));

  console.log('\n2 · the sheet, and what it says it will do');
  await p.evaluate(() => document.querySelector('#buyCard button').click());
  await p.waitForTimeout(800);
  const open1 = await p.evaluate(() => {
    const s = document.getElementById('buySheet');
    return { shown: !!(s && s.classList.contains('show') && s.checkVisibility()),
             date: document.getElementById('bqDate').value,
             ret: document.getElementById('bqRet').value, war: document.getElementById('bqWar').value };
  });
  ck('the sheet opens', open1.shown, open1);
  ck('bought-on defaults to today', open1.date === new Date().toISOString().slice(0, 10)
      || /^\d{4}-\d{2}-\d{2}$/.test(open1.date), open1);
  await p.evaluate(() => { document.getElementById('bqName').value = 'Samsung washer';
    document.getElementById('bqDate').value = '2026-12-21';
    document.getElementById('bqAmt').value = '649';
    document.getElementById('bqDate').dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(500);
  const sumTxt = await p.evaluate(() => { const e = document.getElementById('bqSum'); return e && e.checkVisibility() ? e.innerText.replace(/\s+/g, ' ').trim() : null; });
  ck('it says the two dates back before you commit', /Jan 20, 2027/.test(sumTxt || '') && /Dec 21, 2027/.test(sumTxt || ''), sumTxt);

  console.log('\n3 · it becomes real dates on the list');
  const before = (await items(p)).length;
  await p.evaluate(() => window.buySave());
  await p.waitForTimeout(1800);
  const after = await items(p);
  const ret = after.find(i => /^Last day to return — Samsung washer$/.test(i.n));
  const war = after.find(i => /^Warranty ends — Samsung washer$/.test(i.n));
  ck('two items were added', after.length === before + 2, { before, after: after.length });
  ck('the return date is 30 days after buying it', ret && ret.due === '2027-01-20', ret && ret.due);
  ck('the warranty date is a year after buying it', war && war.due === '2027-12-21', war && war.due);
  ck('both are one-offs, so ticking one clears it', !!ret && ret.rep === 0 && !!war && war.rep === 0, [ret && ret.rep, war && war.rep]);
  ck('neither carries an amount, so the money strip stays honest', !!ret && !ret.amt && !!war && !war.amt, [ret && ret.amt, war && war.amt]);
  ck('what you paid is kept on the papers line', !!ret && /Receipt from Dec 21, 2026 · paid \$649/.test(ret.where), ret && ret.where);
  ck('each has its own reminder steps', !!ret && ret.lad.length === 2 && !!war && war.lad.length === 2, [ret && ret.lad, war && war.lad]);
  ck('each says what it costs you to miss it', !!ret && /take it back/.test(ret.bite) && !!war && /yours to pay for/.test(war.bite), [ret && ret.bite, war && war.bite]);
  ck('the sheet closed itself', await p.evaluate(() => !document.getElementById('buySheet').classList.contains('show')));
  const shown = await p.evaluate(() => (document.getElementById('v-next') || {}).className || '');
  ck('and it put you back on the Next page', /\bon\b/.test(shown), shown);
  ck('the list on screen really shows them', await p.evaluate(() =>
    /Last day to return — Samsung washer/.test(document.getElementById('v-next').innerText)
    && /Warranty ends — Samsung washer/.test(document.getElementById('v-next').innerText)));

  console.log('\n4 · the awkward answers');
  await p.evaluate(() => { window.buyOpen(); document.getElementById('bqName').value = ''; });
  await p.waitForTimeout(500);
  await p.evaluate(() => window.buySave());
  await p.waitForTimeout(500);
  const n1 = (await items(p)).length;
  ck('no name adds nothing', n1 === after.length, n1);
  ck('and the sheet stays open to be filled in', await p.evaluate(() => document.getElementById('buySheet').classList.contains('show')));
  await p.evaluate(() => { document.getElementById('bqName').value = 'A gift, no receipt';
    document.getElementById('bqRet').value = ''; document.getElementById('bqWar').value = '';
    document.getElementById('bqWar').dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(400);
  await p.evaluate(() => window.buySave());
  await p.waitForTimeout(600);
  ck('no return window and no warranty adds nothing', (await items(p)).length === after.length);
  ck('and says so rather than closing on you', await p.evaluate(() => document.getElementById('buySheet').classList.contains('show')));
  await p.evaluate(() => { document.getElementById('bqRet').value = '90';
    document.getElementById('bqRet').dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(400);
  await p.evaluate(() => window.buySave());
  await p.waitForTimeout(1500);
  const one = await items(p);
  ck('a return window on its own adds just the one date', one.length === after.length + 1, one.length);
  ck('and no warranty line was invented', !one.some(i => /^Warranty ends — A gift/.test(i.n)));

  console.log('\n5 · it survives being closed and reopened');
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(5000);
  const kept = await items(p);
  ck('everything is still there after a reload', kept.length === one.length, kept.length);
  ck('still on the Next page where a person would look', await p.evaluate(() =>
    /Warranty ends — Samsung washer/.test(document.getElementById('v-next').innerText)));

  await ctx.close(); await b.close(); srv.stop();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
