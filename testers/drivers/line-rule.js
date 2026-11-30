/* Check an app against THE LINE RULE (docs/app-design.md §3).
 *
 *   node testers/drivers/line-rule.js <app-folder> [more folders…]
 *   node testers/drivers/line-rule.js church-demo church-hq
 *
 * Needs a local server on 8731:  python3 -m http.server 8731 --bind 127.0.0.1
 *
 * It reports, for every visible bordered box in the app's OWN markup:
 *   · what weight it is drawing (1px / 2px / a 3px glow / something else)
 *   · whether the colour is the gold the rule names (#F2B25B)
 * and it fails on anything still drawing a non-gold border, which is what
 * "every box is outlined in gold, so nothing floats on the background" means.
 *
 * House furniture (#dj… ids, the ? dock, the Aa button, djGuide) is skipped on
 * purpose: it belongs to the house layer chat, not to any one app.
 *
 * Written 29 Nov 2026 by the Church App chat, while taking the rule through the
 * church and nonprofit shelf. It lives in the repo rather than in a scratchpad
 * because the scratchpad is cleared between sessions and the last set of drivers
 * was lost that way.
 */
const { chromium, devices } = require('playwright');

const GOLD = [242, 178, 91];
const BASE = 'http://127.0.0.1:8731/';

const rgb = s => {
  const m = String(s).match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(',').map(x => parseFloat(x.trim()));
  return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
};
const isGold = s => {
  const c = rgb(s);
  if (!c) return false;
  return Math.abs(c.r - GOLD[0]) < 6 && Math.abs(c.g - GOLD[1]) < 6 && Math.abs(c.b - GOLD[2]) < 6;
};

