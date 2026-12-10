#!/usr/bin/env node
/* 1 Dec. Several groups opened /advent/ to test HOUSE behaviour. Advent Together carries a
   complete inlined copy of an older house build, and that copy sets window.__djHouse before
   house-v89.js loads, so the real house script hits `if(window.__djHouse) return;` and does
   nothing at all there. Measured: window.djBack undefined, window.djLook undefined, no colour
   band. The suite has carried a note about "advent carries house v65" for a while; this is the
   same thing, and it means those groups were testing a frozen copy and calling it the house.
   They went red the moment Advent's page was rewritten tonight, which is how it surfaced.
   Moved to an app that actually loads the house. This tests MORE than before, not less.
   Advent's own chat has been told; the fix there is to delete the inlined copy. */
/* Checks on the shared house block (the <script id="dj-house-vNN"> every app carries).
 *
 *   node tools/house/test.cjs            all of it
 *   node tools/house/test.cjs back       one group: back, mic, tell, fresh, beta, hello, same
 *
 * Why this file exists. On 20 November the back-stack, the microphone and the tell
 * box were each fixed and each verified by a throwaway script in a container that
 * then went away, and the Ahead of It chat lost its Start fresh harness the same
 * way. A check nobody can re-run is a check that only happened once.
 *
 * Three traps make a run here lie, each of them silently, and each is guarded
 * against below: serviceWorkers: 'block', http rather than file://, and no
 * seeding init script left alive across a reload. README.md in this folder says
 * what each one does and what it costs — read it there rather than here, so
 * there is one copy to correct when one of them turns out to be wrong. One
 * already did.
 */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

/* 10 Dec 2026 -- THE CHECKS FIND THE BUILD, THEY NEVER NAME IT. Three of them read
   house-v89.js by name. Every app had moved to house-v90.js and v89 was loaded by nothing, so
   those checks were green against a file that never shipped. Worse, they were green by luck:
   the two safe-area rules in strip() had been rewritten in v90 (a BAR_H variable where v89 had
   a literal 20px), and the v89 spellings would have gone red the moment they were pointed at
   the live build. A check on the shared house must read the shared house. */
function liveHouse() {
  const dir = path.join(ROOT, 'house');
  const b = fs.readdirSync(dir).filter(f => /^house-v\d+\.js$/.test(f)).sort();
  if (b.length !== 1) throw new Error('expected exactly one shared house build in house/, found: ' + (b.join(', ') || 'none'));
  return path.join(dir, b[0]);
}
/* the bar's height is a literal in some versions and the BAR_H variable in others */
const BARH = "(?:\\d+px|' \\+ BAR_H \\+ 'px)";
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json',
                '.css':'text/css', '.png':'image/png', '.svg':'image/svg+xml',
                '.m4a':'audio/mp4', '.webmanifest':'application/manifest+json' };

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

/* Null-safe element lookups throughout. When a check in a group fails, the element the NEXT
   step reaches for is simply not there, and a bare .click() or .innerText ended the whole RUN:
   every group after it never ran, so one app's fault hid the state of everything else. Nothing
   is weakened -- those checks still fail; the run survives to report them, and the groups after
   it still run. (Found 29 Nov, when Who's Coming's new full-screen welcome made the `mine`
   group die at its third check and took the remaining groups with it.) */
const ok = [], bad = [];
const ck = (n, pass, detail) => {
  (pass ? ok : bad).push(n);
  console.log((pass ? '  ok   ' : '  FAIL ') + n + (pass || detail === undefined ? '' : '  <-- ' + JSON.stringify(detail)));
};

/* a page with the tour cleared, which otherwise swallows the first tap */
async function open(ctx, port, app){
  const p = await ctx.newPage();
  p.on('pageerror', e => ck('no page error: ' + e.message, false));
  await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1400);
  /* djSetup joined these on 22 November: it is a real full-screen offer on a first open, so a
     check that drives the app past it has to answer it the way a person would. */
  await p.evaluate(() => { for (const id of ['djTour','djBanner','djSetup']) { const t = document.getElementById(id); if (t) t.remove(); }
    try { window.DJ_HOLD = 0; localStorage.setItem('dj_setup_no_' + (location.pathname.split('/').filter(Boolean).pop() || ''), '1'); } catch (e) {} });
  return p;
}

async function back(b, port){
  /* 1 Dec: moved off advent. Advent Together carries a COMPLETE inlined copy of an older house
     build, and that copy sets window.__djHouse before house-v89.js loads -- so the real house
     script hits `if(window.__djHouse) return;` and does nothing at all on that app. Measured:
     window.djBack undefined, window.djLook undefined, no colour band. This group was therefore
     testing a frozen copy and calling it the house, and it went red the moment Advent's page
     changed tonight. Its own chat has been told; the suite tests an app that runs the house. */
  console.log('\nThe back-stack — djBack, the ? menu, and the phone\'s own Back');
  const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  const p = await open(ctx, port, 'jarbyjar');
  /* a stand-in app that opens its own screens, the way a real app's would */
  await p.evaluate(() => {
    window.appOpen = function(name){
      const prev = document.getElementById('appPanel');
      if (prev) { const was = prev.dataset.n; window.djBack.push(function(){ window.appOpen(was); }); }
      let el = prev || Object.assign(document.createElement('div'), { id: 'appPanel' });
      if (!prev) document.body.appendChild(el);
      el.dataset.n = name;
    };
  });
  const screen = () => p.evaluate(() => document.getElementById('appPanel').dataset.n);
  const depth  = () => p.evaluate(() => window.djBack.depth());

  await p.evaluate(() => { appOpen('Home'); appOpen('Library'); appOpen('Sermon'); });
  ck('an app trail two deep', await depth() === 2, await depth());
  await p.goBack(); await p.waitForTimeout(250);
  ck("the phone's Back steps back one, not out", await screen() === 'Library' && p.url().includes('/jarbyjar/'));
  await p.goBack(); await p.waitForTimeout(250);
  ck('and again, to the first screen', await screen() === 'Home' && await depth() === 0 && p.url().includes('/jarbyjar/'));

  await p.evaluate(() => appOpen('Library'));
  await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click()); await p.waitForTimeout(300);
  ck('the ? menu opens over an app trail', await p.isVisible('#djDockSheet'));
  ck('  and keeps the trail (it used to wipe it)', await depth() === 1, await depth());
  ck('  with no Back chip of its own', await p.$('#djDockSheet .djBackB') === null);
  /* 1 Dec. This used to reach the deeper screen by clicking the words "Which AI do you use?".
     v90's simplified menu has no such row -- rightly, since the ✨ Ask flow is off in that
     mode and there is then nothing to pick an AI for -- and the check did not fail, it CRASHED
     on a 30s Playwright timeout and took the whole run down with it, 7 groups in. That is the
     second time in two days I anchored a check to wording somebody else owns; the first was
     Advent's card. The RULE here is the back chip on a house screen one deeper, not which row
     gets you there, so go by the row's id and say plainly when no row opens one. */
  const deeper = await p.evaluate(() => {
    const rows = ['msg', 'show'];      /* both route through the house's own sheet() */
    for (const id of rows) {
      const r = document.querySelector('#djDockSheet [data-row="' + id + '"]');
      if (r && r.tagName === 'BUTTON') { r.click(); return id; }
    }
    const byText = [...document.querySelectorAll('#djDockSheet button')]
      .find(e => /Which AI do you use|Send us a message/i.test(e.textContent || ''));
    if (byText) { byText.click(); return 'by-wording'; }
    return null;
  });
  await p.waitForTimeout(400);
  const chip = deeper ? await p.isVisible('#djAISheet .djBackB') : false;
  ck('a house screen one deeper shows the chip', chip, 'reached by: ' + (deeper || 'NO ROW OPENS ONE'));
  if (chip) {
    await p.click('#djAISheet .djBackB'); await p.waitForTimeout(300);
    ck('  the chip returns to the ? menu', await p.isVisible('#djDockSheet'));
  } else {
    ck('  the chip returns to the ? menu', false, 'not reached: no deeper screen to come back from');
    await p.evaluate(() => { try { djHouseClose(); } catch (e) {} });
    await p.evaluate(() => (document.getElementById('djDockToggle') || { click(){} }).click());
    await p.waitForTimeout(350);
  }
  await p.evaluate(() => (document.querySelector('#djDockSheet button:last-of-type')||{click(){}}).click()); await p.waitForTimeout(300);
  ck('closing the menu leaves the app trail alone', await p.$('#djDockSheet') === null && await depth() === 1, await depth());
  await p.goBack(); await p.waitForTimeout(250);
  ck("the phone's Back then steps the app back", await screen() === 'Home' && p.url().includes('/jarbyjar/'));
  await ctx.close();
}

async function mic(b, port){
  console.log("\nDictation — the keyboard on a phone, a button on a computer");
  /* 24 Nov 2026, twice in one day. Jerry had the house's floating microphone taken out of every
     app that morning: on his iPhone it heard him the first round or two and then heard nothing,
     while the keyboard's own worked every time. That afternoon, using Family Money on his
     desktop, he had no microphone anywhere — a desktop keyboard has none — and chose
     "Computers only". So this group checks BOTH halves, because either one alone is a fault he
     has already reported. */
  const devs = require('playwright').devices;
  const stub = () => { window.__SRS = [];
    window.SpeechRecognition = function(){ this.continuous = false; this.interimResults = false; this.lang = '';
      this.start = function(){ window.__SRS.push(this); }; this.stop = function(){ if (this.onend) this.onend(); };
      this.abort = function(){ if (this.onend) this.onend(); }; }; };

  /* a computer: the button is there, and behaves the way 20 November settled */
  let ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
  await ctx.addInitScript(stub);
  let p = await open(ctx, port, 'jarbyjar');
  const c = await p.evaluate(async () => {
    const inp = document.createElement('input'); inp.type = 'text';
    inp.style.cssText = 'position:fixed;top:300px;left:40px;width:260px;height:40px;z-index:5';
    document.body.appendChild(inp); inp.focus();
    await new Promise(r => setTimeout(r, 700));
    const m = document.getElementById('djMic');
    const out = { seenAsComputer: matchMedia('(hover: hover) and (pointer: fine)').matches, mic: !!m };
    if (!m) return out;
    m.click(); await new Promise(r => setTimeout(r, 120));
    const a = window.__SRS[window.__SRS.length - 1];
    out.continuous = a.continuous;
    a.onresult({ results: [[{ transcript: 'buy milk' }]] });
    a.onend();                                            /* the browser closing the session itself */
    await new Promise(r => setTimeout(r, 120));
    out.restarted = window.__SRS.length === 2;
    if (out.restarted) window.__SRS[1].onresult({ results: [[{ transcript: 'and bread' }]] });
    out.text = inp.value;
    return out;
  });
  ck('a computer gets the button back beside the box', c.mic === true, c);
  /* the suggestion that came with the ask was one phrase per tap. That IS the 20 November
     complaint — "the microphone would shut off after every word", on his Mac — and the phone,
     which is what failed in November, does not use this any more. */
  ck('  and it keeps listening past the first pause', c.continuous === true, c.continuous);
  ck('  a session the browser closes is started again', c.restarted === true);
  ck('  with the words already said still there', c.text === 'buy milk and bread', c.text);
  await p.close(); await ctx.close();

  /* a phone, and a tablet with a keyboard, see nothing of ours: they have a keyboard mic */
  for (const [label, dev] of [['an iPhone', devs['iPhone 13']], ['an iPad', devs['iPad (gen 7)']]]) {
    ctx = await b.newContext({ ...dev, serviceWorkers: 'block' });
    await ctx.addInitScript(stub);
    p = await open(ctx, port, 'jarbyjar');
    const r = await p.evaluate(async () => {
      const inp = document.createElement('input'); inp.type = 'text';
      document.body.appendChild(inp); inp.focus();
      await new Promise(r => setTimeout(r, 700));
      return { computer: matchMedia('(hover: hover) and (pointer: fine)').matches,
               mic: !!document.getElementById('djMic'), started: window.__SRS.length,
               focused: document.activeElement === inp };
    });
    ck(label + ' is not taken for a computer', r.computer === false, r);
    ck('  so nothing of ours is put beside a box', r.mic === false);
    ck('  and nothing is listening behind it', r.started === 0, r.started);
    ck('  the box keeps focus, so the keyboard comes up', r.focused === true);
    await p.close(); await ctx.close();
  }

  /* A HOUSE BOX WORTH DICTATING INTO must say the true thing on each, and keep its promise.
     Until 1 Dec this went through the floating "Tell it" button. v90 took that button away --
     rightly: a floating 🎤 in every app is the thing Jerry had removed on 24 Nov -- and with it
     went the only place in the house that said where the microphone is, so the check CRASHED
     the run rather than failing. The sentence now sits under the message box, which is the
     longest thing the house asks anyone to type and is still reachable from the ❓ menu.
     Opened the way a person opens it, not by calling anything directly. */
  for (const [label, opts, want, mic] of [
    ['a computer', { viewport: { width: 1280, height: 800 } }, /beside it/, true],
    ['a phone',    { ...devs['iPhone 13'] },                   /on your keyboard/, false],
  ]) {
    ctx = await b.newContext({ ...opts, serviceWorkers: 'block' });
    await ctx.addInitScript(stub);
    p = await open(ctx, port, 'jarbyjar');
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(400);
    const got = await p.evaluate(() => {
      const r = document.querySelector('#djDockSheet [data-row="msg"]')
             || [...document.querySelectorAll('#djDockSheet button')]
                  .find(e => /Send us a message/i.test(e.textContent || ''));
      if (r) { r.click(); return true; }
      return false;
    });
    await p.waitForTimeout(900);
    /* the button is placed on FOCUS, not when the sheet opens -- a first version of this
       check looked before focusing anything and reported no microphone on a computer */
    await p.evaluate(() => { const t = document.querySelector('#djAISheet textarea'); if (t) t.focus(); });
    await p.waitForTimeout(600);
    const t = await p.evaluate(() => ({
      line: (((document.getElementById('djAISheet') || {}).innerText || '').match(/(Tap|Click) the box[^\n]*/) || ['none'])[0],
      mic: !!document.getElementById('djMic'),
      oldButton: !!document.getElementById('djTellMic') }));
    ck('a house box on ' + label + ' says where the microphone is',
       got && want.test(t.line), got ? t.line : 'NO MESSAGE ROW IN THE MENU');
    /* it promised a button beside the box and did not deliver one: the house's own 🎤 in the
       sheet's heading made the box fail the "this app has its own microphone" guard */
    ck('  and the sheet keeps that promise', t.mic === mic, t);
    ck('  with no Tap and talk button of ours', t.oldButton === false);
    await p.close(); await ctx.close();
  }
}

async function tell(b, port){
  console.log('\nThe tell box — a date must reach the app that owns it');

  /* 1 Dec, AND READ THIS BEFORE "FIXING" THE RED BELOW. v90's simplified mode is on by
     default and takes away both ways into the Tell it box: the floating 🎤 and the menu row.
     So on all 52 apps that load v90 a person cannot reach it at all. The code is intact and
     its routing still matters -- a date typed there has to land in Ahead of It and not in a
     dead old key -- so the rest of this group opens it with DJ_SIMPLE off, where it still
     exists, and this one check says out loud that the default mode has no route to it.
     It is a red because it is TRUE, not because something is broken: whether the feature
     comes back, and how, is Jerry's call, and a float is the thing he had removed on 24 Nov.
     Do not make this green by deleting it. Make it green by giving the box a way in. */
  {
    const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
    const p = await open(ctx, port, 'academy');
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(400);
    const route = await p.evaluate(() => ({
      float: !!document.getElementById('djTell'),
      row: !!([...document.querySelectorAll('#djDockSheet button, #djDockSheet a')]
                .find(e => /Tell it/i.test(e.textContent || ''))) }));
    ck('as it ships, a person can reach the Tell it box',
       route.float || route.row, JSON.stringify(route) + ' — no float and no menu row on v90');
    await ctx.close();
  }

  for (const [label, seed, expect] of [
    ['the merged app is installed', () => localStorage.setItem('aheadofit_v1', JSON.stringify({ items: [{ n: 'mine' }] })), 'aheadofit_v1'],
    ['only an old install',         () => localStorage.setItem('ahead_v1',     JSON.stringify({ items: [{ n: 'old'  }] })), 'ahead_v1'],
  ]) {
    const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(seed);
    await ctx.addInitScript(() => { window.DJ_SIMPLE = false; });   /* the mode the box still exists in */
    const p = await open(ctx, port, 'academy');
    /* 2 Dec: clear Academy's own modal first. It added #wtour -- fixed, full-screen,
       z-index 2147483000 -- which is ABOVE the house's sheets (djAISheet is 2147481500), so
       "Yes, add it" was present and visible in the DOM but no tap could reach it, and the
       click waited the full 30 seconds and threw. A person dismisses their own tour before
       using the menu underneath it, so the check does the same. */
    await p.evaluate(() => { for (const d of document.querySelectorAll('[aria-modal="true"],[role="dialog"]')) {
      if (!/^dj/.test(d.id || '')) d.remove(); } });
    await p.waitForTimeout(600);
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click()); await p.waitForTimeout(300);
    const opened = await p.evaluate(() => {
      const r = [...document.querySelectorAll('#djDockSheet button, #djDockSheet a')]
                  .find(e => /Tell it/i.test(e.textContent || ''));
      if (r) { r.click(); return true; }
      const f = document.getElementById('djTell');
      if (f) { f.click(); return true; }
      return false;
    });
    await p.waitForTimeout(400);
    if (!opened) {
      ck(label + ': the Tell it box opens with DJ_SIMPLE off', false, 'no way in even with the full menu');
      await ctx.close();
      continue;
    }
    await p.fill('#djTellIn', 'car registration due 1 March'); await p.waitForTimeout(400);
    const said = await p.innerText('#djAISheet');
    ck(`${label}: it offers Ahead of It`, /to Ahead of It/.test(said) && !/isn.t set up/.test(said), said.slice(0, 120));
    await p.click('text=Yes, add it'); await p.waitForTimeout(500);
    const where = await p.evaluate(() => {
      const n = k => { try { return (JSON.parse(localStorage.getItem(k) || '{}').items || []).length; } catch(e){ return 0; } };
      return n('aheadofit_v1') === 2 ? 'aheadofit_v1' : (n('ahead_v1') === 2 ? 'ahead_v1' : 'nowhere');
    });
    ck(`  and the date lands in ${expect}`, where === expect, where);
    await ctx.close();
  }
}

async function fresh(b, port){
  console.log('\nStart fresh — it must erase everything this app owns, and nothing that belongs to another');
  const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  const p = await open(ctx, port, 'ahead-of-it');
  p.on('dialog', d => d.accept());          /* it asks twice before anything is erased */

  /* a phone that had all three of the old apps before the merge, plus this one, plus a
     scanned paper in the pocket, plus two other apps' data that must come out untouched */
  await p.evaluate(async () => {
    const one = n => JSON.stringify({ items: [{ id: n, n, cat: 'Mine', due: '2027-01-01', rep: 365,
      sev: 'm', bite: '', lad: [[7, 'Do it']], who: '', amt: '', where: '', stepsDone: [], hist: [] }], owner: '', tell: '' });
    localStorage.setItem('ahead_v1',        one('an old household date'));
    localStorage.setItem('steward_v1',      one('an old church date'));
    localStorage.setItem('goodstanding_v1', one('an old nonprofit date'));
    localStorage.setItem('aheadofit_v1', JSON.stringify({ items: [{ id: 'mine', n: 'my own date',
      cat: 'Mine', due: '2026-12-05', rep: 365, sev: 'm', bite: '', lad: [[7, 'Do it']], who: '',
      amt: '', where: '', stepsDone: [], hist: [] }], owner: 'Smith home', tell: 'Spouse', modes: ['h'], migrated: 1 }));
    localStorage.setItem('daraja_intro_aheadofit', '1');
    localStorage.setItem('drumbeat_v1', '{"keep":"another app"}');
    localStorage.setItem('now_next_v1', '{"keep":"the shared shoebox"}');
    await new Promise(res => {
      const r = indexedDB.open('ahead_papers', 1);
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('files')) r.result.createObjectStore('files'); };
      r.onsuccess = () => { const t = r.result.transaction('files', 'readwrite');
        t.objectStore('files').put(new Blob(['a scanned policy']), 'paper1'); t.oncomplete = res; t.onerror = res; };
      r.onerror = res;
    });
  });

  /* Reopen so the app reads the seeded data. The seeding above is done on the page, not in an
     init script, because startFresh ends in location.replace and an init script would write it
     all back — the third trap in the README.
     The wait is longer than it looks like it needs to be. The house claims window.djStartFresh
     at 0, 300 and 1500 ms, over an older erase layer at the end of the page whose key names are
     guesses. On this app the house was measured to own the name at every moment sampled from
     0 ms on, so there is no window here to lose; the wait is kept as the safe default for an app
     nobody has measured, not as a fix for anything seen on this one. */
  await p.goto(`http://localhost:${port}/ahead-of-it/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2200);
  await p.evaluate(() => { for (const id of ['djTour','djBanner','introOv','fsIntro']) { const t = document.getElementById(id); if (t && t.parentNode) t.parentNode.removeChild(t); } });

  const keys = await p.evaluate(() => (window.djOwnedKeys ? window.djOwnedKeys() : []).slice().sort());
  ck('the erase list names this app and all three the merge replaced',
     ['ahead_v1', 'aheadofit_v1', 'goodstanding_v1', 'steward_v1'].every(k => keys.includes(k)), keys);
  ck('  and names nothing belonging to another app',
     !keys.includes('drumbeat_v1') && !keys.includes('now_next_v1'), keys);

  await p.evaluate(() => window.djStartFresh());
  await p.waitForTimeout(3500);
  await p.waitForLoadState('load').catch(() => {});
  await p.waitForTimeout(2600);              /* the papers pocket is finished on this next open */

  const after = await p.evaluate(() => {
    const saved = localStorage.getItem('aheadofit_v1');
    let list = null; try { const d = JSON.parse(saved || 'null'); list = d && d.items ? d.items.map(i => i.n) : null; } catch(e){}
    return {
      saved, list,
      oldLeft: ['ahead_v1', 'steward_v1', 'goodstanding_v1'].filter(k => !!localStorage.getItem(k)),
      others:  ['drumbeat_v1', 'now_next_v1'].filter(k => !!localStorage.getItem(k)),
      rows:    document.querySelectorAll('#v-next .item').length,
      welcome: !!(document.getElementById('welcome') && getComputedStyle(document.getElementById('welcome')).display !== 'none')
    };
  });
  /* null, not []: the merge deliberately writes nothing on a cold open with nothing to bring
     over, because an empty record made the house read the app as one the person had used. */
  ck('no saved list survives it', after.saved === null || (Array.isArray(after.list) && after.list.length === 0), after.list);
  ck('the three old lists are gone, so the next open cannot migrate them back', after.oldLeft.length === 0, after.oldLeft);
  ck('nothing is left on the page', after.rows === 0 && after.welcome === true,
     { rows: after.rows, welcomeCard: after.welcome, list: after.list });
  ck('the other apps on the phone are untouched', after.others.length === 2, after.others);

  const papers = await p.evaluate(() => new Promise(res => {
    const r = indexedDB.open('ahead_papers');
    r.onsuccess = () => { const db = r.result;
      if (!db.objectStoreNames.contains('files')) return res('store gone');
      const q = db.transaction('files', 'readonly').objectStore('files').getAllKeys();
      q.onsuccess = () => res(q.result); q.onerror = () => res('could not read it'); };
    r.onerror = () => res('db gone');
  }));
  ck('the scanned papers went with it', papers === 'db gone' || papers === 'store gone' || (Array.isArray(papers) && !papers.length), papers);
  await ctx.close();
}

async function beta(b, port){
  /* 1 Dec: moved off advent too. tools/rollout.js REFUSES advent outright -- "advent carries
     house v65; the beta band and the slug fix arrived in v75" -- and this group did not handle
     the refusal, so it threw and took the whole run down with it. The tool was right: Advent
     does not run the current house. The right subject is an app that does. */
  console.log("\nA beta copy — it must be the same app, and must say it is not the released one");
  const { execFileSync } = require('child_process');
  const run = a => execFileSync(process.execPath, [path.join(ROOT, 'tools', 'rollout.js'), ...a], { cwd: ROOT, encoding: 'utf8' });
  let made = false;
  try {
    run(['start', 'jarbyjar']); made = true;
    const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
    let p = await open(ctx, port, 'jarbyjar');
    await p.evaluate(() => { try{ localStorage.setItem('dj_a2hs_jarbyjar', 'done'); }catch(e){} });
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click()); await p.waitForTimeout(300);
    /* 1 Dec: this used to read the sentence "You are on ..." out of the menu. v90's menu
       prints the stamp bare at the foot -- "v1.7 · 2026-11-26" -- so both stamps came back
       null and the check went red while the stamp was plainly on the screen. CLAUDE.md calls
       this stamp "what the pass counts against", so it is worth checking properly: match the
       STAMP, in either wording, and not the sentence that happens to wrap it this month. */
    const stampOf = t => {
      const f = t.replace(/\s+/g, ' ');
      const m = f.match(/You are on (.+?)(?:  |$)/) || f.match(/(v[\d.]+\s*·\s*\d{4}-\d{2}-\d{2})/);
      return m && m[1] && m[1].trim();
    };
    const liveStamp = stampOf(await p.innerText('#djDockSheet'));
    ck('the released app shows no band', await p.$('#djBeta') === null);

    p = await open(ctx, port, 'jarbyjar/beta');
    ck('the beta says it is the next version, not released', /Next version[\s\S]*not released yet/.test(await p.innerText('#djBeta').catch(() => '')));
    ck('  with a way back to the released one', (await p.getAttribute('#djBeta a', 'href').catch(() => null)) === '../');
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click()); await p.waitForTimeout(300);
    const betaStamp = stampOf(await p.innerText('#djDockSheet'));
    ck('  it is the same app version', !!betaStamp && betaStamp === liveStamp, [betaStamp, liveStamp]);
    ck('  it shares the released app’s records, not a set of its own',
       await p.evaluate(() => localStorage.getItem('dj_a2hs_jarbyjar') === 'done' && !localStorage.getItem('dj_a2hs_beta')));
    ck('  and the ? button sits clear of the band', await p.evaluate(() => {
      const bb = document.getElementById('djBeta'), d = document.getElementById('djDock') || document.getElementById('djDockToggle');
      if (!bb || !d) return false;
      return d.getBoundingClientRect().bottom <= bb.getBoundingClientRect().top + 1;
    }));
    await ctx.close();
    /* the hold is what stops a bad version reaching everyone an hour later */
    let refused = '';
    try { run(['promote', 'jarbyjar']); } catch (e) { refused = String(e.stderr || e.message || ''); }
    ck('promoting before the 24 hours are up is refused', /hours left/.test(refused), refused.slice(0, 90));
  } finally {
    if (made) { try { run(['drop', 'jarbyjar']); } catch (e) {} }
    ck('the trial beta cleaned up after itself', !fs.existsSync(path.join(ROOT, 'jarbyjar', 'beta')));
  }
}

async function hello(b, port){
  console.log("\nThe greeting — it must not cover the app's own name");
  const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  /* a spread, not all 55: these are apps whose header the greeting used to cover completely */
  const some = ['everyday', 'jarbyjar', 'ourtable', 'story-keeper', 'tripstab', 'whoscoming', 'f1'];
  let covered = [];
  for (const a of some) {
    const p = await ctx.newPage();
    try {
      await p.goto(`http://localhost:${port}/${a}/`, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await p.waitForTimeout(1500);
      const pct = await p.evaluate(() => {
        const h = document.getElementById('djHello');
        const head = document.querySelector('h1, header, .hd, #hdr, .title, #title, .brand');
        if (!h || !head) return null;
        const a = h.getBoundingClientRect(), r = head.getBoundingClientRect();
        if (!r.width || !r.height) return null;
        const w = Math.min(r.right, a.right) - Math.max(r.left, a.left);
        const t = Math.min(r.bottom, a.bottom) - Math.max(r.top, a.top);
        return (w > 0 && t > 0) ? Math.round(100 * w * t / (r.width * r.height)) : 0;
      });
      if (pct !== null && pct > 40) covered.push(`${a} ${pct}%`);
    } catch (e) {}
    await p.close();
  }
  ck('it starts below the header, not over it', covered.length === 0, covered);
  await ctx.close();
}

