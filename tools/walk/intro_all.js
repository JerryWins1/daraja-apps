#!/usr/bin/env node
/* intro_all.js — open every app's introduction the way a person does, and tap everything on it.

   Why: 29 Nov. Jerry opened Ahead of It's new intro on his Mac and found, in five minutes, two faults
   no check had caught: a cream splash that flashed before the dark app (light-mode Mac only), and
   three video buttons on the last card that "did nothing" (the player opened UNDER the card). Both
   were invisible to a check that only looked at one screen size, one colour mode, and never tapped.

   For every app on the launch board, in light AND dark mode, at phone AND Mac size:
     1. Opening:  the splash is the same darkness as the app it fades into (no white flash).
     2. Every card of the intro (?intro=1), Start → Next → … → the end, with no page errors.
     3. Every link and button ON each card (not Next/Back/skip/voice) is tapped once, and something
        must visibly open ON TOP (a sheet, a new tab, or a new page). "Nothing happened" is a failure.

   Serve the PARENT of the repo so paths match the live site (/daraja-apps/<app>/):
       (cd .. && python3 -m http.server 8766 --bind 127.0.0.1) &
       node tools/walk/intro_all.js [app-key ...]
   Live-site URLs (absolute jerrywins1.github.io/daraja-apps/...) are served from this checkout, and
   service workers are blocked so every request really comes from here.
   Writes control/intro-check.md and exits 1 if anything failed. */
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const BASE = 'http://127.0.0.1:8766/daraja-apps/';
const LIVE = 'https://jerrywins1.github.io/daraja-apps/';
const launch = JSON.parse(fs.readFileSync(path.join(ROOT, 'control/launch.json'), 'utf8'));
const want = process.argv.slice(2);
const apps = (launch.apps || launch).filter(a => a.url && a.url.startsWith(LIVE) && (!want.length || want.includes(a.key)));
const SIZES = [['phone', devices['iPhone 13']], ['mac', { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }]];
const SKIP = /^(next|‹|<|back|skip|start the tour|start|turn the voice|done|finish|close|✕|×)/i;

function lum(rgb){ const m = String(rgb).match(/[\d.]+/g); if(!m || m.length < 3) return null; if(m.length > 3 && +m[3] === 0) return null; return (0.2126*m[0] + 0.7152*m[1] + 0.0722*m[2]) / 255; }