async function checkApp(ctx, app) {
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('dialog', d => d.accept());
  await p.goto(BASE + app + '/', { timeout: 20000 });
  await p.waitForTimeout(3500);
  await p.click('#install-x').catch(() => {});
  await p.waitForTimeout(400);

  /* Walk the app's own screens. A scan of the first screen only is how you ship a page
     with a stray 1.5px border on it: Church HQ showed 8 boxes at load and 30 once its five
     screens were walked. Dismiss a welcome card first, then tap each bottom-bar button. */
  const dismissWelcome = async () => {
    for (const sel of ['#djStart .go', '#djStart button', '.welcome .go', '#intro button']) {
      const el = await p.$(sel);
      if (el) { await el.click().catch(() => {}); await p.waitForTimeout(500); return; }
    }
  };
  const screenButtons = async () => p.evaluate(() => {
    const vis = el => { const c = getComputedStyle(el), r = el.getBoundingClientRect();
      return c.display !== 'none' && r.width > 1 && r.height > 1; };
    const bar = document.querySelector('nav, .tabbar, .tabs, [role=navigation]');
    if (!bar) return 0;
    return [...bar.querySelectorAll('button, a')].filter(vis).length;
  });

  const scan = () => p.evaluate(() => {
    const vis = el => {
      const c = getComputedStyle(el), r = el.getBoundingClientRect();
      return c.display !== 'none' && c.visibility !== 'hidden' && c.opacity !== '0' && r.width > 1 && r.height > 1;
    };
    const houseish = el => {
      /* Stop at <body>. church-drive runs with <body class="djglass">, so walking all the
         way up made every element in the app look like house furniture and the app
         reported zero boxes — a clean pass on a page that had never been checked. */
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        const id = n.id || '';
        /* #djStart is the APP's own welcome card in Church HQ (21 references in its own
           code, none in the house block), so it is checked like any other app box. */
        if (/^dj/i.test(id) && id !== 'djStart') return true;
        if (n.classList && [...n.classList].some(c => /^dj/i.test(c))) return true;
      }
      return false;
    };
    const out = [];
    for (const el of document.querySelectorAll('*')) {
      if (!vis(el) || houseish(el)) continue;
      const c = getComputedStyle(el);
      const widths = ['borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth'].map(k => parseFloat(c[k]) || 0);
      const maxW = Math.max(...widths);
      const goldish = s => {
        const m = String(s).match(/rgba?\(([^)]+)\)/);
        if (!m) return false;
        const p = m[1].split(',').map(x => parseFloat(x.trim()));
        return Math.abs(p[0] - 242) < 6 && Math.abs(p[1] - 178) < 6 && Math.abs(p[2] - 91) < 6;
      };
      const glow = /0px 0px 0px 3px/.test(c.boxShadow) && goldish(c.boxShadow);
      if (maxW === 0 && !glow) continue;
      const side = ['borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor'][widths.indexOf(maxW)];
      /* A non-gold ring is decoration, not the rule speaking: the LIVE dot in The Church
         App's top bar wears a red halo (box-shadow 0 0 0 3px, 25% of --danger) and that is
         a pulse on a dot, not an AI ring and not a box. The rule governs gold outlines, so
         only a GOLD 3px ring counts as the AI glow; other shadows are left alone. */
      out.push({
        tag: el.tagName.toLowerCase(),
        cls: String(el.className || '').split(' ').filter(Boolean).slice(0, 3).join('.'),
        id: el.id || '',
        w: maxW,
        color: c[side],
        glow,
        shadow: glow ? c.boxShadow.slice(0, 40) : '',
      });
    }
    return out;
  });

  await dismissWelcome();
  const found = await scan();
  const n = await screenButtons();
  for (let i = 0; i < n; i++) {
    const clicked = await p.evaluate(i => {
      const vis = el => { const c = getComputedStyle(el), r = el.getBoundingClientRect();
        return c.display !== 'none' && r.width > 1 && r.height > 1; };
      const bar = document.querySelector('nav, .tabbar, .tabs, [role=navigation]');
      if (!bar) return false;
      const bs = [...bar.querySelectorAll('button, a')].filter(vis);
      if (!bs[i]) return false;
      bs[i].click();
      return true;
    }, i).catch(() => false);
    if (!clicked) continue;
    await p.waitForTimeout(650);
    for (const f of await scan()) found.push(f);
  }

  const tally = { '1px': 0, '2px': 0, glow: 0 };
  const offenders = [];
  for (const f of found) {
    if (f.glow) { tally.glow++; if (!isGold(f.shadow)) offenders.push({ ...f, why: 'glow is not the rule gold' }); continue; }
    const key = f.w === 1 ? '1px' : f.w === 2 ? '2px' : null;
    if (!key) { offenders.push({ ...f, why: `border is ${f.w}px — the rule has only 1px, 2px and the 3px glow` }); continue; }
    tally[key]++;
    if (!isGold(f.color)) offenders.push({ ...f, why: `border is ${f.color}, not the rule gold` });
  }

  const name = (f) => `${f.tag}${f.id ? '#' + f.id : ''}${f.cls ? '.' + f.cls : ''}`;
  console.log(`\n=== ${app} ===`);
  console.log(`  1px ${tally['1px']}   2px ${tally['2px']}   3px glow ${tally.glow}`);
  if (errs.length) console.log(`  page errors: ${JSON.stringify(errs.slice(0, 3))}`);
  const total = tally['1px'] + tally['2px'] + tally.glow;
  if (total === 0) {
    /* Nothing bordered on screen is not a pass. church-drive reported 0/0/0 while its
       splash was still covering the page, and an empty page would otherwise look perfect. */
    console.log('  NOTHING BORDERED WAS FOUND — the page probably never rendered (a splash, a');
    console.log('  gate, or an app that needs data). This is not a pass; look at it.');
    offenders.push({ tag: 'page', cls: '', id: '', why: 'no bordered boxes found at all' });
  } else if (!offenders.length) {
    console.log('  every visible bordered box in this app is gold, at a weight the rule names.');
  } else {
    const seen = new Set();
    const uniq = offenders.filter(o => { const k = name(o) + o.why; if (seen.has(k)) return false; seen.add(k); return true; });
    console.log(`  ${uniq.length} to look at:`);
    for (const o of uniq.slice(0, 25)) console.log(`    ${name(o).slice(0, 44).padEnd(46)} ${o.why}`);
    if (uniq.length > 25) console.log(`    …and ${uniq.length - 25} more`);
  }
  await p.close();
  return { app, tally, offenders: offenders.length, errs: errs.length };
}

(async () => {
  const apps = process.argv.slice(2);
  if (!apps.length) {
    console.log('give me one or more app folders, e.g.  node testers/drivers/line-rule.js church-demo');
    process.exit(1);
  }
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const results = [];
  for (const a of apps) {
    try { results.push(await checkApp(ctx, a)); }
    catch (e) { console.log(`\n=== ${a} ===\n  could not check: ${e.message.slice(0, 90)}`); results.push({ app: a, offenders: -1 }); }
  }
  const bad = results.filter(r => r.offenders !== 0);
  console.log('\n' + '-'.repeat(50));
  console.log(bad.length ? `${bad.length} of ${results.length} app(s) still have something to look at.` : `all ${results.length} app(s) follow the line rule.`);
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