/* 21 Nov 2026. The AI door now reads a photographed receipt as well as a PDF, so the sheet
   that shows the person what is about to leave the phone has to name which it is. A sheet
   that says "the file receipt.jpg (PDF, 380 KB)" over a photograph is a wrong preview, and
   a wrong preview is worse than none — that was the reasoning when the sheet first learned
   to name a file, and it is the reasoning here. */
async function filekind(b, port){
  console.log('\nThe confirm sheet — it must name what it is about to send');
  const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  /* the door's real address is in control/ai.json; stand in for both it and the door */
  await ctx.route('**/control/ai.json*', r => r.fulfill({ contentType: 'application/json',
    body: JSON.stringify({ endpoint: 'https://door.test/ask' }) }));
  let sent = null;
  await ctx.route('https://door.test/ask', r => {
    try { sent = JSON.parse(r.request().postData() || '{}'); } catch (e) { sent = 'unparseable'; }
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ text: 'Menards, $41.37.' }) });
  });
  const p = await open(ctx, port, 'jarbyjar');

  const data = 'A'.repeat(4 * 1024);                 /* base64 for 3 KB */
  const ask = async (file) => {
    await p.evaluate(f => { window.djAI.ask({ title: 'Read it', prompt: 'Read this', file: f }); }, file);
    await p.waitForTimeout(700);
    return await p.evaluate(() => {
      const s = document.getElementById('djAISheet');
      return s ? s.innerText.replace(/\s+/g, ' ') : null;
    });
  };
  const cancel = async () => {
    await p.evaluate(() => { const x = document.getElementById('djAIX'); if (x) x.click(); });
    await p.waitForTimeout(300);
  };

  let t = await ask({ media_type: 'application/pdf', name: 'statement.pdf', data });
  ck('a PDF is still called a PDF', /statement\.pdf/.test(t || '') && /\(PDF, 3 KB\)/.test(t || ''), t);
  await cancel();

  t = await ask({ media_type: 'image/jpeg', name: 'receipt.jpg', data });
  ck('a photo is called a photo, not a PDF', /receipt\.jpg/.test(t || '') && /\(photo, 3 KB\)/.test(t || '') && !/PDF/.test(t || ''), t);
  await cancel();

  t = await ask({ media_type: 'image/png', data });
  ck('a photo with no name still says photo', /a photo/.test(t || '') && !/PDF/.test(t || ''), t);

  /* and it really goes to the door, with the type the app chose */
  await p.evaluate(() => { const g = document.getElementById('djAIGo'); if (g) g.click(); });
  await p.waitForTimeout(1200);
  ck('the photo reaches the door with its own media_type',
     !!sent && sent.file && sent.file.media_type === 'image/png' && sent.file.data === 'A'.repeat(4 * 1024),
     sent && sent.file ? sent.file.media_type : sent);
  await ctx.close();
}

/* 22 Nov 2026. Jerry: "I'd also like to improve the store so we download an app that has an icon
   on it right away rather than having to horse around and download it and all that stuff."
   A link from the store carries ?dj_install=1 and the house answers it with ONE screen, alone.
   What is checked here is the "alone" — four things used to arrive in the first two and a half
   seconds and the install card was the one buried deepest, so a check that only asked whether the
   screen EXISTS would have passed on the broken version too. */
