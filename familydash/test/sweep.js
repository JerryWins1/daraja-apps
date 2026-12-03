// usage: node familydash/test/sweep.js <outdir>   (server on :8731). Taps every light, dial, tile, bottom-bar button, menu row and Settings
// question at levels 1, 2 and 3 with the pretend family; reports any error and any screen with no way out, and screenshots those.
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13'], acceptDownloads:true}); const p=await ctx.newPage();
let errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>{ dialogs.push(d.message().slice(0,80)); d.dismiss().catch(()=>{}); }); let dialogs=[];
const OUT=process.argv[2]; let n=0; const bad=[];
await p.addInitScript(()=>{ try{ localStorage.setItem('dj_seen_familydash_tour','1'); localStorage.setItem('dj_seen_familydash_tourmain','1'); }catch(e){} });   /* the first-time tour is walk.js's job; these tests start past it */
await p.goto('http://localhost:8731/familydash/?practice=fresh'); await p.waitForTimeout(700);
await p.evaluate(()=>{ gvExample(); db.mode=''; db.gv={job:'',step:0,log:[],chat:[]}; save(); });
const state=()=>p.evaluate(()=>{ const vis=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'; const sh=document.getElementById('sheet'); const c=document.querySelector('.gdc');
  const on = c ? 'CHAT' : (sh&&sh.classList.contains('on') ? 'SHEET' : 'MAIN'); const root = c||((on==='SHEET')?sh:document.getElementById('main'));
  const btns=[...root.querySelectorAll('button,a,[role=button],.tap')].filter(vis).map(x=>x.innerText.trim()).filter(Boolean);
  const out = on==='MAIN' || btns.some(t=>/close|done|✕|×|dashboard|back|looks right|cancel|not now|later/i.test(t));
  return { on, title:(root.querySelector('h3,.gdcH,h2')||{}).innerText||root.innerText.slice(0,50), out, txt:root.innerText.replace(/\s+/g,' ').slice(0,80) }; });
for(const L of [1,2,3]){
  await p.goto('http://localhost:8731/familydash/'); await p.waitForTimeout(500);
  await p.evaluate(L=>{ db.level=L; save(); }, L);
  const targets = await p.evaluate(()=>{ const T=[]; document.querySelectorAll('#fmPilot button.lt,.gldial,.gtile:not(.fmPinAdd),.fmPinAdd,.bar button,.tb').forEach(e=>{ const oc=e.getAttribute('onclick'); if(oc && oc!=='newMonth()') T.push(['tap',oc,e.innerText.replace(/\s+/g,' ').trim().slice(0,30)]); });
    ['check','reports','budget','home'].forEach(k=>{ try{ toolRows(k).filter(Boolean).forEach(r=>T.push([k,r[0],r[1]])); }catch(e){ T.push(['ERR',k,String(e)]); } });
    try{ SQ.forEach((q,i)=>T.push(['settings','setupQ('+i+',1)',q.ask.slice(0,40)])); }catch(e){}
    const seen={}; return T.filter(t=>!/budgetXlsx|backup|Xlsx|print|newMonth|mapRefresh|checkFolder|dirIn/i.test(t[1]) && !seen[t[1]] && (seen[t[1]]=1)); });
  for(const [k,js,label] of targets){
    await p.goto('http://localhost:8731/familydash/'); await p.waitForTimeout(350);
    await p.evaluate(L=>{ db.level=L; save(); render(); }, L);
    errs=[]; dialogs=[];
    await p.evaluate(js=>{ try{ (new Function(js))(); }catch(e){ window.__e=String(e); } }, js); await p.waitForTimeout(450);
    const e2 = await p.evaluate(()=>window.__e||''); const st=await state(); n++;
    const prob = [...errs, e2].filter(Boolean);
    const line=`L${L} ${k} | ${label} | ${st.on} | ${String(st.title).replace(/\s+/g,' ').slice(0,40)}${prob.length?' | ERROR '+prob.join(';'):''}${!st.out?' | NO WAY OUT':''}${dialogs.length?' | dialog: '+dialogs.join(';'):''}`;
    if(prob.length || !st.out){ bad.push(line); await p.screenshot({path:OUT+'/bad_'+n+'.png'}); }
    console.log(line);
  }
}
console.log('\nTOTAL',n,'PROBLEMS',bad.length); bad.forEach(x=>console.log('  '+x)); await b.close();})();
