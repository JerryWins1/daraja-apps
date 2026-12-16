// STALE SINCE v1.43 (12 Dec): written for the v1.38 first run (one welcome, tips, an example group). Jerry's
// v1.43 rework (spoken walk-through, no example group, no tips) changed that flow; steps 1-3 need rewriting before
// this is trusted again. Noted on the Who's Coming card, 15 Dec.
// Who's Coming, the whole app end to end, the way a first-time person uses it.
// usage: python3 -m http.server 8731   (from the repository root), then  node tools/walk/whoscoming_full.js [outdir]
// Covers: the one welcome and the tips, setup (a bad and a good number), both tabs, groups and people,
// asking all three kinds of question, sending, answering as a guest from the link, the read-only answers
// link, recording answers, remind / copy / close / reopen, the contacts and paste-a-list sheets, coming back
// the next day, a loop that taps every visible control and reports any that changes nothing, and light,
// dark and 1280 wide. Every check must pass and there must be zero page errors.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const BASE = 'http://127.0.0.1:8731/whoscoming/';
const OUT = process.argv[2] || '/tmp/wc_full'; fs.mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0; const errs = [];
const ck = (name, ok, info) => { if (ok) pass++; else fail++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok ? '' : '  <-- ' + JSON.stringify(info === undefined ? '' : info).slice(0, 200))); };