async function install(b, port){
  console.log('\nThe install screen — one screen, alone, for someone arriving from the store');
  const seen = p => p.evaluate(() => Array.from(document.querySelectorAll('html > *, body > *')).filter(e => {
    const c = getComputedStyle(e), r = e.getBoundingClientRect();
    return e.id !== '' && e.checkVisibility() && r.width > 0 && r.height > 0 && (c.position === 'fixed' || +c.zIndex > 100);
  }).map(e => e.id));

  /* 22 Nov, Jerry's answer: ONE Daraja icon, not one per app. So the marker on an app does not
     show the screen there at all — Safari's Add to Home Screen bookmarks the page you are
     standing on, so an install offered from inside Who's Coming makes a Who's Coming icon
     whatever any manifest says. It forwards to the front door, which is the only place the
     steps really do add Daraja, and then sends them on to the app they tapped. */
  let ctx = await b.newContext({ ...require('playwright').devices['iPhone 13'], serviceWorkers: 'block' });
  let p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${port}/whoscoming/?dj_install=1`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3500);
  ck('the marker on an app forwards to the front door', /\/home\/\?dj_install=1&go=/.test(p.url()), p.url());
  ck('and carries the app it came from', /whoscoming/.test(decodeURIComponent(p.url())), p.url());
  await p.close();

  p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  const appUrl = `http://localhost:${port}/whoscoming/?v=1`;
  await p.goto(`http://localhost:${port}/home/?dj_install=1&go=${encodeURIComponent(appUrl)}`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(4000);
  let ids = await seen(p);
  ck('on the front door it is the only thing up, with the dock', ids.includes('djInstall') && !ids.includes('djTour') && !ids.includes('djHello') && !ids.includes('djA2HS'), ids);
  const txt = await p.evaluate(() => (document.getElementById('djInstall') || {}).innerText || '');
  ck('it offers DARAJA, not the app', /Daraja/.test(txt) && !/Who’s Coming on your Home Screen/.test(txt), txt.replace(/\s+/g, ' ').slice(0, 80));
  ck('it keeps the line Jerry approved, word for word',
     /Put it on your Home Screen and it opens like any other app — full screen, straight from the icon\./.test(txt), txt.replace(/\s+/g, ' ').slice(0, 160));
  /* 1 Dec: this used to assert "Whoscoming included" -- the raw folder name, title-cased. That
     is not what the app is called, and the same code produced "Index.Html included" when the
     link pointed at shop/index.html, which is what Jerry saw on his phone. The line now asks
     the catalogue what the app is really named, so the check asks for the real name and refuses
     both a bare slug and a file name. That is a stronger check than the one it replaces. */
  ck('it says where the app they tapped went, by its real name',
     /One icon for every Daraja app/.test(txt) && /Who\u2019s Coming included/.test(txt), txt.replace(/\s+/g, ' ').slice(0, 200));
  ck('  and never a file name or a bare slug', !/\.html? included/i.test(txt) && !/Whoscoming included/i.test(txt),
     txt.replace(/\s+/g, ' ').slice(0, 200));
  ck('and still offers a way past it', /Not now, just open it/.test(txt));
  ck('the icon on it is a real file that loaded', await p.evaluate(() => { const i = document.getElementById('djInstallIcon'); return !!i && i.naturalWidth > 0; }));
  ck('it sits above the welcome tour', await p.evaluate(() => +getComputedStyle(document.getElementById('djInstall')).zIndex > 2147483000));
  /* answered either way, they land in the app they tapped */
  await p.evaluate(() => (document.querySelector('#djInstall button[data-a="skip"]')||{click(){}}).click());
  await p.waitForTimeout(2500);
  ck('"Not now" still takes them on to the app they tapped', /\/whoscoming\//.test(p.url()), p.url());
  ck('no page errors', errs.length === 0, errs);
  await p.close(); await ctx.close();

  /* Android: Chrome decides a page is installable on its own schedule, usually after this is up */
  ctx = await b.newContext({ ...require('playwright').devices['Pixel 5'], serviceWorkers: 'block' });
  p = await ctx.newPage();
  await p.goto(`http://localhost:${port}/home/?dj_install=1`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  const before = await p.evaluate(() => (document.querySelector('#djInstall button[data-a]')||{}).innerText);
  ck('before Chrome offers anything it shows Chrome\'s own steps', /added it/.test(before), before);
  /* 1 Dec: the flag lived on window, and answering this screen now moves the page on to the
     store (#1017), which wipes it -- so "the tap really calls Chrome" went red for a tap that
     really did call Chrome. sessionStorage survives a same-origin move, so the check still
     asks exactly what it asked before and no longer depends on standing still. */
  await p.evaluate(() => { const e = new Event('beforeinstallprompt');
    e.prompt = () => { try { sessionStorage.setItem('__called', '1'); } catch (err) {} };
    e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); });
  await p.waitForTimeout(600);
  const after = await p.evaluate(() => (document.querySelector('#djInstall button[data-a]')||{}).innerText);
  ck('a prompt arriving LATE turns it into one tap', /Install Daraja/.test(after), after);
  await p.evaluate(() => (document.querySelector('#djInstall button[data-a="install"]')||{click(){}}).click());
  await p.waitForTimeout(600);
  ck('and that tap really calls Chrome, not our own steps',
     await p.evaluate(() => { try { return sessionStorage.getItem('__called') === '1'; } catch (e) { return false; } }));
  ck('accepting it is remembered, so the screen never comes back', await p.evaluate(() => localStorage.getItem('dj_a2hs_home')) === 'done');
  await p.close(); await ctx.close();

  /* nowhere to put an icon: a laptop just opens the app */
  ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
  p = await ctx.newPage();
  await p.goto(`http://localhost:${port}/home/?dj_install=1`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3000);
  ck('a laptop is never shown it', !(await seen(p)).includes('djInstall'));
  await p.close(); await ctx.close();

  /* the loop this very check found: answering it with nothing to go on to resolved an empty go
     against the current address, so it sent them back to the same URL, marker and all */
  ctx = await b.newContext({ ...require('playwright').devices['iPhone 13'], serviceWorkers: 'block' });
  p = await ctx.newPage();
  await p.goto(`http://localhost:${port}/home/?dj_install=1`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  const wasAt = p.url();
  await p.evaluate(() => (document.querySelector('#djInstall button[data-a="skip"]')||{click(){}}).click());
  await p.waitForTimeout(2500);
  /* 1 Dec: this used to demand the URL be UNCHANGED. home/ now hands on to the store when
     dj_install=1 arrives with no go= (#1017), so moving on is the intended behaviour and the
     old assertion failed for the right thing happening. What it was really guarding against is
     a LOOP -- the comment above says "it sent them back to the same URL, marker and all". So it
     now asks the question it meant: the screen is gone, and we are not standing on another
     install marker waiting to show it again. */
  ck('answering it with nowhere to go on to does not loop',
     !(await seen(p)).includes('djInstall') && !/[?&]dj_install=1/.test(p.url()), p.url());
  await p.close(); await ctx.close();

  /* someone who already added it */
  ctx = await b.newContext({ ...require('playwright').devices['iPhone 13'], serviceWorkers: 'block' });
  p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('dj_a2hs_home', 'done'); } catch (e) {} });
  await p.goto(`http://localhost:${port}/home/?dj_install=1&go=${encodeURIComponent(`http://localhost:${port}/whoscoming/`)}`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2500);
  ck('someone who already has the icon goes straight to the app', !(await seen(p)).includes('djInstall') && /\/whoscoming\//.test(p.url()), p.url());
  await p.close(); await ctx.close();

  /* no marker: an ordinary visit is untouched, except that the greeting no longer burns
     its eight seconds behind the tour's 72% shade (measured 22 Nov, before and after) */
  ctx = await b.newContext({ ...require('playwright').devices['iPhone 13'], serviceWorkers: 'block' });
  p = await ctx.newPage();
  await p.goto(`http://localhost:${port}/whoscoming/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(4000);
  ids = await seen(p);
  /* Who's Coming shows its OWN full-screen welcome first now (v1.32, #847) and turns Make it
     mine off (v1.34, #857), which Jerry asked for: "all these intro screens need to be first,
     not after they see the app". So the thing to check is that its own welcome is what arrives,
     with nothing of the house's stacked under or over it -- not that the house tour comes. */
  ck('its own welcome comes first, and no install screen', ids.includes('welcome') && !ids.includes('djInstall'), ids);
  ck('the house does not stack its own over it', !ids.includes('djTour') && !ids.includes('djSetup'), ids);
  ck('and the greeting is not spent underneath it', !ids.includes('djHello'), ids);
  await p.close(); await ctx.close();

  /* the store's own links */
  ctx = await b.newContext({ ...require('playwright').devices['iPhone 13'], serviceWorkers: 'block' });
  p = await ctx.newPage();
  await p.goto(`http://localhost:${port}/shop/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(4000);
  /* 1 Dec: BY WHERE THE LINK GOES, not by the class it wears. This read `a.btn.get, a.btn.try`,
     and the store has since been rebuilt with `a.go` -- so it found NOTHING, and the two checks
     under it passed on an empty list. "Every store link goes through the front door" and "each
     carries the v= stamp" are the real rules here, and both were green while testing nothing at
     all. That is worse than the red, and it is the third time tonight a check anchored to
     another chat's markup has quietly stopped being a check.
     An app link is one that opens an app on the site. Found that way, the store's own pages
     (faq, apply, policies), the 988 phone line and the Stripe gift link are not app links and
     do not belong in the list. */
  const links = await p.evaluate(() => Array.from(document.querySelectorAll('a'))
    .map(a => a.getAttribute('href') || '')
    .filter(h => /jerrywins1\.github\.io\/daraja-apps\//.test(h))
    .filter(h => !/\/(shop|store)\/?(\?|#|$)/.test(h)));
  /* 1 Dec: this demanded more than 20. Jerry narrowed the launch tonight -- "It's okay if we
     start the store with just 2 or 3 apps ... I'd rather keep adding apps that work than throw
     them all in the App Store and have to redo them later" -- so the store opens with four and
     the rest say Coming soon. A fixed floor of 20 was encoding a plan he has changed. What this
     line is actually for is making sure the catalogue rendered, so there is something for the
     real check below -- every link goes through the front door -- to examine. */
  /* 2 Dec: THE STORE CAN BE CLOSED, and an empty shelf must not read as either a pass or a
     fault. Jerry closed it on the evening of 1 December -- "let's do your best and get the
     store closed" -- and shop/index.html is now one "Opening soon" page with no app links at
     all. The two rules below are about the links, so with no links they are not applicable;
     the day before, a stale selector matched nothing and they BOTH sat green while testing an
     empty list, which is the exact trap this is written to avoid making twice.
     So the closed store is recognised by name and reported as its own line. An empty shelf
     that does NOT say it is closed is a different thing entirely -- the catalogue failing to
     render -- and stays a red. */
  const closed = await p.evaluate(() => /opening soon/i.test(document.body.innerText || ''));
  if (closed && links.length === 0) {
    ck('the store is closed, so there are no app links to check', true, 'Opening soon');
  } else {
    ck('the store has app links to show', links.length > 0, links.length);
    const without = links.filter(h => !/\/home\/\?dj_install=1&go=/.test(h));
    ck('every store link that opens an app goes through the front door', without.length === 0, without.slice(0, 5));
    ck('and each still carries the v= stamp that beats the cached copy',
       links.every(h => /v%3D\d+/.test(h) || /[?&]v=\d+/.test(decodeURIComponent(h))), links.slice(0, 2));
  }
  ck('an open redirect is refused', await p.evaluate(async () => {
    const u = location.origin + '/home/?dj_install=1&go=' + encodeURIComponent('https://evil.example/');
    const r = await fetch(u); let t = await r.text();
    /* the block is its own file now (25 Nov 2026), so follow the script tag to it */
    const m = t.match(/<script id="dj-house-v\d+" src="([^"]+)"/);
    if (m) t += await (await fetch(new URL(m[1], location.origin + '/home/'))).text();
    return /djSafeGo/.test(t);   /* the guard is in the shipped block */
  }));
  await p.close(); await ctx.close();
}

/* 22 Nov 2026. Jerry: "a way for you to interview the user to see what they would like to see in
   the system … and then either build what they're looking for or add it to the system as a
   feature." The door is MOCKED here — these cost nothing and prove the house's own logic. What a
   real model actually answers is Jerry on a real phone, as ever.

   The thing most worth checking is the line that holds: the AI arranges what the app already has.
   So the scripted plan below deliberately asks for a figure this app does not keep, and the
   report must DROP it and say so — a figure quietly missing and a figure quietly wrong look the
   same on a page. */
async function mine(b, port){
  /* 29 Nov: this group moved off Who's Coming. That app deliberately stopped doing both of the
     things these checks look for -- v1.32/#847 shows its own full-screen welcome instead of the
     house tour, and v1.34/#857 sets DJ_MINE = false -- with Jerry's say-so: "all these intro
     screens need to be first, not after they see the app". So the checks were failing on an app
     that is behaving correctly. jarbyjar still has the plain house tour and Make it mine on,
     which is what this group is actually about. Who's Coming is checked for what it NOW does,
     in the install group, rather than for what it used to. */
  console.log('\nMake it mine — the setup questions, the interview, and the report it builds');
  const devs = require('playwright').devices;
  const sheet = p => p.evaluate(() => { const s = document.getElementById('djAISheet'); return s ? s.innerText.replace(/\s+/g, ' ') : ''; });
  /* 1 Dec. IT NOW REPORTS WHETHER IT GOT THERE, and that matters because three checks were
     rewritten to ask it. This returned undefined, so `ck(name, await openMine(p))` read as a
     failure every single time while the door was opening perfectly -- the same trap as
     branching on ck()'s own return value, which cost an hour earlier this week.
     Two destinations, because v90 put the whole thing behind one row:
       · openMine(p)              → "ask for something" (#stMine), the interview
       · openMine(p, 'questions') → the five setup questions (#stGo → #djSetup) */
  const openMine = async (p, want) => {
    await p.evaluate(() => { const t = document.getElementById('djTour'); if (t) t.remove(); });
    if (want === 'questions') await p.evaluate(() => { const d = document.getElementById('djSetup'); if (d) d.remove();
      try { localStorage.removeItem('dj_setup_no_' + (location.pathname.split('/').filter(Boolean).pop() || '')); } catch (e) {} });
    if (!await p.evaluate(() => !!document.getElementById('djDockSheet')))
      await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(400);
    const tapped = await p.evaluate(() => {
      const r = document.querySelector('#djDockSheet [data-row="mine"]')
        || Array.from(document.querySelectorAll('#djDockSheet button')).find(x => /Make it mine/.test(x.innerText));
      if (r) { r.click(); return true; }
      return false;
    });
    await p.waitForTimeout(500);
    if (want === 'questions') {
      await p.evaluate(() => (document.getElementById('stGo')||{click(){}}).click());
      await p.waitForTimeout(1400);
      return tapped && await p.evaluate(() => !!document.getElementById('djSetup'));
    }
    await p.evaluate(() => (document.getElementById('stMine')||{click(){}}).click());
    await p.waitForTimeout(400);
    return tapped;
  };
  const door = async (ctx, replies, seen) => {
    await ctx.route('**/control/ai.json*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ endpoint: 'https://door.test/ask' }) }));
    await ctx.route('https://door.test/ask', r => {
      try { seen.push(JSON.parse(r.request().postData() || '{}')); } catch (e) {}
      const n = replies.shift();
      if (!n) return r.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ error: 'no more scripted replies' }) });
      if (n.status) return r.fulfill({ status: n.status, contentType: 'application/json', body: JSON.stringify({ error: n.error }) });
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ text: JSON.stringify(n) }) });
    });
  };

  /* 1 · the four setup questions, on a first open */
  let ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
  let p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2500);
  let up = await p.evaluate(() => Array.from(document.querySelectorAll('html > *, body > *'))
    .filter(e => e.id && e.checkVisibility() && (getComputedStyle(e).position === 'fixed' || +getComputedStyle(e).zIndex > 100)).map(e => e.id));
  /* 1 Dec. This demanded the tour be UP on a first open. v90 stops everything opening by
     itself -- which is Jerry's own "fewer jumps", and the whole point of the first-run rework
     -- so nothing is up on a first open and the check went red for the app doing as it was
     asked. What it is here to protect is the ORDER: the setup interview must not be the first
     thing a person meets. That holds under either design, so that is what it asks now. The
     tour's absence is the firstrun group's business, and it checks the thing that actually
     matters -- that a newcomer has something to read, on the page rather than over it. */
  ck('the setup questions do not jump in front of a first open', !up.includes('djSetup'), up);
  await p.evaluate(() => { const t = document.getElementById('djTour'); if (t) t.remove();
    try { localStorage.setItem('dj_tour_' + (window.DJ_TOUR || {}).slug, 'done'); } catch (e) {} });
  await p.waitForTimeout(2500);
  up = await p.evaluate(() => Array.from(document.querySelectorAll('html > *, body > *'))
    .filter(e => e.id && e.checkVisibility() && (getComputedStyle(e).position === 'fixed' || +getComputedStyle(e).zIndex > 100)).map(e => e.id));
  /* 26 Nov 2026 (Jerry: "fewer jumps"): someone who has just been through the tour is not met by a
     third full screen on the same visit. The offer takes its turn on the NEXT open, alone. */
  ck('not straight after the tour, on the same visit', !up.includes('djSetup'), up);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(4500);
  up = await p.evaluate(() => Array.from(document.querySelectorAll('html > *, body > *'))
    .filter(e => e.id && e.checkVisibility() && (getComputedStyle(e).position === 'fixed' || +getComputedStyle(e).zIndex > 100)).map(e => e.id));
  /* 1 Dec. This asked that the offer come up BY ITSELF on the next open. v90 offers nothing
     by itself, and that is the whole point of it -- so the question worth asking is the pair:
     it does not come up uninvited, AND it is one tap away in the ❓ menu. A door nobody can
     open is the fault this group now guards against; an offer that opens itself is the fault
     it used to guard against. Both are checked, so neither can come back unnoticed. */
  ck('the setup offer does not come up uninvited', !up.includes('djSetup'), up);
  ck('  and is one tap away in the ? menu', await openMine(p, 'questions'));
  /* null-safe on purpose: when the check above it fails, djSetup is not there, and a bare
     .innerText killed the whole run -- every group after `mine` never ran at all. The check
     still fails when the words are missing; it just reports instead of dying. */
  ck('it says how long it takes before asking anything', /Five questions, all taps/.test(await p.evaluate(() => { const d = document.getElementById('djSetup'); return d ? d.innerText : ''; })));
  await p.evaluate(() => (document.querySelector('#djSetup button[data-go]')||{click(){}}).click());
  /* five since 29 Nov: the look question was added, so answering four leaves the card open
     and nothing is saved -- which is what this check is for */
  for (let i = 0; i < 5; i++) { await p.evaluate(() => (document.querySelector('#djSetup button[data-a]')||{click(){}}).click()); await p.waitForTimeout(150); }
  await p.waitForTimeout(400);
  const prof = await p.evaluate(() => JSON.parse(localStorage.getItem('dj_profile_jarbyjar') || '{}'));
  ck('five answers are kept, on this phone, for this app', !!(prof.use && prof.who && prof.first && prof.style && prof.done), prof);
  await p.waitForTimeout(3500);
  const after = await p.evaluate(() => Array.from(document.querySelectorAll('html > *, body > *'))
    .filter(e => e.id && e.checkVisibility() && (getComputedStyle(e).position === 'fixed' || +getComputedStyle(e).zIndex > 100)).map(e => e.id));
  ck('then it gets out of the way', !after.includes('djSetup'), after);
  ck('no page errors', errs.length === 0, errs);
  await p.close(); await ctx.close();

  /* 22 Nov, from The Church App chat and confirmed before anything changed: on church-hq this
     card went up at 250ms and the app's OWN welcome (#djStart, z 9000) at 500ms, underneath it.
     elementFromPoint at the middle of the screen returned djSetup and a click retried 60 times
     and timed out. Two full-screen cards before a church secretary can type a service time.
     Waiting for cardOpen() before showing was not enough on its own: at the moment of that check
     the app's card does not exist yet. */
  /* IT RUNS ON FLIPKIT, NOT ON THE APP THAT REPORTED IT, and that is the whole point. It was
     written against church-hq; church-hq then switched Make it mine off with DJ_MINE = false
     (#591), so #djSetup can never exist there and the check passed because of the opt-out rather
     than because of the fix — green that would hide the stacking fault coming back. The Ahead of
     It chat spotted it. Flipkit is the same shape (its own #djStart at z 9000, full screen, on a
     first open) and still has Make it mine on, which the last check of the three proves: if
     somebody ever opts flipkit out, that one fails and says so rather than quietly going vacuous. */
  ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
  p = await ctx.newPage();
  /* 29 Nov: this was Duka, which has since turned Make it mine off itself (v2.2, #868), so
     the check that the offer was held back by THEIR card was really being passed by the
     opt-out. FlipKit has its own djStart welcome and still has Make it mine on, which is
     what this needs -- and the check below says so out loud for exactly this reason. */
  /* 1 Dec: MOVED OFF FLIPKIT, for the third time this check has had to move -- church-hq, then
     Duka, then FlipKit -- and each time for the same reason: the app it ran on stopped putting
     up a full-screen welcome card, so the check passed without testing anything. Measured
     across seven apps that still build one in their markup (flipkit, academy, drumbeat, circle,
     church-clubhouse, f1, ahead-of-it): only Ahead of It still raises one on a first open, and
     it still has Make it mine on, which the third check below proves. The apps' own cards going
     quiet is consistent with what the store chat shipped in #1021 -- opening words on the page
     instead of over it -- and belongs to those apps' chats, not here.
     If this one has to move again, the honest answer may be that no app stacks cards any more
     and the check has outlived the fault. Check that before moving it a fourth time. */
  await p.goto(`http://localhost:${port}/ahead-of-it/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(7000);
  /* the app's own card by whichever of cardOpen()'s ids it uses, and what you actually touch at
     the middle of the screen — "inside their card", not one hardcoded id, because the id differs
     per app and a hardcoded one is how this check went stale the first time */
  const own = await p.evaluate(() => {
    const ids = ['djStart', 'introOv', 'fsIntro', 'djGate', 'hello', 'welcome', 'firstRun', 'djCoachCard'];
    const card = ids.map(i => document.getElementById(i)).find(e => e && e.checkVisibility() && e.getBoundingClientRect().height > innerHeight * 0.4);
    const at = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    return { theirs: card ? card.id : null, setup: !!document.getElementById('djSetup'),
             optedOut: window.DJ_MINE === false,
             touchingTheirs: !!(card && at && (at === card || card.contains(at))),
             centre: at ? (at.id || at.tagName.toLowerCase()) : null };
  });
  ck("it never opens on top of an app's own welcome card", !!own.theirs && !own.setup, own);
  ck('and that card is the thing you actually touch', own.touchingTheirs, own);
  ck('  (and this app has Make it mine ON, so that was not the opt-out passing it)', own.optedOut === false, own);
  /* not suppressed for good: it takes its turn once their card has gone. This one is what proves
     the two above are not vacuous — if the offer could never appear on this app, they would pass
     whatever the house did, which is exactly how the church-hq version went stale. */
  await p.evaluate(() => { for (const i of ['djStart', 'introOv', 'fsIntro', 'djGate', 'hello', 'welcome', 'firstRun', 'djCoachCard']) {
    const d = document.getElementById(i); if (d) d.remove(); } });
  await p.waitForTimeout(6000);
  /* 26 Nov 2026 (Jerry: "fewer jumps"): their welcome card counts as this visit's welcome, like the
     tour, so the offer does not follow it on the same visit — and that is not taken as a no. */
  ck('not on the visit that had their card', !(await p.evaluate(() => !!document.getElementById('djSetup'))));
  ck('  and that is not taken as a no', (await p.evaluate(() => localStorage.getItem('dj_setup_no_aheadofit'))) === null);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(900);
  await p.evaluate(() => { for (const i of ['djStart', 'introOv', 'fsIntro', 'djGate', 'hello', 'welcome', 'firstRun', 'djCoachCard']) {
    const d = document.getElementById(i); if (d) d.remove(); } });
  await p.waitForTimeout(6000);
  /* 1 Dec. Long the group's one deliberate red -- no app fitted it any more -- and v90 settles
     it: nothing takes its own turn now. So it asks the thing that still has to be true on an
     app with a welcome card of its own: the menu door is there on a later open too, and their
     card is not what is covering it. */
  ck('on a later open, the menu door is still there', await openMine(p, 'questions'));
  await p.close(); await ctx.close();

  /* 22 Nov, from The Church App chat after they used the DJ_MINE switch: the stacking fix moved
     the interruption rather than removing it. The moment a secretary taps "Start with the basics"
     the card opened over the Basics form, with the church's name already typed into it. A person
     typing is a person typing in any app, so once somebody has put something in, the offer does
     not come this visit — and is NOT recorded as a refusal, so it asks again another day. */
  for (const typed of [false, true]) {
    ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
    p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1500);
    await p.evaluate(() => { const t = document.getElementById('djTour'); if (t) t.remove();
      try { localStorage.setItem('dj_tour_' + (window.DJ_TOUR || {}).slug, 'done'); } catch (e) {} });
    /* 26 Nov: the offer never follows the tour on the same visit, so this is checked on the next open */
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1200);
    if (typed) await p.evaluate(() => { const i = document.createElement('input');
      document.body.appendChild(i); i.value = 'Grace Chapel Nakuru'; i.dispatchEvent(new Event('input', { bubbles: true })); });
    await p.waitForTimeout(6000);
    const shown = await p.evaluate(() => !!document.getElementById('djSetup'));
    const refused = await p.evaluate(() => localStorage.getItem('dj_setup_no_jarbyjar'));
    if (typed) {
      ck('somebody who has started typing is not interrupted', !shown);
      ck('  and that is not taken as a no', refused === null, refused);
    } else {
      /* 1 Dec: it is not OFFERED to anybody uninvited now, so what has to hold for someone
         who has typed nothing is that the door is open to them. */
      ck('somebody who has typed nothing can still reach it', !shown && await openMine(p, 'questions'), { shown });
    }
    await p.close(); await ctx.close();
  }

  /* an app can switch the whole of it off, which is what Church HQ did */
  ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
  p = await ctx.newPage();
  await p.goto(`http://localhost:${port}/church-hq/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(6000);
  ck('an app that sets DJ_MINE = false gets none of it', await p.evaluate(() => {
    if (window.DJ_MINE !== false) return 'this app no longer sets DJ_MINE = false';
    if (document.getElementById('djSetup')) return 'the setup card appeared anyway';
    return true;
  }) === true);
  await p.close(); await ctx.close();

  /* 22 Nov, from the Ahead of It chat: a keyword test on the person's own first sentence used to
     decide report or request, so "a packet for the board meeting" was emailed to us instead of
     being built out of figures the app had. The AI decides now, so the words below deliberately
     contain none of report, summary, statement, overview, chart or totals. */
  const s5 = [];
  ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
  await door(ctx, [{ done: true, plan: { title: 'A packet for the board', period: 'all', watch: '',
    items: [{ field: 'apps_here', as: 'number', label: 'Apps with something saved' }] } }], s5);
  p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('dj_setup_no_jarbyjar', '1'); } catch (e) {} });
  await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  await openMine(p);
  await p.evaluate(() => { (document.getElementById('mnBox')||{}).value = 'a packet for the board meeting'; (document.getElementById('mnGo')||{click(){}}).click(); });
  await p.waitForTimeout(300);
  /* the words are behind "see exactly what is sent", so read what is really going, not the blurb */
  const words = await p.evaluate(() => (document.getElementById('mnWords') || {}).textContent || '');
  ck('the app\'s own figures go with it whatever they call it', /apps_here/.test(words) && /problem_list/.test(words), words.replace(/\s+/g, ' ').slice(0, 140));
  ck('and the prompt no longer assumes which of the two it is', /reply with a finished PLAN/.test(words) && /reply with a SUMMARY/.test(words), words.replace(/\s+/g, ' ').slice(-200));
  await p.evaluate(() => (document.getElementById('mnOk')||{click(){}}).click());
  await p.waitForTimeout(1500);
  ck('and a wish with no report-word in it still builds one',
     await p.evaluate(() => !!document.getElementById('rpKeep')), (await sheet(p)).slice(0, 110));
  await p.close(); await ctx.close();

  /* a plan naming nothing this app keeps is a request with a title on it, not an empty page */
  const s6 = [];
  ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
  await door(ctx, [{ done: true, plan: { title: 'My bank month', period: 'all', items: [{ field: 'bank_balance', as: 'number', label: 'Balance' }] } }], s6);
  p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('dj_setup_no_jarbyjar', '1'); } catch (e) {} });
  await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  await openMine(p);
  await p.evaluate(() => { (document.getElementById('mnBox')||{}).value = 'everything about my bank account'; (document.getElementById('mnGo')||{click(){}}).click(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => (document.getElementById('mnOk')||{click(){}}).click());
  await p.waitForTimeout(1600);
  const dead = await sheet(p);
  ck('a plan the app cannot fill becomes a request, not an empty page',
     /cannot build that by itself/.test(dead) && !/nothing recorded yet/.test(dead), dead.slice(0, 130));
  await p.close(); await ctx.close();

  /* 2 · an interview that ends in a report */
  const seen = [];
  ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
  await door(ctx, [
    { done: false, question: 'Which of these matters most to you?', options: ['How many apps I use', 'What went wrong'] },
    { done: true, plan: { title: 'My Daraja month', period: 'month', watch: 'More than three problems in a week is worth telling us about.',
      items: [{ field: 'apps_here', as: 'number', label: 'Apps with something saved' },
              { field: 'problem_list', as: 'list', label: 'What went wrong' },
              { field: 'bank_balance', as: 'number', label: 'Your bank balance' }] } }
  ], seen);
  p = await ctx.newPage();
  const e2 = []; p.on('pageerror', e => e2.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('dj_setup_no_jarbyjar', '1');
    localStorage.setItem('dj_problems', JSON.stringify([{ t: '9:01', m: 'AI: no answer' }])); } catch (e) {} });
  await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  await p.evaluate(() => { const t = document.getElementById('djTour'); if (t) t.remove(); });
  await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
  await p.waitForTimeout(400);
  ck('the ? menu carries a Make it mine row', await p.evaluate(() => Array.from(document.querySelectorAll('#djDockSheet button')).some(x => /Make it mine/.test(x.innerText))));
  await p.evaluate(() => { { const _e = Array.from(document.querySelectorAll('#djDockSheet button')).find(x => /Make it mine/.test(x.innerText)); if (_e) _e.click(); } });
  await p.waitForTimeout(300);
  await p.evaluate(() => (document.getElementById('stMine')||{click(){}}).click());
  await p.waitForTimeout(300);
  await p.evaluate(() => { (document.getElementById('mnBox')||{}).value = 'I would like a report on how I am using this'; (document.getElementById('mnGo')||{click(){}}).click(); });
  await p.waitForTimeout(400);
  const conf = await sheet(p);
  ck('ONE confirmation covers the whole interview', /Before we start/.test(conf) && /every answer you give/.test(conf), conf.slice(0, 90));
  ck('it says how many asks it will cost before it starts', /asks out of your household/.test(conf), conf.slice(0, 120));
  ck('nothing is sent until that is accepted', seen.length === 0, seen.length);
  await p.evaluate(() => (document.getElementById('mnOk')||{click(){}}).click());
  await p.waitForTimeout(1300);
  const q1 = await sheet(p);
  ck('the first question arrives with tappable answers', /Question 1 of up to/.test(q1) && await p.evaluate(() => !!document.querySelector('#ivOpts button')), q1.slice(0, 80));
  ck('and a box for anyone whose answer is not on it', await p.evaluate(() => !!document.getElementById('ivBox')));
  await p.evaluate(() => (document.querySelector('#ivOpts button')||{click(){}}).click());
  await p.waitForTimeout(1500);
  const rep = await sheet(p);
  ck('the report is built from this app\'s own figures', /My Daraja month/.test(rep) && /What went wrong/.test(rep), rep.slice(0, 100));
  ck('it says where the figures came from', /comes from .* own records on this phone/.test(rep), rep.slice(0, 140));
  /* the line that holds */
  ck('a figure the app does not keep is DROPPED, not invented', /Left out because this app does not keep it/.test(rep) && /bank_balance/.test(rep), rep.slice(-120));
  ck('the whole interview cost 2 asks, not one per screen', seen.length === 2, seen.length);
  ck('and every one of them asked for JSON', seen.every(x => x.want === 'json'), seen.map(x => x.want));
  await p.evaluate(() => (document.getElementById('rpKeep')||{click(){}}).click());
  await p.waitForTimeout(500);
  ck('keeping it saves it on the phone', await p.evaluate(() => (JSON.parse(localStorage.getItem('dj_reports_jarbyjar') || '[]')[0] || {}).title) === 'My Daraja month');
  await p.evaluate(() => (document.getElementById('rpOk')||{click(){}}).click());
  await p.waitForTimeout(300);
  await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
  await p.waitForTimeout(400);
  ck('and a My reports row appears once there is one', await p.evaluate(() => Array.from(document.querySelectorAll('#djDockSheet button')).some(x => /My reports/.test(x.innerText))));
  ck('no page errors', e2.length === 0, e2);
  await p.close(); await ctx.close();

  /* 3 · the door refuses */
  const s3 = [];
  ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
  await door(ctx, [{ status: 422, error: 'the assistant declined that one' }], s3);
  p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('dj_setup_no_jarbyjar', '1'); } catch (e) {} });
  await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  await openMine(p);
  await p.evaluate(() => { (document.getElementById('mnBox')||{}).value = 'a report about my week'; (document.getElementById('mnGo')||{click(){}}).click(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => (document.getElementById('mnOk')||{click(){}}).click());
  await p.waitForTimeout(1600);
  const bad = await sheet(p);
  ck('a refusal says so plainly and loses nothing', /That did not work/.test(bad) && /Nothing was lost/.test(bad), bad.slice(0, 90));
  ck('and offers to send it to us instead', await p.evaluate(() => !!document.getElementById('ivSend')));
  await p.close(); await ctx.close();

  /* 4 · they stop half way */
  const s4 = [];
  ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
  await door(ctx, [{ done: false, question: 'Over what period?', options: ['This week', 'This month'] }], s4);
  p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('dj_setup_no_jarbyjar', '1'); } catch (e) {} });
  await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  await openMine(p);
  await p.evaluate(() => { (document.getElementById('mnBox')||{}).value = 'a report about my week'; (document.getElementById('mnGo')||{click(){}}).click(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => (document.getElementById('mnOk')||{click(){}}).click());
  await p.waitForTimeout(1400);
  await p.evaluate(() => (document.getElementById('ivStop')||{click(){}}).click());
  await p.waitForTimeout(1600);
  ck('stopping half way really stops it', await p.evaluate(() => !document.getElementById('djAISheet')));
  ck('and sends nothing more after it', s4.length === 1, s4.length);
  await p.close(); await ctx.close();

  /* 5 · nowhere near the kids' page or the crisis tool, and Start fresh takes it all with it */
  ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
  p = await ctx.newPage();
  await p.goto(`http://localhost:${port}/safety/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2200);
  ck('My Safety Plan is never offered any of it', !(await p.evaluate(() => !!document.getElementById('djSetup'))));
  await p.close();
  p = await ctx.newPage();
  await p.addInitScript(() => { try {
    localStorage.setItem('dj_profile_jarbyjar', '{"done":1}');
    localStorage.setItem('dj_reports_jarbyjar', '[{"id":"r1","title":"x"}]');
    localStorage.setItem('dj_name', 'Jerry');
  } catch (e) {} });
  await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  const owned = await p.evaluate(() => (window.djOwnedKeys && window.djOwnedKeys()) || []);
  ck('Start fresh erases the setup answers and the reports with the app',
     owned.includes('dj_profile_jarbyjar') && owned.includes('dj_reports_jarbyjar'), owned.filter(k => /profile|reports/.test(k)));
  ck('and still leaves the names shared across apps alone', !owned.includes('dj_name'), owned.filter(k => k === 'dj_name'));
  await ctx.close();
}

/* The icons and manifests behind all of it. No browser: these are file facts, and a file fact
   that is wrong makes Chrome quietly refuse to offer Install, which looks like nothing at all. */
function icons(){
  console.log('\nIcons and manifests — what Chrome and iOS are actually handed');
  const pins = JSON.parse(fs.readFileSync(path.join(__dirname, 'pinned.json'), 'utf8')).pinned || [];
  const walkAll = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
    const f = path.join(d, e.name);
    if (e.isDirectory()) return e.name === '.git' || e.name === 'node_modules' ? [] : walkAll(f);
    return e.name === 'index.html' ? [f] : [];
  });
  const files = walkAll(ROOT).filter(f => /dj-house-v\d+/.test(fs.readFileSync(f, 'utf8')))
    .filter(f => !pins.some(p => path.relative(ROOT, f).startsWith(p.path + path.sep)));

  const noTouch = [], badTouch = [], badManifest = [], missingIcon = [], svgOnly = [];
  for (const f of files) {
    const dir = path.dirname(f), rel = path.relative(ROOT, dir) || '.';
    const s = fs.readFileSync(f, 'utf8');
    const t = s.match(/<link[^>]*rel=["']apple-touch-icon["'][^>]*href=["']([^"']+)["']/i);
    if (!t) noTouch.push(rel);
    else if (/\.svg(\?|$)/i.test(t[1])) badTouch.push(`${rel} -> ${t[1]}`);
    else if (!/^(data|https?):/i.test(t[1]) && !fs.existsSync(path.join(dir, t[1].split('?')[0]))) badTouch.push(`${rel} -> ${t[1]} is not there`);
    const m = s.match(/<link[^>]*rel=["']manifest["'][^>]*href=["']([^"']+)["']/i);
    if (!m || /^(data|https?):/i.test(m[1])) continue;
    const mp = path.join(dir, m[1].split('?')[0]);
    if (!fs.existsSync(mp)) { badManifest.push(`${rel}: links ${m[1]}, which is not there`); continue; }
    let j; try { j = JSON.parse(fs.readFileSync(mp, 'utf8')); } catch (e) { badManifest.push(`${rel}: will not parse`); continue; }
    const ic = Array.isArray(j.icons) ? j.icons : [];
    for (const i of ic) {
      const raw = String(i.src || '').split('?')[0];
      if (!raw || /^(data|https?):/i.test(raw)) continue;
      /* decode first: Pit Wall's icons live at ../Apps%20(installable%20site)/, which is a real
         folder with a space in its name. Checking the undecoded path called them missing. */
      let src = raw; try { src = decodeURIComponent(raw); } catch (e) {}
      if (!fs.existsSync(path.join(path.dirname(mp), src))) missingIcon.push(`${rel} -> ${raw}`);
    }
    if (ic.length && !ic.some(i => /\.png(\?|$)/i.test(i.src || '') || i.type === 'image/png')) svgOnly.push(rel);
  }
  /* iOS does not render SVG for apple-touch-icon — a blank white tile, #543 */
  ck('no app points its Home Screen tile at an SVG', badTouch.length === 0, badTouch);
  ck('every manifest an app links is really there and parses', badManifest.length === 0, badManifest);
  ck('every icon a manifest names is really there', missingIcon.length === 0, missingIcon);
  /* whether Chrome will offer Install on an SVG-only manifest could NOT be measured from this
     container (Page.getInstallabilityErrors reported no errors even for a page with no manifest at
     all, so it is simply not running), and the guidance that was reachable says to carry a
     rasterised icon beside an SVG. tools/icons/manifest.cjs puts a 192 and a 512 in each. */
  ck('no manifest offers Chrome an SVG and nothing else', svgOnly.length === 0, svgOnly);
  /* found by the Pit Wall chat on 22 Nov: f1/ carried a manifest.json nothing referenced, still
     pointing at the SVG. Nothing reads it, so nothing breaks — and that is exactly why it sat
     there. A spare manifest is the next person's wrong answer. */
  const spare = [];
  for (const f of files) {
    const dir = path.dirname(f), rel = path.relative(ROOT, dir) || '.';
    const s2 = fs.readFileSync(f, 'utf8');
    const m2 = s2.match(/<link[^>]*rel=["']manifest["'][^>]*href=["']([^"']+)["']/i);
    const linked = m2 && !/^(data|https?):/i.test(m2[1]) ? path.basename(m2[1].split('?')[0]) : null;
    for (const name of fs.readdirSync(dir)) {
      if (!/^manifest\.(json|webmanifest)$/i.test(name)) continue;
      if (name !== linked) spare.push(`${rel}/${name}`);
    }
  }
  ck('no app carries a spare manifest nothing links', spare.length === 0, spare);

  const hm = JSON.parse(fs.readFileSync(path.join(ROOT, 'home', 'manifest.webmanifest'), 'utf8'));
  /* "../" resolves one level above home/, which on the real site is /daraja-apps/ — so every app
     opened from the Daraja icon stays inside it instead of falling out into Safari. Relative on
     purpose: an absolute "/daraja-apps/" would be wrong everywhere but the live site. */
  ck('the Daraja icon covers every app, not just the front door', hm.scope === '../', hm.scope || '(no scope)');
  const sm = path.join(ROOT, 'shop', 'manifest.webmanifest');
  ck('the store itself can be put on a Home Screen', fs.existsSync(sm) && /rel=["']manifest["']/.test(fs.readFileSync(path.join(ROOT, 'shop', 'index.html'), 'utf8')));
}

function wired(){
  console.log('\nEvery house function a build calls, that build also defines');
  /* 30 Nov. Chasing the give line into Family Money, djRefKey turned out to be called in
     seven places in house-v89-familydash.js and defined in none of them -- and familydash's
     index.html, the only page that loads that file, does not define it either. Then djSandbox
     turned out to be missing the same way.
     Nothing looked broken, because every call site sits in a try/catch that answers "no":
       · setupPending() -> false, setupOffer() -> early return  (djRefKey)
       · djMineOff() -> TRUE, which setupOffer() checks first   (djSandbox)
     so Family Money quietly never offered to set itself up. That is exactly what Jerry asked
     about on 29 November -- "shouldn't it go to the, shall I set it up for you first?" -- and
     guessed at with "maybe that's what's happening on all of them". It was happening on one.
     Two missing functions, one silent symptom: fixing only the first would have changed
     nothing a person could see, which is why this check reports ALL of them, not the first.
     Comments are stripped first (a date in prose read as a call), and a name that is
     typeof-guarded anywhere is allowed -- djOnShelf and djSend are optional on purpose and
     their call sites check for them. Every build in house/ is checked, so a new one cannot
     drift in unnoticed. */
  const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, ' ').split('\n').map(l => {
    let q = null, out = '';
    for (let i = 0; i < l.length; i++) { const c = l[i], n = l[i + 1];
      if (q) { out += c; if (c === '\\') { out += n || ''; i++; continue; } if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === '`') { q = c; out += c; continue; }
      if (c === '/' && n === '/') break;
      out += c; }
    return out; }).join('\n');
  const dir = path.join(ROOT, 'house');
  const builds = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort();
  ck('there is a house build to check', builds.length > 0, builds);
  for (const f of builds) {
    const src = strip(fs.readFileSync(path.join(dir, f), 'utf8'));
    const def = new Set(), guarded = new Set();
    for (const m of src.matchAll(/function\s+(dj[A-Za-z0-9_]*)\s*\(/g)) def.add(m[1]);
    for (const m of src.matchAll(/(?:var|let|const)\s+(dj[A-Za-z0-9_]*)\s*=/g)) def.add(m[1]);
    for (const m of src.matchAll(/window\.(dj[A-Za-z0-9_]*)\s*=/g)) def.add(m[1]);
    for (const m of src.matchAll(/typeof\s+(dj[A-Za-z0-9_]*)/g)) guarded.add(m[1]);
    const missing = new Map();
    for (const m of src.matchAll(/(^|[^\w.$])(dj[A-Z][A-Za-z0-9_]*)\s*\(/g))
      if (!def.has(m[2]) && !guarded.has(m[2])) missing.set(m[2], (missing.get(m[2]) || 0) + 1);
    ck('  ' + f.replace(/^house-|\.js$/g, '') + ': calls nothing it has not defined',
      missing.size === 0, missing.size ? [...missing.entries()] : null);
  }
}

function instep(){
  console.log('\nEvery house build the apps load carries the same house');
  /* 1 Dec, the third time in one night that a second copy of the house drifted and nobody
     noticed:
       · Advent Together carried an inlined house v65 that blocked the real one entirely;
       · Family Money's own build was missing two functions it calls in seven places;
       · house-v90.js was copied from v89 mid-evening and shipped to 52 apps WITHOUT the
         first-run welcome, the greeting guard or the View More step -- all merged hours
         earlier. The welcome I built, tested and merged tonight was live on exactly one app,
         and only the suite running again found it.
     A file-by-file check cannot catch that, because each file passes on its own. This asks the
     question that matters: of the builds apps actually load, does any one of them define a
     house function the others do not? A build that is behind shows up as the one missing
     things. Deliberate differences go in KNOWN_APART with a reason, so a gap is either
     explained or red -- never just unnoticed. */
  const KNOWN_APART = {
    /* name -> why it is allowed to be missing from some build */
    'djSend': 'the mailbox code is deliberately not in Family Money\'s build',
    'djFeedback': 'needs djSend',
    'djFeedbackOff': 'needs djSend',
    'djProblems': 'needs djSend',
    'djMailbox': 'needs djSend',
    'djMailboxUrl': 'needs djSend',
  };
  const dir = path.join(ROOT, 'house');
  const builds = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
  /* only the ones an app really loads: a frozen file nobody loads cannot hurt anyone */
  const pages = [];
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f); else if (e.name === 'index.html') pages.push(f); } };
  walk(ROOT);
  const loaded = builds.filter(bn => pages.some(f => {
    try { return fs.readFileSync(f, 'utf8').includes(bn); } catch (e) { return false; } }));
  /* 3 Dec. THIS CHECK'S NAME WAS A LIE and it mattered today. It says "more than one house
     build is live" and asserts loaded.length > 0 -- at least one -- so it passed happily the
     moment Family Money moved onto v90 and left exactly one build standing. Worse, this whole
     group compares builds against each other: with one build there is nothing to compare, so
     every function is trivially "in every build" and the group can no longer find drift at
     all. It would have sat green for ever having stopped being a check, which is the thing it
     was written to prevent happening to the house.
     ONE BUILD IS THE GOAL, not a failure -- three separate faults in one night came from a
     second copy drifting. So it is said out loud and the comparison is skipped rather than
     run on nothing. If a second build ever goes live again the group wakes up with it. */
  ck('a house build is live at all', loaded.length > 0, loaded);
  if (loaded.length < 2) {
    ck('one house build, so there is nothing that can drift apart', true, loaded);
    return;
  }

  const defs = {};
  for (const bn of loaded) {
    const src = fs.readFileSync(path.join(dir, bn), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, ' ');
    defs[bn] = new Set([...src.matchAll(/function\s+(dj[A-Za-z0-9_]*|[a-z][A-Za-z0-9_]*)\s*\(/g)].map(m => m[1]));
  }
  const everywhere = new Set();
  for (const bn of loaded) for (const n of defs[bn]) everywhere.add(n);
  for (const bn of loaded) {
    const missing = [...everywhere].filter(n => !defs[bn].has(n) && !KNOWN_APART[n]).sort();
    ck('  ' + bn.replace(/^house-|\.js$/g, '') + ': has everything the other live builds have',
      missing.length === 0, missing.length ? missing : null);
  }
}

