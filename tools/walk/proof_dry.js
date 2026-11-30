/* Dry end-to-end check of the Testers' List proof flow. Writes NOTHING to the real database: the insert to script_answers is
   intercepted, its body is checked against the table's real rules (read from the training database on 29 Nov 2026), and answered 201.
   Runs the first two steps of EVERY test script through the real page, answering y then n.
   usage: (python3 -m http.server 8731 in the repo root)  node tools/walk/proof_dry.js [base-url]   */
const { chromium, devices } = require('playwright'); const fs = require('fs');
const base = process.argv[2] || 'http://localhost:8731/';
const RULES = { /* script_answers constraints, 29 Nov 2026 */
  answer: v => ['ok', 'fail', 'unsure'].includes(v), device: v => v.length <= 40, note: v => v == null || v.length <= 1000, script_version: v => v.length <= 20,
  secs: v => v >= 0 && v <= 86400, session: v => v.length <= 20, session_secs: v => v >= 0 && v <= 86400, shot: v => v == null || v.length <= 400000,
  step: v => v.length <= 40, tester: v => v.length >= 1 && v.length <= 60 };
(async () => {
  const keys = process.env.KEYS ? process.env.KEYS.split(',') : Object.keys(JSON.parse(fs.readFileSync('testers/scripts/index.json', 'utf8')).scripts);
  require('child_process').execSync('convert -size 1170x2532 plasma:fractal -quality 90 /tmp/dry.jpg');
  const b = await chromium.launch(); let bad = 0, n = 0;
  for (const k of keys) {
    const c = await b.newContext(devices['Pixel 5']); const p = await c.newPage(); const rows = []; const errs = []; p.on('pageerror', e => errs.push(e.message));
    await c.route(/^(?!https?:\/\/localhost)/, r => r.abort());   /* first: later routes win */
    await c.route(/script_answers/, r => { if (r.request().method() === 'POST') { rows.push(JSON.parse(r.request().postData())); r.fulfill({ status: 201, body: '' }); } else r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }); });
    await c.route(/daraja-ai-door/, r => r.request().method() === 'OPTIONS' ? r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }) : r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ text: JSON.stringify({ verdict: 'match', say: 'x', next: '', suggest: 'y' }) }) }));
    await p.addInitScript(() => { try { localStorage.setItem('dj_name', 'ZZ Test'); } catch (e) {} });
    try {
      await p.goto(base + 'testers/'); await p.waitForTimeout(1500); await p.evaluate(x => tsStart(x), k); await p.waitForTimeout(800);
      for (const ans of ['y', 'n']) {
        await p.setInputFiles('#tsFull', '/tmp/dry.jpg'); await p.waitForTimeout(700); await p.fill('#tsLine', 'dry run'); await p.click('#tsCheck'); await p.waitForTimeout(1200);
        await p.click(`[data-ans="${ans}"]`); await p.waitForTimeout(300); if (ans === 'n') { await p.fill('#tsNote', 'dry fail'); await p.click('#tsSave'); } await p.waitForTimeout(900);
      }
    } catch (e) { errs.push(String(e).split('\n')[0]); }
    const faults = []; rows.forEach(r => { for (const [f, ok] of Object.entries(RULES)) if (!(f in r) || !ok(r[f])) faults.push(`${f}=${String(r[f]).slice(0, 30)}`); });
    n++; const good = rows.length === 2 && !faults.length && !errs.length; if (!good) bad++;
    console.log((good ? 'ok   ' : 'FAIL ') + k.padEnd(18) + `rows ${rows.length}/2` + (faults.length ? ' | breaks: ' + faults.join(', ') : '') + (errs.length ? ' | ' + errs[0] : ''));
    await c.close();
  }
  await b.close(); console.log(`\n${n - bad} of ${n} scripts save cleanly`); process.exit(bad ? 1 : 0);
})();