async function run(label, ctxOpts) {
  console.log('\n' + label);
  const b = await chromium.launch(); const c = await b.newContext({ ...ctxOpts, serviceWorkers: 'block' });
  await c.route(/^(sms|whatsapp|tel):/, r => r.abort());
  await c.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://127.0.0.1:8731' }).catch(() => {});
  const p = await c.newPage(); await p.route(/^(sms|whatsapp|tel):/, r => r.abort()); p.on('pageerror', e => errs.push(label + ': ' + e.message));
  let dialogs = 0; p.on('dialog', d => { dialogs++; d.accept(); });
  const shot = n => p.screenshot({ path: `${OUT}/${label.replace(/\W+/g, '_')}_${n}.png` });
  const vis = sel => p.evaluate(s => { const e = document.querySelector(s); return !!(e && e.checkVisibility() && e.getBoundingClientRect().height > 0); }, sel);
  const openForm = async () => { if (!(await vis('#newAsk'))) await p.click('#newAskBtn'); await p.waitForTimeout(150); };
  const gotIt = async () => { if (await p.$('#wcTipOk')) { await p.click('#wcTipOk'); await p.waitForTimeout(150); } };

  // 1 · newcomer
  await p.goto(BASE); await p.waitForTimeout(1500);
  ck('a newcomer sees one welcome screen', await vis('#welcome'));
  ck('  with a start button and a skip, and no page dots', !!(await p.$('#wGo')) && !!(await p.$('#wSkip')) && !(await p.$('#welcome .wdots')));
  ck('  that says it is free', /Free\. Nothing to sign up for/.test(await p.innerText('#welcome')));
  ck('no house tour behind it', !(await vis('#djTour')) && !(await vis('#djSetup')) && !(await vis('#djHello')));
  await shot('01_welcome');
  await p.click('#wSkip'); await p.waitForTimeout(1600);
  ck('after the welcome: the setup box and its tip', await vis('#host') && await vis('#wcTip'));
  ck('  the status lights wait until the number is saved', (await p.$$eval('.light', x => x.length)) === 0);
  await gotIt(); ck('Got it closes the tip', !(await vis('#wcTip')));
  await shot('02_setup');

  // 2 · setup
  await p.fill('#hostPhone', 'abc'); await p.click('#host button:has-text("Save my number")'); await p.waitForTimeout(200);
  ck('a number with letters turns the box red and is not saved', await p.evaluate(() => document.getElementById('hostPhone').classList.contains('bad') && !db.me.phone));
  await p.fill('#hostName', 'Pat'); await p.fill('#hostPhone', '847 555 0100');
  await p.dblclick('#host button:has-text("Save my number")'); await p.waitForTimeout(300);
  ck('a good number saves (a double tap is fine)', await p.evaluate(() => db.me.phone === '847 555 0100'));
  ck('  and the four status lights appear', (await p.$$eval('.light', x => x.length)) === 4);

  // 3 · tabs and People
  await p.click('nav button[data-p="people"]'); await p.waitForTimeout(1500);
  ck('the People tab opens', await vis('#p-people.on'));
  ck('  with its own first-time tip', await vis('#wcTip')); await gotIt();
  await p.click('#p-people button:has-text("Add group")'); await p.waitForTimeout(200);
  const groups0 = await p.evaluate(() => db.groups.length);
  ck('Add group with no name makes nothing', groups0 === 1, groups0);
  await p.fill('#gName', 'Sunday lunch crew'); await p.click('#p-people button:has-text("Add group")'); await p.waitForTimeout(300);
  const gid = await p.evaluate(() => db.groups.find(g => g.name === 'Sunday lunch crew').id);
  ck('a named group is made', !!gid);
  await p.click(`#p-people button[onclick="addPerson('${gid}')"]`).catch(() => {}); await p.waitForTimeout(150);
  ck('Add with no name says what to do', /Type their name first/.test(await p.evaluate(() => (document.getElementById('toast') || {}).textContent || '')));
  for (const [n, ph] of [['Emma', '847 555 0101'], ['Jack', '']]) {
    await p.fill('#pn-' + gid, n); await p.fill('#pp-' + gid, ph); await p.click(`#p-people button[onclick="addPerson('${gid}')"]`); await p.waitForTimeout(150);
  }
  ck('two people added, one without a number', await p.evaluate(g => db.groups.find(x => x.id === g).people.length === 2, gid));
  // the contacts chooser and paste-a-list
  await p.evaluate(g => fromContacts(g), gid); await p.waitForTimeout(250);
  ck('From contacts asks where the contacts are', /Where are your contacts/.test(await p.innerText('#wcSheetIn')));
  await p.click('#wcSheetIn button:has-text("iPhone")'); await p.waitForTimeout(150);
  ck('  and shows that phone’s steps with a Back chip', /Lists/.test(await p.innerText('#wcSheetIn')) && !!(await p.$('#wcSheetIn .djBackB')));
  await p.click('#wcSheetIn .djBackB'); await p.waitForTimeout(150);
  ck('  Back returns to the chooser', /Where are your contacts/.test(await p.innerText('#wcSheetIn')));
  await p.evaluate(() => closeSheet());
  await p.evaluate(g => pasteList(g), gid); await p.waitForTimeout(200);
  await p.fill('#pasteBox', 'Lily 847 555 0102\nPastor Mike'); await p.click('#wcSheetIn button:has-text("Add them all")'); await p.waitForTimeout(250);
  ck('Paste a list adds everyone in it', await p.evaluate(g => db.groups.find(x => x.id === g).people.length === 4, gid));

  // 4 · asking, all three kinds
  await p.click('nav button[data-p="ask"]'); await p.waitForTimeout(200);
  ck('the Questions tab is named in plain words', /Questions/.test(await p.innerText('nav')));
  await openForm(); await p.waitForTimeout(200);
  ck('＋ Ask opens the question form', await vis('#newAsk'));
  await p.selectOption('#askGroup', gid);
  await p.click('#newAsk button:has-text("Save and send")'); await p.waitForTimeout(150);
  ck('an empty question is not saved', await p.evaluate(() => db.asks.length === 0));
  await p.fill('#askQ', 'Sunday lunch at 1 — who is coming?'); await p.fill('#askSlots', 'Salad x2\nDessert');
  await p.click('#newAsk button:has-text("Save and send")'); await p.waitForTimeout(600);
  ck('a Yes/No/Maybe question is saved', await p.evaluate(() => db.asks.length === 1 && db.asks[0].kind === 'yn'));
  await p.evaluate(() => { try { closeSheet(); } catch (e) {} });
  await p.waitForTimeout(1400); await gotIt();
  await openForm(); await p.evaluate(() => document.querySelector('#askKind .chip[data-k="pick"]').click());
  await p.fill('#askQ', 'Which Saturday?'); await p.fill('#askOpts', 'The 6th');
  await p.click('#newAsk button:has-text("Save and send")'); await p.waitForTimeout(200);
  ck('Pick one with a single choice is refused', await p.evaluate(() => db.asks.length === 1));
  await p.fill('#askOpts', 'The 6th\nThe 13th'); await p.click('#newAsk button:has-text("Save and send")'); await p.waitForTimeout(400);
  await p.evaluate(() => { try { closeSheet(); } catch (e) {} });
  await openForm(); await p.evaluate(() => document.querySelector('#askKind .chip[data-k="free"]').click());
  await p.fill('#askQ', 'What should we cook?'); await p.click('#newAsk button:has-text("Save and send")'); await p.waitForTimeout(400);
  await p.evaluate(() => { try { closeSheet(); } catch (e) {} });
  ck('all three kinds are saved', await p.evaluate(() => ['yn', 'pick', 'free'].every(k => db.asks.some(a => a.kind === k))));
  await shot('03_questions');

  // 5 · a guest answers from the link
  const q = await p.evaluate(() => { const a = db.asks.find(x => x.kind === 'yn'); const pp = peopleOf(a.groupId)[0]; return { link: replyLink(a, pp), id: a.id }; });
  const g = await c.newPage(); await g.route(/^(sms|whatsapp|tel):/, r => r.abort()); g.on('pageerror', e => errs.push(label + ' guest: ' + e.message));
  await g.goto(BASE + q.link.slice(q.link.indexOf('?'))); await g.waitForTimeout(1200);
  ck('a guest sees the question with big answer buttons, and no welcome', /Sunday lunch/.test(await g.innerText('#replyMode')) && !(await g.$('#welcome')));
  await g.click('#replyMode button:has-text("Yes")'); await g.waitForTimeout(400);
  if (await g.$('#followSkip')) await g.click('#followSkip');
  await g.waitForTimeout(900);
  ck('after answering, the guest is told what to do next', /Nearly done/.test(await g.innerText('#replyMode')));
  await g.click('#replyMode button:has-text("Choose a different answer")'); await g.waitForTimeout(200);
  ck('  and can choose again', /Sunday lunch/.test(await g.innerText('#replyMode')));
  await g.screenshot({ path: `${OUT}/${label.replace(/\W+/g, '_')}_04_guest.png` }); await g.close();

  // 6 · recording, remind, copy, summary, close, reopen
  await p.evaluate(id => openAsk(id), q.id); await p.waitForTimeout(300);
  await p.click(`#ask-${q.id} .person .ans button:has-text("Yes")`); await p.waitForTimeout(250);
  ck('tapping Yes beside a name records it', await p.evaluate(id => Object.keys(db.asks.find(a => a.id === id).answers).length === 1, q.id));
  ck('  and the dials show the live question', /answered/i.test(await p.innerText('#dials')));
  for (const btn of ['Remind who hasn’t answered', 'Copy the answers', 'Send the summary']) {
    const has = await p.$(`#ask-${q.id} button:has-text("${btn}")`);
    ck(`“${btn}” is on the question card`, !!has);
    if (has) { await has.click(); await p.waitForTimeout(400); await p.evaluate(() => { try { closeSheet(); } catch (e) {} }); }
  }
  // the read-only answers link
  const share = await p.evaluate(id => { try { return shareUrl(db.asks.find(a => a.id === id)); } catch (e) { return ''; } }, q.id);
  if (share) {
    const s = await c.newPage(); s.on('pageerror', e => errs.push(label + ' share: ' + e.message));
    await s.goto(BASE + share.slice(share.indexOf('?'))); await s.waitForTimeout(1200);
    ck('the read-only answers link shows the list', /Sunday lunch/.test(await s.innerText('body')) && !(await s.$('#welcome')));
    await s.close();
  }
  await p.click(`#ask-${q.id} button:has-text("Close")`); await p.waitForTimeout(250);
  ck('Close puts the question away', await p.evaluate(id => db.asks.find(a => a.id === id).closed, q.id));
  await p.click(`#ask-${q.id} button:has-text("Reopen")`); await p.waitForTimeout(250);
  ck('Reopen brings it back', await p.evaluate(id => !db.asks.find(a => a.id === id).closed, q.id));

  // 7 · every visible control does something
  const dead = [];
  for (const pane of ['ask', 'people']) {
    await p.click(`nav button[data-p="${pane}"]`); await p.waitForTimeout(200);
    const n = await p.$$eval(`#p-${pane} button, #host button, #dials button`, x => x.length);
    for (let i = 0; i < n; i++) {
      const d0 = dialogs; const before = await p.evaluate(() => JSON.stringify(db) + document.body.innerHTML.length + (document.getElementById('wcSheet').className) + scrollY);
      const label2 = await p.evaluate(([pn, k]) => { const b = document.querySelectorAll(`#p-${pn} button, #host button, #dials button`)[k]; if (!b || !b.checkVisibility() || b.classList.contains('on')) return null; const t = b.textContent.trim() || b.getAttribute('aria-label'); if (/🗑|Remove|×|✕|Start fresh|WhatsApp|Text the group|Remind|Send|Nudge/.test(t)) return null; b.click(); return t; }, [pane, i]);
      if (!label2) continue;
      await p.waitForTimeout(250);
      if (!p.url().startsWith(BASE)) { await p.goto(BASE); await p.waitForTimeout(800); continue; }
      const after = await p.evaluate(() => JSON.stringify(db) + document.body.innerHTML.length + (document.getElementById('wcSheet').className) + scrollY);
      if (before === after && dialogs === d0 && !(await p.evaluate(() => !!document.activeElement && document.activeElement !== document.body))) dead.push(label2);
      await p.evaluate(() => { try { closeSheet(); } catch (e) {} });
    }
  }
  ck('every visible button does something', dead.length === 0, dead);

  // 8 · the next day
  await p.evaluate(() => { localStorage.setItem('dj_lastopen', '2000-01-01'); });
  await p.reload(); await p.waitForTimeout(3000);
  const up = await p.evaluate(() => Array.from(document.querySelectorAll('body > *')).filter(e => e.id && e.checkVisibility() && getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().height > window.innerHeight * 0.4).map(e => e.id));
  ck('coming back opens straight on the dashboard, nothing over it', up.length === 0 && !(await vis('#welcome')), up);
  ck('  with the questions still there', await p.evaluate(() => db.asks.length === 3));
  await shot('05_nextday');
  await b.close();
}

(async () => {
  await run('phone, dark', { ...devices['iPhone 13'], colorScheme: 'dark' });
  await run('phone, light', { ...devices['iPhone 13'], colorScheme: 'light' });
  await run('Mac, 1280 wide', { viewport: { width: 1280, height: 800 }, colorScheme: 'light' });
  ck('no page errors anywhere', errs.length === 0, errs);
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
