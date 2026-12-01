#!/usr/bin/env node
/* walk_deep.js — walk every screen of every app, the way a person does, in light AND dark, on a phone AND a Mac.

   Why: 30 Nov. intro_all.js checks the welcome cards; Jerry asked for the same depth past them ("crank up
   your testing process so you catch theirs before the testers do"). walk_all.js already taps through one
   app in one colour mode at one size and stops after 16 taps. This runs that walk for every app on the
   launch board, in four set-ups each, further (40 taps), and adds two things a person sees that the old
   walk could not:
     · text that cannot be read: words whose colour is too close to the solid colour behind them
       (contrast under 2:1, measured from the real pixels) — the usual shape of a dark-mode or light-mode fault;
     · a button that sits off the edge of the screen, where a thumb cannot reach it.
   Plus everything walk_all.js flags: page errors, files that do not load, a tap that changes nothing,
   "undefined"/"NaN" on screen, a screen that keeps coming back, sideways scrolling, broken pictures,
   a nearly empty screen.

   It never taps anything that deletes, pays, sends, shares, installs or leaves for another site.

   Serve the PARENT of the repo so paths match the live site (/daraja-apps/<app>/):
       (cd .. && python3 -m http.server 8766 --bind 127.0.0.1) &
       node tools/walk/walk_deep.js [app-key ...]
   Writes control/walk-check.md and exits 1 if anything was found. */
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const BASE = 'http://127.0.0.1:8766/daraja-apps/';
const LIVE = 'https://jerrywins1.github.io/daraja-apps/';
const launch = JSON.parse(fs.readFileSync(path.join(ROOT, 'control/launch.json'), 'utf8'));
const want = process.argv.slice(2);
const apps = (launch.apps || launch).filter(a => a.url && a.url.startsWith(LIVE) && (!want.length || want.includes(a.key)));
const SIZES = [['phone', devices['iPhone 13']], ['mac', { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }]];
const STEPS = 40;
const SKIP = /delete|erase|remove|clear|reset|start over|sign ?out|log ?out|buy|purchase|get it|get now|checkout|pay\b|donate|send|share|call\b|text us|whatsapp|email|print|download|install|add to home|rate|review|submit|publish|report a problem|send us a message/i;
const DISMISS = /^(skip( the tour)?|no thanks.*|not now|later|got it|maybe later|close|✕|×|x|dismiss|don.t ask again|ok|okay)$/i;