function voice(){
  console.log('\nThe tour voice reads the words and not the buttons');
  /* 1 Dec, Jerry testing Advent Together on his phone. It read the BUTTONS out: a card ended
     "...keeping students in Kenya in school." and the voice carried on into "All the free apps.
     Give to the fund." Jerry: "it should stop after Kenya in school." tourSpeak stripped tags
     and kept the text inside them. It also said "DAJAJA"; he later chose "Dah-rah-jah" by ear.

     FIRST VERSION OF THIS CHECK WAS ANCHORED TO ADVENT'S OWN CARD, by name. That was right for
     an hour: Advent was rewritten the same night, the card went, and this group stopped being a
     check and became a crash that took the whole run down with it. A house check must not be
     hostage to one app's words. So the rule is tested on markup the suite owns, and Advent is
     read as a BONUS -- if it still has a card with links in it, that card is checked too; if it
     does not, this says so and moves on. */
  const builds = fs.readdirSync(path.join(ROOT, 'house')).filter(f => /^house-v\d+.*\.js$/.test(f)).sort();
  ck('there is a build with the tour voice in it', builds.length > 0, builds);
  for (const f of builds) {
    const src = fs.readFileSync(path.join(ROOT, 'house', f), 'utf8');
    const m = src.match(/var SAY_DARAJA[\s\S]*?\n {2}\}\n/);
    const name = f.replace(/^house-|\.js$/g, '');
    const hasRule = !!m;
    ck('  ' + name + ': has the spoken-text rule', hasRule);
    if (!hasRule) continue;
    let made;
    try { made = (0, eval)('(function(){ ' + m[0] + ' return { t: tourVoiceText, say: SAY_DARAJA }; })()'); }
    catch (e) { ck('  ' + name + ': the rule runs at all', false, String(e)); continue; }
    const say = made.t, SAY = made.say;

    /* the shape of the real fault, in markup this suite owns */
    const card = 'Everything here is free, and it helps keep students in Kenya in school.'
      + '<div><a href="/shop/">\u{1F6CD} All the free apps</a> <a href="/give">\u{1F49B} Give to the fund</a></div>';
    const said = say(card);
    ck('    a card ending in a sentence stops at the full stop', /Kenya in school\.$/.test(said), said.slice(-60));
    ck('    and the link text is never spoken', !/All the free apps|Give to the fund/.test(said), said.slice(-60));
    ck('    a button label is not spoken either',
      !/Next/.test(say('Tap below.<button type="button">Next ›</button>')), say('Tap below.<button type="button">Next ›</button>'));
    const nm = say('This is Daraja.');
    ck('    Daraja is respelled for the voice', nm.indexOf('Daraja') < 0 && nm.indexOf(SAY) > -1, nm);
    const prose = 'Nothing catches you by surprise.';
    ck('    and ordinary words are left exactly alone', say(prose) === prose, say(prose));

    /* and Advent, if its tour still has a card with links in it */
    if (f.indexOf('familydash') > -1) continue;
    let withLinks = null;
    try {
      const html = fs.readFileSync(path.join(ROOT, 'advent', 'index.html'), 'utf8');
      const j = html.match(/window\.DJ_TOUR = (\{[\s\S]*?\});?\s*<\/script>/);
      const T = j ? JSON.parse(j[1]) : null;
      const all = T ? [].concat(T.intro || [], T.demo || [], T.screens || []) : [];
      withLinks = all.map(c => c.p || c.say || '').find(x => /<a |<button/i.test(x)) || null;
    } catch (e) { withLinks = null; }
    if (withLinks === null) {
      console.log("     (Advent's tour has no card with links in it just now -- nothing to check there)");
    } else {
      const sp = say(withLinks);
      ck("    Advent's own card with links says none of them", !/<a |<button/i.test(sp) && sp.length > 0, sp.slice(-70));
    }
  }
}

