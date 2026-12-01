// Advent Together v1.20, end to end: newcomer, today's day, all 25 days, the bar, catch-up, before / Christmas / after,
// dark, wide, every visible button tapped once.
// Needs the local server: cd /home/user && python3 -m http.server 8766 --bind 127.0.0.1   then: node tools/walk/advent_full.js
const {chromium}=require('playwright');const os=require('os'),path=require('path');
const U='http://127.0.0.1:8766/daraja-apps/advent/';
const SHOT=n=>path.join(os.tmpdir(),'advent_'+n+'.png');
async function ctx(b,iso,scheme,vp){const c=await b.newContext({viewport:vp||{width:390,height:844},colorScheme:scheme||'light',serviceWorkers:'block'});
 if(iso)await c.addInitScript(iso=>{const R=Date;const T=new R(iso).getTime();class D extends R{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};window.Date=D;},iso);
 await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());return c;}
const out=[];const ok=(n,c,x)=>{out.push((c?'PASS ':'FAIL ')+n+(x?' — '+x:''));};
const vis=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return cs.display!=='none'&&cs.visibility!=='hidden'&&r.height>0&&r.width>0;},s);
const dayOpen=p=>p.evaluate(()=>document.getElementById('daySheet').classList.contains('on'));
const part=p=>p.evaluate(()=>{const b=document.getElementById('dayBody');return Math.round(b.scrollLeft/b.clientWidth);});
const next=async p=>{await p.click('#pgNext');await p.waitForTimeout(650);};
const popups=p=>p.evaluate(()=>['djTour','djHello','djA2HS','djSetup','djWelcome'].filter(i=>{const e=document.getElementById(i);return e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0}));
(async()=>{const b=await chromium.launch();
// A. newcomer on 2 Dec
{const c=await ctx(b,'2026-12-02T09:00:00');const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
 await p.goto(U);await p.waitForTimeout(4500);
 ok('nothing pops up over the first screen',(await popups(p)).length===0,(await popups(p)).join(','));
 const hero=await p.textContent('#hero');
 ok('first screen says today is Day 2',/Today · Day 2 of 24/.test(hero),hero.slice(0,60));
 const go=await p.evaluate(()=>{const g=document.querySelector('#hero .go').getBoundingClientRect();return [g.top,g.bottom,innerHeight]});
 ok('Start button is on the first screen without scrolling',go[1]<go[2]-80,'bottom='+Math.round(go[1])+' of '+go[2]);
 ok('newcomer told where the missed day is',/Missed the first days/.test(hero));
 ok('bar is showing',await vis(p,'#advBar'));
 ok('only one Help: house ? is hidden',!(await vis(p,'#djDock')));
 await p.screenshot({path:SHOT('first')});
 // bigger words from hero
 await p.click('#hero [data-act="big"]');ok('Bigger words works',await p.evaluate(()=>document.documentElement.classList.contains('big')));
 ok('button now offers Regular',/Regular/.test(await p.textContent('#hero [data-act="big"]')));await p.click('#hero [data-act="big"]');
 // day 2 walk
 await p.click('#hero .go');await p.waitForTimeout(500);
 ok('day page open, bar hidden',await dayOpen(p)&&!(await vis(p,'#advBar')));
 ok('it is Day 2',/Day 2 of 24/.test(await p.textContent('#dayKick')));
 const heads=await p.$$eval('#dayBody .pgh',e=>e.map(x=>x.textContent.trim()));
 ok('five parts in order',heads.length===5&&/^1 of 5 · Read/.test(heads[0])&&/^5 of 5 · Do this/.test(heads[4]),heads.join(' | '));
 ok('Back hidden on part 1',await p.evaluate(()=>getComputedStyle(document.getElementById('pgBack')).visibility==='hidden'));
 ok('We did it hidden until the last part',!(await vis(p,'#pgDo')));
 for(let i=1;i<5;i++){await next(p);if(await part(p)!==i)ok('Next reaches part '+(i+1),false,'at '+(await part(p)));}
 ok('Next walks to part 5',await part(p)===4);
 ok('wreath on last part',await p.locator('#dayBody .wbox svg').count()===1);
 ok('We did it shows on the last part, Next gone',await vis(p,'#pgDo')&&!(await vis(p,'#pgNext')));
 await p.screenshot({path:SHOT('lastpart')});
 for(let i=0;i<4;i++){await p.click('#pgBack');await p.waitForTimeout(650);}
 ok('Back returns to part 1',await part(p)===0);
 // swipe (scroll) moves the parts and the dots
 await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=b.clientWidth*2;});await p.waitForTimeout(500);
 ok('swipe moves dots',await p.evaluate(()=>document.querySelectorAll('#dayDots .on').length)===3);
 // read aloud does not break
 await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=0;});await p.waitForTimeout(400);
 await p.locator('#dayBody .pg').first().locator('.speak').click();await p.waitForTimeout(400);
 const sp=await p.locator('#dayBody .pg').first().locator('.speak').textContent();
 ok('Read this to me answers',/Stop reading|Read this to me/.test(sp),sp);
 await p.click('#dayAa');ok('Aa on the day page works',await p.evaluate(()=>document.documentElement.classList.contains('big')));await p.click('#dayAa');
 await p.click('#dayClose');await p.waitForTimeout(300);ok('Home closes the day',!(await dayOpen(p))&&await vis(p,'#advBar'));
 ok('no star for a day only looked at',await p.textContent('#tStars')==='0');
 // finish day 2
 await p.click('#hero .go');await p.waitForTimeout(400);for(let i=0;i<4;i++)await next(p);await p.click('#pgDo');await p.waitForTimeout(1600);
 ok('We did it: back home with a star',!(await dayOpen(p))&&await p.textContent('#tStars')==='1');
 ok('home now says All caught up',/All caught up/.test(await p.textContent('#hero')),(await p.textContent('#hero')).slice(0,80));
 ok('says Day 3 opens tomorrow',/Day 3 opens tomorrow/.test(await p.textContent('#hero')));
 await p.screenshot({path:SHOT('caughtup')});
 // all days
 await p.click('#hero [data-act="all"]');await p.waitForTimeout(900);
 ok('See all days shows 24 + Christmas',await vis(p,'#calendar')&&await p.locator('#doors .door').count()===25);
 ok('Day 2 carries a star, Day 1 open, Day 3 locked',await p.evaluate(()=>{const d=n=>document.querySelector('.door[data-n="'+n+'"]');return d(2).classList.contains('done')&&d(1).classList.contains('open')&&!d(3).classList.contains('open')}));
 await p.click('.door[data-n="5"]');await p.waitForTimeout(400);
 ok('locked day stays shut and says when',!(await dayOpen(p))&&/Day 5 opens on Saturday, December 5/.test(await p.textContent('#toast')),await p.textContent('#toast'));
 await p.click('.door[data-n="25"]');await p.waitForTimeout(400);
 ok('Christmas page locked, says when',!(await dayOpen(p))&&/Christmas page opens on Friday, December 25/.test(await p.textContent('#toast')),await p.textContent('#toast'));
 // missed day 1 from the grid
 await p.click('.door[data-n="1"]');await p.waitForTimeout(400);ok('missed Day 1 opens from All days',await dayOpen(p)&&/Day 1 of 24/.test(await p.textContent('#dayKick')));
 for(let i=0;i<4;i++)await next(p);await p.click('#pgDo');await p.waitForTimeout(1600);
 ok('two stars, two in a row',await p.textContent('#tStars')==='2'&&await p.textContent('#tStreak')==='2',await p.textContent('#tStars')+'/'+await p.textContent('#tStreak'));
 // done day: remove the star
 await p.click('#hero [data-act="today"]');await p.waitForTimeout(400);for(let i=0;i<4;i++)await next(p);
 ok('done day: no We did it, has Remove the star',!(await vis(p,'#pgDo'))&&await p.locator('text=Remove the star').count()===1);
 const way=await p.evaluate(()=>[...document.querySelectorAll('#daySheet button')].filter(x=>{const r=x.getBoundingClientRect();return r.height>0&&getComputedStyle(x).visibility!=='hidden'&&r.left>=0&&r.right<=innerWidth}).map(x=>x.textContent.trim()));
 ok('done day last part still has a way out',way.some(t=>/Home/.test(t)),way.join(' / '));
 await p.click('text=Remove the star');await p.waitForTimeout(500);ok('star removed, We did it back',await vis(p,'#pgDo'));
 await p.click('#pgDo');await p.waitForTimeout(1600);ok('star earned again',await p.textContent('#tStars')==='2');
 // share
 await p.click('#hero [data-act="share"]');await p.waitForTimeout(600);
 const shared=await p.evaluate(()=>document.getElementById('copySheet').classList.contains('on')||/copied|shar/i.test(document.getElementById('toast').textContent));
 ok('Share today does something',shared,await p.textContent('#toast'));
 if(await p.evaluate(()=>document.getElementById('copySheet').classList.contains('on'))){await p.click('#copyClose');await p.waitForTimeout(200);ok('share sheet closes',!(await p.evaluate(()=>document.getElementById('copySheet').classList.contains('on'))));}
 // bar
 for(const g of ['calendar','familyCard','wreath','hero']){await p.click(`#advBar [data-go="${g}"]`);await p.waitForTimeout(1000);
  const r=await p.evaluate(g=>{const e=document.getElementById(g).getBoundingClientRect();return [Math.round(e.top),document.querySelector('#advBar .here')?.getAttribute('data-go'),scrollY]},g);
  ok('bar → '+g,(g==='hero'?r[2]<5:r[0]<420&&r[0]>-200)&&r[1]===g,'top='+r[0]+' marked='+r[1]);}
 await p.click('#advChurch');await p.waitForTimeout(500);ok('bar → Church opens the kit',await p.evaluate(()=>document.getElementById('churchSheet').classList.contains('on')));
 await p.fill('#churchName','Grace Chapel');await p.waitForTimeout(200);
 ok('church name goes on the insert and announcement',/Grace Chapel/.test(await p.textContent('#insertPreview'))&&/Grace Chapel/.test(await p.inputValue('#announce')));
 await p.click('#copyAnn');await p.waitForTimeout(400);
 const cs=await p.evaluate(()=>document.getElementById('copySheet').classList.contains('on'));
 ok('Copy announcement answers',cs||/copied/i.test(await p.textContent('#toast')),await p.textContent('#toast'));if(cs)await p.click('#copyClose');
 await p.screenshot({path:SHOT('church')});
 await p.click('#churchClose');await p.waitForTimeout(300);ok('church kit closes',!(await p.evaluate(()=>document.getElementById('churchSheet').classList.contains('on'))));
 await p.click('#churchLink');await p.waitForTimeout(400);ok('For churches link opens the kit too',await p.evaluate(()=>document.getElementById('churchSheet').classList.contains('on')));
 await p.keyboard.press('Escape');await p.waitForTimeout(200);
 await p.click('#advHelp');await p.waitForTimeout(800);
 const help=await p.evaluate(()=>{const s=document.querySelector('#djDockSheet,#djMenu,#djShowSheet,[id^="djDock"]:not(#djDock):not(#djDockToggle)');return s?s.id+':'+s.textContent.trim().slice(0,90):''});
 ok('Help opens the help sheet',!!help,help);await p.screenshot({path:SHOT('help')});
 const closed=await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/^(✕ )?Close$/i.test(x.textContent.trim()));if(x){x.click();return true}return false});
 ok('Help sheet has a Close',closed);await p.waitForTimeout(400);
 // reminder + store link + tips
 ok('reminder file link',await p.getAttribute('#remindBtn','href')==='remind-me.ics');
 const ics=await p.evaluate(async()=>{const r=await fetch('remind-me.ics');return r.ok?await r.text():''});
 ok('reminder file is a real calendar: 24 evenings from 1 Dec',/BEGIN:VCALENDAR/.test(ics)&&/COUNT=24/.test(ics)&&/DTSTART[^\n]*20261201T190000/.test(ics));
 ok('store link goes to the store',await p.getAttribute('#storeBtn','href')==='../shop/');
 ok('one tip at most at a time',await p.locator('.tip').count()<=1);
 for(let i=0;i<6;i++){const t=p.locator('.tip button').first();if(await t.count()){await t.click();await p.waitForTimeout(300);}}
 // names saved, reload
 await p.fill('#names','Grandma, Emma and Noah');await p.waitForTimeout(600);await p.reload();await p.waitForTimeout(2500);
 ok('returning: names and stars kept',(await p.inputValue('#names')).includes('Emma')&&await p.textContent('#tStars')==='2');
 ok('returning: no tips again, no pop-ups',await p.locator('.tip').count()===0&&(await popups(p)).length===0);
 await p.click('#hero [data-act="today"]');await p.waitForTimeout(400);ok('names on the reading',/With Grandma, Emma and Noah/.test(await p.textContent('#dayBody')));await p.click('#dayClose');
 // read ahead: all 25 days, five parts each, nothing empty
 await p.click('#advChurch');await p.waitForTimeout(300);await p.check('#optPreview');await p.waitForTimeout(300);await p.click('#churchClose');
 ok('reading-ahead banner shows',await vis(p,'#pvbar'));
 await p.click('#advBar [data-go="calendar"]');await p.waitForTimeout(600);let bad=[];const refs=new Set();
 for(let n=1;n<=25;n++){await p.evaluate(n=>document.querySelector(`.door[data-n="${n}"]`).click(),n);await p.waitForTimeout(120);
  if(!(await dayOpen(p))){bad.push(n+':noopen');continue;}
  const pgs=await p.$$eval('#dayBody .pg',e=>e.map(x=>x.textContent.trim().length));
  const cite=await p.textContent('#dayBody cite').catch(()=>'');refs.add(cite);
  if(pgs.length!==5||pgs.some(l=>l<60)||!/\(KJV\)/.test(cite))bad.push(n+':'+pgs.join(',')+':'+cite);
  if(n>2&&n<25){await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=b.clientWidth*4});await p.waitForTimeout(250);await p.click('#pgDo');await p.waitForTimeout(150);
   if(await p.evaluate(n=>!!JSON.parse(localStorage.getItem('dj_advent_v1')).done['2026-12-'+String(n).padStart(2,'0')],n))bad.push(n+':star-early');}
  if(await dayOpen(p))await p.click('#dayClose');await p.waitForTimeout(60);}
 ok('all 25 days open with five full parts, no star before its day',bad.length===0,bad.join(' '));
 ok('25 different readings',refs.size===25,refs.size+'');
 await p.click('#advChurch');await p.uncheck('#optPreview');await p.click('#churchClose');
 // clear
 await p.click('#clearBtn');await p.waitForTimeout(400);ok('Clear our stars works',await p.textContent('#tStars')==='0'&&/Start Day 2/.test(await p.textContent('#hero')));
 ok('no page errors (newcomer run)',errs.length===0,errs.join(' | '));await c.close();}
