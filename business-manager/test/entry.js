/* What a person sees in the first 12 seconds after opening Business Manager, fresh and returning (docs/app-design.md §4).
   All moments must show the same screen, with no box opening over it, and a returning person gets no set-up offer.
   The house's once-a-day hello (#djHello, a small note that floats at the top and fades) is reported, not failed: it belongs to the house.
   So is the house's one-time Add to Home Screen card (#djA2HS) on an iPhone's second visit — reported to the house chat, 29 Nov.
   usage: python3 -m http.server 8765 &   node business-manager/test/entry.js [outdir]   (BM_URL to override) */
const { chromium, devices } = require('playwright');
const BASE = process.env.BM_URL || 'http://localhost:8765/business-manager/', OUT = process.argv[2] || '';
const T = [150, 400, 800, 1500, 3000, 6000, 12000];
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage(); let bad = 0;
  const look = () => p.evaluate(() => { const vis = id => { const e = document.getElementById(id); if(!e) return false; const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.offsetParent !== null || (s.position === 'fixed' && s.display !== 'none'); };
    const over = ['djSetup', 'djMenu', 'djTour', 'djGuide'].filter(vis).concat(document.querySelector('.shade') ? ['sheet'] : []);
    const m = document.getElementById('main'), bg = getComputedStyle(document.body).backgroundImage.slice(0, 30) || getComputedStyle(document.body).backgroundColor;
    return { hello:vis('djHello'), a2hs:vis('djA2HS'), screen:(document.getElementById('ttl') || {}).textContent + ' | ' + (m ? m.innerText.replace(/\s+/g, ' ').slice(0, 60) : '(no main)'), over:over.join(','), bg:bg }; });
  const grab = async tag => { const seen = []; let t0 = 0; for(const ms of T){ await p.waitForTimeout(ms - t0); t0 = ms; const L = await look(); seen.push(L); if(OUT) await p.screenshot({ path:OUT + '/en_' + tag + '_' + ms + '.png' }); }
    console.log(tag); seen.forEach((L, i) => console.log('  ' + T[i] + 'ms  ' + L.screen + (L.over ? '  [over: ' + L.over + ']' : '') + (L.hello ? '  (the house\'s daily hello note, fades by itself)' : '') + (L.a2hs ? '  (NOTE: the house\'s one-time Add to Home Screen card is over the page)' : '') + '  bg:' + L.bg));
    const screens = new Set(seen.map(L => L.screen.split(' | ')[0])), overs = new Set(seen.map(L => L.over));
    if(screens.size > 1 || overs.size > 1){ bad++; console.log('  FAIL: the screen or what sits over it changes while opening'); } else console.log('  PASS: one steady screen'); return seen; };
  await p.goto(BASE); await grab('fresh');
  await p.evaluate(() => { try{ BM.keepDemo(); }catch(e){} }); await p.waitForTimeout(500);
  await p.goto(BASE); const r = await grab('returning');
  if(r.some(L => /djSetup|djMenu/.test(L.over))){ bad++; console.log('  FAIL: a returning person is offered set-up or a start menu'); }
  await b.close(); console.log(bad ? bad + ' problem(s)' : 'all steady'); process.exit(bad ? 1 : 0); })();