function standard(){
  console.log('\nThe app standard on the shared pieces (docs/app-design.md)');
  /* Section 1's line rule has three weights of gold and nothing else: 1px for something
     inside a box, 2px for a box standing on its own, the 3px glowing ring only for what
     the AI does. These are the pieces the HOUSE owns, so they are the ones that would be
     undone by a sweep nobody is watching. Read off the source rather than the screen: a
     cloud chat cannot see a colour, but it can see which token a line asks for.
     Every build in house/ is checked, so this does not go stale at v90. */
  const dir = path.join(ROOT, 'house');
  const builds = fs.readdirSync(dir).filter(f => /^house-v\d+.*\.js$/.test(f));
  ck('there is a house build to check', builds.length > 0, builds);
  /* 1 Dec: every sheet until now was a BOTTOM sheet, so its one visible edge is the top one
     and the check looked for border-top. The welcome card added tonight stands in the middle
     of the screen, so its gold goes all the way round -- which is the section 2 rule met more
     completely, not less. Both spellings count. */
  const GL2 = 'border-top:var(--gl2,2px solid #F2B25B)';
  const GL2_ALL = 'border:var(--gl2,2px solid #F2B25B)';
  for (const f of builds) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    const n = f.replace(/^house-/, '').replace(/\.js$/, '');
    /* A build frozen before the standard existed cannot be held to it, and is not drift.
       It is PRINTED rather than quietly skipped, for the same reason same() prints its pins --
       a frozen build nobody remembers is how the oldest code in the house goes unnoticed.
       10 Dec 2026: there are none. house-v65-watch.js was the last one and shop/watch.html is
       on the shared build now; if this ever prints again, something has been frozen since. */
    if (!/--glAI:/.test(src) && !/var\(--glAI/.test(src)) {
      console.log('     ' + f + ' predates the standard (no gold tokens) -- skipped, another chat owns it');
      continue;
    }

    /* A sheet added later without a line is the drift this catches. Each one is either
       outlined 2px or is the AI sheet, which wears the ring instead. */
    const sheets = src.match(/^\s+box\.style\.cssText = '[^']*/gm) || [];
    ck(n + ': the house has stand-alone sheets', sheets.length > 0, sheets.length);
    ck(n + ': every one is outlined, 2px or the AI ring',
       sheets.every(l => l.includes(GL2) || l.includes(GL2_ALL) || l.includes('var(--glAI')),
       sheets.filter(l => !(l.includes(GL2) || l.includes('var(--glAI'))).map(l => l.slice(0, 90)));

    /* The trap worth a check of its own: box-shadow takes a LIST, so adding the ring by
       overwriting the line takes the sheet's lift off the page and nothing fails. */
    const ai = sheets.filter(l => l.includes('var(--glAI'));
    ck(n + ': the AI sheet wears the ring', ai.length === 1, ai.length);
    ck(n + ': and still has its lift off the page',
       ai.every(l => /var\(--glAI[^']*\),\s*0 -10px 40px/.test(l)), ai.map(l => l.slice(-70)));

    /* Section 3: the one mark for the AI is a dark-blue pill reading sparkle AI in white. */
    ck(n + ': the dock AI button is never a bare sparkle',
       !/b\.id = 'djAIBtn'; b\.textContent = '✨';/.test(src) && /b\.id = 'djAIBtn'; b\.textContent = '✨ AI';/.test(src));
    const btn = (src.match(/b\.id = 'djAIBtn'[\s\S]{0,900}?b\.style\.cssText = '[^']*/) || [''])[0];
    ck(n + ': and wears the ring, section 1.3', btn.includes('var(--glAI'), btn.slice(-90));
    ck(n + ': and keeps the dock button height', /height:44px/.test(btn), btn.slice(-90));

    /* Section 1.1: a typing box is something inside a box, so the thinnest weight. */
    const tell = (src.match(/id="djTellIn"[^>]*/) || [''])[0];
    ck(n + ': the Tell it typing box is outlined 1px', tell.includes('var(--gl1'), tell.slice(-80));

    /* The pill must not have bled onto the dock's other buttons. Named, not counted:
       counting was my own wrong guess at 2 when the real figure is 4, because more than
       the dock's three buttons share that circle line. */
    for (const id of ['djMore', 'djTell']) {
      const other = (src.match(new RegExp("b\\.id = '" + id + "'[\\s\\S]{0,900}?b\\.style\\.cssText = '[^']*")) || [''])[0];
      ck(n + ': ' + id + ' is still a plain round dock button',
         other.includes('border-radius:50%') && !other.includes('var(--glAI'), other.slice(-80));
    }

    /* The fallbacks only matter because the tokens exist; if djGoldCSS went, every
       surface above would quietly fall back to a literal and drift apart. */
    ck(n + ': the gold tokens are still defined', /--gl1:/.test(src) && /--gl2:/.test(src) && /--glAI:/.test(src));
  }
}

async function setup(b, port){
  console.log('\nThe setup offer — only when the app is genuinely fresh');
  /* 29 Nov. Jerry met this in Who's Coming and again in On Guard: the app draws its dashboard
     and then "Shall I set this up for you?" covers it, for someone who set it up long ago.
     "This should only show when it's a fresh system or section ... Maybe that's what's happening
     on all of them." Two apps had patched themselves out of it one at a time, which is the shape
     of a house fault.

     jarbyjar is the app under test because it is one where the offer genuinely appears once the
     tour is done -- measured, not assumed. Most apps are silent for their own reasons, so a
     check written against one of those would pass while proving nothing. */
  const tours = () => { try { for (const s of ['jarbyjar']) localStorage.setItem('dj_tour_' + s, 'done'); } catch (e) {} };
  const offered = async (extra) => {
    const ctx = await b.newContext({ ...require('playwright').devices['iPhone 13'], serviceWorkers: 'block' });
    const p = await ctx.newPage();
    /* 1 Dec: WITH THE SIMPLIFIED MODE OFF, because that is where this logic still runs.
       v90 offers nothing by itself on the 52 apps that load it, so every check here that waits
       for a card to appear went red for the house doing exactly as Jerry asked. The decision
       the house makes -- is this a brand new visitor, or somebody with their own work already
       saved -- is still in the house and still runs the moment an app sets DJ_SIMPLE = false,
       and it is the decision this group is about. Losing the coverage because the default
       changed would mean nobody notices when it rots. That it is never offered uninvited as
       it ships is checked in the mine group, on both halves, so neither fault can hide. */
    await p.addInitScript(() => { window.DJ_SIMPLE = false; });
    await p.addInitScript(tours);
    if (extra) await p.addInitScript(extra);
    await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(7000);
    const on = await p.evaluate(() => !!document.getElementById('djSetup'));
    await p.close(); await ctx.close();
    return on;
  };
  ck('a fresh visitor is still offered it', await offered(null));
  ck('their own saved work silences it',
     !(await offered(() => { localStorage.setItem('jarbyjar_jars', '[{"name":"Holiday"}]'); })));
  ck('an empty shell is not the person having used it',
     await offered(() => { localStorage.setItem('jarbyjar_jars', '[]'); }));
  /* every Daraja app shares one origin, so a bare "is there anything saved" would silence the
     offer on every app once the first one had been used */
  ck('another app’s data does not silence it',
     await offered(() => { localStorage.setItem('duka_sales', '[{"x":1}]'); }));
  ck('the app’s own DJ_SETUP.done() silences it',
     !(await offered(() => { window.DJ_SETUP = { done: function(){ return true; } }; })));


  /* From the My Circle chat: the offer opened OVER a guided djGuide chat and caught every tap,
     so the chat could not be used -- two set-ups on one first visit. A chat is a screen the
     person is working in, so it counts like any welcome card. */
  {
    const ctx = await b.newContext({ ...require('playwright').devices['iPhone 13'], serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.addInitScript(() => { window.DJ_SIMPLE = false; });
    await p.addInitScript(() => { try { localStorage.setItem('dj_tour_jarbyjar', 'done'); } catch (e) {} });
    await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1200);
    await p.evaluate(() => { const d = document.createElement('div'); d.className = 'gdc';
      d.style.cssText = 'position:fixed;inset:0;z-index:1000;background:#0F2233'; d.textContent = 'a question';
      document.body.appendChild(d); });
    await p.waitForTimeout(7000);
    ck('it stays off an open guided chat', !(await p.evaluate(() => !!document.getElementById('djSetup'))));
    await p.close(); await ctx.close();
  }

  /* An app with its own set-up had to write the house's OWN dj_tour_<slug> key to escape the
     generic intro. An app reaching into the house's storage is the house missing a switch. */
  for (const [label, init, want] of [
        ['the made-up intro opens when nothing says otherwise', () => {}, true],
        ['window.DJ_INTRO = false turns it off', () => { window.DJ_INTRO = false; }, false]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    await p.addInitScript(() => { window.DJ_SIMPLE = false; });   /* see the note above: the decision still runs here */
    await p.addInitScript(init);
    await p.goto(`http://localhost:${port}/tripstab/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2600);
    ck(label, (await p.evaluate(() => !!document.getElementById('djTour'))) === want);
    await p.close(); await ctx.close();
  }

  /* From the On Guard chat, measured on a set-up profile: the made-up intro decided only on
     the house's own dj_tour_ key, so every person ALREADY using an app would have met a
     three-page "what this app is" over their own dashboard, once, at the rollout. Jerry's ask
     was the opposite: "You need to know whether they're first time here." */
  for (const [label, init, want] of [
        ['a brand new visitor is told what the app is', () => {}, true],
        ['someone already using it is not', () => { localStorage.setItem('tripstab_trips', '[{"name":"Golf"}]'); }, false]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    await p.addInitScript(() => { window.DJ_SIMPLE = false; });   /* see the note above: the decision still runs here */
    await p.addInitScript(init);
    await p.goto(`http://localhost:${port}/tripstab/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2800);
    ck(label, (await p.evaluate(() => !!document.getElementById('djTour'))) === want);
    await p.close(); await ctx.close();
  }

  /* From the Business Manager chat: the Home Screen card arrives about 3 seconds in and STAYS
     until tapped, so it is a box over the opening screen, which section 4 does not allow. The
     other house notes go away by themselves; this one does not, so it waits for the person to
     start using the app. business-manager is the app under test because it is where the card
     actually appears -- on another app this would pass while proving nothing, which is how my
     first attempt at it read as a fix that worked. */
  {
    /* 1 Dec: BOTH MODES, because they answer different halves and v90 changed which one ships.
       As it ships the card never arrives at all -- "nothing opens by itself" -- and the way onto
       a phone is the ❓ menu row instead, which the install_help group covers. The TIMING rule
       below it is still in the house and still runs with DJ_SIMPLE = false, so it is measured
       there. Measured both ways before writing this: shipped, no card at the door and none
       after a tap; with the mode off, none at the door and one after a tap. */
    for (const [label, simple] of [['as it ships, no card arrives uninvited', true],
                                   ['with the simplified mode off', false]]) {
      const ctx = await b.newContext({ ...require('playwright').devices['iPhone 13'], serviceWorkers: 'block' });
      const p = await ctx.newPage();
      if (!simple) await p.addInitScript(() => { window.DJ_SIMPLE = false; });
      await p.addInitScript(() => { try { localStorage.setItem('dj_a2hs_home', '1');
        localStorage.setItem('dj_tour_businessmanager', 'done'); } catch (e) {} });
      await p.goto(`http://localhost:${port}/business-manager/`, { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(6000);
      const atDoor = await p.evaluate(() => !!document.getElementById('djA2HS'));
      /* 2 Dec: Business Manager raises its own modal, #bzTour, and the Home Screen card
         rightly holds back while any full-screen card of the app's own is up -- so the tap
         below was landing on their tour and the card never came. Measured: bzTour present,
         card absent both before and after. Dismiss it first, which is what a person does,
         and only then is "once they start using it" a real test of anything. The reading
         above it, taken before this, is still the honest "nothing at the door". */
      await p.evaluate(() => { for (const d of document.querySelectorAll('[aria-modal="true"],[role="dialog"]')) {
        if (!/^dj/.test(d.id || '')) d.remove(); } });
      await p.waitForTimeout(800);
      await p.mouse.click(195, 420);
      await p.waitForTimeout(3000);
      const after = await p.evaluate(() => !!document.getElementById('djA2HS'));
      if (simple) {
        ck(label, atDoor === false && after === false, { atDoor, after });
      } else {
        ck(label + ': the Home Screen card does not meet them at the door', atDoor === false, { atDoor, after });
        ck('  but it does come once they start using it', after === true, { atDoor, after });
      }
      await p.close(); await ctx.close();
    }
  }
}

async function tint(b, port){
  console.log('\nOne colour per app');
  /* Jerry approved the mock-up (docs/mockups/app-colours-2026-11-29.png): a 20px strip in the
     app's colour with its name, and a faint wash fading out below it. */
  const look = async (app) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3000);
    /* 1 Dec: clear the app's OWN welcome card first. Since the strip became the way back it
       steps aside while such a card is up, so measuring its height on Ahead of It -- which
       raises introOv on a first open, and is the app this group uses on purpose because it is
       hyphenated -- read 0 and called the strip broken. The stepping aside is right and the
       wayback group owns it, on both halves. This group is about the strip itself. */
    await p.evaluate(() => { for (const i of ['djStart','introOv','fsIntro','djGate','hello','welcome','firstRun','djCoachCard']) {
      const e = document.getElementById(i); if (e) e.remove(); } });
    await p.waitForTimeout(1200);
    const r = await p.evaluate(() => {
      const t = document.getElementById('djTint'), w = document.getElementById('djTintWash');
      const rc = t ? t.getBoundingClientRect() : null;
      return { strip: !!t, name: t ? t.textContent : null,
               top: rc ? Math.round(rc.top) : null, h: rc ? Math.round(rc.height) : null,
               pad: getComputedStyle(document.documentElement).paddingTop,
               bodyPad: getComputedStyle(document.body).paddingTop,
               stripTaps: t ? getComputedStyle(t).pointerEvents : null,
               washTaps: w ? getComputedStyle(w).pointerEvents : null };
    });
    await p.close(); await ctx.close();
    return r;
  };
  const a = await look('ahead-of-it');
  /* slugOf() strips every non-letter and then aliases, so ahead-of-it is aheadofit. My first
     table was keyed by folder name and ONLY the apps without a hyphen got a strip. This check
     is a hyphenated app on purpose. */
  ck('a hyphenated app still gets its strip', a.strip, a);
  ck('it carries the app’s name', !!a.name && a.name.length > 1, a.name);
  /* 44 since 1 Dec, not 20: the strip became the way back, because Jerry picked "a bar across
     the top" out of three and this bar was already there. 20px cannot be tapped; 44 is the
     floor the reach group holds every other house control to. The wayback group below owns the
     rest of it; these two still check that the strip and the room made for it agree, which is
     the pair that came apart in November and put the app's name under the clock. */
  ck('it sits at the very top, 44px tall', a.top === 0 && a.h === 44, a);
  ck('and the page is pushed down by exactly that', a.pad === '44px', a.pad);
  /* "It should be subtle ... not in your face so it doesn't cloud all the other buttons" */
  ck('neither the strip nor the wash can take a tap',
     a.stripTaps === 'none' && a.washTaps === 'none', a);

  /* 1 Dec. THE BAND FOLLOWS THE SCREEN, NOT THE STORED PREFERENCE, and this is the check that
     would have caught what measuring caught. The look is stored for every Daraja app -- the row
     says so -- so a person who sets dark on ff and then opens Jar by Jar, whose look does not
     move and which is never even offered the row, was given a navy band across a cream app.
     #992 read lookNow(); its own words say the test is "a bright pastel bar across the top of a
     DARK SCREEN", so the screen is what is measured. Jar by Jar is the app for this because its
     body stays rgb(247,244,236) in both looks -- measured, not assumed. */
  {
    const ctx = await b.newContext({ ...require('playwright').devices['iPhone 13'], serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3000);
    const r = await p.evaluate(async () => {
      try { window.djLook.set('dark'); } catch (e) {}
      await new Promise(r2 => setTimeout(r2, 900));
      const t = document.getElementById('djTint'); if (!t) return { strip: false };
      const cs = getComputedStyle(t);
      const lum = c => { const m = (c || '').match(/[\d.]+/g).map(Number);
        const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
      const body = getComputedStyle(document.body).backgroundColor;
      return { strip: true, fill: cs.backgroundColor, fillLum: +lum(cs.backgroundColor).toFixed(3),
               bodyLum: +lum(body).toFixed(3) };
    });
    await p.close(); await ctx.close();
    ck('with dark stored, an app that stays light keeps its light band',
       r.strip && r.bodyLum > 0.5 && r.fillLum > 0.5, r);
  }

  const shop = await look('shop');
  ck('the store is not an app, so it has no strip', !shop.strip, shop);

  /* a colour nobody else has, or "a lavender one" stops meaning anything */
  const src = fs.readFileSync(liveHouse(), 'utf8');
  const tbl = src.slice(src.indexOf('var APP_TINT = {'), src.indexOf('};', src.indexOf('var APP_TINT = {')));
  const cols = (tbl.match(/#[0-9A-Fa-f]{6}/g) || []).map(c => c.toUpperCase());
  ck('every app in the table has a colour', cols.length > 30, cols.length);
  ck('and no two apps share one', new Set(cols).size === cols.length,
     cols.filter((c, i) => cols.indexOf(c) !== i));

  /* 29 Nov, from the My Scores chat, about a regression I caused with this strip. Jerry, on his
     iPhone with the app opened from the Home Screen: "The buttons on the top are lost under the
     banner." Opened that way the page runs up under the clock, and apps allowed for it in their
     own body padding-top. My rule used !important and threw that allowance away.
     A CLOUD BROWSER HAS NO NOTCH, so env(safe-area-inset-top) is 0 here and the real thing can
     only be judged on Jerry's phone. What CAN be checked is that the house asks for the space at
     all, and that a phone without a notch is left exactly as it was. */
  const house = fs.readFileSync(liveHouse(), 'utf8');
  ck('the bar height is a named thing, not a number repeated four times', /var BAR_H\b/.test(house));
  for (const [what, re] of [
        ['the strip', new RegExp('height:calc\\(' + BARH + ' \\+ env\\(safe-area-inset-top')],
        ['its words sit below the clock', /padding-top:env\(safe-area-inset-top/],
        /* on html since the same evening: body carries the text-size zoom, and a rule there
           is what threw away each app's own allowance. The dedicated check is below. */
        ['the page below it', new RegExp('html\\{padding-top:calc\\(' + BARH + ' \\+ env\\(safe-area-inset-top')],
        ['and the wash', new RegExp('top:calc\\(' + BARH + ' \\+ env\\(safe-area-inset-top')]])
    ck('  allows for the status bar: ' + what, re.test(house));
  /* and nothing moved on a phone that has no notch */
  /* 29 Nov, from Jerry's screenshot with #909 live: the strip's blue band was there with NO
     WORDS IN IT. The cause was in this string and the My Scores chat read it straight out:
     padding-top came first and `padding:0 10px` came after, so the shorthand quietly reset the
     status-bar allowance to 0 and the app's name sat under the clock. A shorthand after a
     longhand is one of the oldest ways to lose a value in CSS, and it is INVISIBLE in a browser
     with no notch, where both are 0 -- which is why my own check passed over it. */
  ck('  the sides come before the top, so the name is not lost under the clock',
     /padding:0 10px;padding-top:env\(safe-area-inset-top/.test(house),
     (house.match(/padding[^']*padding[^']*/) || [''])[0].slice(0, 60));
  /* the room is on html: body carries the text-size zoom, which stretches it, and a rule on body
     is what threw away each app's own allowance in the first place */
  ck('  the room for it is on html, not body', new RegExp('html\\{padding-top:calc\\(' + BARH + ' \\+ env\\(').test(house));
  ck('  so an app’s own body padding is left alone', a.bodyPad === '0px', a.bodyPad);

  /* An iPhone paints behind the clock from the ROOT background, over whatever a fixed element
     draws there, so html has to carry the colour. Only where the app has not set one: My Scores
     paints its own root, and replacing it could tint a whole page whose body is transparent. */
  const roots = {};
  for (const app of ['jarbyjar', 'ff']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3000);
    roots[app] = await p.evaluate(() => document.documentElement.style.backgroundColor || '');
    await p.close(); await ctx.close();
  }
  ck('an app with no root colour gets the strip’s', /rgb/.test(roots.jarbyjar), roots.jarbyjar);
  ck('and an app that paints its own root keeps it', roots.ff === '', roots.ff);

  /* 30 Nov, from the Church App chat via the front door: the house sets the class and the tokens
     in all 55 apps, but an app only CHANGES LOOK if its own CSS reads its surfaces from them. So
     the "Light or dark" row was a dead control in an unmapped app -- Jerry taps it and nothing
     happens, which is worse than not offering it.
     The check is the same question for every app: is the row offered exactly where the look
     really changes? Five apps, chosen because they disagree with each other -- jarbyjar and
     familydash unmapped, church-hq mapped without declaring, church-key HALF mapped (its CSS
     mentions a token and its page still does not move), My Scores mapped and declaring but
     changing in a way a synchronous probe cannot see. Any single signal gets one of them wrong. */
  for (const app of ['jarbyjar', 'ff', 'church-hq', 'church-key', 'familydash']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3000);
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(800);
    const r = await p.evaluate(async () => {
      const sh = document.getElementById('djDockSheet');
      const row = !!sh && Array.from(sh.querySelectorAll('button')).some(x => /Light or dark/.test(x.innerText));
      const paint = () => { const bd = getComputedStyle(document.body), h = getComputedStyle(document.documentElement);
        return (bd.backgroundImage !== 'none' ? bd.backgroundImage : bd.backgroundColor)
             + '|' + (h.backgroundImage !== 'none' ? h.backgroundImage : h.backgroundColor); };
      /* 30 Nov. The name band now follows the look, and it pins an inline background on html so
         an iPhone paints the area behind the clock to match it. That makes html's colour move in
         EVERY app with a tint, including ones whose own surfaces never move -- so this probe
         started reading the band and calling it the look, and three apps whose looks genuinely
         do nothing came back as "changes". A strip moving while the whole app stays dark is
         still a dead control, and arguably a worse one, so the row must stay hidden there. The
         band is not the look: it is set aside for the measurement and put straight back, exactly
         as looksWork() does it in the house. */
      const measure = () => { const keep = document.documentElement.style.backgroundColor;
        document.documentElement.style.backgroundColor = '';
        const v = paint();
        document.documentElement.style.backgroundColor = keep;
        return v; };
      window.djLook.set('dark'); await new Promise(r2 => setTimeout(r2, 300)); const d = measure();
      window.djLook.set('light'); await new Promise(r2 => setTimeout(r2, 300)); const l = measure();
      return { row, changes: d !== l, classIntact: /dj-(light|dark)/.test(document.body.className) };
    });
    ck('the look row is offered exactly where it works: ' + app, r.row === r.changes, r);
    /* the probe swaps the classes to find out; it must put them back */
    ck('  and the probe left the look alone: ' + app, r.classIntact, r);
    await p.close(); await ctx.close();
  }
  /* 44 since the strip became the way back. The point of this check is unchanged and still
     worth keeping: with env(safe-area-inset-top) at 0 the bar is exactly its own height and
     the room made for it on html is exactly the same number. Those two came apart once --
     a shorthand written after the longhand reset the status-bar allowance to 0 -- and the
     app's name ended up under the clock on every iPhone opened from the Home Screen. */
  ck('a phone with no notch is exactly as it was', a.top === 0 && a.h === 44 && a.pad === '44px', a);
}

async function look(b, port){
  console.log('\nTwo looks, and only two');
  const read = p => p.evaluate(() => { const cs = getComputedStyle(document.body);
    return { cls: (document.body.className.match(/dj-(light|dark)/) || [null])[0],
             box: cs.getPropertyValue('--dj-box').trim(), ink: cs.getPropertyValue('--dj-ink').trim(),
             api: window.djLook ? window.djLook.get() : null,
             chosen: window.djLook ? window.djLook.chosen() : null }; });
  const open = async (app, colorScheme, init) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme });
    const p = await ctx.newPage(); if (init) await p.addInitScript(init);
    await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2600);
    const r = await read(p); await p.close(); await ctx.close(); return r;
  };
  /* nobody should have to answer a question before they have seen anything */
  const d = await open('jarbyjar', 'dark', null);
  ck('with nothing chosen it follows the phone (dark)', d.cls === 'dj-dark' && d.chosen === null, d);
  const l = await open('jarbyjar', 'light', null);
  ck('and follows it the other way (light)', l.cls === 'dj-light' && l.chosen === null, l);
  /* the person's own choice beats the phone */
  const c = await open('jarbyjar', 'dark', () => localStorage.setItem('dj_look', 'light'));
  ck('their own choice beats the phone', c.cls === 'dj-light' && c.chosen === 'light', c);
  /* "one setting for all the apps, like dj_voice" */
  const o = await open('duka', 'dark', () => localStorage.setItem('dj_look', 'light'));
  ck('and every other app follows the same one', o.cls === 'dj-light', o);
  /* the two looks must really differ, or there is only one look */
  ck('the two looks are actually different', d.box !== l.box && d.ink !== l.ink, { dark: d.box, light: l.box });
  ck('the dark look is the slate cockpit, not black', d.box === '#0F2233' && d.ink === '#EAF2F8', d);
  ck('the light look is cream with white boxes', l.box === '#FFFFFF' && l.ink === '#1F2622', l);

  /* 30 Nov, from The Church App chat. The line-rule gold is declared on :root and so resolves
     from the root AND from body; the two-look tokens were on body only. An app probing
     getComputedStyle(document.documentElement) therefore got the gold and NOTHING ELSE, which
     reads exactly like "the tokens were never built" -- and cost that chat two wrong
     measurements before they found it. Two shapes for the same kind of thing is a trap, so both
     resolve the same way now, and this checks it from BOTH ends. */
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2800);
    const both = await p.evaluate(() => {
      const at = el => { const cs = getComputedStyle(el);
        return ['--dj-bg', '--dj-box', '--dj-ink', '--dj-label', '--gl1', '--glAI']
          .every(n => cs.getPropertyValue(n).trim() !== ''); };
      return { root: at(document.documentElement), body: at(document.body) };
    });
    ck('every token resolves when read from the root', both.root, both);
    ck('  and when read from the body', both.body, both);
    await p.close(); await ctx.close();
  }

  /* 29 Nov. Jerry opened the ?intro=1 link and sent two pictures: "The first one came up and
     then went to the next one. So something's goofy here." The first was a full-screen CREAM
     page -- #dsSplash, the app's own loading splash, which 17 apps carry with identical markup.

     THIS CHECK WAS WRONG THE FIRST TIME AND IT IS WORTH SAYING WHY. I tied the splash to the
     PHONE's light/dark preference and then asserted cream-in-light as CORRECT -- my assumption
     written down as a test rather than a measurement, so it passed and the flash was still
     there. With the phone in light mode the splash went cream and the app then drew DARK,
     because no app has adopted the light look yet. Same flash, the other way round, and Jerry's
     Mac is in light mode, which is why he saw it and I did not.
     The splash must match what the APP will draw. So: never cream unless the app has said it
     really draws in both looks. */
  for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/ahead-of-it/?intro=1`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => {
      const e = document.getElementById('dsSplash'); if (!e) return null;
      const cs = getComputedStyle(e);
      const inst = document.querySelector('#pwaInstall');
      return { paint: cs.backgroundImage !== 'none' ? cs.backgroundImage : cs.backgroundColor,
               install: !!inst && getComputedStyle(inst).display !== 'none' };
    });
    ck('the app’s own splash is there to judge (' + scheme + ')', !!r, r);
    if (r) {
      ck('  it is never cream on an app that draws dark (' + scheme + ')',
         !/246, 241, 231|247, 244, 236/.test(r.paint), r.paint.slice(0, 60));
      ck('  and the install button keeps off it (' + scheme + ')', r.install === false, r);
    }
    await p.close(); await ctx.close();
  }

  /* and when an app does say it draws in both, the splash follows the look instead */
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light' });
    const p = await ctx.newPage();
    await p.addInitScript(() => { window.DJ_LOOKS = true; });
    await p.goto(`http://localhost:${port}/ahead-of-it/?intro=1`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1200);
    const paint = await p.evaluate(() => { const e = document.getElementById('dsSplash');
      if (!e) return 'gone'; const cs = getComputedStyle(e);
      return cs.backgroundImage !== 'none' ? cs.backgroundImage : cs.backgroundColor; });
    ck('an app that says DJ_LOOKS gets the light splash', /247, 244, 236/.test(paint) || paint === 'gone', paint.slice(0, 60));
    await p.close(); await ctx.close();
  }

  /* 29 Nov, from the tester pack (#879): a test copy was exempt from Make it mine, so the
     testers could not test it at all and the steps had to come out of two apps. The exemption
     is still right by default; the tester page now turns it on deliberately with dj_mine=1.
     The last case is the one that matters most: a flag in a link must NOT be able to put a
     set-up offer on the crisis tool. */
  for (const [label, url, want] of [
        ['an ordinary visit has Make it mine', '/jarbyjar/', true],
        ['a plain test copy does not', '/jarbyjar/?dj_sandbox=1', false],
        ['a test copy the tester page asked for does', '/jarbyjar/?dj_sandbox=1&dj_mine=1', true],
        ['and the flag cannot unlock the crisis tool', '/Apps (installable site)/safety/?dj_sandbox=1&dj_mine=1', false]]) {
    const ctx = await b.newContext({ ...require('playwright').devices['iPhone 13'], serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.addInitScript(() => { try { localStorage.setItem('dj_tour_jarbyjar', 'done');
      localStorage.setItem('dj_tour_safety', 'done'); } catch (e) {} });
    await p.goto(`http://localhost:${port}${url}`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3000);
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(800);
    const has = await p.evaluate(() => { const sh = document.getElementById('djDockSheet');
      return !!sh && Array.from(sh.querySelectorAll('button')).some(x => /Make it mine/.test(x.innerText)); });
    ck(label, has === want, { url, has });
    await p.close(); await ctx.close();
  }
}

async function readable(b, port){
  console.log('\nEvery button on the start card can actually be read');
  /* 30 Nov. When the tour card went dark in #882 I changed the ink to a light colour with the
     rest of the card, but "🧪 Keep the examples to play with" kept background:#fff from before.
     White on white, unreadable, in every app that offers examples -- and I shipped it while
     testers were on the apps. The new screen walker found it by reading real pixels and a
     screenshot of Compass confirmed it; nothing in this suite did, because every check I had
     asked whether an element was THERE, not whether a person could see it.
     So this measures contrast, which is the thing that was actually wrong. */
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${port}/Apps (installable site)/compass/?intro=1`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2800);
  for (let i = 0; i < 30; i++) {
    if (await p.evaluate(() => !!document.getElementById('djTourKeep'))) break;
    const skip = await p.$('#djTourS'); if (skip) { await skip.click(); await p.waitForTimeout(500); continue; }
    const n = await p.$('#djTourN'); if (n) { await n.click(); await p.waitForTimeout(350); continue; }
    break;
  }
  const seen = await p.evaluate(() => {
    const lum = c => { const m = c.match(/[\d.]+/g).map(Number);
      const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
    const ratio = (a, c) => { const L1 = lum(a), L2 = lum(c);
      return +(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)).toFixed(2)); };
    const out = {};
    /* 1 Dec: WHICHEVER START CARD THIS BUILD SHOWS. v90 replaced the two-way "How do you want
       to start?" with one "You're ready / Let's go" button -- one fewer decision at a first
       open, which is the same instinct as the rest of that mode -- so djTourKeep and
       djTourFresh are simply not built there and both measurements came back null. The RULE is
       the contrast of the words on the start card, which came from Jerry's "yes make the blue
       darker" on 30 Nov, and it applies to whatever button is on it. */
    for (const id of ['djTourKeep', 'djTourFresh', 'djTourGo']) {
      const e = document.getElementById(id); if (!e) { out[id] = null; continue; }
      const cs = getComputedStyle(e), card = getComputedStyle(e.parentElement).backgroundColor;
      let bg = cs.backgroundColor;
      const m = bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
      /* a translucent fill sits on the card, so blend it before measuring */
      if (m && m[4] !== undefined && +m[4] < 1) { const a = +m[4], c2 = card.match(/[\d.]+/g).map(Number);
        bg = 'rgb(' + [0, 1, 2].map(i => Math.round(+m[i + 1] * a + c2[i] * (1 - a))).join(',') + ')'; }
      out[id] = { contrast: ratio(cs.color, bg), text: cs.color, behind: bg };
    }
    return out;
  });
  ck('the start card is reached',
     (!!seen.djTourKeep && !!seen.djTourFresh) || !!seen.djTourGo, seen);
  /* Both are 17px at weight 800, so they count as large text, where 3:1 is the bar. The bar
     here is 4.5 anyway -- the one for ordinary text -- because on 30 Nov Jerry said "yes make
     the blue darker" about the blue primary beside them, which measured 3.49 and passed the
     large-text bar without being comfortable. --dj-btn went to #1F6BA8 and the button now
     measures 5.63; Keep the examples measures 12.12. Holding the line at 4.5 means a future
     lightening of that blue comes back red here instead of squeaking through. */
  /* djTourGo joined the two on 1 Dec: it is v90's single "Let's go", the button that replaced
     the pair, and it carries the same darkened blue. Skipping it would have left the contrast
     Jerry asked for measured on nothing at all -- the group reported 1 check and called itself
     green, which is how a check quietly stops being one. */
  let measured = 0;
  for (const id of ['djTourKeep', 'djTourFresh', 'djTourGo'])
    if (seen[id]) { measured++;
      ck('  ' + id + ' can be read against what is behind it', seen[id].contrast >= 4.5, seen[id]); }
  ck('  and at least one button was actually measured', measured > 0, { measured, seen });
  await p.close(); await ctx.close();
}

async function sheets(b, port){
  console.log('\nEvery small note in the house own sheets can be read');
  /* 30 Nov, found by tools/walk/walk_deep.js and relayed through the Store Manager. The small
     grey notes under the rows of the ? sheet measured 1.94:1 on Family Money -- "asks twice
     before anything is erased", "now: not chosen yet", "a fresh test copy in a new tab" -- in
     BOTH looks, which was the clue. The house writes them as color:#55605B inline, right on its
     cream paper, so the colour on screen was coming from somewhere else.
     It was. Family Money's own stylesheet carries

         .sub, small { color: var(--soft) !important }

     for its own pages, and an !important rule is the one thing an inline style cannot beat. The
     house's sheets are built inside the app, so they inherited it, and that app's --soft is the
     DARK #A9BDCC sitting on cream paper.
     The lesson is the same one the readable group was written for: every other check in this
     suite asks whether a row is THERE. This one asks whether a person could read it, from the
     real pixels, on the app whose CSS is hostile -- which is the only app that would have
     caught it. */
  for (const scheme of ['dark', 'light']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme });
    const p = await ctx.newPage();
    await p.addInitScript(() => { try { localStorage.setItem('dj_tour_familydash', 'done'); } catch (e) {} });
    await p.goto(`http://localhost:${port}/familydash/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3200);
    await p.evaluate(() => { const t = document.getElementById('djDockToggle'); if (t) t.click(); });
    await p.waitForTimeout(1000);
    const r = await p.evaluate(() => {
      const lum = c => { const m = c.match(/[\d.]+/g).map(Number);
        const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
      const ratio = (a, c) => { const L1 = lum(a), L2 = lum(c);
        return +(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)).toFixed(2)); };
      /* the first solid thing behind the note is what a person actually sees it against */
      const solid = el => { let n = el;
        while (n && n !== document.documentElement) {
          const m = getComputedStyle(n).backgroundColor
            .match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
          if (m && (m[4] === undefined || +m[4] >= 0.95)) return 'rgb(' + m[1] + ',' + m[2] + ',' + m[3] + ')';
          n = n.parentElement; }
        return 'rgb(255,255,255)'; };
      const sh = document.getElementById('djDockSheet');
      if (!sh) return { open: false, notes: [] };
      const notes = [];
      sh.querySelectorAll('small, .sub').forEach(e => { const t = (e.innerText || '').trim(); if (!t) return;
        notes.push({ text: t.slice(0, 44), contrast: ratio(getComputedStyle(e).color, solid(e)) }); });
      return { open: true, notes };
    });
    ck('the ? sheet opens with the phone in ' + scheme, r.open && r.notes.length > 0, r);
    /* 4.5 is the bar for ordinary text, and these notes are ordinary text: small and not bold-
       enough to count as large. They measured 1.94 before the fix and 6.54 after it. */
    const worst = r.notes.reduce((w, n) => (!w || n.contrast < w.contrast) ? n : w, null);
    if (worst) ck('  the faintest of its ' + r.notes.length + ' notes can still be read in ' + scheme,
      worst.contrast >= 4.5, worst);
    await p.close(); await ctx.close();
  }
}

async function notices(b, port){
  console.log('\nThe message board: it reaches people, and it never traps them');
  /* 1 Dec, Jerry through the Store Manager: "do we have a mechanism to communicate out to the
     app? If someone's got an Advent app and we want to send them a Merry Christmas on Christmas
     Day, can we do that?" There was none; shop/notices.json is it.
     Three things went wrong building it, and each is a check here.
      · It never appeared at all. The first version asked "is the screen busy?" once, six
        seconds in -- while the set-up offer, which opens at 2.5s, was still up. It now fetches
        first and waits for a clear screen instead of giving up.
      · Then it appeared UNDER the Start menu, which opens later, and its close button could
        not be tapped. A card you can see and cannot dismiss is worse than no card -- the same
        fault Jerry hit on 29 November with a sheet. It now steps aside and comes back.
      · Then it lay on top of "Start my own month". It now adds its own height as bottom
        padding, so the page can always be scrolled clear of it.
     The dates are the PERSON'S, through djYMD(), so Christmas Day means their Christmas. */
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
  const N = x => Object.assign({ id: 'check-note', to: day(2), apps: ['*'],
    title: 'Merry Christmas', text: 'From all of us at Daraja Studio.' }, x || {});

  const run = async (app, notice, opts) => {
    opts = opts || {};
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    if (opts.offline) await p.route('**/shop/notices.json*', r => r.abort('failed'));
    else await p.route('**/shop/notices.json*', r => r.fulfill({ status: 200,
      contentType: 'application/json', body: JSON.stringify({ notices: notice ? [notice] : [] }) }));
    await p.addInitScript(a => { try { localStorage.setItem('dj_tour_' + a[0], 'done');
      localStorage.setItem('dj_setup_no_' + a[0], '1');
      if (a[1]) localStorage.setItem(a[1], '1'); } catch (e) {} }, [app, opts.dismissed || '']);
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 90)));
    await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
    /* 1 Dec. THE TRAP IS NOW SET WITH THE ? MENU, not the house's Start menu. v90 never opens
       the Start menu by itself, so "leave it up" left nothing up at all: the notice came, as it
       should with a clear screen, and the check went red for the house behaving correctly.
       What the rule actually says is that the notice waits while ANY of the house's own screens
       is on top -- noticeBusy() lists them, djDockSheet among them -- so it is tested with the
       one a person can always have open. It has to be opened BEFORE the notice is due, or the
       card is already up and nothing is being tested. */
    if (opts.menuStaysOpen) {
      await p.waitForTimeout(1800);
      await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
      await p.waitForTimeout(9000);
    } else {
      await p.waitForTimeout(10000);
      await p.evaluate(() => { const m = document.getElementById('djMenu'); if (m) m.remove();
        try { djHouseClose(); } catch (e) {} });
      await p.waitForTimeout(2600);
    }
    const got = await p.evaluate(() => {
      const e = document.getElementById('djNotice');
      if (!e) return { card: false };
      const btn = e.querySelector('button'), r = btn.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const link = e.querySelector('a');
      return { card: true, text: e.innerText.replace(/\s+/g, ' ').trim().slice(0, 60),
        closeReachable: !!top && (top === btn || btn.contains(top)),
        script: !!e.querySelector('script'), href: link ? link.href : null,
        padded: (parseFloat(getComputedStyle(document.body).paddingBottom) || 0) > 40 };
    });
    got.errs = errs; got.ctx = ctx; return got;
  };

  let r = await run('jarbyjar', N());
  ck('a notice in date arrives', r.card === true, r);
  ck('  its close button can actually be tapped', r.closeReachable === true, r);
  ck('  and it makes room for itself instead of lying on the app', r.padded === true, r);
  await r.ctx.close();

  /* THE ONE THAT MATTERS, and the reason the three above are not enough. With the Start menu
     left open the card must not be on screen at all -- because when it WAS drawn under the
     menu, its close button could not be tapped and there was no way off it. Removing the
     step-aside makes exactly this check go red; the three above stay green, because by then
     the menu has been closed and nothing is covering anything. */
  r = await run('jarbyjar', N(), { menuStaysOpen: true });
  ck('while the Start menu is open it waits, rather than appearing under it', r.card === false, r);
  await r.ctx.close();

  r = await run('jarbyjar', N({ from: day(-9), to: day(-1) }));
  ck('one whose day has passed stays away', r.card === false, r); await r.ctx.close();

  r = await run('jarbyjar', N({ to: undefined }));
  ck('one with no end date is ignored, so nothing sticks for ever', r.card === false, r); await r.ctx.close();

  r = await run('jarbyjar', N(), { dismissed: 'dj_notice_check-note' });
  ck('one already dismissed never comes back', r.card === false, r); await r.ctx.close();

  r = await run('jarbyjar', N(), { offline: true });
  ck('offline it says nothing, and throws nothing', r.card === false && r.errs.length === 0, r); await r.ctx.close();

  r = await run('jarbyjar', N({ text: '<img src=x onerror=alert(1)><' + 'script>alert(2)</' + 'script>' }));
  ck('html in a notice is shown as words, never run', r.card === true && r.script === false, r); await r.ctx.close();

  r = await run('jarbyjar', N({ link: 'javascript:alert(1)' }));
  ck('a link that is not https is dropped', r.card === true && r.href === null, r); await r.ctx.close();

  r = await run('safety', N());
  ck('and it is never shown in the crisis tool', r.card === false, r); await r.ctx.close();
}

async function install_help(b, port){
  console.log('\nPutting the app on the Home Screen, from wherever they opened it');
  /* 1 Dec. Jerry watched a first-time person open Advent Together from a test email and called
     it "the biggest problem I have in the whole App Store":
       "no one's going to know how to load the app on their phone and create an icon ... on
        hers, it says hit the share button, but there's no share button on her screen ...
        there's going to be a lot of old people and a lot of people that aren't familiar."
     There was no Share button because she was not in Safari. A link opened from Gmail or
     Facebook runs inside THAT app's browser, where iOS offers no Add to Home Screen at all.
     The house was showing Safari's steps to someone who could not follow them.
     Two faults, both checked here:
      · the steps assumed iOS meant Safari. It now asks which BROWSER first, and in a web view
        says so plainly and gives one way out.
      · every Home Screen card sat at z-index 2147481003 while the Start menu sits at
        2147482950, so asking for the card from the ? menu drew it UNDERNEATH -- measured
        invisible and untappable. A person asked for help and got a blank screen. */
  const UA = {
    safari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
    gmail:  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) GSA/320.0 Mobile/15E148 Safari/604.1',
    facebook:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/450.0]',
    androidFb:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 [FBAN/EMA;FBAV/450.0]',
    unknown:'Mozilla/5.0 (Linux; U; SomePhone 9) AppleWebKit/537.36 Mobile Safari/537.36',
  };
  /* jarbyjar, NOT advent: Advent carries its own inlined copy of an older homeScreenGuide, so
     testing there would measure that copy and say nothing about the house. That copy is why
     the fault reached Jerry at all, and its own chat has been told. */
  const ask = async (ua, app, deep) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: ua, serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.addInitScript(a => { try { localStorage.setItem('dj_tour_' + a, 'done');
      localStorage.setItem('dj_setup_no_' + a, '1'); localStorage.setItem('dj_a2hs_daraja', '1'); } catch (e) {} }, app);
    await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(6000);
    /* the way a person reaches it: the ? menu, then the Home Screen row */
    await p.evaluate(() => { const t = document.getElementById('djDockToggle'); if (t) t.click(); });
    await p.waitForTimeout(1200);
    await p.evaluate(() => { const sh = document.getElementById('djDockSheet'); if (!sh) return;
      /* 1 Dec: v90's simplified sheet renamed this row to "Put Daraja on your phone". */
      const row = [...sh.querySelectorAll('button')].find(x => /Home Screen|on your phone/i.test(x.innerText)); if (row) row.click(); });
    await p.waitForTimeout(1600);
    /* 2 Dec: ON AN APP THE STEPS ARE ONE TAP FURTHER IN. The row opens an offer -- "Keep this
       on your phone ... You only do this once" -- with "📲 Show me how" on it, and the drawn
       Share steps are behind that. On home/ the row went straight to the steps, which is why
       the Safari check used to stand there; home/ now forwards to the closed store. A person
       taps Show me how, so the check does too. The web-view cards (Gmail, Facebook, Android)
       say their piece on the offer itself, so this only follows the button when it is there. */
    if (deep) {
      await p.evaluate(() => { const e = document.getElementById('djA2HS'); if (!e) return;
        const go = [...e.querySelectorAll('button')].find(x => /show me how/i.test(x.innerText));
        if (go) go.click(); });
      await p.waitForTimeout(1600);
    }
    const r = await p.evaluate(() => {
      const e = document.getElementById('djA2HS') || document.getElementById('djInstall');
      if (!e) return { card: false };
      const a = e.querySelector('a[href]'), box = e.getBoundingClientRect();
      const mid = document.elementFromPoint(box.left + box.width / 2, box.top + 30);
      /* `text` is a short slice so a failure prints something readable; `all` is the whole
         card, because the step wording ("the bottom middle of the screen") sits well past
         170 characters and a check that reads only the slice reports it missing. */
      return { card: true, all: e.innerText.replace(/\s+/g, ' ').trim(),
        text: e.innerText.replace(/\s+/g, ' ').trim().slice(0, 170),
        escape: a ? a.getAttribute('href') : null,
        drawnShareIcon: !!e.querySelector('svg'),
        onTop: !!mid && e.contains(mid),
        allTappable: [...e.querySelectorAll('button,a')].every(x => x.getBoundingClientRect().height >= 44) };
    });
    r.ctx = ctx; return r;
  };

  let r = await ask(UA.gmail, 'jarbyjar');
  ck('opened from an email, it does not tell them to tap Share', r.card === true && !/Share button/i.test(r.text), r);
  ck('  it says to open it in Safari instead', /open this in Safari/i.test(r.text || ''), r);
  ck('  and gives a way out of the web view', /^x-safari-http/.test(r.escape || ''), r);
  ck('  nothing is covering it', r.onTop === true, r);
  ck('  and every button on it is big enough to tap', r.allTappable === true, r);
  await r.ctx.close();

  r = await ask(UA.facebook, 'jarbyjar');
  ck('opened from Facebook, the same', /open this in Safari/i.test(r.text || ''), r); await r.ctx.close();

  r = await ask(UA.androidFb, 'jarbyjar');
  ck('on Android inside another app, it says Chrome', /open this in Chrome/i.test(r.text || ''), r);
  ck('  with an intent link that leaves the web view', /^intent:\/\//.test(r.escape || ''), r); await r.ctx.close();

  r = await ask(UA.unknown, 'jarbyjar');
  ck('a phone we cannot name is asked, not guessed at', /Which phone do you have/i.test(r.text || ''), r);
  await r.ctx.close();

  /* 2 Dec: on jarbyjar, not home. The store was closed on the evening of 1 December and
     shop/index.html is now one "Opening soon" page that does not load the house at all; home/
     forwards to it, so loading home/ here lands on a page with no ? menu and no card to find.
     Measured: /home/ redirects to /shop/, window.djBack undefined. Nothing about the Safari
     steps changed -- the check was simply standing on the one page that stopped having them.
     An app is where a person meets these steps anyway, and it is where the four checks above
     already stand. */
  r = await ask(UA.safari, 'jarbyjar', true);
  ck('in Safari it shows the steps, not the web-view card', r.card === true && !/open this in Safari/i.test(r.text), r);
  ck('  the Share button is DRAWN, not just named', r.drawnShareIcon === true, r);
  ck('  and it says where on the screen to look', /bottom middle|at the top/i.test(r.all || ''), r);
  ck('  nothing is covering it', r.onTop === true, r);
  await r.ctx.close();
}

