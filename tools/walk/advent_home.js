// Christmas Countdown v1.25/1.26: the calendar lives on Home under the one big button; the extras are named in a row; every end has a way back.
// Needs: cd <parent of daraja-apps> && python3 -m http.server 8790 &
const {chromium}=require('playwright');
const U='http://127.0.0.1:8790/daraja-apps/advent/';
const out=[];const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(c?'':' — '+x));
async function ctx(b,iso,ls,real){const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await c.addInitScript(([iso,real])=>{if(!real)window.DJ_BURST_MS=900;const R=Date;const T=new R(iso).getTime();class D extends R{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};window.Date=D;},[iso,real]);
 if(ls)await c.addInitScript(v=>{if(!localStorage.getItem('dj_advent_v1'))localStorage.setItem('dj_advent_v1',JSON.stringify(v))},ls);
 await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());return c;}
const vis=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'},sel);
(async()=>{const b=await chromium.launch();
// Dec 2, days 1-2 done
let c=await ctx(b,'2026-12-02T09:00:00',{first:true,done:{'2026-12-01':1,'2026-12-02':1},opened:{1:1,2:1},ver:'kjv'});let p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto(U);await p.waitForTimeout(3000);
ok('Home shows the calendar with 24 days and Christmas Day',await p.evaluate(()=>document.querySelectorAll('#home #doors .door, body > .wrap #doors .door, #doors .door').length)===25&&await vis(p,'#doors'));
ok('the calendar is on Home, not inside More',await p.evaluate(()=>!document.getElementById('moreSheet').contains(document.getElementById('doors'))));
const h=await p.innerText('#hero');ok('Dec 2, Days 1–2 done: "Day 3 opens tomorrow", no button to start Day 3',/Day 2 is done/.test(h)&&/Day 3 opens tomorrow/.test(h)&&!/Start Day 3/.test(h),h);
ok('stars show on the calendar',await p.evaluate(()=>document.querySelectorAll('#doors .door.done').length)===2);
const chips=await p.evaluate(()=>[...document.querySelectorAll('#alsoRow button')].map(b=>b.textContent));
ok('the extras are named under the calendar',['Evening reminder','Our stars','Wreath','Word size','Bible version','Church kit','Help'].every(w=>chips.some(c=>c.includes(w))),chips.join('|'));
// chip opens More at that card
await p.evaluate(()=>{[...document.querySelectorAll('#alsoRow button')].find(b=>/Bible version/.test(b.textContent)).click()});await p.waitForTimeout(500);
ok('tapping "Bible version" opens More on that card',await p.evaluate(()=>{const d=document.getElementById('moreDeck'),i=Math.round(d.scrollLeft/d.clientWidth);return document.getElementById('moreSheet').classList.contains('on')&&[...d.children].filter(x=>!x.hidden)[i].id==='verCard'}));
// walk to Help; Back to Home there
await p.evaluate(()=>{moGo(moCards().length-1,true)});await p.waitForTimeout(400);
ok('the last More card has a visible "Back to Home" button',await vis(p,'#helpHome'));
await p.click('#helpHome');await p.waitForTimeout(400);
ok('"Back to Home" returns to Home',await p.evaluate(()=>!document.getElementById('moreSheet').classList.contains('on'))&&await vis(p,'#hero'));
// tapping an open door from Home opens that day; a locked one only explains
await p.click('#doors .door[data-n="2"]');await p.waitForTimeout(500);
ok('tapping Day 2 on the calendar opens Day 2',/Day 2 of 24/i.test(await p.textContent('#dayKick')),await p.textContent('#dayKick'));
// last page of a finished day ends in Home
await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=b.clientWidth*(PG.length-1)});await p.waitForTimeout(600);
ok('a finished day\'s last page ends in a Home button',await vis(p,'#pgNext')&&/Home/.test(await p.textContent('#pgNext')),await p.textContent('#pgNext'));
await p.click('#pgNext');await p.waitForTimeout(500);
ok('that button goes Home',await p.evaluate(()=>!document.getElementById('daySheet').classList.contains('on')));
ok('no page errors',e.length===0,e.join('|'));await c.close();
// Dec 3, only Day 1 done: next day is Day 2, never Day 3 or later; finishing it lands on Home with the star
c=await ctx(b,'2026-12-03T09:00:00',{first:true,done:{'2026-12-01':1},opened:{1:1},ver:'kjv'});p=await c.newPage();await p.goto(U);await p.waitForTimeout(3000);
let h2=await p.innerText('#hero');ok('Dec 3, Day 1 done: the big button says Start Day 2',/Start Day 2/.test(h2),h2);
await p.click('#hero .go');await p.waitForTimeout(500);await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=b.clientWidth*(PG.length-1)});await p.waitForTimeout(600);
await p.click('#pgDo');await p.waitForTimeout(1500);
h2=await p.innerText('#hero');ok('after Day 2 the big button says Start Day 3 (today)',/Start Day 3/.test(h2),h2);
ok('Day 2 now has a star on the calendar',await p.evaluate(()=>document.querySelector('#doors .door[data-n="2"]').classList.contains('done')));
await p.click('#hero .go');await p.waitForTimeout(500);await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=b.clientWidth*(PG.length-1)});await p.waitForTimeout(600);await p.click('#pgDo');await p.waitForTimeout(1500);
h2=await p.innerText('#hero');ok('after Day 3 it stops at today: "Day 3 is done", no Start Day 4',/Day 3 is done/.test(h2)&&!/Start Day 4/.test(h2),h2);
await c.close();
// Christmas Day page: last page has a way home
c=await ctx(b,'2026-12-25T09:00:00',{first:true,done:{},opened:{},ver:'kjv'});p=await c.newPage();await p.goto(U);await p.waitForTimeout(3000);
await p.evaluate(()=>openDay(25));await p.waitForTimeout(500);await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=b.clientWidth*(PG.length-1)});await p.waitForTimeout(600);
ok('Christmas Day: the last page ends in a Home button',await vis(p,'#pgNext')&&/Home/.test(await p.textContent('#pgNext')),await p.textContent('#pgNext'));
await c.close();
// v1.26: the wreath is in the top box on Home, lit as it stands, and the candle flickers (unless reduced motion)
{const c=await ctx(b,'2026-12-02T09:00:00',{first:true,done:{'2026-12-01':1,'2026-12-02':1},opened:{1:1,2:1},ver:'kjv'});const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto(U);await p.waitForTimeout(3000);
 ok('the top box on Home shows the Advent wreath',await p.locator('#hero .hwreath svg').count()===1&&await vis(p,'#hero .hwreath svg'));
 ok('on Dec 2 one candle is lit (Hope, lit 29 Nov)',await p.locator('#hero .hwreath g.lit').count()===1);
 ok('a lit candle\'s flame is animated',await p.evaluate(()=>/flick/.test(getComputedStyle(document.querySelector('#hero .hwreath g.lit .flame')).animationName)));
 ok('the calendar is 6 days across',await p.evaluate(()=>getComputedStyle(document.getElementById('doors')).gridTemplateColumns.split(' ').length)===6);
 ok('the first screen still shows the button without scrolling',await p.evaluate(()=>{const r=document.querySelector('#hero .go').getBoundingClientRect();return r.bottom<=innerHeight}));
 ok('no page errors (wreath)',e.length===0,e.join('|'));await c.close();}
{const c2=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});await c2.addInitScript(()=>{const R=Date,T=new R('2026-12-02T09:00:00').getTime();class D extends R{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};window.Date=D;localStorage.setItem('dj_advent_v1',JSON.stringify({first:true,done:{'2026-12-01':1,'2026-12-02':1},opened:{}}))});await c2.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());const q=await c2.newPage();await q.goto(U);await q.waitForTimeout(2500);
 ok('reduced motion: the flame holds still',await q.evaluate(()=>getComputedStyle(document.querySelector('#hero .hwreath g.lit .flame')).animationName==='none'));await c2.close();}
