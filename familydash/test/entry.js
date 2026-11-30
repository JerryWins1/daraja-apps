// usage: node familydash/test/entry.js <outdir>   (server on :8731). What a person sees 0.15–3s after opening, fresh and returning: all must be the same screen.
// what a person sees in the first seconds after opening, fresh and returning
const { chromium, devices } = require('playwright');
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
const grab=async(tag)=>{ const out=[]; for(const ms of [150,400,800,1500,3000]){ await p.waitForTimeout(ms - (out.length? [150,400,800,1500,3000][out.length-1]:0)); out.push(ms+': '+await p.evaluate(()=>{ const m=document.getElementById('main'); const t=(document.querySelector('.gdc')?'[CHAT] ':'')+(document.getElementById('sheet')&&document.getElementById('sheet').classList.contains('on')?'[SHEET] ':'')+(m?m.innerText.replace(/\s+/g,' ').slice(0,90):'(no main)'); return t; })); await p.screenshot({path:process.argv[2]+'/en_'+tag+'_'+ms+'.png'}); } console.log(tag); out.forEach(x=>console.log('  '+x)); };
await p.goto('http://localhost:8731/familydash/?practice=fresh'); await grab('fresh');
await p.evaluate(()=>{ gvExample(); db.mode=''; db.gv={job:'',step:0,log:[],chat:[]}; save(); });
await p.goto('http://localhost:8731/familydash/'); await grab('returning');
await b.close();})();
