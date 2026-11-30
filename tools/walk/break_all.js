// Break tests for every app: what a careless person does. Same spirit as familydash/test/break.js, with no per-app script.
// Empty and spaces in the boxes, letters and minus signs in number boxes, tags and very long text, double taps on buttons,
// Back then forward, reload in the middle. Flags page errors, a blank screen, "undefined"/"NaN", text that turns into
// markup (a tag typed in a box that shows as bold), sideways scrolling, browser pop-ups.
// usage: node tools/walk/break_all.js <app-dir> <outdir> [port]        (server on that port, default 8731)
const { chromium, devices } = require('playwright'); const fs = require('fs');
const [,, app, out, port = '8731'] = process.argv; fs.mkdirSync(out, { recursive: true });
const SKIP = /delete|erase|remove|clear|reset|start over|sign ?out|log ?out|buy|purchase|pay\b|donate|send|share|call\b|text us|whatsapp|email|print|download|install|submit|publish/i;
const DISMISS = /^(skip( the tour)?|no thanks.*|not now|later|got it|maybe later|close|✕|×|dismiss|don.t ask again|ok|okay)$/i;
const VALUES = ['', '   ', 'abc', '-500', '<b>zzx</b>', 'x'.repeat(400), '99999999999999999999'];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext(devices['iPhone 13']);
  await ctx.route(/^(?!https?:\/\/localhost)/, r => r.abort());
  const p = await ctx.newPage(); const issues = [], errs = []; let n = 0;
  p.on('pageerror', e => errs.push(e.message.slice(0, 140) + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ').replace(/http:\/\/localhost:\d+\//g, '').slice(0, 200)));
  p.on('dialog', d => { d.accept().catch(() => {}); });
  await p.goto('http://localhost:' + port + '/' + app + '/', { waitUntil: 'load', timeout: 20000 }).catch(e => issues.push('the first page did not open'));
  await p.waitForTimeout(1500);
  const snap = async (l) => { n++; await p.screenshot({ path: out + '/' + String(n).padStart(2, '0') + '.png' }).catch(() => {}); };
  const text = () => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim());
  const check = async (label) => { const t = await text(); if (t.length < 20) issues.push(label + ': the screen is blank');
    if (/\bundefined\b|\bNaN\b|\[object /.test(t)) issues.push(label + ': the screen shows "undefined", "NaN" or "[object"');
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 3)) issues.push(label + ': the page scrolls sideways'); };
  const clickWords = (rx) => p.evaluate((src) => { const R = new RegExp(src, 'i'); const e = [...document.querySelectorAll('button,a,[role=button]')].find(x => { const r = x.getBoundingClientRect(); const t = (x.innerText || '').trim(); return r.width && r.height && R.test(t); }); if (e) { e.click(); return true; } return false; }, rx);
  for (let i = 0; i < 4; i++) { if (!(await clickWords(DISMISS.source))) break; await p.waitForTimeout(500); }
  await snap('start'); await check('first screen');
  // A. every box on the screen: empty, spaces, letters, minus, a tag, very long, huge
  const boxes = await p.evaluate(() => [...document.querySelectorAll('input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]):not([type=range]), textarea')].map((e, i) => { const r = e.getBoundingClientRect(); return r.width && r.height && !e.disabled && !e.readOnly ? { i, type: e.type, id: e.id, name: e.name } : null; }).filter(Boolean).slice(0, 5));
  for (const bx of boxes) {
    for (const v of VALUES) {
      const sel = '(' + bx.i + ')'; const done = await p.evaluate(([i, v]) => { const e = [...document.querySelectorAll('input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]):not([type=range]), textarea')][i]; if (!e) return false; e.focus(); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return true; }, [bx.i, v]);
      if (!done) continue;
      await p.keyboard.press('Enter').catch(() => {}); await p.waitForTimeout(250);
      if (v === '<b>zzx</b>') { const inj = await p.evaluate(() => [...document.querySelectorAll('b,strong')].some(x => x.textContent.trim() === 'zzx' && !(x.closest('input,textarea')))); if (inj) issues.push('box ' + (bx.id || bx.name || bx.i) + ': a typed tag came out as real markup (bold)'); }
      await check('box ' + (bx.id || bx.name || bx.i) + ' with ' + JSON.stringify(v.slice(0, 12)));
    }
    await snap('box');
  }
  // B. double taps
  const labs = await p.evaluate((SK) => { const S = new RegExp(SK, 'i'); return [...document.querySelectorAll('button,a,[role=button]')].map((e, i) => { const r = e.getBoundingClientRect(); const t = (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40); const href = e.tagName === 'A' ? e.getAttribute('href') || '' : ''; return r.width && r.height && t && !S.test(t) && !/^(https?:|tel:|mailto:)/.test(href) ? { i, t } : null; }).filter(Boolean).slice(0, 6); }, SKIP.source);
  for (const l of labs) { await p.evaluate((i) => { const e = [...document.querySelectorAll('button,a,[role=button]')][i]; if (e) { e.click(); e.click(); } }, l.i).catch(() => {}); await p.waitForTimeout(350); await check('double tap "' + l.t + '"'); }
  await snap('after double taps');
  // C. back, forward, reload
  await p.goBack({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(500); if (p.url() !== 'about:blank') await check('after Back'); // Back from the very first page leaves the app: not a fault
  await p.goForward({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(500); await check('after Forward');
  await p.reload({ waitUntil: 'load' }).catch(() => issues.push('reload failed')); await p.waitForTimeout(1200); await check('after reload'); await snap('after reload');
  fs.writeFileSync(out + '/log.json', JSON.stringify({ app, issues: [...new Set(issues)], errs: [...new Set(errs)] }, null, 1));
  console.log(app, '| boxes', boxes.length, '| double-tapped', labs.length, '| issues', new Set(issues).size, '| page errors', new Set(errs).size);
  await b.close();
})();