async function walk(b, app, size, dev, scheme){
  const issues = new Set(), errs = new Set();
  const c = await b.newContext({ ...dev, colorScheme: scheme, serviceWorkers: 'block' });
  await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => {
    const u = r.request().url();
    if(u.startsWith(LIVE)){
      let f = path.join(ROOT, decodeURIComponent(new URL(u).pathname.replace('/daraja-apps/', '')));
      if(f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory())) f = path.join(f, 'index.html');
      if(fs.existsSync(f)) return r.fulfill({ path: f, headers: { 'access-control-allow-origin': '*' } });
    }
    return r.abort();
  });
  const p = await c.newPage();
  p.on('pageerror', e => errs.add(e.message.slice(0, 140)));
  let popped = false;
  p.on('dialog', d => { popped = true; (d.type() === 'prompt' ? d.accept('Test') : d.dismiss()).catch(() => {}); });   /* apps ask in pop-ups on purpose; answer like a person (a name, or Cancel to anything that would erase) */
  p.on('response', r => { if(r.status() >= 400 && r.url().startsWith('http://127.0.0.1')) issues.add('a file did not load (' + r.status() + '): ' + r.url().replace(/.*:8766/, '')); });
  p.on('popup', q => q.close().catch(() => {}));
  const start = BASE + app.url.slice(LIVE.length);
  try { await p.goto(start, { waitUntil: 'load', timeout: 20000 }); } catch(e){ issues.add('the first page did not open'); }
  await p.waitForTimeout(2500);

  const text = () => p.evaluate(() => (document.body ? document.body.innerText : '').replace(/\s+/g, ' ').trim()).catch(() => '');
  const sig = () => p.evaluate(() => { let h = 5381; const de = document.documentElement; const s = document.body.innerHTML + '|' + document.body.className + (document.body.getAttribute('style') || '') + de.className + (de.getAttribute('style') || '') + getComputedStyle(document.body).fontSize + '|' + [...document.querySelectorAll('input,select,textarea')].map(e => (e.checked ? 1 : 0) + e.value).join(',') + '|' + location.href + '|' + (document.activeElement ? [...document.querySelectorAll('*')].indexOf(document.activeElement) : -1);   /* the cursor moving into a box is a reply a person sees */ for(let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }).catch(() => 0);
  const check = async (label) => {
    const t = await text();
    if(t.length < 20) issues.add(label + ': the screen is nearly empty');
    if(/\bundefined\b|\bNaN\b|\[object |null null/.test(t)) issues.add(label + ': the screen shows "undefined", "NaN" or "[object"');
    const x = await p.evaluate(() => {
      const L = c => { const m = String(c).match(/[\d.]+/g); if(!m || m.length < 3) return null; if(m.length > 3 && +m[3] < 0.9) return null; const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(+m[0]) + 0.7152 * f(+m[1]) + 0.0722 * f(+m[2]); };
      const bgOf = e => { for(let n = e; n && n.nodeType === 1; n = n.parentElement){ const s = getComputedStyle(n); if(s.backgroundImage && s.backgroundImage !== 'none') return null; if(+s.opacity < 1) return null; const l = L(s.backgroundColor); if(l !== null) return l; } return L(getComputedStyle(document.documentElement).backgroundColor) ?? 1; };
      /* a dimming layer that lets taps through (pointer-events:none) is invisible to elementFromPoint, so
         text behind it reads as unreadable. Find every fixed layer covering most of the screen; text that is
         not inside the top one is behind it, and is not what the person is being asked to read. */
      const covers = [...document.querySelectorAll('body *')].filter(n => { const s = getComputedStyle(n); if(s.position !== 'fixed' || s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; const r = n.getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.5; });
      const house = [...document.querySelectorAll('#djTour,#djSetup,#djHello,#djShowSheet,#djDockSheet,#djMenu,#djInstall,#djA2HS')].filter(n => { const r = n.getBoundingClientRect(); return r.width && r.height && getComputedStyle(n).display !== 'none'; });
      const topCover = covers.sort((a, b) => (+getComputedStyle(b).zIndex || 0) - (+getComputedStyle(a).zIndex || 0))[0];
      const behind = e => (house.length && !house.some(h => h.contains(e))) || (topCover && !topCover.contains(e) && !e.contains(topCover)) || covers.some(cv => !cv.contains(e) && !e.contains(cv) && (cv.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING || +getComputedStyle(cv).zIndex > 0));
      const bad = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const done = new Set();
      while(walker.nextNode()){
        const t = walker.currentNode, e = t.parentElement; if(!e || done.has(e) || !t.textContent.trim()) continue; done.add(e);
        const r = e.getBoundingClientRect(); if(!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
        const s = getComputedStyle(e); if(s.visibility === 'hidden' || +s.opacity < 0.9 || s.display === 'none') continue;
        if(e.closest('[aria-hidden=true],svg,[hidden]')) continue;
        if(behind(e)) continue;
        const top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
        if(!top || !(top === e || e.contains(top) || top.contains(e))) continue;   /* covered by something: not what the person sees */
        /* candidates only: the colours CSS reports cannot see glass panels, gradients or dimming, so the
           verdict comes from the real pixels below. Anything CSS cannot vouch for is a candidate too. */
        const fg = L(s.color), bg = bgOf(e);
        const est = fg === null || bg === null ? 0 : (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
        if(!/[\p{L}\p{N}]/u.test(t.textContent)) continue;   /* emoji and symbols: colour, not ink, so contrast does not apply */
        if(est < 4.5 && bad.length < 80) bad.push({ t: t.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), x: Math.max(0, r.left), y: Math.max(0, r.top), w: Math.min(r.width, innerWidth - Math.max(0, r.left)), h: Math.min(r.height, innerHeight - Math.max(0, r.top)) });
      }
      /* 30 Nov (Pit Wall): a house card open over the page makes bars read as off-edge; measure edges only when none is up */
      const overlay = !!document.querySelector('#djTour,#djHello,#djA2HS,#djSetup,#djInstall');
      const off = overlay ? [] : [...document.querySelectorAll('button,a,[role=button]')].filter(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && (r.right > innerWidth + 2 || r.left < -2) && r.top < innerHeight && r.bottom > 0 && getComputedStyle(document.documentElement).overflowX !== 'auto' && !(function(n){ for(n = n.parentElement; n && n !== document.body; n = n.parentElement){ const o = getComputedStyle(n).overflowX; if(o === 'auto' || o === 'scroll' || o === 'hidden') return true; } return false; })(e); })   /* a row you swipe sideways is meant to run off the edge */.map(e => (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 30)).filter(Boolean);
      return { wide: document.documentElement.scrollWidth > innerWidth + 3, img: [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.getBoundingClientRect().width > 0).length, bad, off };
    }).catch(() => ({ wide: false, img: 0, bad: [], off: [] }));
    if(x.wide) issues.add(label + ': the page scrolls sideways');
    if(x.img) issues.add(label + ': ' + x.img + ' picture(s) did not load');
    if(x.bad.length){
      /* measure what is really on screen: inside each box, the commonest colour is the background, and the
         pixels furthest from it are the letters. */
      await p.evaluate(() => Promise.race([Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))), new Promise(r => setTimeout(r, 2000))])).catch(() => {});   /* a screen mid-fade is not what the person reads */
      await p.waitForTimeout(300);
      const png = await p.screenshot().catch(() => null);
      const real = png ? await p.evaluate(async ([src, boxes]) => {
        const img = new Image(); img.src = src; await img.decode();
        const k = img.width / innerWidth, cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
        const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
        const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        const Y = (r, gg, b) => 0.2126 * lin(r) + 0.7152 * lin(gg) + 0.0722 * lin(b);
        const out = [];
        for(const bx of boxes){
          const w = Math.max(1, Math.round(bx.w * k)), h = Math.max(1, Math.round(bx.h * k)); if(w * h < 40) continue;
          const d = g.getImageData(Math.round(bx.x * k), Math.round(bx.y * k), w, h).data;
          const count = new Map(); for(let i = 0; i < d.length; i += 4){ const q = (d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4; count.set(q, (count.get(q) || 0) + 1); }
          let mode = 0, best = 0; for(const [q, n] of count) if(n > best){ best = n; mode = q; }
          const bgY = Y(((mode >> 8) & 15) * 17, ((mode >> 4) & 15) * 17, (mode & 15) * 17);
          const ys = []; for(let i = 0; i < d.length; i += 4) ys.push(Y(d[i], d[i + 1], d[i + 2]));
          const far = ys.map(y => [Math.abs(y - bgY), y]).sort((a, b) => b[0] - a[0]); const top = far.slice(0, Math.max(3, Math.floor(far.length * 0.02)));
          if(!top.length || top[0][0] === 0) continue;
          const fgY = top.reduce((a, b) => a + b[1], 0) / top.length;
          const ratio = (Math.max(fgY, bgY) + 0.05) / (Math.min(fgY, bgY) + 0.05);
          if(ratio < 2) out.push(bx.t);   /* 2:1 and under is text a person really struggles to make out (the unreadable button of 30 Nov was 1.1). The web standard's 3 and 4.5 flag readable designs too, and a report full of those gets ignored. */
        }
        return out;
      }, ['data:image/png;base64,' + png.toString('base64'), x.bad]).catch(() => []) : [];
      for(const t of real.slice(0, 6)) issues.add('hard to read, text too close to its background: "' + t + '"');
    }
    for(const t of x.off.slice(0, 4)) issues.add('button off the edge of the screen: "' + t + '"');
    return t;
  };
  const VIS = `const vis = e => { const r = e.getBoundingClientRect(); if(!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return false; const s = getComputedStyle(e); if(s.visibility === 'hidden' || s.display === 'none' || s.pointerEvents === 'none') return false; const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(innerHeight - 1, Math.max(0, r.top + Math.min(r.height / 2, 30))); const top = document.elementFromPoint(cx, cy); return !!top && (top === e || e.contains(top) || top.contains(e)); }; const all = [...document.querySelectorAll('button, a, [role=button], [onclick], summary, label.tab, .tab')].filter(vis);`;
  const list = () => p.evaluate(([SK, DS, VIS]) => { const all = new Function(VIS + ' return all;')(); const sk = new RegExp(SK, 'i'), ds = new RegExp(DS, 'i');
    return all.map((e, i) => { const lab = (e.innerText || e.getAttribute('aria-label') || e.title || '').replace(/\s+/g, ' ').trim().slice(0, 50);
      const href = e.tagName === 'A' ? (e.getAttribute('href') || '') : ''; const ext = /^(https?:|tel:|mailto:|sms:|whatsapp:)/i.test(href) && !href.startsWith(location.origin) && !href.includes('jerrywins1.github.io/daraja-apps/');
      return { i, lab, dismiss: ds.test(lab), skip: !lab || sk.test(lab) || ext || e.disabled === true || e.target === '_blank' }; }); }, [SKIP.source, DISMISS.source, VIS]).catch(() => []);
  const tap = i => p.evaluate(([i, VIS]) => { const all = new Function(VIS + ' return all;')(); const e = all[i]; if(!e) return false; e.click(); return true; }, [i, VIS]).catch(() => false);

  let beforeSig = await sig(); await check('first page');
  const tried = new Set(); let dismissed = 0, steps = 0;
  for(let s = 0; s < STEPS; s++){
    if(!p.url().startsWith(BASE)){ await p.goto(start).catch(() => {}); await p.waitForTimeout(1500); beforeSig = await sig(); }
    const cs = await list();
    let pick = dismissed < 6 ? cs.find(x => x.dismiss && !x.skip) : null; if(pick) dismissed++;
    if(!pick) pick = cs.find(x => !x.skip && !x.dismiss && !tried.has(x.lab));
    if(!pick){ const back = cs.find(x => /^(‹|←|back|close|home|menu|done)/i.test(x.lab) && !tried.has('B' + s + x.lab)); if(back){ tried.add('B' + s + back.lab); pick = back; } else break; }
    tried.add(pick.lab);
    popped = false;
    const ok = await tap(pick.i); await p.waitForTimeout(600); steps++;
    const label = 'tapping "' + pick.lab + '"';
    if(!ok){ issues.add(label + ': could not be tapped'); continue; }
    let afterSig = await sig();
    if(afterSig === beforeSig && !pick.dismiss){ await p.waitForTimeout(2000); afterSig = await sig(); }   /* a card that fades out before it goes is still a reply */
    if(afterSig === beforeSig && !pick.dismiss && !popped) issues.add(label + ' changed nothing on screen');
    await check(label);
    beforeSig = afterSig;
  }
  await c.close();
  return { issues: [...issues], errs: [...errs], steps };
}