// B. every visible button on the home screen answers
{const c=await ctx(b,'2026-12-02T09:00:00');const p=await c.newPage();p.on('dialog',d=>d.dismiss().catch(()=>{}));
 await p.goto(U);await p.waitForTimeout(3500);await p.click('#hero [data-act="all"]');await p.waitForTimeout(600);
 const n=await p.evaluate(()=>[...document.querySelectorAll('.wrap button,.wrap a,#advBar button')].filter(x=>x.offsetParent).length);const dead=[];
 for(let i=0;i<n;i++){
  await p.evaluate(()=>{document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on'));window.__f=document.activeElement;});
  const r=await p.evaluate(i=>{const x=[...document.querySelectorAll('.wrap button,.wrap a,#advBar button')].filter(x=>x.offsetParent)[i];if(!x)return null;
   if(x.tagName==='A')return {t:x.textContent.trim(),a:x.getAttribute('href')};
   const snap=()=>document.body.innerHTML.length+'|'+scrollY+'|'+document.querySelectorAll('.sheet.on').length+'|'+document.documentElement.className+'|'+document.getElementById('toast').textContent+'|'+(document.querySelector('#advBar .here')||{}).textContent;
   window.__s=snap;window.__b=snap();x.scrollIntoView({block:'center'});window.__b=snap();x.click();return {t:x.textContent.trim().slice(0,30)};},i);
  if(!r)continue;if(r.a){if(!r.a)dead.push(r.t);continue;}
  await p.waitForTimeout(700);const ch=await p.evaluate(()=>window.__s()!==window.__b||!!document.querySelector('[id^="djDock"]:not(#djDock):not(#djDockToggle)'));
  if(!ch&&!/Regular|Today/.test(r.t))dead.push(r.t);
  await p.evaluate(()=>document.querySelectorAll('[id^="djDockS"],#djMenu').forEach(e=>e.remove()));}
 ok('every home-screen button does something ('+n+' tried)',dead.length===0,dead.join(' / '));await c.close();}
// C. catch-up: a family that did Days 1 and 2, opens on Day 6
{const c=await ctx(b,'2026-12-06T19:00:00');const p=await c.newPage();
 await c.addInitScript(()=>{if(!localStorage.getItem('dj_advent_v1'))localStorage.setItem('dj_advent_v1',JSON.stringify({first:true,done:{'2026-12-01':1,'2026-12-02':1},opened:{1:1,2:1}}))});
 await p.goto(U);await p.waitForTimeout(2500);const h=await p.textContent('#hero');
 ok('catch-up: Next for you is Day 3, 4 days waiting',/Next for you · Day 3/.test(h)&&/4 days waiting/.test(h),h.slice(0,110));
 await p.click('#hero .go');await p.waitForTimeout(300);for(let i=0;i<4;i++)await next(p);await p.click('#pgDo');await p.waitForTimeout(1600);
 ok('catch-up: then Day 4',/Day 4/.test(await p.textContent('#hero .go')),await p.textContent('#hero .go'));
 ok('Sunday 6 Dec: Peace candle lit on the wreath',/Hope, Peace/.test(await p.textContent('#wreathNote')),await p.textContent('#wreathNote'));await c.close();}
// D. brand new on 10 Dec starts on today, not Day 1
{const c=await ctx(b,'2026-12-10T08:00:00');const p=await c.newPage();await p.goto(U);await p.waitForTimeout(2500);
 const h=await p.textContent('#hero');ok('new on 10 Dec: Today · Day 10, no pile of days',/Today · Day 10/.test(h)&&!/waiting/.test(h),h.slice(0,80));await c.close();}
// E. before Advent (20 Nov): sample
{const c=await ctx(b,'2026-11-20T10:00:00');const p=await c.newPage();await p.goto(U);await p.waitForTimeout(2500);
 ok('before: says when it starts, offers Try Day 1',/Starts Tuesday, December 1/.test(await p.textContent('#hero'))&&/Try Day 1 now/.test(await p.textContent('#hero .go')),(await p.textContent('#hero')).slice(0,80));
 await p.click('#hero .go');await p.waitForTimeout(400);ok('sample is marked as a sample',/Sample/.test(await p.textContent('#dayBody .sample')));
 for(let i=0;i<4;i++)await next(p);await p.click('#pgDo');await p.waitForTimeout(1600);
 ok('sample gives no star and is not pushed again',await p.textContent('#tStars')==='0'&&/You have seen how a day works/.test(await p.textContent('#hero'))&&/again/.test(await p.textContent('#hero .go')));await c.close();}
// F. Christmas Eve all done, Christmas Day, January
{const c=await ctx(b,'2026-12-24T18:00:00');const p=await c.newPage();
 await c.addInitScript(()=>{const d={};for(let n=1;n<=23;n++)d['2026-12-'+String(n).padStart(2,'0')]=1;if(!localStorage.getItem('dj_advent_v1'))localStorage.setItem('dj_advent_v1',JSON.stringify({first:true,done:d,opened:{}}))});
 await p.goto(U);await p.waitForTimeout(2500);await p.click('#hero .go');await p.waitForTimeout(300);for(let i=0;i<4;i++)await next(p);
 ok('Christmas Eve: all five candles on the day wreath',/All five candles are lit/.test(await p.textContent('#dayBody .wcap')));
 await p.click('#pgDo');await p.waitForTimeout(500);ok('24th star: says all 24',/All 24 stars/.test(await p.textContent('#toast')),await p.textContent('#toast'));
 await p.waitForTimeout(1200);ok('24 Dec done: Tomorrow is Christmas Day',/Tomorrow is Christmas Day/.test(await p.textContent('#hero')));await c.close();}
{const c=await ctx(b,'2026-12-25T08:00:00');const p=await c.newPage();p.on('dialog',d=>d.accept().catch(()=>{}));await p.goto(U);await p.waitForTimeout(3000);
 const card=await vis(p,'#xmasCard');ok('Christmas Day: card shows once',card);if(card){await p.click('#xmasClose');await p.waitForTimeout(300);}
 ok('Christmas Day: Merry Christmas on top',/Merry Christmas/.test(await p.textContent('#hero')));
 await p.click('#hero .go');await p.waitForTimeout(400);ok('Christmas page opens',await dayOpen(p)&&/Christmas Day/.test(await p.textContent('#dayKick')));
 for(let i=0;i<4;i++)await next(p);ok('Christmas page: no star to earn, Home to leave',!(await vis(p,'#pgDo'))&&await vis(p,'#dayClose'));await p.click('#dayClose');
 await p.reload();await p.waitForTimeout(2500);ok('Christmas card not shown twice',!(await vis(p,'#xmasCard')));await c.close();}
{const c=await ctx(b,'2027-01-03T08:00:00');const p=await c.newPage();p.on('dialog',d=>d.accept().catch(()=>{}));await p.goto(U);await p.waitForTimeout(3000);
 if(await vis(p,'#xmasCard'))await p.click('#xmasClose');
 ok('3 January: still Christmas, every day open',/Merry Christmas/.test(await p.textContent('#hero')));
 await p.click('#hero [data-act="all"]');await p.waitForTimeout(500);await p.click('.door[data-n="12"]');await p.waitForTimeout(300);ok('3 January: any day opens to read',await dayOpen(p));await c.close();}
{const c=await ctx(b,'2027-01-20T08:00:00');const p=await c.newPage();await p.goto(U);await p.waitForTimeout(2500);
 ok('20 January: looks ahead to next Advent',/Advent 2027/.test(await p.textContent('#hero'))&&/Starts Wednesday, December 1/.test(await p.textContent('#hero')),(await p.textContent('#hero')).slice(0,60));await c.close();}
// G. dark, big words, wide: nothing off the edge
for(const [nm,iso,sch,vp,big] of [['dark','2026-12-02T09:00:00','dark',null,false],['big','2026-12-02T09:00:00','light',null,true],['small','2026-12-02T09:00:00','light',{width:320,height:568},true],['wide','2026-12-02T09:00:00','light',{width:1280,height:800},false]]){
 const c=await ctx(b,iso,sch,vp);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 if(big)await c.addInitScript(()=>{if(!localStorage.getItem('dj_advent_v1'))localStorage.setItem('dj_advent_v1',JSON.stringify({big:true}))});
 await p.goto(U);await p.waitForTimeout(2500);
 const over=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 let o1=await over();await p.screenshot({path:SHOT(nm+'_home')});
 await p.click('#hero .go');await p.waitForTimeout(400);
 const fit=await p.evaluate(()=>{const n=document.querySelector('.pnav').getBoundingClientRect();return n.bottom<=innerHeight+1&&n.top>0});
 for(let i=0;i<4;i++)await next(p);const doFit=await p.evaluate(()=>{const n=document.getElementById('pgDo').getBoundingClientRect();return n.bottom<=innerHeight+1&&n.right<=innerWidth+1&&n.left>=0&&n.height>0});
 await p.screenshot({path:SHOT(nm+'_day')});
 ok(nm+': no sideways scroll, Next and We did it on screen',o1<=1&&fit&&doFit&&errs.length===0,'over='+o1+' nav='+fit+' do='+doFit+' '+errs.join('|'));await c.close();}
await b.close();console.log(out.join('\n'));const f=out.filter(l=>l.startsWith('FAIL')).length;console.log('\n'+(out.length-f)+' of '+out.length+' passed');process.exit(f?1:0);})();
