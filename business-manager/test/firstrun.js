/* A first-time visitor, both buttons, Business Manager and Quick Quote (Jerry, 1 Dec: "when I get here, I don't know what I'm
   doing … can't just throw me on a page"). Taps only visible buttons by their words, screenshots every screen at phone size,
   and prints each screen's title, its first line and its buttons, so a flat or empty screen or a missing way back shows up.
   usage: python3 -m http.server 8765 &   node business-manager/test/firstrun.js <outdir> */
const { chromium, devices } = require('playwright');
const OUT = process.argv[2] || '.', BASE = process.env.BM_URL || 'http://localhost:8765/business-manager/';
(async () => { const b = await chromium.launch(); let shot = 0;
  const run = async (tag, url, choose) => {
    const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }); await c.addInitScript(() => { new MutationObserver(() => { const s = document.querySelector('#djRead [data-skip]'); if(s) s.click(); }).observe(document, { childList:true, subtree:true }); });   /* v3.7: a first visit now opens the spoken welcome; these checks are about what comes after it, so they skip it */ const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss());
    await c.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '#djHello,#djA2HS{display:none!important}'; document.head.appendChild(st); }); });
    await p.goto(BASE + url); await p.waitForTimeout(1200);
    const look = async (label) => { shot++; const f = OUT + '/' + tag + '_' + String(shot).padStart(2, '0') + '.png'; await p.screenshot({ path: f, fullPage: true });
      const L = await p.evaluate(() => { const ov = document.querySelector('.shade .sheet, #djTour, #djSetup, #djMenu'); const root = ov || document.getElementById('main');
        const btn = [...root.querySelectorAll('button, .btn, label.btn')].filter(x => x.offsetParent).map(x => x.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 12);
        const back = !!(document.getElementById('backBtn') && !document.getElementById('backBtn').hidden) || btn.some(t => /back|close|cancel|✕|×|done|skip/i.test(t)) || !!document.querySelector('.sheet .x');
        return { title:(document.getElementById('ttl') || {}).textContent, first:(function(t){ return t.length > 320 ? t.slice(0, 120) + ' … ' + t.slice(-190) : t; })((root.innerText || '').replace(/\s+/g, ' ')), btn, back, over:ov ? (ov.id || 'sheet') : '' }; });
      console.log('[' + tag + ' ' + shot + '] ' + label + ' — ' + L.title + (L.over ? ' (over: ' + L.over + ')' : '') + (L.back ? '' : '  ⚠ NO WAY BACK') + '\n    ' + L.first + '\n    buttons: ' + L.btn.join(' | ')); return L; };
    await look('opens'); await choose(p, look); console.log('  errors: ' + JSON.stringify(errs)); await c.close(); };
  const tapText = async (p, re) => { const h = await p.evaluateHandle(re => [...document.querySelectorAll('button, .btn, label.btn')].filter(x => x.offsetParent && new RegExp(re, 'i').test(x.innerText.replace(/\s+/g, ' ').trim()))[0], re); const el = h.asElement(); if (!el) return false; await el.click(); await p.waitForTimeout(600); return true; };
  const setupWalk = async (p, look) => { p.__whole = !/mode=quotes/.test(p.url()); await tapText(p, '^Set it up'); for (let i = 0; i < 25; i++) { const L = await look('setup step ' + (i + 1)); if (L.btn.some(t => /^Let.s go/.test(t))) { await tapText(p, '^Let.s go'); break; } if (!/^Set up/i.test(L.title || '') && i > 0) break;
      const opts = L.btn.filter(t => !/back|skip|close|✕|×|example|change last/i.test(t)); if (!opts.length) break; const inp = await p.$('#main input.i:not([type=checkbox]), .sheet input.i'); if (inp) { const v = await inp.inputValue(); if (!v) await inp.fill(/name|business/i.test(L.first) ? 'Test Plumbing' : '100'); }
      const box = await p.$('#main .answers input[type=checkbox]'); if (box && !(await p.$('#main .answers input:checked'))) await box.check();
      if (L.btn.some(t => /^Next/.test(t))) { await tapText(p, '^Next'); continue; }
      if (p.__whole && L.btn.some(t => /The whole business/.test(t))) { await tapText(p, 'The whole business'); continue; }
      if (!await tapText(p, '^' + opts[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 30))) break; }
    for (const r of ['home', 'jobs', 'money', 'custs', 'newjob', 'todo', 'more']) { await p.evaluate(r => BM.go(r), r); await p.waitForTimeout(500); await look('own business, empty: ' + r); } };
  const demoWalk = async (p, look) => { await tapText(p, 'Look around'); await look('example business'); };
  await run('bm-setup', '', setupWalk); await run('bm-demo', '', demoWalk);
  await run('qq-setup', '?mode=quotes', setupWalk); await run('qq-demo', '?mode=quotes', demoWalk);
  await b.close(); })();
