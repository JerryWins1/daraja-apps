// usage: node familydash/test/break.js <outdir>   (server on :8731). Prints each screen's last lines and any repeated line; read the screenshots.
// try to break Family Money's setup chat the way a careless person would; screenshot after each
const { chromium, devices } = require('playwright'); const D=process.argv[2];
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPad (gen 7)']}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>{errs.push('dialog: '+d.message()); d.accept();});
try{ const jz=require.resolve('jszip/dist/jszip.min.js'); await ctx.route('**/jszip.min.js', r=>r.fulfill({path:jz,contentType:'application/javascript'})); }catch(e){}
let n=0; const shot=async(lbl)=>{ n++; await p.evaluate(()=>document.querySelectorAll('#djTour,#djHello,#djMenu,#djA2HS,#djUpdated').forEach(x=>x.remove())); await p.evaluate(()=>{const b=document.getElementById('gdcB'); if(b) b.scrollTop=b.scrollHeight;}); await p.screenshot({path:`${D}/${String(n).padStart(2,'0')}.png`}); const t=await p.evaluate(()=>{ const A=[...document.querySelectorAll('.gdc .gdcA, .gdc .gdcM')].map(x=>x.innerText.replace(/\s+/g,' ').slice(0,70)); const dup=A.filter((x,i)=>i&&x===A[i-1]&&x.length>20); return {last:A.slice(-2), dup, sheet:document.getElementById('sheet').classList.contains('on')?document.getElementById('sheetIn').innerText.slice(0,80).replace(/\s+/g,' '):''}; }); console.log(n, lbl, JSON.stringify(t)); };
const tap=async(t)=>{ const ok=await p.evaluate(t=>{ const sh=document.getElementById('sheet'); const L=[sh.classList.contains('on')?document.getElementById('sheetIn'):null, document.querySelector('.gdc'), document.body].filter(Boolean); for(const l of L){ const B=[...l.querySelectorAll('button')].filter(x=>x.offsetParent); const h=B.find(x=>x.innerText.trim()===t)||B.find(x=>x.innerText.trim().startsWith(t)); if(h){ h.click(); return true; } } return false; }, t); if(!ok) console.log('   !! no button', t); await p.waitForTimeout(500); };
await p.addInitScript(()=>{ try{ localStorage.setItem('dj_seen_familydash_tour','1'); localStorage.setItem('dj_seen_familydash_tourmain','1'); }catch(e){} });   /* the first-time tour is walk.js's job; these tests start past it */
await p.goto('http://localhost:8731/familydash/?practice=fresh'); await p.waitForTimeout(1500);
await p.click('#chatBtn'); await p.waitForTimeout(500); await p.evaluate(()=>{ document.querySelector('.gdc .lvb').click(); }); await p.waitForTimeout(400);
await tap('Make the empty folders for me'); await shot('folders zip (download)');
await tap('I have them ready'); 
await tap('Next ›'); await shot('Next with nothing chosen');
await tap('Me and my spouse'); await p.fill('#qP',''); await tap('Next ›'); await shot('spouse, no names');
await tap('‹ Back'); await shot('Back');
await tap('Me and my spouse'); await p.fill('#qP','   '); await tap('Next ›'); await shot('spouse, spaces for names');
await tap('Pick Family Money.zip'); await shot('pick zip (cancelled picker)');
await tap('Use the example statements'); await tap('Use the example statements'); await shot('double tap example');
await tap('Yes — let me name them'); await shot('homes: let me name them');
await tap('Next ›'); await shot('homes Next with nothing');
await tap('⏸ Pause'); await shot('paused');
await tap('▶ Continue where we left off'); await shot('continued');
for(let i=0;i<3;i++){ const ok=await p.evaluate(()=>{const B=[...document.querySelectorAll('.gdcChips button')].find(b=>/No, just one|One car|Yes, that’s right|Next ›/.test(b.innerText)); if(B){B.click(); return B.innerText;} return null;}); await p.waitForTimeout(500); }
await shot('after found');
await tap('＋ A new category'); await p.evaluate(()=>{ const i=document.getElementById('gvNewN'); if(i) i.value=''; }); await p.evaluate(()=>{const b=document.querySelector('#gvNewRow button.rec'); b&&b.click();}); await p.waitForTimeout(400); await shot('new category with empty name');
await p.evaluate(()=>{ const i=document.getElementById('gvNewN'); if(i) i.value='<b>x</b>'; }); await p.evaluate(()=>{const b=document.querySelector('#gvNewRow button.rec'); b&&b.click();}); await p.waitForTimeout(400); await shot('new category named with html');
for(let i=0;i<8;i++) await tap('Not sure — keep it for later');
await shot('after not sure');
await tap('Done — show me the dashboard'); await shot('dashboard');
// budget with bad numbers
await p.evaluate(()=>setLevel(2)); await p.waitForTimeout(600); await tap('Yes, use these'); await p.evaluate(()=>{ const I=[...document.querySelectorAll('[data-amt]')]; if(I[0]) I[0].value='abc'; if(I[1]) I[1].value='-500'; if(I[2]) I[2].value='99999999'; gvAmtTot(); }); await shot('budget bad numbers typed');
await tap('Use this budget'); await shot('budget saved with bad numbers'); await p.evaluate(()=>{ [...document.querySelectorAll('[data-amt]')].slice(0,3).forEach(i=>i.value='100'); }); await tap('Use this budget');
await p.evaluate(()=>{ const i=document.getElementById('gvYrIn'); if(i) i.value='twelve hundred'; }); await p.evaluate(()=>{const b=document.querySelector('.gvNum button'); b&&b.click();}); await p.waitForTimeout(400); await shot('yearly letters');
await p.fill('#gdcQ','-300'); await p.click('.gdcType button'); await p.waitForTimeout(500); await shot('typed -300 in chat box');
console.log('budget lines', await p.evaluate(()=>p1Cats().slice(0,3).map(c=>c.name+':'+c.budget)));
console.log('errs', errs); await b.close(); })();
