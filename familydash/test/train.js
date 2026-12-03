// Builds the "Tap here" training from the real app. It walks a script the way a person would, and before each tap
// it takes a screenshot and records where the button is, so the pointer is always on the real button.
// usage: node familydash/test/train.js familydash/test/train_family.json <outdir>   (server on :8731)
const { chromium, devices } = require('playwright'); const fs = require('fs');
const [,, scriptPath, out = 'train'] = process.argv; const S = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
fs.mkdirSync(out, { recursive:true });
(async()=>{ const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] });
  try{ const jz = require.resolve('jszip/dist/jszip.min.js'); await ctx.route('**/jszip.min.js', r => r.fulfill({ path:jz, contentType:'application/javascript' })); }catch(e){}
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', x => errs.push(x.message)); p.on('dialog', d => d.accept());
  await p.addInitScript(()=>{ try{ localStorage.setItem('dj_seen_familydash_tour','1'); localStorage.setItem('dj_seen_familydash_tourmain','1'); }catch(e){} });   /* the first-time tour is walk.js's job; these tests start past it */
await p.goto(S.url || 'http://localhost:8731/familydash/?practice=fresh'); await p.waitForTimeout(1500);
  const clean = () => p.evaluate(() => { document.querySelectorAll('#djTour,#djHello,#djMenu,#djA2HS,#djUpdated,#djSaved').forEach(x => x.remove()); var t = document.getElementById('toast'); if(t){ t.classList.remove('on'); t.style.display = 'none'; } });
  await clean();
  // find the button by its words, topmost layer first; scroll it to the middle and return its box
  const find = (txt, sel) => p.evaluate(([txt, sel]) => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden'; };
    const nz = x => (x || '').toLowerCase().replace(/[^a-z0-9’' ]+/g, ' ').replace(/\s+/g, ' ').trim();
    let hit = null;
    if(sel) hit = document.querySelector(sel);
    else { const sh = document.getElementById('sheet'); const layers = [sh && sh.classList.contains('on') ? document.getElementById('sheetIn') : null, document.querySelector('.gdc'), document.body].filter(Boolean);
      for(const L of layers){ const all = [...L.querySelectorAll('button, .tap, a, [onclick]')].filter(vis); hit = all.find(e => nz(e.innerText || e.textContent) === nz(txt)) || all.find(e => nz(e.innerText || e.textContent).startsWith(nz(txt))) || all.find(e => nz(e.innerText || e.textContent).includes(nz(txt))); if(hit) break; } }
    if(!hit) return null; hit.scrollIntoView({ block:'center' }); window.__hit = hit;
    const r = hit.getBoundingClientRect(); return { x:r.left / innerWidth, y:r.top / innerHeight, w:r.width / innerWidth, h:r.height / innerHeight }; }, [txt, sel || '']);
  const steps = []; let n = 0;
  for(const st of S.steps){
    if(st.type){ await p.fill(st.into, st.type); await p.waitForTimeout(150); }
    if(!st.tap && !st.click) continue;
    const box = await find(st.tap, st.click); if(!box){ errs.push('not found: ' + (st.tap || st.click)); continue; }
    await p.waitForTimeout(700); await clean(); await p.waitForTimeout(80);
    if(st.teach){ const r2 = await p.evaluate(() => { const r = window.__hit.getBoundingClientRect(); return { x:r.left / innerWidth, y:r.top / innerHeight, w:r.width / innerWidth, h:r.height / innerHeight }; }); Object.assign(box, r2); }
    if(st.teach){ n++; const f = 'step' + String(n).padStart(2, '0') + '.png'; await p.screenshot({ path:out + '/' + f }); steps.push({ img:f.replace('.png', '.jpg'), box:[box.x, box.y, box.w, box.h].map(v => +v.toFixed(4)), say:st.teach, part:st.part || '' }); }
    await p.evaluate(() => { window.__hit.click(); var t = document.getElementById('toast'); if(t) t.style.display = ''; }); await p.waitForTimeout(st.wait || 450);
    if(await p.evaluate(() => document.getElementById('sheet').classList.contains('on')) && st.closeSheet) await p.evaluate(() => closeSheet());
  }
  fs.writeFileSync(out + '/steps.json', JSON.stringify(steps, null, 1));
  console.log('teaching steps', steps.length, '| problems', errs.length); errs.forEach(e => console.log('  ', e)); await b.close(); })();