async function firstrun(b, port){
  console.log('\nA newcomer gets exactly one explanation, and never the seven-card tour');
  /* 1 Dec, about 11:30pm. Jerry opened One Thing cold: "when I get here, I don't know what I'm
     doing ... can't just throw me on a page and think I'm gonna be able to operate it ... this
     kind of starts flat." 21 apps opened on the house tour sheet -- a dimmed page behind
     "1 OF 7", a row of dots, "skip the tour" -- which his wife found too busy on Advent.

     TWO CHATS ANSWERED THIS THE SAME NIGHT, DIFFERENTLY. The house built a one-screen welcome
     from each app's own first tour card; the store built a simple mode where nothing opens by
     itself and gave the launch apps their own opening words on the page (#1021). Both answer
     him. BOTH AT ONCE would be two welcomes on one first visit, which is the pile-up fixed
     twice already tonight.

     So this check stopped asking for the house's own card -- that was testing a mechanism, and
     the mechanism is now stood down in favour of the one that shipped to 52 apps. It asks for
     what he actually wanted instead: open an app cold and there is ONE thing explaining it,
     it is not the busy tour sheet, and there are not two of them. That question survives
     either chat changing its mind. */
  const look = async app => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(6000);
    const r = await p.evaluate(() => {
      const up = id => { const e = document.getElementById(id); if (!e) return false;
        const c = getComputedStyle(e), b = e.getBoundingClientRect();
        return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0 && b.height > 40; };
      return {
        tourSheet: up('djTour'), houseWelcome: up('djWelcome'),
        greeting: up('djHello'),
        /* Whether the words are GOOD is Jerry's call, not a regex's. The first version of this
           listed phrases like "start here" and failed Advent and Who's Coming for explaining
           themselves in words I had not thought of -- testing my guess, not the app. What can
           be asked mechanically is that a newcomer is not dropped onto a bare screen: there is
           a real amount to read before they touch anything. */
        readable: (document.body.innerText || '').replace(/\s+/g, ' ').trim().length,
        firstWords: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 90),
      };
    });
    await p.close(); await ctx.close(); return r;
  };
  /* the four the store opens with, plus one that is not in the launch set */
  for (const app of ['ourtable', 'thekey', 'advent', 'whoscoming', 'jarbyjar']) {
    const r = await look(app);
    const explained = r.readable > 120 || r.houseWelcome;
    ck(app + ': a newcomer is not dropped onto a bare screen', explained === true,
       { chars: r.readable, starts: r.firstWords });
    ck('  not by the seven-card tour sheet', r.tourSheet === false, r);
    ck('  and never two welcome cards at once', !(r.tourSheet && r.houseWelcome), r);
    ck('  with no cheery greeting over the top', r.greeting === false, r);
  }
}

async function reach(b, port){
  console.log('\nEvery sheet can still be closed at every text size');
  /* 29 Nov, found by the My Scores chat. Jerry, on his iPhone: "I chose the option on the
     bottom I think it was show me. It went to that screen and there is no way to get off of
     it." applyTextSize() puts zoom on the body, so a height in vh -- the REAL viewport --
     renders zoom times too tall inside it. The sheets are pinned to the bottom, so what goes
     off is the TOP, where the close button is: measured at y -38 at "larger" and y -129 at
     "largest" on a 390x664 phone. An iPhone has no Back button, so the only way out was to
     close the app. THIS IS THE CHECK THAT WOULD HAVE CAUGHT IT: open each sheet at each text
     size and ask whether its top is still on the screen. */
  for (const size of ['1', '1.15', '1.3']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 664 } });
    const p = await ctx.newPage();
    await p.addInitScript(sz => { try { localStorage.setItem('dj_textsize', sz);
      localStorage.setItem('dj_tour_jarbyjar', 'done'); } catch (e) {} }, size);
    await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3000);
    const topOf = async id => p.evaluate(i => { const sh = document.getElementById(i);
      if (!sh || !sh.firstElementChild) return null;
      return Math.round(sh.firstElementChild.getBoundingClientRect().top); }, id);

    await p.evaluate(() => { try { if (window.djShowMe) window.djShowMe(); } catch (e) {} });
    await p.waitForTimeout(900);
    const show = await topOf('djShowSheet');
    ck('Show me can be closed at text size ' + size, show !== null && show >= -2, show);
    await p.evaluate(() => { try { djHouseClose(); } catch (e) {} });
    await p.waitForTimeout(400);

    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(700);
    const menu = await topOf('djDockSheet');
    ck('  and the ❓ menu too, at ' + size, menu !== null && menu >= -2, menu);
    await p.evaluate(() => { try { djHouseClose(); } catch (e) {} });
    await p.waitForTimeout(400);

    /* The welcome tour is a DIFFERENT mechanism and was measured rather than assumed: it sits on
       <html>, outside the body zoom, and carries its own zoom instead. Its card was already fine
       at every size (top 276, 191, 103 on this phone), so nothing was changed for it. This is a
       guard against it drifting into the same fault, not a bug that was caught. */
    await p.goto(`http://localhost:${port}/ahead-of-it/?intro=1`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2800);
    const tour = await p.evaluate(() => { const t = document.getElementById('djTour');
      if (!t) return null; const n = t.querySelector('#djTourN'); if (!n) return null;
      const card = Array.from(t.children).find(c => c.contains(n)); if (!card) return null;
      return Math.round(card.getBoundingClientRect().top); });
    ck('  and the welcome tour keeps its top, at ' + size, tour !== null && tour >= -2, tour);

    /* 30 Nov. Jerry, of the ❓ menu opened in My Scores: "I would put an x on the top of the
       screen for help. There is a close button but you ... Can't see it, it's Barried below."
       At his text size the menu is about two and a half screens long -- measured here at 935px
       of scroll at 1.3 -- and Close was the last thing in it. The X is STICKY rather than merely
       first in the list: first would scroll away with everything else, which is the same fault
       one step along, so the check scrolls the menu to the bottom before looking. */
    await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3000);
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(800);
    const seeX = () => p.evaluate(() => { const sh = document.getElementById('djDockSheet');
      if (!sh) return null;
      const x = Array.from(sh.querySelectorAll('button')).find(bt => (bt.getAttribute('aria-label') || '') === 'Close');
      if (!x) return null; const r = x.getBoundingClientRect();
      return { top: Math.round(r.top), on: r.top >= 0 && r.bottom <= innerHeight }; });
    const xBefore = await seeX();
    ck('  the ❓ menu has an ✕ at the top, at ' + size, !!xBefore && xBefore.on, xBefore);
    await p.evaluate(() => { const sh = document.getElementById('djDockSheet');
      if (sh && sh.firstElementChild) sh.firstElementChild.scrollTop = 99999; });
    await p.waitForTimeout(400);
    const xAfter = await seeX();
    ck('  and it is still there at the bottom of it, at ' + size, !!xAfter && xAfter.on, xAfter);
    await p.close(); await ctx.close();
  }
}

async function same(){
  console.log('\nThe block itself');
  const crypto = require('crypto');
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
    const f = path.join(d, e.name);
    if (e.isDirectory()) return e.name === '.git' || e.name === 'node_modules' ? [] : walk(f);
    return e.name === 'index.html' ? [f] : [];
  });
  const all = walk(ROOT).filter(f => /dj-house-v\d+/.test(fs.readFileSync(f, 'utf8')));
  /* A copy deliberately held on an older block is not drift. tools/house/pinned.json names each
     one, who owns it and why; without that list the two Business Manager test copies pinned at v72
     on 21 November turned this whole group red, which reads exactly like a broken sweep. The pins
     are PRINTED, not just skipped — a pin nobody remembers is how a copy quietly becomes the oldest
     code in the house. */
  const pins = JSON.parse(fs.readFileSync(path.join(__dirname, 'pinned.json'), 'utf8')).pinned || [];
  const pinnedPath = f => pins.find(p => path.relative(ROOT, f).startsWith(p.path + path.sep));
  const files = all.filter(f => !pinnedPath(f));
  const held = all.filter(pinnedPath);
  if (held.length) {
    console.log(`  (${held.length} ${held.length > 1 ? 'copies' : 'copy'} deliberately pinned, skipped below)`);
    for (const f of held) { const p = pinnedPath(f);
      console.log(`     ${path.relative(ROOT, f)} — ${p.version} since ${p.since}, ${p.chat}: ${p.reason}`); }
  }
  const stalePin = pins.filter(p => !fs.existsSync(path.join(ROOT, p.path)));
  ck('every pin in pinned.json still names a real folder', stalePin.length === 0, stalePin.map(p => p.path));
  const seen = {};
  for (const f of files) {
    const s = fs.readFileSync(f, 'utf8');
    const i = s.indexOf('<script id="dj-house-v'), j = s.indexOf('</script>', i);
    /* An app that loads the block from house/house-vNN.js (moved out of the pages, Nov 2026) is
       compared by that file's text, so it counts as the same block as an inline copy. */
    let body = s.slice(i, j);
    const ext = body.match(/^<script[^>]*?\ssrc="([^"]+)"[^>]*>/);
    if (ext) {
      const hp = path.resolve(path.dirname(f), ext[1]);
      if (!fs.existsSync(hp)) { ck(`${path.relative(ROOT, f)} points at a house file that is there`, false, ext[1]); continue; }
      body = '<script id="dj-house-v' + body.match(/dj-house-v(\d+)/)[1] + '">' + fs.readFileSync(hp, 'utf8');
    }
    (seen[crypto.createHash('sha1').update(body).digest('hex').slice(0, 10)] ||= []).push(path.relative(ROOT, f));
  }
  const groups = Object.values(seen).sort((a, b) => b.length - a.length);
  ck(`${files.length} apps carry the house block`, files.length >= 50, files.length);
  /* Four copies differ on purpose; any more is drift somebody should know about. */
  const odd = groups.slice(1).flat();
  ck('at most four apps differ from the rest, each for a reason its own chat owns',
     odd.length <= 4, odd);
  const vers = new Set(files.map(f => (fs.readFileSync(f, 'utf8').match(/dj-house-v(\d+)/) || [])[1]));
  ck('every app is on the same house version', vers.size === 1, [...vers]);
  /* env(safe-area-inset-*) reads 0 without this, so the dock, the greeting and the Home Screen
     card all sit under the notch or the home bar on the phones that have them. Five apps were
     missing it on 21 November, the store and the front door among them. A console warning would
     only reach somebody already looking; this reaches whoever runs the checks. */
  const noCover = files.filter(f => {
    const m = fs.readFileSync(f, 'utf8').match(/<meta[^>]*name=["']viewport["'][^>]*>/i);
    return !m || !/viewport-fit=cover/.test(m[0]);
  }).map(f => path.relative(ROOT, f));
  ck('every app asks for the whole screen (viewport-fit=cover)', noCover.length === 0, noCover);
  /* 22 Nov: a browser reads the charset out of the first 1024 bytes and nothing further. The house
     block is about 300 KB and sits at the top of the head, so every app was declaring its encoding
     long past the point anything looks. GitHub Pages sends charset=utf-8 in the header and hides it
     there; any other copy is left to the browser's guess. The beta check found it by serving the
     same bytes twice and reading them two different ways — the released app fine, the beta full of
     mojibake. It is a flake only in the sense that a guess is sometimes right. */
  const lateCharset = files.filter(f => {
    const b = fs.readFileSync(f); const i = b.indexOf(Buffer.from('charset'));
    return i < 0 || i > 1024;
  }).map(f => path.relative(ROOT, f));
  ck('every app declares its charset in the first 1024 bytes', lateCharset.length === 0, lateCharset);
}

/* 24 Nov 2026. An app can ask the door to LOOK SOMETHING UP rather than answer from what
   the model already knows, by passing web:true. Three things have to be true for that to work,
   and two of them fail silently:
     - the flag has to survive the trip to the door. It is one word in the payload and nothing
       on screen changes if it is dropped, so the only way to know is to read what was posted.
     - the ON-DEVICE model has to be skipped. It is tried first because it is free and instant,
       but it is offline — if it answers, the ask is served from memory and the lookup never
       happens, and the answer looks completely normal.
     - the sources have to come back up to the app. Anthropic's terms for the search tool
       require an answer shown as it came back to be shown with its sources.
   The door itself ships with searching OFF until Jerry has set what a search may cost, so all
   of this is the plumbing being ready, not the lookup being live. tools/ai-door/test.mjs covers
   the door's own half. */
async function door(b, port){
  console.log('\nAsking the door to look something up — the flag, the offline skip, the sources');
  const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  await ctx.route('**/control/ai.json*', r => r.fulfill({ contentType: 'application/json',
    body: JSON.stringify({ endpoint: 'https://door.test/ask' }) }));
  let sent = null, reply = { text: 'A retirement account.' };
  await ctx.route('https://door.test/ask', r => {
    try { sent = JSON.parse(r.request().postData() || '{}'); } catch (e) { sent = 'unparseable'; }
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify(reply) });
  });
  const p = await open(ctx, port, 'jarbyjar');

  /* stand in for the on-device model, so "was it skipped" is a real measurement and not just
     the absence of a browser that has one. It answers instantly and says so. */
  await p.evaluate(() => {
    window.LanguageModel = {
      availability: async () => 'available',
      create: async () => ({ prompt: async () => 'ANSWERED ON THE DEVICE' }),
    };
  });

  const ask = async (o) => {
    sent = null;
    await p.evaluate(x => { window.djAI.ask(x); }, o);
    await p.waitForTimeout(600);
    await p.evaluate(() => { const g = document.getElementById('djAIGo'); if (g) g.click(); });
    await p.waitForTimeout(1200);
    return await p.evaluate(() => {
      const s = document.getElementById('djAISheet');
      return s ? s.innerText.replace(/\s+/g, ' ') : null;
    });
  };

  /* an ordinary ask: the device answers it and the door is never troubled */
  await ask({ title: 'Ask', prompt: 'What is a Roth IRA?' });
  ck('an ordinary ask is still served by the phone itself, free', sent === null, sent);

  /* the same ask, wanting the web */
  let t = await ask({ title: 'Ask', prompt: 'What is a Roth IRA?', web: true });
  ck('an ask that wants the web does NOT stop at the offline model', sent !== null,
     'the door was never reached: ' + JSON.stringify(t));
  ck('and it does not show the device answer', !/ON THE DEVICE/.test(t || ''), t);
  ck('web:true reaches the door', !!sent && sent.web === true, sent && sent.web);
  ck('the question still reaches it too', !!sent && /Roth IRA/.test(sent.prompt || ''), sent && sent.prompt);

  /* and an ask that did not want the web says so, rather than leaving the field out */
  await p.evaluate(() => { delete window.LanguageModel; });
  await ask({ title: 'Ask', prompt: 'Add these up' });
  ck('an ask that did not want the web sends web:false, not nothing',
     !!sent && sent.web === false, sent && JSON.stringify(sent.web));

  /* the sources */
  reply = { text: 'A retirement account.', web: true,
            sources: [{ url: 'https://irs.gov/roth', title: 'Roth IRAs | IRS' }] };
  await ask({ title: 'Ask', prompt: 'What is a Roth IRA?', web: true });
  const src = await p.evaluate(() => (window.djAI.sources && window.djAI.sources()) || null);
  ck('the app can read where the answer came from',
     Array.isArray(src) && src.length === 1 && src[0].url === 'https://irs.gov/roth', JSON.stringify(src));

  reply = { text: 'From memory.' };
  await ask({ title: 'Ask', prompt: 'Add these up' });
  const none = await p.evaluate(() => (window.djAI.sources && window.djAI.sources()) || null);
  ck('an answer that was not looked up carries no stale sources', none === null, JSON.stringify(none));
  await ctx.close();
}

/* 24 Nov 2026. Jerry, through the code-review chat: "fix the AI door so strangers can't
   use it." The door's only gate was the Origin header, which any script can set, so every
   ask now carries a Cloudflare Turnstile token proving it came from a real browser on
   Jerry's own site.

   What is measured here is the client half, and three of these fail silently:
     - while there is no site key, NOTHING must change. The apps learn to send tokens
       before Jerry sets the Worker's secret, and if this half misbehaved in between,
       every app would break for the days it takes him to do his part.
     - the token has to actually reach the door. One word in the payload.
     - EVERY ask needs a FRESH one. A Turnstile token is single use and expires in five
       minutes, so reusing one means the second ask of any session is refused — and it
       would be refused as "this did not come from a Daraja app", which reads like a bug
       in the door rather than in the client.
     - a Turnstile that fails must not kill the ask. It goes without a token and the door
       decides; before the door enforces, that is simply how it works today.

   Turnstile itself is never contacted: window.turnstile is replaced with a counting
   stand-in, which is the only way to measure the reset and the per-ask freshness.
   tools/ai-door/test.mjs covers the door's half. */
async function guard(b, port){
  console.log('\nProof that an ask came from a Daraja app — the client half');
  const mk = async (sitekey) => {
    const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
    const cfg = { endpoint: 'https://door.test/ask' };
    if (sitekey) cfg.turnstile_sitekey = sitekey;
    await ctx.route('**/control/ai.json*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(cfg) }));
    const sent = [];
    await ctx.route('https://door.test/ask', r => {
      try { sent.push(JSON.parse(r.request().postData() || '{}')); } catch (e) { sent.push('unparseable'); }
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ text: 'ok' }) });
    });
    let script = 0;
    await ctx.route('https://challenges.cloudflare.com/**', r => { script++; return r.fulfill({ body: '' }); });
    const p = await open(ctx, port, 'jarbyjar');
    await p.evaluate(() => {
      window.__ts = { renders: 0, resets: 0, execs: 0, n: 0, cb: null, el: null };
      window.turnstile = {
        render: (el, o) => { window.__ts.renders++; window.__ts.cb = o.callback; window.__ts.el = el;
                             window.__ts.opts = { sitekey: o.sitekey, execution: o.execution }; return 'wid-1'; },
        reset: () => { window.__ts.resets++; },
        execute: () => { window.__ts.execs++;
          setTimeout(() => window.__ts.cb('tok-' + (++window.__ts.n)), 10); },
      };
    });
    const ask = async () => {
      await p.evaluate(() => { window.djAI.ask({ title: 'Ask', prompt: 'hello' }); });
      await p.waitForTimeout(600);
      await p.evaluate(() => { const g = document.getElementById('djAIGo'); if (g) g.click(); });
      await p.waitForTimeout(1400);
    };
    return { ctx, p, sent, ask, script: () => script };
  };

  /* no site key: the whole thing must be inert */
  {
    const t = await mk(null);
    await t.ask();
    ck('with no site key the ask still goes through', t.sent.length === 1, JSON.stringify(t.sent));
    ck('  and carries no token', t.sent[0] && !t.sent[0].token, t.sent[0] && t.sent[0].token);
    ck('  and Turnstile is never even asked to run',
       (await t.p.evaluate(() => window.__ts.renders + window.__ts.execs)) === 0,
       await t.p.evaluate(() => JSON.stringify(window.__ts)));
    await t.ctx.close();
  }

  /* with a site key: proof on every ask, and a different one each time */
  {
    const t = await mk('0x4AAAAAAATEST');
    await t.ask();
    ck('with a site key the token reaches the door', !!(t.sent[0] && t.sent[0].token), t.sent[0] && JSON.stringify(t.sent[0].token));
    ck('  it is the token Turnstile gave, not something made up', t.sent[0].token === 'tok-1', String(t.sent[0].token));
    const o = await t.p.evaluate(() => window.__ts.opts);
    ck('  the widget is built with the site key from control/ai.json', o && o.sitekey === '0x4AAAAAAATEST', JSON.stringify(o));
    ck('  and held back until the ask, rather than running on page load', o && o.execution === 'execute', JSON.stringify(o));
    ck('  the question still gets through too', t.sent[0].prompt && /hello/.test(t.sent[0].prompt), t.sent[0].prompt);

    /* the one that fails silently: a reused token is refused as if the door were broken */
    await t.ask();
    ck('the second ask gets a FRESH token, not the first one again',
       t.sent.length === 2 && t.sent[1].token === 'tok-2', JSON.stringify(t.sent.map(x => x.token)));
    const st = await t.p.evaluate(() => window.__ts);
    ck('  which it gets by resetting the widget, not by building a second one',
       st.renders === 1 && st.resets === 1, JSON.stringify(st));
    ck('  and it ran the check once per ask', st.execs === 2, String(st.execs));

    /* nothing a person can see or tap */
    const vis = await t.p.evaluate(() => {
      const el = document.getElementById('djTurnstile');
      if (!el) return 'missing';
      const r = el.getBoundingClientRect();
      return { onScreen: r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight, w: Math.round(r.width), h: Math.round(r.height) };
    });
    ck('nothing of it is on screen', vis !== 'missing' && vis.onScreen === false, JSON.stringify(vis));
    await t.ctx.close();
  }

  /* Turnstile broken: the ask must still go */
  {
    const t = await mk('0x4AAAAAAATEST');
    await t.p.evaluate(() => { window.turnstile.execute = () => { throw new Error('refused'); }; });
    await t.ask();
    ck('a Turnstile that throws does not kill the ask', t.sent.length === 1, JSON.stringify(t.sent));
    ck('  it just goes without a token, and the door decides', !t.sent[0].token, String(t.sent[0].token));
    await t.ctx.close();
  }
  /* A Turnstile that accepts the job and then says nothing. This is the one that would
     hang an app forever, so the 15-second giving-up is measured rather than asserted:
     the ask must still be waiting a second and a half in, and must have gone on its own
     by twenty seconds. Both halves matter — an ask that went straight through would mean
     the token was never really waited for, and one that never goes means a dead app. */
  {
    const t = await mk('0x4AAAAAAATEST');
    await t.p.evaluate(() => { window.turnstile.execute = () => { window.__ts.execs++; }; });
    await t.p.evaluate(() => { window.djAI.ask({ title: 'Ask', prompt: 'hello' }); });
    await t.p.waitForTimeout(600);
    await t.p.evaluate(() => { const g = document.getElementById('djAIGo'); if (g) g.click(); });
    await t.p.waitForTimeout(1500);
    ck('an ask really waits for the token rather than racing past it', t.sent.length === 0, JSON.stringify(t.sent));
    await t.p.waitForTimeout(18500);
    ck('a Turnstile that never answers gives up, and the ask goes anyway', t.sent.length === 1, JSON.stringify(t.sent));
    ck('  without a token, so the door decides', t.sent.length === 1 && !t.sent[0].token, JSON.stringify(t.sent[0] && t.sent[0].token));
    await t.ctx.close();
  }
}

/* 28 Nov 2026. Jerry: "the AI logic or option in the other apps that need a way to walk
   the user through the steps needed. Anything that AI can do it should." Family Money's
   guided chat moved into the house so every app can declare jobs and get the same one.

   These drive a job declared here rather than any real app's, so the engine is what is
   being graded and a change to Family Money cannot quietly break or fix them.

   Four of these cover things that fail silently:
     - a step whose goal is already met must be TICKED AND SKIPPED, not asked again. An
       engine that re-asks looks like it is working.
     - a step above the family's level must vanish without a word.
     - a step left for later must come back at the end with a way in. "Later" that means
       never is the whole reason the skipped list exists.
     - a job that can never finish must not spin. A done() that is never true and a loop()
       that always returns null is an infinite walk, and on a phone it is a frozen screen
       with nothing on it to say why. */
