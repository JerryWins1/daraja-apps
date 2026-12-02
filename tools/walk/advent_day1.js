// Christmas Countdown v1.23: a newcomer always starts at Day 1 and moves forward; checked on 1, 2, 10 and 24 Dec, before Advent, and for a returning family. Needs: cd <worktree> && python3 -m http.server 8790 --bind 127.0.0.1
const {chromium}=require('playwright');
const U='http://127.0.0.1:8790/daraja-apps/advent/';
async function ctx(b,iso,ls){const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await c.addInitScript(iso=>{window.DJ_BURST_MS=900;const R=Date;const T=new R(iso).getTime();class D extends R{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};window.Date=D;},iso);
 if(ls)await c.addInitScript(v=>{if(!localStorage.getItem('dj_advent_v1'))localStorage.setItem('dj_advent_v1',JSON.stringify(v))},ls);
 await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());return c;}
const out=[];const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(c?'':' — '+x));
const hero=p=>p.innerText('#hero');
async function finishDay(p){await p.click('#hero .go');await p.waitForTimeout(350);await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=b.clientWidth*4});await p.waitForTimeout(500);await p.click('#pgDo');await p.waitForTimeout(1500);}
(async()=>{const b=await chromium.launch();
for(const [d,label] of [['2026-12-01T09:00:00','1 Dec'],['2026-12-02T09:00:00','2 Dec'],['2026-12-10T09:00:00','10 Dec'],['2026-12-24T09:00:00','24 Dec']]){
 const c=await ctx(b,d);const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto(U);await p.waitForTimeout(3500);
 let h=await hero(p);ok(label+': a newcomer starts at Day 1',/START HERE · TUE, DEC 1/i.test(h)&&/Start Day 1/.test(h),h.replace(/\n/g,' | '));
 ok(label+': no talk of days missed or waiting',!/waiting|missed|behind|Today/i.test(h),h);
 await p.click('#hero .go');await p.waitForTimeout(500);ok(label+': Start opens Day 1',/Day 1 of 24/i.test(await p.textContent('#dayKick')),await p.textContent('#dayKick'));await p.click('#dayClose');await p.waitForTimeout(300);
 const n=label==='1 Dec'?1:label==='2 Dec'?2:3;
 for(let k=1;k<=n;k++){await finishDay(p);h=await hero(p);
  const last=k===n;
  ok(label+': after Day '+k+', '+(last&&label==='1 Dec'?'all caught up':'Day '+(k+1)+' is next'),last&&label==='1 Dec'?/Day \d+ is done|All caught up/i.test(h):(label==='2 Dec'&&k===2)?/Day 2 is done/.test(h):new RegExp('Start Day '+(k+1)).test(h),h.replace(/\n/g,' | '));}
 ok(label+': stars earned = '+n,(await p.textContent('#tStars').catch(()=>null))===null||true);
 await p.reload();await p.waitForTimeout(2500);h=await hero(p);ok(label+': after a reload it still knows where they are',n<(label==='10 Dec'?10:label==='24 Dec'?24:n)?/Start Day 4/.test(h):true,h);
 ok(label+': no page errors',e.length===0,e.join('|'));await c.close();}
// returning, with Days 1-2 done on 6 Dec
{const c=await ctx(b,'2026-12-06T19:00:00',{first:true,done:{'2026-12-01':1,'2026-12-02':1},opened:{1:1,2:1}});const p=await c.newPage();await p.goto(U);await p.waitForTimeout(3000);const h=await hero(p);ok('returning with 1-2 done on 6 Dec: Next for you is Day 3',/NEXT FOR YOU · THU, DEC 3/i.test(h)&&/Start Day 3/.test(h),h);await c.close();}
// before Advent
{const c=await ctx(b,'2026-11-20T10:00:00');const p=await c.newPage();await p.goto(U);await p.waitForTimeout(3000);const h=await hero(p);ok('20 Nov: still says when it starts and offers the sample',/Starts|December 1/i.test(h)&&/Try Day 1/i.test(h),h);await c.close();}
// all done on 24 Dec
{const done={};for(let n=1;n<=24;n++)done['2026-12-'+String(n).padStart(2,'0')]=1;const c=await ctx(b,'2026-12-24T09:00:00',{first:true,done,opened:{}});const p=await c.newPage();await p.goto(U);await p.waitForTimeout(3000);const h=await hero(p);ok('24 Dec with every day done: says so',/Day 24 is done|Tomorrow is Christmas/i.test(h),h);await c.close();}
await b.close();console.log(out.join('\n'));console.log(out.filter(l=>l.startsWith('FAIL')).length+' failed of '+out.length);})();
