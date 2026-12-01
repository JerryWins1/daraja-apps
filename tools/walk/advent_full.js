// Advent Together, end to end: newcomer, all 25 days, the bar, catch-up, before/Christmas/after, wide. 43 checks.
// Needs the local server: cd /home/user && python3 -m http.server 8766 --bind 127.0.0.1   then: node tools/walk/advent_full.js
const {chromium}=require('playwright');
const U='http://127.0.0.1:8766/daraja-apps/advent/';
const fake=iso=>(iso)=>{};
async function ctx(b,iso,scheme,vp){const c=await b.newContext({viewport:vp||{width:390,height:844},colorScheme:scheme||'light',serviceWorkers:'block'});
 if(iso)await c.addInitScript(iso=>{const R=Date;const T=new R(iso).getTime();class D extends R{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};window.Date=D;},iso);
 await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());return c;}
const out=[];const ok=(n,c,x)=>{out.push((c?'PASS ':'FAIL ')+n+(x?' — '+x:''));};
(async()=>{const b=await chromium.launch();
// A. newcomer on 2 Dec
{const c=await ctx(b,'2026-12-02T09:00:00');const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
 await p.goto(U);await p.waitForTimeout(1500);
 ok('welcome shows, bar hidden',await p.isVisible('#firstGo')&&!(await p.isVisible('#advBar')));
 ok('no house pop-up over welcome',!(await p.evaluate(()=>['djTour','djHello','djA2HS','djSetup'].some(i=>{const e=document.getElementById(i);return e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0}))));
 await p.click('.sizepick button[data-big="1"]');ok('bigger words applied',await p.evaluate(()=>document.documentElement.classList.contains('big')));await p.click('.sizepick button[data-big="0"]');
 await p.click('#firstGo');await p.waitForTimeout(700);
 ok('bar visible after welcome',await p.isVisible('#advBar'));
 ok('top button says Start Day 1',(await p.textContent('#todayBtn')).includes('Start Day 1'),await p.textContent('#todayBtn'));
 // tips one at a time
 let tips=0;for(let i=0;i<12;i++){const n=await p.locator('.tip').count();if(n>1)ok('one tip at a time',false,n+' tips');const bt=p.locator('.tip button').first();if(await bt.count()){await bt.click();tips++;await p.waitForTimeout(250);}await p.evaluate(()=>window.scrollBy(0,500));await p.waitForTimeout(250);}
 ok('tips shown and dismissed',tips>=4,tips+' tips');
 // bar buttons
 for(const g of ['wreath','familyCard','churchCard','storeCard','calendar']){await p.click(`#advBar [data-go="${g}"]`);await p.waitForTimeout(900);
  const r=await p.evaluate(g=>{const e=document.getElementById(g).getBoundingClientRect();return [Math.round(e.top),document.querySelector('#advBar .here')?.getAttribute('data-go')]},g);
  ok('bar → '+g,(g==='calendar'?r[0]>=-5:r[0]<420&&r[0]>-200),'top='+r[0]+' marked='+r[1]);}
 await p.click('#advHelp');await p.waitForTimeout(700);ok('Help opens something',await p.evaluate(()=>!!document.querySelector('#djDockSheet,#djMenu,#djShowSheet')));
 await p.evaluate(()=>document.querySelectorAll('#djDockSheet,#djMenu,#djShowSheet').forEach(e=>e.remove()));await p.keyboard.press('Escape');
 // day 1 full walk
 await p.evaluate(()=>window.scrollTo(0,0));await p.click('#todayBtn');await p.waitForTimeout(400);
 ok('day page open, bar hidden',await p.isVisible('#dayBody')&&!(await p.isVisible('#advBar')));
 const heads=[];for(let i=0;i<5;i++){heads.push((await p.textContent('#dayBody .pgh')).trim());if(i<4){await p.click('#pgNext');await p.waitForTimeout(200);}}
 ok('five parts in order',heads.length===5&&/1 of 5/i.test(heads[0])&&/5 of 5/i.test(heads[4]),heads.join(' | '));
 ok('wreath on last part',await p.locator('#dayBody .wbox svg').count()===1);
 for(let i=0;i<4;i++){await p.click('#pgBack');await p.waitForTimeout(120);}ok('Back returns to part 1',/1 of 5/i.test(await p.textContent('#dayBody .pgh')));
 ok('Back hidden on part 1',await p.evaluate(()=>getComputedStyle(document.getElementById('pgBack')).visibility==='hidden'));
 await p.click('#dayClose');await p.waitForTimeout(300);ok('All days closes page',!(await p.isVisible('#dayBody')));
 await p.click('#todayBtn');for(let i=0;i<4;i++){await p.click('#pgNext');await p.waitForTimeout(120);}await p.click('#pgNext');await p.waitForTimeout(1500);
 ok('We did it: star + back on main',!(await p.isVisible('#dayBody'))&&await p.evaluate(()=>document.querySelector('.door[data-n="1"]').className.includes('done')||document.querySelector('.door[data-n="1"]').textContent.includes('★')));
 ok('next is Day 2',(await p.textContent('#todayBtn')).includes('Day 2'),await p.textContent('#todayBtn'));
 await p.click('.door[data-n="5"]');await p.waitForTimeout(500);ok('locked day stays shut, says when',!(await p.isVisible('#dayBody'))&&/opens on/i.test(await p.textContent('#toast')),await p.textContent('#toast'));
 // reopen done day → remove star
 await p.click('.door[data-n="1"]');await p.waitForTimeout(300);for(let i=0;i<4;i++){await p.click('#pgNext');await p.waitForTimeout(100);}
 ok('done day ends with back-to-all-days',/Done/i.test(await p.textContent('#pgNext')),await p.textContent('#pgNext'));
 await p.click('text=Remove the star');await p.waitForTimeout(300);ok('star removable',/We did it/.test(await p.textContent('#pgNext')));await p.click('#dayClose');
 // names saved, reload
 await p.fill('#names','Grandma, Emma and Noah');await p.waitForTimeout(600);await p.reload();await p.waitForTimeout(1500);
 ok('returning: no welcome, names kept',!(await p.isVisible('#firstGo'))&&(await p.inputValue('#names')).includes('Emma'));
 ok('returning: no tips again',await p.locator('.tip').count()===0);
 // church kit
 await p.click('#churchBtn');await p.waitForTimeout(500);ok('church kit opens',await p.isVisible('#churchSheet'));
 const cb=await p.evaluate(()=>[...document.querySelectorAll('#churchSheet button')].filter(x=>x.offsetParent).map(x=>x.textContent.trim().slice(0,30)));ok('church kit has a close',cb.some(t=>/close|back|done|✕|×/i.test(t)),cb.join(' / '));
 await p.evaluate(()=>{const x=[...document.querySelectorAll('#churchSheet button')].find(x=>/close|back|done|✕|×/i.test(x.textContent));x&&x.click()});await p.waitForTimeout(300);ok('church kit closes',!(await p.isVisible('#churchSheet')));
 // read ahead: all 25 days open, each 5 parts, no error
 await p.check('#optPreview');await p.waitForTimeout(400);let bad=[];
 for(let n=1;n<=25;n++){await p.evaluate(n=>document.querySelector(`.door[data-n="${n}"]`).click(),n);await p.waitForTimeout(120);
  if(!(await p.isVisible('#dayBody'))){bad.push(n+':noopen');continue;}
  const cnt=await p.evaluate(()=>document.querySelectorAll('#dayDots span').length);let empty=false;
  for(let i=0;i<cnt;i++){const t=(await p.textContent('#dayBody')).trim();if(t.length<40)empty=true;if(i<cnt-1)await p.click('#pgNext');}
  if(cnt!==5||empty)bad.push(n+':cnt'+cnt+(empty?':empty':''));await p.click('#dayClose');await p.waitForTimeout(60);}
 ok('all 25 days open with 5 full parts',bad.length===0,bad.join(','));
 await p.uncheck('#optPreview');
 // store card + clear
 ok('store button leads to store',(await p.getAttribute('#storeBtn','href'))==='../shop/');
 await p.click('#clearBtn');await p.waitForTimeout(400);ok('clear keeps names',(await p.inputValue('#names')).includes('Emma'));
 // dead-tap loop on main page
 const dead=await p.evaluate(async()=>{const sig=()=>document.body.innerHTML.length+'|'+scrollY+'|'+document.documentElement.className+'|'+document.body.className+'|'+(document.activeElement&&document.activeElement.id)+'|'+document.getElementById('toast').textContent;const res=[];
  const bs=[...document.querySelectorAll('.wrap button, .wrap a, #advBar button')].filter(x=>x.offsetParent&&x.id!=='clearBtn'&&x.id!=='storeBtn');
  for(const x of bs){const a=sig();x.click();await new Promise(r=>setTimeout(r,450));const bb=sig();if(a===bb)res.push((x.id||x.textContent.trim().slice(0,24)));document.querySelectorAll('.sheet.on .x, #dayClose').forEach(c=>c.click());document.querySelectorAll('#djDockSheet,#djMenu').forEach(e=>e.remove());await new Promise(r=>setTimeout(r,150));}
  return [bs.length,res];});
 ok('no dead taps on main page ('+dead[0]+' controls)',dead[1].length===0,dead[1].join(', '));
 ok('A: zero page errors',errs.length===0,errs.join(' ; '));await p.screenshot({path:require('os').tmpdir()+'/af_main.png'});await c.close();}
// B. catch-up: 5 Dec nothing done
{const c=await ctx(b,'2026-12-05T09:00:00','dark');const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(U);await p.waitForTimeout(1200);await p.click('#firstGo');await p.waitForTimeout(500);
 ok('late start begins at Day 1',(await p.textContent('#todayBtn')).includes('Day 1'));ok('hero says days waiting',/waiting/i.test(await p.textContent('#hero')),(await p.textContent('#hero')).slice(0,90));
 await p.screenshot({path:require('os').tmpdir()+'/af_dark.png'});ok('B: zero errors',errs.length===0,errs.join(';'));await c.close();}
// C. before Advent, Christmas, after, and wide
for(const [nm,iso] of [['before','2026-11-20T09:00:00'],['xmas','2026-12-25T09:00:00'],['after','2027-01-10T09:00:00']]){const c=await ctx(b,iso);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(U);await p.waitForTimeout(1200);await p.click('#firstGo');await p.waitForTimeout(600);
 await p.evaluate(()=>document.querySelectorAll('.tip button,[id*=xmas] button').forEach(x=>x.click()));
 const t=await p.textContent('#todayBtn');await p.screenshot({path:require('os').tmpdir()+`/af_${nm}.png`});
 await p.evaluate(()=>document.querySelectorAll('[role=dialog] button').forEach(x=>{if(/close|thank|amen|merry|✕/i.test(x.textContent))x.click()}));
 await p.click('#todayBtn',{timeout:4000}).catch(e=>errs.push('todayBtn not clickable'));await p.waitForTimeout(400);
 ok(nm+': top button works',await p.isVisible('#dayBody'),t);ok(nm+': zero errors',errs.length===0,errs.join(';'));await c.close();}
{const c=await ctx(b,'2026-12-02T09:00:00','light',{width:1280,height:800});const p=await c.newPage();await p.goto(U);await p.waitForTimeout(1200);await p.click('#firstGo');await p.waitForTimeout(600);await p.screenshot({path:require('os').tmpdir()+'/af_wide.png'});
 ok('wide: no sideways scroll',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await c.close();}
console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('FAIL')).length+' failed of '+out.length);await b.close();})();