async function guide(b, port){
  console.log('\nThe guided chat \u2014 one engine, every app');
  const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  const p = await open(ctx, port, 'jarbyjar');

  /* a job of our own, with every shape of step the engine claims to handle */
  const setup = async (over = {}) => p.evaluate((o) => {
    window.__g = { state:{}, saves:0, draws:0, redone:[], level:1, items:['milk','bread'], met:false, spin:false };
    const G = window.__g;
    window.__host = document.getElementById('gdHost') || (() => {
      const d = document.createElement('div'); d.id = 'gdHost'; document.body.appendChild(d); return d;
    })();
    djGuide.define({
      badge: '\u2728 Test app',
      jobs: {
        j1: { t: 'The job', steps: [
          { t: 'Already done', later:'a', done: () => true, sum: () => 'nothing to do' },
          { t: 'Too advanced', lv: 9, done: () => false },
          { t: 'One at a time', loop: () => G.items.length
              ? { say: 'What about <b>' + G.items[0] + '</b>?',
                  card: '<div class="gdCard"><input inputmode="decimal" id="num"><button onclick="window.__g.items.shift();djGuide.say(\'set\',\'k:\'+Date.now());djGuide.state().cur=\'\';window.__redraw()">Save</button></div>',
                  html: '<button onclick="window.__g.items.shift();djGuide.say(\'skip\',\'k:x\');window.__redraw()">Skip it</button>' }
              : null,
            sum: () => 'all of them' },
          { t: 'Left for later', later: 'wait', done: () => G.met,
            say: 'Shall we do the slow one?', ans: () => [['djGuide.next()', 'Not now']] },
          { t: 'The spinner', done: () => !G.spin ? true : false, loop: () => null },
        ] },
        j2: { t: 'Another job', steps: [ { t: 'Only step', say: 'Hello from j2', ans: () => [['djGuide.end()', 'Finish']] } ] },
      },
      state: () => G.state,
      save: () => { G.saves++; },
      render: () => { G.draws++; window.__redraw(); },
      level: () => G.level,
      redo: (k) => { G.redone.push(k); },
      pill: () => 'test',
    });
    window.__redraw = () => { window.__host.innerHTML = djGuide.html(); };
    Object.assign(G, o);
  }, over);

  const text = () => p.evaluate(() => (document.querySelector('.gdc .gdcIn') || {}).innerText || '');
  const chips = () => p.evaluate(() => Array.from(document.querySelectorAll('.gdc .gdcChips button')).map(b => b.textContent.trim()));
  const tap = (label) => p.evaluate((l) => {
    const b = Array.from(document.querySelectorAll('.gdc .gdcChips button, .gdc .gdCard button')).find(x => x.textContent.trim().includes(l));
    if (b) b.click(); return !!b;
  }, label);

  await setup();
  await p.evaluate(() => { djGuide.start('j1'); window.__redraw(); });
  await p.waitForTimeout(300);

  let t = await text();
  ck('a step whose goal is already met is ticked, not asked', /\u2713 Already done/.test(t), t.slice(0, 160));
  ck('  and its summary is shown with the tick', /nothing to do/.test(t), t.slice(0, 160));
  ck('a step above the level vanishes without a word', !/Too advanced/.test(t), t.slice(0, 200));
  ck('the loop asks about the first item', /What about milk/.test(t), t.slice(0, 200));

  ck('there is no Back button before any answer', !(await chips()).some(c => /Back/.test(c)), JSON.stringify(await chips()));

  await tap('Skip it'); await p.waitForTimeout(250);
  t = await text();
  ck('answering moves to the next item', /What about bread/.test(t), t.slice(-200));
  ck('the answer is in the transcript', /skip/.test(t), t.slice(-200));
  ck('and Back appears once there is something to undo', (await chips()).some(c => /Back/.test(c)), JSON.stringify(await chips()));

  await tap('Back'); await p.waitForTimeout(250);
  ck('Back hands the key to the app, which owns the undoing',
     (await p.evaluate(() => window.__g.redone.length)) === 1, await p.evaluate(() => JSON.stringify(window.__g.redone)));
  t = await text();
  ck('  and the answer is taken back out of the transcript', !/skip/.test(t), t.slice(-200));

  /* run the loop dry */
  await p.evaluate(() => { window.__g.items = []; window.__redraw(); });
  await p.waitForTimeout(250);
  t = await text();
  ck('a loop with nothing left ticks its step and moves on', /\u2713 One at a time/.test(t), t.slice(-250));
  ck('  and the next step is asked', /slow one/.test(t), t.slice(-250));

  await tap('Not now'); await p.waitForTimeout(300);
  t = await text();
  ck('the job finishes', /\u2713 The job \u2014 done\.|\u2713 The job/.test(t), t.slice(-250));
  ck('what was left for later comes back at the end', /Left for later/.test(t), t.slice(-250));
  ck('  with a way back into it', (await chips()).some(c => /\u21a9/.test(c)), JSON.stringify(await chips()));

  await tap('Done'); await p.waitForTimeout(250);
  ck('Done clears the job', (await p.evaluate(() => djGuide.state().job)) === '', await p.evaluate(() => djGuide.state().job));
  ck('  and does NOT start another one by itself',
     !/Another job|Hello from j2/.test(await text()), (await text()).slice(-150));

  /* THE RUNAWAY GUARD, exercised rather than asserted. An earlier version of this check
     used a step with done() false and loop() null and called it "a job that can never
     finish" — but the engine ticks that step and walks on, so the guard was never
     reached and the check proved nothing. What the guard actually bounds is how far one
     render will walk: 60 steps. So that is what is measured, with a job far longer than
     any real one, and the ceiling is stated rather than discovered by someone later. */
  await p.evaluate(() => {
    const G = window.__g;
    const many = []; for (let i = 0; i < 80; i++) many.push({ t: 'step ' + i, done: () => true });
    many.push({ t: 'the far end', say: 'Made it', ans: () => [['djGuide.end()', 'Done']] });
    djGuide.define(Object.assign({}, { badge: '\u2728 Test app', state: () => G.state, save: () => { G.saves++; },
      render: () => { G.draws++; window.__redraw(); }, level: () => G.level, redo: (k) => { G.redone.push(k); },
      jobs: { big: { t: 'A very long job', steps: many } } }));
    djGuide.start('big');
  });
  const walked = await p.evaluate(() => {
    const t0 = Date.now();
    try { window.__redraw(); } catch (e) { return { err: e.message }; }
    return { ms: Date.now() - t0, chat: !!document.querySelector('.gdc') };
  });
  ck('a job longer than the guard renders instead of hanging',
     !walked.err && walked.ms < 2000 && walked.chat, JSON.stringify(walked));
  /* This pair caught a wrong assumption of mine, which is the point of writing it as a
     measurement. The guard bounds ONE render pass at 60 steps, not the job: the place is
     saved, so the next render carries on from there. A first draft of this check asserted
     the job stopped at 60 and it reported 80 — the engine had walked the whole thing
     across two renders. That is the better behaviour (a long job finishes rather than
     being silently truncated), so it is what is now checked. */
  await p.evaluate(() => window.__redraw());
  await p.waitForTimeout(200);
  ck('  and a long job finishes rather than being silently truncated at the guard',
     /Made it/.test(await p.evaluate(() => (document.querySelector('.gdc .gdcIn') || {}).innerText || '')),
     String(await p.evaluate(() => djGuide.state().step)));

  /* ── 28 Nov: seven things the Family Money chat found when it read djGuide against its
     own, after Jerry had walked that chat screen by screen. Four were look-and-feel and are
     one line each in the CSS; these three change behaviour, so they are measured.

     Each of them would otherwise fail quietly: a job's closing words silently replaced by a
     tick, a set-aside item silently dropped off the list, and Done redrawing before the app
     had moved. */
  await setup();
  await p.evaluate(() => {
    const G = window.__g;
    G.pending = 2;                       /* two things set aside inside a step */
    G.afterAt = null;
    djGuide.define({
      badge: '✨ Test app',
      jobs: { j: { t: 'A job', steps: [
        { t: 'Put one off', say: 'Shall we?', ans: () => [['djGuide.later("bills");djGuide.next()', 'Not now']] },
        { t: 'The ending', say: 'Your budget is $6,980 a month.', ans: () => [['djGuide.end()', 'Finish']] },
      ] } },
      later: { bills: { t: 'Bills a few times a year', go: 'j', step: 0, n: () => G.pending } },
      state: () => G.state, save: () => { G.saves++; },
      render: () => { G.draws++; window.__redraw(); },
      after: () => { G.afterAt = G.draws; },     /* which redraw had happened when Done ran */
    });
    djGuide.start('j'); window.__redraw();
  });
  await p.waitForTimeout(300);
  await tap('Not now'); await p.waitForTimeout(300);

  let t2 = await text();
  ck('a job’s own closing words are not painted over with a tick',
     /Your budget is \$6,980/.test(t2) && !/✓ A job — done/.test(t2), t2.slice(-220));
  ck('something set aside INSIDE a step is still on the list',
     /Bills a few times a year/.test(t2), t2.slice(-220));
  ck('  with how many are waiting', /\(2\)/.test(t2), t2.slice(-220));
  /* the app's own closing button stands; the ↩ list goes beside it, not instead of it.
     A first draft of this check expected djGuide's own "Done for now" here and got the app's
     "Finish" — which is right: on a step the app wrote, the button is the app's business.
     djGuide supplies that label only when a job runs out of steps and nothing else has. */
  ck('  the app’s own closing button stands, with the list beside it',
     (await chips()).some(c => /Finish/.test(c)) && (await chips()).some(c => /↩/.test(c)),
     JSON.stringify(await chips()));

  /* it drops off by itself once the app says none are left */
  await p.evaluate(() => { window.__g.pending = 0; window.__redraw(); });
  await p.waitForTimeout(250);
  t2 = await text();
  ck('it drops off the list by itself once none are waiting',
     !/Bills a few times a year/.test(t2.slice(-200)), t2.slice(-200));

  const drawsBefore = await p.evaluate(() => window.__g.draws);
  await tap('Finish'); await p.waitForTimeout(250);
  ck('Done returns the app to its own screen BEFORE redrawing',
     (await p.evaluate(() => window.__g.afterAt)) === drawsBefore,
     JSON.stringify({ afterAt: await p.evaluate(() => window.__g.afterAt), drawsBefore }));

  /* and the four that are look-and-feel, read off the live stylesheet rather than assumed */
  const look = await p.evaluate(() => {
    const el = document.querySelector('.gdc'), body = document.querySelector('.gdcB');
    if (!el) return null;
    const cs = getComputedStyle(el), cb = getComputedStyle(body);
    return { z: cs.zIndex, grow: cb.flexGrow, minH: cb.minHeight };
  });
  ck('the chat sits below the app’s own screens, not above them',
     look && +look.z <= 1000, JSON.stringify(look));
  ck('a short conversation does not leave a gap down the screen',
     look && look.grow === '0' && look.minH === '0px', JSON.stringify(look));

  /* ── 28 Nov, round two. Family Money went live on djGuide (v20.0) and its walk tester
     passed 53 steps twice on phone and twice on iPad — and then reported four more things,
     THREE OF THEM PLACES IT HAD TO OVERRIDE A djGuide METHOD. An app monkey-patching the
     engine is the engine's API being wrong, not the app's, so all four were taken.

     The duplicate-tick one was a real bug and not just a missing hook, which is why it is
     measured here: going back once quietly doubled every ✓ already in the transcript, and
     nothing on screen said why. */
  await setup();
  await p.evaluate(() => {
    const G = window.__g;
    G.asked = null; G.pausedAt = null; G.ran = null; G.metA = true;
    djGuide.define({
      badge: '✨ Test app',
      jobs: { j: { t: 'A job', steps: [
        { t: 'Done already', done: () => G.metA, sum: () => 'nothing to do' },
        { t: 'Answer one', loop: () => G.items.length
            ? { say: 'Which?', html: '<button onclick="window.__g.items.shift();djGuide.say(\'picked\',\'k:1\');window.__redraw()">Pick</button>' }
            : null, sum: () => 'all done' },
        { t: 'The end', say: 'All finished.', ans: () => [['djGuide.end()', 'Finish']] },
      ] } },
      later: { odd: { t: 'A loose end', run: 'window.__g.ran="go"', n: () => 1 } },
      state: () => G.state, save: () => { G.saves++; },
      render: () => { G.draws++; window.__redraw(); },
      redo: () => {},
      ask: (text, done) => { G.asked = text; done('My own AI answered.'); },
      paused: () => { G.pausedAt = G.draws; },
    });
    djGuide.start('j'); window.__redraw();
  });
  await p.waitForTimeout(300);
  await tap('Pick'); await p.waitForTimeout(250);

  const ticksBefore = (await text()).split('✓').length - 1;
  await tap('Back'); await p.waitForTimeout(300);
  const ticksAfter = (await text()).split('✓').length - 1;
  ck('going back does not double the ticks already in the transcript',
     ticksAfter <= ticksBefore, JSON.stringify({ ticksBefore, ticksAfter, t: (await text()).slice(0, 180) }));

  /* the app's own AI, instead of the house door */
  await p.evaluate(() => {
    const i = document.getElementById('gdcQ'); i.value = 'what is a budget'; djGuide.type();
  });
  await p.waitForTimeout(400);
  ck('an app with its own AI connection is the one that gets asked',
     /what is a budget/.test(await p.evaluate(() => window.__g.asked || '')),
     String(await p.evaluate(() => window.__g.asked)).slice(0, 80));
  ck('  and its answer lands in the conversation',
     /My own AI answered/.test(await text()), (await text()).slice(-140));

  /* Pause must let the app move first, or its own render puts the chat straight back */
  const drawsAtPause = await p.evaluate(() => window.__g.draws);
  await p.evaluate(() => djGuide.pause());
  await p.waitForTimeout(250);
  ck('Pause lets the app leave the chat before the redraw',
     (await p.evaluate(() => window.__g.pausedAt)) === drawsAtPause,
     JSON.stringify({ pausedAt: await p.evaluate(() => window.__g.pausedAt), drawsAtPause }));

  /* a loose end that lives on a screen, not in a chat */
  await p.evaluate(() => { djGuide.start('j'); djGuide.later('odd'); window.__g.items = []; window.__g.metA = true; window.__redraw(); });
  await p.waitForTimeout(350);
  ck('something waiting can point at a screen instead of a chat step',
     (await chips()).some(c => /A loose end/.test(c)), JSON.stringify(await chips()));
  await tap('A loose end'); await p.waitForTimeout(250);
  ck('  and tapping it runs what the app asked for',
     (await p.evaluate(() => window.__g.ran)) === 'go', String(await p.evaluate(() => window.__g.ran)));

  /* ── 29 Nov: Jerry's line rule, docs/app-design.md §3 — three weights of gold and nothing
     else. The house defines the three tokens so an app only says WHICH boxes take which
     weight, and the ✨ AI button carries the ring everywhere.

     The one that matters most here is the LAST: these are defaults, not rules an app cannot
     beat. Family Money already carries its own (v22.3, the reference the doc names), and a
     house style that quietly overrode an app's own gold would be worse than not having one. */
  const gold = await p.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    const row = document.querySelector('.djGdRow');
    return {
      gl1: cs.getPropertyValue('--gl1').trim(),
      gl2: cs.getPropertyValue('--gl2').trim(),
      glAI: cs.getPropertyValue('--glAI').trim(),
      first: document.head.firstElementChild && document.head.firstElementChild.id,
      rowShadow: row ? getComputedStyle(row).boxShadow : '(no row)',
    };
  });
  ck('the three weights of the line rule are there for every app',
     /^1px solid/.test(gold.gl1) && /^2px solid/.test(gold.gl2) && /^0 0 0 3px/.test(gold.glAI),
     JSON.stringify(gold));
  ck('  all three are the same gold, #F2B25B',
     /242,\s*178,\s*91/.test(gold.gl1) && /#F2B25B/i.test(gold.gl2) && /#F2B25B/i.test(gold.glAI),
     JSON.stringify(gold));
  ck('  and the ring is a shadow, so it does not resize what it rings',
     /^0 0 0 3px/.test(gold.glAI) && !/border/i.test(gold.glAI), gold.glAI);

  await p.evaluate(() => { document.body.insertAdjacentHTML('beforeend', djGuide.row('j', 'Ask the AI')); });
  await p.waitForTimeout(100);
  const ring = await p.evaluate(() => {
    const r = document.querySelector('body > .djGdRow');
    return r ? { shadow: getComputedStyle(r).boxShadow, border: getComputedStyle(r).borderTopWidth } : null;
  });
  ck('the ✨ AI button wears the ring',
     ring && /3px/.test(ring.shadow) && ring.border === '0px', JSON.stringify(ring));

  /* an app's own tokens must win */
  const beaten = await p.evaluate(() => {
    const st = document.createElement('style');
    st.textContent = ':root{--gl1:1px solid rgb(1,2,3)}';
    document.head.appendChild(st);
    const v = getComputedStyle(document.documentElement).getPropertyValue('--gl1').trim();
    st.remove();
    return v;
  });
  ck('an app’s own gold beats the house default, rather than the other way round',
     /rgb\(1,\s*2,\s*3\)/.test(beaten), beaten);
  /* the guarantee is not "literally first in the head" — other house styles are injected at
     the front too, and a first draft of this check asserted that and failed on djGlassFix.
     What has to be true is that the house's gold comes BEFORE anything the app itself
     declared, so the app's own :root wins on order. That is what is measured. */
  const order = await p.evaluate(() => {
    const all = [...document.head.querySelectorAll('style, link[rel=stylesheet]')];
    const mine = all.findIndex(e => e.id === 'djGoldCSS');
    const app = all.findIndex(e => !/^dj/.test(e.id || ''));
    return { mine, app, ids: all.map(e => e.id || '(app)').slice(0, 6) };
  });
  ck('  the house gold comes before anything the app declared, so the app wins on order',
     order.mine >= 0 && (order.app === -1 || order.mine < order.app), JSON.stringify(order));

  await ctx.close();
}

async function shouting(b, port){
  console.log('\nThe house\u2019s own labels are never shouted by an app\u2019s CSS');
  /* 30 Nov, raised by the My Circle chat. docs/app-design.md section 1 said "Labels and section
     names: uppercase" and stopped there, so SEVEN apps implemented it as a blanket
     `label { text-transform:uppercase }`, one of them with !important. The house's Keep-me-posted
     checkbox is a SENTENCE inside a <label>, so on Duka it rendered

         ALSO SEND ME NEWS FROM LOVING INDEED ABOUT THE CHILDREN AND STUDENTS IN KENYA.

     Duka is the app to test on for the same reason Family Money is the one for the sheet colours:
     it is the one whose CSS is hostile, so it is the only one that would catch this. Section 1 now
     says uppercase is for a label and never a sentence, which is the cause; the house scoping its
     own labels by id is the belt, and this is what holds the belt on. */
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  /* the house label carrying a real sentence is the one that offers to send recent problem
     messages, and it is only built when there ARE some -- so one is put there. Without it the
     sheet has no label at all and the check measured nothing: "none of the 0 is turned into
     capitals" passes perfectly while the guard is gone. That is what the first check below is
     for, and it is the one that caught this. */
  await p.addInitScript(() => { try { localStorage.setItem('dj_tour_duka', 'done');
    localStorage.setItem('dj_problems', JSON.stringify([{ t: '9:01', m: 'AI: no answer' }])); } catch (e) {} });
  await p.goto(`http://localhost:${port}/duka/`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3200);
  /* 1 Dec: the house label that carries the long sentence is the one in the message sheet, and
     on v90 that sheet is reached from the \u2753 menu's own row rather than from djMore, which
     that mode does not build. Driven the way a person reaches it. */
  await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
  await p.waitForTimeout(700);
  await p.evaluate(() => {
    const r = document.querySelector('#djDockSheet [data-row="msg"]')
      || [...document.querySelectorAll('#djDockSheet button')].find(e => /Send us a message/i.test(e.textContent || ''));
    if (r) r.click();
  });
  await p.waitForTimeout(1100);
  const labels = await p.evaluate(() => {
    const o = [];
    document.querySelectorAll('#djMoreSheet label, #djDockSheet label, #djAISheet label').forEach(l => {
      const t = (l.innerText || '').trim(); if (!t) return;
      o.push({ transform: getComputedStyle(l).textTransform, chars: t.length, text: t.slice(0, 46) });
    });
    return o;
  });
  ck('a house label is on screen to check', labels.length > 0, labels);
  const shouted = labels.filter(l => l.transform === 'uppercase');
  ck('  none of the ' + labels.length + ' is turned into capitals by the app', shouted.length === 0, shouted);
  await p.close(); await ctx.close();
}

/* ── opensrc ──────────────────────────────────────────────────────────────────
 * v90.5 lets a link say where an open came from: ?src=email on the address adds
 * |src:email to the once-a-day open line. This group guards the two things that
 * matter and are easy to break by accident.
 *
 * ONE: the line stays anonymous and stays the same when there is no tag. The open
 * ping is the only thing the house sends without being asked, so a change that
 * quietly added a field to it would be the worst kind of regression -- invisible
 * on screen, and about a person rather than an app.
 *
 * TWO: a tag that is not 1-16 lowercase letters, digits and dashes is DROPPED. A
 * pipe is the one that would really hurt: the morning report splits this line on
 * pipes, so ?src=a|b could invent a field.
 *
 * It serves the LIVE urls from this working copy instead of using the suite's
 * localhost server, because the ping only fires when the page's host matches the
 * app's own `try` url in the catalogue. On localhost myStoreKey() finds nothing
 * and NOTHING IS EVER SENT -- which reads exactly like a pass if you are only
 * checking that no tag leaked. Half an hour went into that hole; it is why every
 * case below asserts the whole line, including the ones that expect no tag. */
async function opensrc(b){
  const LIVE = 'https://jerrywins1.github.io/daraja-apps/';
  const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json',
                 '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json' };
  const fromDisk = pn => {
    let f = path.join(ROOT, decodeURIComponent(pn).replace(/^\/daraja-apps/, ''));
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) {}
    return fs.readFileSync(f);
  };
  async function line(app, query, tidy){
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    const sent = [];
    await ctx.route('**script.google.com/**', async r => {       // first, so it wins over the LIVE route
      let body = ''; try { const bu = r.request().postDataBuffer(); body = bu ? bu.toString('utf8') : (r.request().postData() || ''); } catch (e) {}
      sent.push(body);
      await r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await ctx.route(LIVE.replace('https://', '**') + '**', async r => {
      const u = new URL(r.request().url());
      let body; try { body = fromDisk(u.pathname); } catch (e) { return r.fulfill({ status: 404, body: 'no' }); }
      /* an app tidying ?src= out of the address bar once it starts -- after the house
       * script, which is the first script on every app and runs synchronously */
      if (tidy && u.pathname.endsWith('/' + app + '/')) body = Buffer.from(String(body).replace('</head>',
        '<script>document.addEventListener("DOMContentLoaded",function(){try{history.replaceState(null,"",location.pathname);}catch(e){}});</script></head>'));
      r.fulfill({ status: 200, body, contentType: MIME[path.extname(u.pathname)] || 'text/html' });
    });
    const p = await ctx.newPage();
    await p.goto(LIVE + app + '/' + query, { waitUntil: 'load' });
    const until = Date.now() + 25000;
    while (sent.length === 0 && Date.now() < until) await p.waitForTimeout(400);
    await p.waitForTimeout(500);
    const m = /"text":"(OPEN\|[^"]*)"/.exec(sent.join(' ') || '');
    await ctx.close();
    return m ? m[1] : '(nothing sent)';
  }
  const DAY = '\\|day:\\d{4}-\\d\\d-\\d\\d';
  const plain = new RegExp('^OPEN\\|app:everyday' + DAY + '$');
  const cases = [
    ['the open line is unchanged when no link said where it came from', '',                    plain],
    ['a link that says email is counted as email',                     '?src=email',           new RegExp('^OPEN\\|app:everyday' + DAY + '\\|src:email$')],
    ['and one that says fb as fb',                                     '?src=fb',              new RegExp('\\|src:fb$')],
    ['SRC=EMAIL and src=email are the same tag',                       '?src=EMAIL',           new RegExp('\\|src:email$')],
    ['a tag may hold digits and dashes',                               '?src=a-b-1',           new RegExp('\\|src:a-b-1$')],
    ['sixteen characters is still a tag',                              '?src=' + 'x'.repeat(16), new RegExp('\\|src:x{16}$')],
    ['seventeen is not, and is dropped rather than cut short',         '?src=' + 'x'.repeat(17), plain],
    ['a tag with a space in it is dropped',                            '?src=bad%20tag',       plain],
    ['a tag holding a script tag is dropped',                          '?src=%3Cscript%3E',    plain],
    ['A PIPE CANNOT REACH THE LINE AND INVENT A FIELD',                '?src=a%7Cb',           plain],
    ['an empty src adds nothing',                                      '?src=',                plain],
    ['another parameter is not mistaken for src',                      '?utm=email',           plain],
    ['the store camera still sends nothing at all',                    '?tour=1&src=email',    '(nothing sent)'],
  ];
  for (const [name, q, want] of cases) {
    const got = await line('everyday', q, false);
    ck(name, want instanceof RegExp ? want.test(got) : got === want, got);
  }
  ck('the open line never carries a name, an id or anything typed',
     !/who":"[^"]|name":"(?!Anonymous)|contact":"[^"]/.test(await line('everyday', '?src=email', false)) , 'checked on the sent line');
  /* the one the whole design is for */
  const kept = await line('everyday', '?src=email', true);
  ck('the tag survives an app tidying ?src= out of the address bar', /\|src:email$/.test(kept), kept);
  const other = await line('whoscoming', '?src=fb', false);
  ck('it works the same on another app', new RegExp('^OPEN\\|app:whoscoming' + DAY + '\\|src:fb$').test(other), other);
}

