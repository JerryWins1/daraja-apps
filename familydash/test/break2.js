// usage: node familydash/test/break2.js <outdir>   (server on :8731). Round 2: the monthly check-up, Level 1 to 3, balances, Back inside a job.
const { chromium, devices } = require('playwright'); const D=process.argv[2];
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>{errs.push('dialog: '+d.message()); d.accept();});
let n=0; const shot=async(lbl)=>{ n++; await p.evaluate(()=>{const b=document.getElementById('gdcB'); if(b) b.scrollTop=b.scrollHeight;}); await p.screenshot({path:`${D}/${String(n).padStart(2,'0')}.png`}); const t=await p.evaluate(()=>{ const A=[...document.querySelectorAll('.gdc .gdcA, .gdc .gdcM')].map(x=>x.innerText.replace(/\s+/g,' ').slice(0,80)); const dup=A.filter((x,i)=>A.indexOf(x)!==i&&x.length>25&&!/^✓/.test(x)); return {last:A.slice(-2), dup, chat:!!document.querySelector('.gdc'), sheet:document.getElementById('sheet').classList.contains('on')?document.getElementById('sheetIn').innerText.slice(0,60).replace(/\s+/g,' '):'', chips:[...document.querySelectorAll('.gdcChips button')].map(b=>b.innerText.slice(0,30))}; }); console.log(n, lbl, JSON.stringify(t)); };
const tap=async(t)=>{ const ok=await p.evaluate(t=>{ const sh=document.getElementById('sheet'); const L=[sh.classList.contains('on')?document.getElementById('sheetIn'):null, document.querySelector('.gdc'), document.body].filter(Boolean); for(const l of L){ const B=[...l.querySelectorAll('button')].filter(x=>x.offsetParent); const h=B.find(x=>x.innerText.trim()===t)||B.find(x=>x.innerText.trim().startsWith(t)); if(h){ h.click(); return true; } } return false; }, t); if(!ok) console.log('   !! no button', t); await p.waitForTimeout(500); };
await p.addInitScript(()=>{ try{ localStorage.setItem('dj_seen_familydash_tour','1'); localStorage.setItem('dj_seen_familydash_tourmain','1'); }catch(e){} });   /* the first-time tour is walk.js's job; these tests start past it */
await p.goto('http://localhost:8731/familydash/?practice=fresh'); await p.waitForTimeout(1500);
await p.evaluate(()=>{ document.querySelectorAll('#djTour,#djHello,#djMenu,#djA2HS,#djUpdated').forEach(x=>x.remove()); gvExample(); db.level=1; db.sqDone=db.sqDone||{}; SQ.forEach(q=>db.sqDone[q.ask]=1); db.setup=true; db.mode=''; db.gv={job:'',step:0,log:[],chat:[]}; save(); render(); }); await p.waitForTimeout(600);
// monthly
await p.evaluate(()=>gvStart('month')); await p.waitForTimeout(500); await shot('month start');
await tap('Skip for now'); await shot('skip statements');
await tap('⏸ Pause'); await tap('▶ Continue where we left off'); await shot('pause/continue in month');
for(let i=0;i<8;i++){ const c=await p.evaluate(()=>[...document.querySelectorAll('.gdcChips button')].map(b=>b.innerText)); if(c.some(x=>/^Next$/.test(x))) await tap('Next'); else if(c.some(x=>/Not sure/.test(x))) await tap('Not sure — keep it for later'); else break; }
await shot('month end');
await tap('Done for now'); await shot('after done');
// level 3 mid-way: balances with nonsense
await p.evaluate(()=>setLevel(3)); await p.waitForTimeout(700); await shot('level 1 to 3: budget first'); await tap('Yes, use these'); await tap('Use this budget'); for(let i=0;i<6;i++){ await tap('I don’t know yet — ask me later'); } await shot('budget end'); await tap('Done for now'); await tap('Done'); await shot('level 3 worth start');
await p.evaluate(()=>{ const i=document.getElementById('gvBalIn'); if(i) i.value='lots'; }); await p.evaluate(()=>{const b=document.querySelector('.gvNum button'); b&&b.click();}); await p.waitForTimeout(300); await shot('balance letters');
await p.evaluate(()=>{ const i=document.getElementById('gvBalIn'); if(i) i.value='12,500'; }); await p.evaluate(()=>{const b=document.querySelector('.gvNum button'); b&&b.click();}); await p.waitForTimeout(400); await shot('balance 12,500');
await tap('‹ Back'); await shot('back on balance');
await tap('Later for all'); await shot('later for all');
await tap('Done for now'); await tap('Done'); await shot('after worth');
// level down to 1 while a chat is open
await p.evaluate(()=>gvStart('budget')); await p.waitForTimeout(400); await p.evaluate(()=>{ db.level=1; save(); render(); }); await p.waitForTimeout(400); await shot('budget chat at level 1');
await tap('⏸ Pause'); await shot('paused');
console.log('net worth known', await p.evaluate(()=>nwKnown()), 'errs', errs); await b.close(); })();