// v1.27: the starburst. A real phone gets two seconds of it, and the finished day stays open that long (Diane missed the old one: under a second).
{const c=await ctx(b,'2026-12-03T09:00:00',{first:true,done:{'2026-12-01':1},opened:{1:1},ver:'kjv'},true);const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto(U);await p.waitForTimeout(3000);
 await p.click('#hero .go');await p.waitForTimeout(500);await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=b.clientWidth*(PG.length-1)});await p.waitForTimeout(600);
 await p.click('#pgDo');await p.waitForTimeout(450);
 ok('starburst: a big star is showing within half a second',await p.evaluate(()=>{const b=document.getElementById('burst');return b.classList.contains('go')&&b.querySelectorAll('i').length===8&&parseFloat(getComputedStyle(b.querySelector('.bigstar')).fontSize)>=140}));
 await p.waitForTimeout(750);
 ok('starburst: at 1.2 seconds the star is still on screen and the day is still open',await p.evaluate(()=>document.getElementById('burst').classList.contains('go')&&document.getElementById('daySheet').classList.contains('on')));
 await p.waitForTimeout(1400);
 ok('starburst: by 2.6 seconds it is over and the day has closed with its star',await p.evaluate(()=>!document.getElementById('burst').classList.contains('go')&&!document.getElementById('daySheet').classList.contains('on')&&document.querySelector('#doors .door[data-n="2"]').classList.contains('done')));
 ok('no page errors (starburst)',e.length===0,e.join('|'));await c.close();}
{const c2=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});await c2.addInitScript(()=>{const R=Date,T=new R('2026-12-03T09:00:00').getTime();class D extends R{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};window.Date=D;localStorage.setItem('dj_advent_v1',JSON.stringify({first:true,done:{'2026-12-01':1},opened:{1:1}}))});await c2.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());const q=await c2.newPage();await q.goto(U);await q.waitForTimeout(2500);
 await q.click('#hero .go');await q.waitForTimeout(500);await q.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=b.clientWidth*(PG.length-1)});await q.waitForTimeout(600);await q.click('#pgDo');await q.waitForTimeout(500);
 ok('starburst, reduced motion: the star shows still, with no sparkle animation',await q.evaluate(()=>{const b=document.getElementById('burst');return b.classList.contains('go')&&getComputedStyle(b.querySelector('.bigstar')).animationName==='none'&&getComputedStyle(b.querySelector('i')).animationName==='none'}));await c2.close();}
await b.close();console.log(out.join('\n'));console.log(out.filter(l=>l.startsWith('FAIL')).length+' failed of '+out.length);})();
