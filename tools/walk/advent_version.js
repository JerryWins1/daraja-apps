// Christmas Countdown v1.24: the Bible version switch (King James / World English). Needs: cd <parent of daraja-apps> && python3 -m http.server 8790 &
const {chromium}=require('playwright');
const U='http://127.0.0.1:8790/daraja-apps/advent/';
const out=[];const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(c?'':' — '+x));
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
await c.addInitScript(()=>{const R=Date,T=new R('2026-12-24T09:00:00').getTime();class D extends R{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};window.Date=D;});
await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto(U);await p.waitForTimeout(3000);
const ls=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dj_advent_v1')||'{}'));
const data=await p.evaluate(()=>({n:DAYS.length,webLen:WEB.length,miss:DAYS.map((d,i)=>i&&d&&!WEB[i]?i:0).filter(Boolean),yah:WEB.filter(w=>w&&/Yahweh/.test(w)).length,
 lordDays:[4,6,19].map(i=>/the LORD/.test(WEB[i])),same:DAYS.map((d,i)=>i?[d.r,WEB[i]&&WEB[i].length>20]:0).filter(x=>x&&!x[1]).length}));
ok('every day has a World English verse',data.webLen===data.n&&data.miss.length===0&&data.same===0,JSON.stringify(data));
ok('no "Yahweh" anywhere',data.yah===0,data.yah);
ok('Days 4, 6, 19 read "the LORD"',data.lordDays.every(Boolean),data.lordDays);
// default is KJV
await p.evaluate(()=>{openDay(19,'preview')});await p.waitForTimeout(400);
let t=await p.innerText('#dayBody');ok('default shows King James (Day 19)',/wait upon the LORD/i.test(t)&&/\(KJV\)/.test(t),t.slice(0,300));
await p.click('#dayClose');
// More screen has the switch
await p.click('#moreBtn').catch(async()=>{await p.click('[data-act="more"]').catch(()=>{})});await p.waitForTimeout(400);
const vis=await p.evaluate(()=>!!document.querySelector('#verCard .verpick button[data-ver="web"]'));ok('the Bible version card exists',vis);
await p.evaluate(()=>{document.querySelector('.verpick button[data-ver="web"]').click()});await p.waitForTimeout(200);
ok('choice saved',(await ls()).ver==='web',JSON.stringify(await ls()));
ok('World English button is marked picked',await p.evaluate(()=>document.querySelector('.verpick button[data-ver="web"]').classList.contains('picked')&&!document.querySelector('.verpick button[data-ver="kjv"]').classList.contains('picked')));
await p.evaluate(()=>{document.getElementById('moreSheet').classList.remove('on')});
await p.evaluate(()=>{openDay(19,'preview')});await p.waitForTimeout(400);
t=await p.innerText('#dayBody');ok('Day 19 now reads World English with (WEB)',/those who wait for the LORD/i.test(t)&&/\(WEB\)/.test(t)&&!/\(KJV\)/.test(t),t.slice(0,300));
ok('share text uses the chosen version',await p.evaluate(()=>/\(WEB\): “but those who wait/.test(shareText(19))),'');
ok('read-aloud text uses the chosen version',await p.evaluate(()=>/those who wait for the LORD/.test(speakText(19))&&!/wait upon/.test(speakText(19))),'');
await p.reload();await p.waitForTimeout(2500);
await p.evaluate(()=>{openDay(4,'preview')});await p.waitForTimeout(400);
t=await p.innerText('#dayBody');ok('after a reload it is still World English (Day 4)',/says the LORD/i.test(t)&&/\(WEB\)/.test(t),t.slice(0,300));
// back to KJV
await p.click('#dayClose');await p.evaluate(()=>{db.ver='kjv';save();applyPrefs();openDay(4,'preview')});await p.waitForTimeout(400);t=await p.innerText('#dayBody');ok('back to King James works',/saith the LORD/i.test(t)&&/\(KJV\)/.test(t),t.slice(0,300));
// old saved data (no ver) falls back to KJV
const c2=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c2.addInitScript(()=>localStorage.setItem('dj_advent_v1',JSON.stringify({first:true,done:{},opened:{},big:false})));
await c2.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());const q=await c2.newPage();await q.goto(U);await q.waitForTimeout(2500);
ok('older saved data defaults to King James',await q.evaluate(()=>db.ver==='kjv'&&/wait upon/.test(verText(19))));
ok('no page errors',e.length===0,e.join('|'));
await b.close();console.log(out.join('\n'));console.log(out.filter(l=>l.startsWith('FAIL')).length+' failed of '+out.length);})();