async function alive(b, port){
  console.log('\nThe house is actually RUNNING on every app, not merely linked');
  /* 3 Dec, and this is the third time this exact fault has reached Jerry. Advent carried a
     complete inlined copy of an older house that set window.__djHouse before the real script
     loaded, so the real one hit `if(window.__djHouse) return;` and did nothing. Tonight the
     same shape turned up on two more: breakeven and founding each carry 2,095 lines of house
     v65 inlined at line 4 of their <head>, above their own <script src="house-v90.js">.
     Measured: window.djBack undefined, no way-back bar, djRead undefined. Everything merged
     since October -- the install help, the darker blue, the sheet contrast, the bar, the
     overlay defence, the consent fix -- is simply not on those two apps.

     NO CHECK I HAD COULD SEE IT. instep compares the house FILES that apps load, and these
     apps do load house-v90.js; it just never runs. same reads the version off the script tag,
     which is how this was found at all, but only because the stale copy happens to carry an
     old id. A file being referenced says nothing about whether it ran.
     So this asks the only question that matters: on this app, is the real house ALIVE? One
     page each, one property. It is slower than reading files and it is the difference between
     a check and a comforting green. */
  const devs = require('playwright').devices;
  const pages = [];
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f); else if (e.name === 'index.html') pages.push(f); } };
  walk(ROOT);
  const apps = pages
    .filter(f => { try { return /<script[^>]+src="[^"]*house-v\d/.test(fs.readFileSync(f, 'utf8')); } catch (e) { return false; } })
    /* the root page's path is a bare "index.html" with no directory, so stripping only
       "/index.html" left it asking for /index.html/ -- a folder that does not exist. It runs
       the house perfectly at /. My check's bug, found by it reporting the root as dead. */
    .map(f => path.relative(ROOT, f).replace(/(^|\/)index\.html$/, ''));
  ck('there are apps to check', apps.length >= 50, apps.length);

  const dead = [];
  const ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
  for (const app of apps) {
    const p = await ctx.newPage();
    try {
      const want = app ? `http://localhost:${port}/${encodeURI(app)}/` : `http://localhost:${port}/`;
      await p.goto(want, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await p.waitForTimeout(1800);
      /* a page that sends you somewhere else never runs the house, and should not: home/ and
         the root forward to the store, which is a front door doing its job rather than a
         dead house. Judged by where the page ended up, not by a list of names to keep. */
      if (!p.url().startsWith(want)) { await p.close(); continue; }
      const live = await p.evaluate(() => !!window.djBack && typeof window.djBack.push === 'function');
      if (!live) dead.push(app || '(the root page)');
    } catch (e) { dead.push((app || '(the root page)') + ' (' + String(e.message || e).split('\n')[0].slice(0, 40) + ')'); }
    await p.close();
  }
  await ctx.close();
  ck('the real house runs on every app that links it', dead.length === 0, dead);
}

async function read(b, port){
  console.log('\nThe spoken welcome \u2014 how an app explains itself the first time');
  /* 3 Dec. Jerry, after hearing One Thing read its own welcome aloud: "I love your new way of
     reading and displaying text. That's really the way it should be. That should become the
     standard of all the places that we're teaching and want to explain something, especially
     for the first time." One Thing built it, its chat handed it over, and this is the shared
     piece. The shape is theirs and is kept.

     A CLOUD CHAT CANNOT HEAR ANY OF IT. This container has no audio and cannot play an m4a,
     so nothing here says the voice is right -- that is Jerry on a real phone, and the one
     thing these checks must not pretend to cover. What they do cover is the READING: the
     lines arriving in order, the words lighting as they are said, the end, Skip, and being
     met once rather than every time.
     That is not a thin substitute. A phone refuses to play audio before the person has tapped
     anything, so the silent path IS the ordinary first run -- the words move on a plain
     timer until they tap Sound. What runs here is what most people meet. */
  const devs = require('playwright').devices;
  const DATA = { lines: ['Welcome to the test app.', 'It keeps one small job in front of you.',
                         'Everything stays on this phone.'],
                 cues: [[0, 1], [1.2, 2.6], [2.8, 4.2]], h: 'deadbeef' };
  /* stubbed rather than a fixture app committed to the repo: the house reads welcome.json
     beside the page, so routing that one request is the whole of what an app has to provide */
  const open = async () => {
    const ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
    await ctx.route('**/welcome.json*', r => r.fulfill({ contentType: 'application/json',
      body: JSON.stringify(DATA) }));
    await ctx.addInitScript(() => { window.DJ_READ = true; });
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 90)));
    await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
    return { ctx, p, errs };
  };
  const look = p => p.evaluate(() => {
    const w = document.getElementById('djRead');
    if (!w) return { up: false };
    const cur = w.querySelector('.djrLn.cur');
    const ws = cur ? [...cur.querySelectorAll('.djrW')] : [];
    return { up: true, cur: cur ? cur.textContent.replace(/\s+/g, ' ').trim() : null,
             lit: ws.filter(x => x.classList.contains('on')).length, words: ws.length,
             old: w.querySelectorAll('.djrLn.old').length,
             talking: w.classList.contains('talking'),
             end: !!w.querySelector('.djrGo.show') };
  });

  {
    const { ctx, p, errs } = await open();
    await p.waitForTimeout(900);
    const a = await look(p);
    ck('an app that asks for it is read to on a first visit', a.up === true, a);
    ck('  the first line is up, and part-lit as it is said',
       a.cur === DATA.lines[0] && a.lit > 0 && a.lit < a.words, a);

    await p.waitForTimeout(1100);
    const bb = await look(p);
    ck('  the next line takes over, the one before it shrinking away',
       bb.cur === DATA.lines[1] && bb.old === 1, bb);

    /* the way on appears 0.4s after the last cue ends (4.2s), so 4.6s is the exact boundary
       and waiting to it is a race with itself -- first run of this check landed on it and
       reported every word lit, talking off, and the button not yet there. */
    await p.waitForTimeout(3400);
    const c = await look(p);
    ck('  at the end every word is lit and the way on appears',
       c.cur === DATA.lines[2] && c.lit === c.words && c.end === true && c.talking === false, c);
    ck('  and nothing threw while it read', errs.length === 0, errs);
    await p.close(); await ctx.close();
  }

  /* met once. The whole point of a first-run screen is that it is not a wall every time. */
  {
    const { ctx, p } = await open();
    await p.waitForTimeout(1200);
    await p.evaluate(() => { const s = document.querySelector('#djRead [data-skip]'); if (s) s.click(); });
    await p.waitForTimeout(500);
    ck('Skip closes it', !(await p.evaluate(() => !!document.getElementById('djRead'))));
    ck('  and it is remembered', await p.evaluate(() => {
      try { return Object.keys(localStorage).some(k => /^dj_read_seen_/.test(k)); } catch (e) { return false; } }));
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2200);
    ck('  a second visit is not read to again', !(await p.evaluate(() => !!document.getElementById('djRead'))));

    /* one way back to it, in the ? menu. One Thing had grown a footer link AND a floating
       pill for this; a person looking for something the house gave them should find it where
       everything else of ours is. */
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(900);
    ck('  the \u2753 menu offers to read it again',
       await p.evaluate(() => !!document.querySelector('#djDockSheet [data-row="read"]')));
    await p.evaluate(() => { const r = document.querySelector('#djDockSheet [data-row="read"]'); if (r) r.click(); });
    await p.waitForTimeout(1500);
    ck('  and that row really plays it', await p.evaluate(() => !!document.getElementById('djRead')));
    await p.close(); await ctx.close();
  }

  /* ONE SCREEN AT A TIME. The house's own first-run screens must wait their turn behind it,
     which is the pile-up Jerry has complained about more than once. */
  {
    const { ctx, p } = await open();
    await p.waitForTimeout(2200);
    const r = await p.evaluate(() => ({
      read: !!document.getElementById('djRead'),
      setup: !!document.getElementById('djSetup'),
      card: !!document.getElementById('djA2HS'),
      notice: !!document.getElementById('djNotice'),
      barShown: (() => { const t = document.getElementById('djTint');
        return t ? getComputedStyle(t).display !== 'none' : false; })() }));
    ck('nothing of the house\u2019s comes up over it',
       r.read === true && !r.setup && !r.card && !r.notice && r.barShown === false, r);
    await p.close(); await ctx.close();
  }

  /* and an app that never asked for it gets none of it, menu row included */
  {
    const ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/ourtable/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2500);
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(900);
    const r = await p.evaluate(() => ({ read: !!document.getElementById('djRead'),
      row: !!document.querySelector('#djDockSheet [data-row="read"]') }));
    ck('an app that did not ask for it is left alone', !r.read && !r.row, r);
    await p.close(); await ctx.close();
  }
}

async function agreed(b, port){
  console.log('\nThe one promise about data leaving the phone');
  /* 3 Dec. o.agreed arrived with Family Money when it moved onto this build, and the idea is
     right -- Jerry, 18 November, on being asked over and over inside one reading run: "there
     was like 3 or 4 questions along the way... can you just do that on your own?"
     As it arrived the house honoured it from the very first ask. Measured on a clean profile:
     djAI.ask({agreed:true}) showed NO box and the request was away before any tap. One of
     Family Money's five callers passes agreed:true outright rather than reading its own flag,
     and what that one sends is a line off a bank statement.
     So agreed suppresses the REPEATS and never the first thing an app ever sends. Both halves
     are checked, because each passes perfectly while the other is broken: a house that always
     asks keeps the promise and loses Jerry's point; one that never asks the other way round. */
  const devs = require('playwright').devices;
  const open = async () => {
    const ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
    const sent = [];
    await ctx.route('**/control/ai.json*', r => r.fulfill({ contentType: 'application/json',
      body: JSON.stringify({ endpoint: 'https://door.test/ask' }) }));
    await ctx.route('https://door.test/ask', r => { sent.push(1);
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ text: 'ok' }) }); });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3000);
    return { ctx, p, sent };
  };
  const ask = (p, agreed) => p.evaluate(a => { window.djAI.ask({ title: 'T', want: 'text',
    prompt: 'A charge reads: WHOLE FOODS 1234. What kind of business is it?', agreed: a || undefined }); }, agreed);
  const box = p => p.evaluate(() => {
    const s = document.getElementById('djAISheet');
    return s ? (s.innerText || '').replace(/\s+/g, ' ') : null; });

  /* without it, nothing changes: the words are shown and nothing moves */
  {
    const { ctx, p, sent } = await open();
    await ask(p, false); await p.waitForTimeout(1600);
    const t = await box(p);
    ck('with no agreed, the words are shown before anything is sent',
       !!t && /Sending to Daraja/.test(t) && sent.length === 0, { shown: !!t, sent: sent.length });
    await p.close(); await ctx.close();
  }

  /* THE FIRST THING AN APP EVER SENDS IS NEVER UNSEEN, whatever it asserts */
  {
    const { ctx, p, sent } = await open();
    await ask(p, true); await p.waitForTimeout(1600);
    const t = await box(p);
    ck('agreed cannot send the first thing unseen', !!t && sent.length === 0, { shown: !!t, sent: sent.length });

    /* and once they have said yes, it stops asking -- which is the whole point of agreed */
    await p.evaluate(() => { const s = document.getElementById('djAISheet'); if (!s) return;
      const go = [...s.querySelectorAll('button')].find(x => /Send it/i.test(x.textContent || '')); if (go) go.click(); });
    await p.waitForTimeout(1800);
    const after = sent.length;
    ck('  their yes sends it, and is remembered', after === 1
       && await p.evaluate(() => { try { return Object.keys(localStorage).some(k => /^dj_ai_seen_/.test(k)); } catch (e) { return false; } }), after);
    await p.evaluate(() => { try { djHouseClose(); } catch (e) {} });
    await p.waitForTimeout(400);
    await ask(p, true); await p.waitForTimeout(1800);
    ck('  and the next one does not ask again', (await box(p)) === null && sent.length === after + 1,
       { boxAgain: (await box(p)) !== null, sent: sent.length });
    await p.close(); await ctx.close();
  }
}

async function buried(b, port){
  console.log('\nAn app\u2019s overlay cannot bury the house\u2019s own screen');
  /* 3 Dec. Picking a bigger number than the apps is a game the house cannot win: nine of them
     already draw something above the ? menu (2147482400), and three go above the tour too --
     church-key 2147483600, Ahead of It and Advent 2147483100. It has bitten twice, measured:
     on Academy the Tell it box's "Yes, add it" was present, visible and impossible to tap
     under #wtour, so a click waited 30 seconds and threw; on Business Manager the Home Screen
     card sat under #bzTour. Jerry has met this shape before -- the Home Screen card drawn
     under the Start menu, "measured invisible and untappable".
     So the house looks instead of guessing. These checks are about what a FINGER reaches, via
     elementFromPoint, never about whether the element exists -- the whole fault is that it
     does exist and does nothing. */
  const devs = require('playwright').devices;
  const overlay = z => {
    const d = document.createElement('div');
    d.id = 'appTour'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.style.cssText = 'position:fixed;inset:0;z-index:' + z + ';background:rgba(0,40,60,.6)';
    d.textContent = 'the app\u2019s own dialog';
    document.body.appendChild(d);
  };
  const reach = () => {
    const sh = document.getElementById('djDockSheet');
    if (!sh) return { sheet: false };
    const r = sh.getBoundingClientRect();
    const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { sheet: true, z: getComputedStyle(sh).zIndex,
             touch: at ? (at.id || at.tagName) : null,
             reachable: !!at && (at === sh || sh.contains(at)) };
  };

  /* above the menu, and above the tour as church-key really is */
  for (const z of [2147483000, 2147483600]) {
    const ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3000);
    await p.evaluate(overlay, z);
    await p.waitForTimeout(400);
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(1600);
    const r = await p.evaluate(reach);
    ck(`an app overlay at ${z} cannot bury the \u2753 menu`, r.reachable === true, r);
    await p.close(); await ctx.close();
  }

  /* the real two, with their own dialog left up rather than dismissed */
  for (const app of ['academy', 'business-manager']) {
    const ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(4000);
    const theirs = await p.evaluate(() => [...document.querySelectorAll('[aria-modal="true"],[role="dialog"]')]
      .filter(d => !/^dj/.test(d.id || '') && getComputedStyle(d).position === 'fixed'
                   && !d.hasAttribute('hidden') && d.getBoundingClientRect().height > 100)
      .map(d => (d.id || d.tagName) + ' z=' + getComputedStyle(d).zIndex));
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(1600);
    const r = await p.evaluate(reach); r.theirs = theirs;
    /* if this app stops raising one, the check says so rather than passing on nothing */
    ck(`${app} still raises its own dialog, so this is worth testing`, theirs.length > 0, theirs);
    ck(`  and the \u2753 menu is still reachable under it`, r.reachable === true, r);
    await p.close(); await ctx.close();
  }

  /* IT MUST NOT CLIMB OVER OUR OWN. The tour above a sheet, and the setup card above the Home
     Screen card, are deliberate orderings -- a defence that fought them would break the thing
     it is meant to protect. */
  {
    const ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/jarbyjar/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3000);
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(900);
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'djTour';
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(10,20,30,.9)';
      d.textContent = 'the house tour'; document.body.appendChild(d); });
    await p.waitForTimeout(1600);
    const r = await p.evaluate(() => {
      const sh = document.getElementById('djDockSheet'), t = document.getElementById('djTour');
      const rr = t.getBoundingClientRect();
      const at = document.elementFromPoint(rr.left + rr.width / 2, rr.top + rr.height / 2);
      return { sheetZ: getComputedStyle(sh).zIndex, tourZ: getComputedStyle(t).zIndex,
               tourOnTop: !!at && (at === t || t.contains(at)) };
    });
    ck('the house\u2019s own tour still sits above its own sheet', r.tourOnTop === true, r);
    await p.close(); await ctx.close();
  }

  /* AND IT COSTS NOTHING when nothing is covering, which is every app on an ordinary open.
     Measured by the z-index being untouched, not by the screen merely looking right. */
  for (const app of ['jarbyjar', 'ourtable', 'advent']) {
    const ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3500);
    await p.evaluate(() => { for (const d of document.querySelectorAll('[aria-modal="true"],[role="dialog"]')) {
      if (!/^dj/.test(d.id || '')) d.remove(); } });
    await p.waitForTimeout(400);
    await p.evaluate(() => (document.getElementById('djDockToggle')||{click(){}}).click());
    await p.waitForTimeout(1500);
    const r = await p.evaluate(reach);
    ck(`with nothing covering it, ${app}\u2019s menu is left exactly as it was`,
       r.z === '2147482400' && r.reachable === true, r);
    await p.close(); await ctx.close();
  }
}

async function wayback(b, port){
  console.log('\nThe way back \u2014 the bar across the top of every app');
  /* 1 Dec. Jerry was given three mock-ups of a way back from inside an app -- the floating
     bridge button as it was, a bar across the top, and a button at the bottom left -- and chose
     the bar. The bottom-left one would have sat on Our Table's own Recipes tab, which is the
     kind of thing this group exists to keep catching. */
  const devs = require('playwright').devices;
  const look = async (app) => {
    const ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3200);
    /* 2 Dec: clear the app's own opening screen first. The bar steps aside for one, and
       Academy opens a full-screen modal of its own (#wtour) -- so this loop was measuring a
       bar that was correctly hidden and calling it broken. The stepping aside has its own
       section below, on both halves. This part is about the bar itself. */
    await p.evaluate(() => {
      for (const i of ['djStart','introOv','fsIntro','djGate','hello','welcome','firstRun','djCoachCard']) {
        const e = document.getElementById(i); if (e) e.remove(); }
      for (const d of document.querySelectorAll('[aria-modal="true"],[role="dialog"]')) {
        if (!/^dj/.test(d.id || '')) d.remove(); }
    });
    await p.waitForTimeout(1200);
    const r = await p.evaluate(() => {
      const t = document.getElementById('djTint'), w = document.getElementById('djTintWash'),
            k = document.getElementById('djWayBack');
      const kr = k ? k.getBoundingClientRect() : null;
      return { bar: !!t, back: !!k,
        backH: kr ? Math.round(kr.height) : null, backW: kr ? Math.round(kr.width) : null,
        href: k ? k.getAttribute('href') : null,
        label: k ? (k.getAttribute('aria-label') || '') : null,
        backTaps: k ? getComputedStyle(k).pointerEvents : null,
        barTaps: t ? getComputedStyle(t).pointerEvents : null,
        washTaps: w ? getComputedStyle(w).pointerEvents : null,
        pad: getComputedStyle(document.documentElement).paddingTop,
        /* what a finger actually lands on, not merely what is in the page */
        atTopLeft: (() => { const e = document.elementFromPoint(30, 22);
          return e ? (e.closest('#djWayBack') ? 'djWayBack' : (e.id || e.tagName)) : null; })() };
    });
    await p.close(); await ctx.close();
    return r;
  };

  for (const app of ['ourtable', 'thekey', 'jarbyjar', 'academy']) {
    const r = await look(app);
    ck(app + ': the bar is there with a way back on it', r.bar && r.back, r);
    ck('  it can be tapped \u2014 44px tall, and it is what the finger lands on',
       r.backH >= 44 && r.backTaps === 'auto' && r.atTopLeft === 'djWayBack', r);
    ck('  it goes to the store, and says so to a screen reader',
       /\/shop\/$/.test(r.href || '') && /Daraja/.test(r.label || ''), r);
    /* the rest of the bar stays untappable: Jerry asked for the strip to be subtle and to not
       "cloud all the other buttons", and only this one link was allowed to take a tap */
    ck('  and nothing else on the bar takes a tap',
       r.barTaps === 'none' && r.washTaps === 'none', r);
    ck('  the page is pushed down by the whole bar, so it covers nothing',
       r.pad === '44px', r.pad);
  }

  /* 2 Dec, reported by the store chat's helper at 320px and reproduced before any change:
     the strip centres the app's name on the WHOLE screen while the way-back link sits on top of
     the left end of it, so a long name is printed underneath the link. Measured without the fix
     at 320px: "You're testing for Daraja Studio" ran 66px under it, Grace Harbor Church App
     33px, Built on Faith Workshop 28px, My Business Organizer 20px -- four of the five apps
     tried. A 390px screen looked perfectly fine, which is why it got out.
     320 is the floor here on purpose: an iPhone SE and the older small Androids are exactly who
     these apps are for. The name is measured by its painted box (a Range over the text node),
     not by guessing from the window width -- my first attempt did guess, reported 24px instead
     of 66, and then called the fix a failure because the guess did not know about the padding. */
  for (const w of [320, 360]) {
    for (const app of ['try', 'church-demo', 'business-manager']) {
      const ctx = await b.newContext({ viewport: { width: w, height: 700 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      const p = await ctx.newPage();
      await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(3000);
      const r = await p.evaluate(() => {
        const t = document.getElementById('djTint'), k = document.getElementById('djWayBack');
        if (!t || !k) return { skip: true };
        const n = [...t.childNodes].find(c => c.nodeType === 3 && c.textContent.trim());
        if (!n) return { skip: true };
        const rg = document.createRange(); rg.selectNodeContents(n);
        return { linkRight: Math.round(k.getBoundingClientRect().right),
                 textLeft: Math.round(rg.getBoundingClientRect().left),
                 name: t.textContent.trim().slice(0, 28) };
      });
      ck(`at ${w}px the app\u2019s name never runs under the way back: ${app}`,
         r.skip || r.textLeft >= r.linkRight, r);
      await p.close(); await ctx.close();
    }
  }

  for (const [app, why] of [['shop', 'the store is where it takes you'],
                            ['mysafetyplan', 'the crisis tool carries nothing of ours']]) {
    const r = await look(app);
    ck('no bar on ' + app + ' \u2014 ' + why, !r.bar && !r.back, r);
  }

  /* THE PAIR, and the half that would have shipped broken. At 44px the bar sliced the top off
     Ahead of It's own "What am I doing here?" card, so it steps aside while an app's own
     full-screen card is up. The first version asked cardOpen(), which on Ahead of It is true
     for ever, so the bar went away on load and never came back -- that app would have had no
     way back at all. Both halves are checked here, because the first one alone passes
     perfectly while the way back is gone. */
  /* academy joined on 2 Dec, and it is the one that is NOT found by name. Its #wtour is a
     full-screen role="dialog" aria-modal="true" at z-index 2147483000 -- above this bar -- so
     the bar was drawn underneath it and a finger at the top-left landed on the dialog. No id
     list could have known that name; it is matched by being a modal that covers the screen and
     sits above the bar. Remove the guard and this app's first two checks go red. */
  for (const [app, ids] of [['ahead-of-it', ['introOv']], ['whoscoming', ['welcome']],
                            ['rafiki', ['hello']], ['academy', ['wtour']]]) {
    const ctx = await b.newContext({ ...devs['iPhone 13'], serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/${app}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(3500);
    const shown = () => p.evaluate(() => {
      const t = document.getElementById('djTint'), k = document.getElementById('djWayBack');
      return { bar: !!t && getComputedStyle(t).display !== 'none',
               back: !!k && getComputedStyle(k).display !== 'none',
               pad: getComputedStyle(document.documentElement).paddingTop }; });
    const before = await shown();
    ck(app + ': it steps aside for the app\u2019s own welcome card', !before.bar && !before.back, before);
    ck('  and gives the room back while it is away', before.pad === '0px', before.pad);
    await p.evaluate(list => { for (const i of list) { const e = document.getElementById(i); if (e) e.remove(); } }, ids);
    await p.waitForTimeout(1600);
    const after = await shown();
    ck('  then comes back once their card has gone', after.bar && after.back, after);
    ck('  with the room made for it again', after.pad === '44px', after.pad);
    await p.close(); await ctx.close();
  }
}

(async () => {
  const only = process.argv[2];
  const s = await serve();
  const b = await chromium.launch();

  /* 1 Dec. EVERY GROUP RUNS IN ITS OWN TRY, and a group that throws is a red like any other.
     The 29 Nov note above asked for this and got a discipline instead -- "keep element lookups
     null-safe" -- which cannot stop a p.click() on wording that has gone. It happened twice in
     one evening: "Which AI do you use?" and "Tell it", both rows v90 took away, both a 30s
     Playwright timeout that threw. And the old handler made it worse than a lost group: the
     totals line was never reached, so the log ended in a stack trace with no FAIL line in it
     and `grep FAIL` came back empty. A run that died 7 checks in read exactly like a clean one.
     Now the crash is counted, named, printed as a FAIL, and the remaining groups still run. */
  const groups = [
    ['back', () => back(b, s.port)],
    ['mic', () => mic(b, s.port)],
    ['tell', () => tell(b, s.port)],
    ['beta', () => beta(b, s.port)],
    ['hello', () => hello(b, s.port)],
    ['filekind', () => filekind(b, s.port)],
    ['install', () => install(b, s.port)],
    ['mine', () => mine(b, s.port)],
    ['icons', () => icons()],
    ['door', () => door(b, s.port)],
    ['guard', () => guard(b, s.port)],
    ['guide', () => guide(b, s.port)],
    ['fresh', () => fresh(b, s.port)],
    ['setup', () => setup(b, s.port)],
    ['tint', () => tint(b, s.port)],
    ['wayback', () => wayback(b, s.port)],
    ['buried', () => buried(b, s.port)],
    ['agreed', () => agreed(b, s.port)],
    ['read', () => read(b, s.port)],
    ['alive', () => alive(b, s.port)],
    ['opensrc', () => opensrc(b)],
    ['shouting', () => shouting(b, s.port)],
    ['look', () => look(b, s.port)],
    ['reach', () => reach(b, s.port)],
    ['readable', () => readable(b, s.port)],
    ['sheets', () => sheets(b, s.port)],
    ['notices', () => notices(b, s.port)],
    ['install_help', () => install_help(b, s.port)],
    ['firstrun', () => firstrun(b, s.port)],
    ['same', () => same()],
    ['wired', () => wired()],
    ['voice', () => voice()],
    ['instep', () => instep()],
    ['standard', () => standard()],
  ];
  for (const [name, fn] of groups) {
    if (only && only !== name) continue;
    try { await fn(); }
    catch (e) {
      ck('the ' + name + ' group ran to the end', false,
         (e && e.name === 'TimeoutError' ? 'timed out: ' : 'threw: ')
         + String((e && e.message) || e).split('\n')[0].slice(0, 160));
    }
  }
  await b.close(); s.stop();
  console.log(`\n${ok.length} passed, ${bad.length} failed`);
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error('the run itself failed before any group:', e); process.exit(1); });