(async () => {
  const b = await chromium.launch();
  const lines = [`# Walk check — ${new Date().toISOString().slice(0, 16)}Z`, '', 'Every app, every screen a tap can reach (up to ' + STEPS + ' taps), light and dark, phone and Mac. Generated by tools/walk/walk_deep.js.', ''];
  let bad = 0;
  for(const app of apps){
    const found = new Map(); let taps = 0;
    for(const [size, dev] of SIZES) for(const scheme of ['light', 'dark']){
      const r = await walk(b, app, size, dev, scheme).catch(e => ({ issues: ['the check itself crashed: ' + e.message.slice(0, 100)], errs: [] }));
      taps += r.steps || 0;
      for(const o of [...r.issues, ...r.errs.map(e => 'page error: ' + e)]){ if(!found.has(o)) found.set(o, []); found.get(o).push(size + ' ' + scheme); }
    }
    const tag = found.size ? '✗' : '✓'; if(found.size) bad++;
    console.log(`${tag} ${app.name} (${taps} taps)`); lines.push(`- ${tag} **${app.name}** (${taps} taps)`);
    if(taps < 8){ console.log('    the walk barely moved: ' + taps + ' taps'); }
    for(const [o, w] of found){ const s = '    ' + o + ' — ' + (w.length === 4 ? 'all four' : w.join(', ')); console.log(s); lines.push('  - ' + o + ' — ' + (w.length === 4 ? 'all four' : w.join(', '))); }
  }
  lines.push('', `${apps.length - bad} of ${apps.length} clean.`);
  if(!want.length) fs.writeFileSync(path.join(ROOT, 'control/walk-check.md'), lines.join('\n') + '\n');   /* a one-app run must not overwrite the full report */
  console.log(`\n${apps.length - bad} of ${apps.length} clean.`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