async function run(b, app, size, dev, scheme){
  const out = [];
  const c = await b.newContext({ ...dev, colorScheme: scheme, serviceWorkers: 'block' });
  const p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 120)));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => {
    const u = r.request().url();
    if(u.startsWith(LIVE)){
      let f = path.join(ROOT, decodeURIComponent(new URL(u).pathname.replace('/daraja-apps/', '')));
      if(f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory())) f = path.join(f, 'index.html');
      if(fs.existsSync(f)) return r.fulfill({ path: f, headers: { 'access-control-allow-origin': '*' } });
    }
    return r.abort();
  });
  const url = BASE + app.url.slice(LIVE.length) + (app.url.includes('?') ? '&' : '?') + 'intro=1';
  p.goto(url).catch(() => {});
  /* 1. the splash against the app */
  await p.waitForTimeout(200);
  const early = await p.evaluate(() => { const s = document.getElementById('dsSplash'); return s ? getComputedStyle(s).backgroundColor : null; }).catch(() => null);
  await p.waitForTimeout(2600);
  const body = await p.evaluate(() => { const els = [document.body, document.documentElement]; for(const e of els){ const c = getComputedStyle(e); if(c.backgroundImage && c.backgroundImage !== 'none') return c.backgroundImage.match(/rgba?\([^)]+\)/)?.[0] || c.backgroundColor; if(lum(c.backgroundColor) !== null) return c.backgroundColor; } return null; function lum(x){ const m = String(x).match(/[\d.]+/g); return m && !(m.length > 3 && +m[3] === 0) ? 1 : null; } }).catch(() => null);
  const ls = lum(early), lb = lum(body);
  if(ls !== null && lb !== null && Math.abs(ls - lb) > 0.45) out.push(`opening flashes ${ls > lb ? 'light' : 'dark'} (${early}) before the app (${body})`);
  /* 2 + 3. every card, every link on it */
  if(!await p.$('#djTour')){ out.push('no introduction opened with ?intro=1'); await c.close(); return { out, errs }; }
  let cards = 0;
  for(let i = 0; i < 12; i++){   /* the introduction itself is 8-10 cards; the screen-by-screen walk after it is walk_all.js's job */
    const card = p.locator('#djTour');
    if(!await card.count()) break;
    cards++;
    const label = (await card.innerText().catch(() => '')).split('\n').slice(0, 3).join(' ').slice(0, 60);
    const taps = card.locator('a, button');
    const n = await taps.count();
    for(let k = 0; k < n; k++){
      const t = taps.nth(k);
      if(!await t.isVisible().catch(() => false)) continue;
      const txt = (await t.innerText().catch(() => '')).trim().replace(/\s+/g, ' ');
      if(!txt || SKIP.test(txt.replace(/^[▶\s]+/, '').trim()) && !/video|watch|explain|step by step/i.test(txt)) continue;
      if(/^[▶\s]*(next|start the tour)/i.test(txt)) continue;
      const pagesBefore = c.pages().length, urlBefore = p.url(), textBefore = await card.innerText().catch(() => '');
      await t.click({ timeout: 4000 }).catch(e => out.push(`card ${cards} "${label}": "${txt}" could not be tapped (${e.message.split('\n')[0].slice(0, 80)})`));
      await p.waitForTimeout(1500);
      const top = await p.evaluate(() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); let x = e; while(x && !x.id) x = x.parentElement; return x ? x.id : ''; }).catch(() => '');
      const textAfter = await p.locator('#djTour').innerText().catch(() => '');
      const opened = c.pages().length > pagesBefore || p.url() !== urlBefore || (top && top !== 'djTour') || textAfter !== textBefore;   /* a voice toggle or an in-card answer changes the card itself */
      if(!opened) out.push(`card ${cards} "${label}": tapping "${txt}" did nothing visible (the tour stayed on top)`);
      if(textAfter !== textBefore && !(c.pages().length > pagesBefore) && p.url() === urlBefore && (!top || top === 'djTour')) break;   /* the card moved on: look at the new one */
      /* put things back: close extra tabs, the sheet, or go back */
      for(const q of c.pages().slice(pagesBefore)) await q.close().catch(() => {});
      if(p.url() !== urlBefore){ await p.goBack().catch(() => {}); await p.waitForTimeout(1500); break; }
      await p.evaluate(() => { const s = document.getElementById('djShowSheet'); if(s) s.remove(); }).catch(() => {});
    }
    const next = p.locator('#djTour button').filter({ hasText: /^\s*(▶\s*)?(Start the tour|Next|Finish|Done|Let’s go|Let's go)/i }).first();
    if(!await next.count()) break;
    await next.click({ timeout: 4000 }).catch(() => {});
    await p.waitForTimeout(700);
  }
  if(cards === 0) out.push('the introduction had no cards');
  await c.close();
  return { out, errs, cards };
}

(async () => {
  const b = await chromium.launch();
  const lines = [`# Intro check — ${new Date().toISOString().slice(0, 16)}Z`, '', 'Every app\'s ?intro=1, light and dark, phone and Mac. Generated by tools/walk/intro_all.js.', ''];
  let bad = 0;
  for(const app of apps){
    const found = new Set();
    for(const [size, dev] of SIZES) for(const scheme of ['light', 'dark']){
      const r = await run(b, app, size, dev, scheme).catch(e => ({ out: ['the check itself crashed: ' + e.message.slice(0, 100)], errs: [] }));
      for(const o of r.out) found.add(`${o} — ${size}, ${scheme}`);
      for(const e of r.errs) found.add(`page error: ${e} — ${size}, ${scheme}`);
    }
    const tag = found.size ? '✗' : '✓';
    if(found.size) bad++;
    console.log(`${tag} ${app.name}`); for(const f of found) console.log('    ' + f);
    lines.push(`- ${tag} **${app.name}**`); for(const f of found) lines.push(`  - ${f}`);
  }
  lines.push('', `${apps.length - bad} of ${apps.length} clean.`);
  fs.writeFileSync(path.join(ROOT, 'control/intro-check.md'), lines.join('\n') + '\n');
  console.log(`\n${apps.length - bad} of ${apps.length} clean.`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
