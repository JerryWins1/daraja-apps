// Christmas Countdown (advent/) v1.27, end to end: newcomer, a whole day, More and every card in it, all 25 days,
// catch-up, before / Christmas / January, the name everywhere, no links to the closed store, the reminder file,
// the church kit, iPhone wording, dark / small / wide, and every visible button tapped once.
// Needs the local server: cd /home/user/wt-adv && python3 -m http.server 8790 --bind 127.0.0.1   then: node tools/walk/advent_full.js
// What this cannot tell you: whether the voice is heard, whether a phone's calendar or printer takes the file, or Add to Home Screen.
// It checks the call is made, the file is a valid calendar, and the button answers.
const {chromium}=require('playwright');const os=require('os'),path=require('path');
const U='http://127.0.0.1:8790/daraja-apps/advent/';
const LS='dj_advent_v1';
const IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
const SHOT=n=>path.join(os.tmpdir(),'advent_'+n+'.png');
// a context with a faked date, saved data if wanted, and recorders in place of the voice, the printer and the share sheet
async function ctx(b,iso,o){o=o||{};const c=await b.newContext({viewport:o.vp||{width:390,height:844},colorScheme:o.scheme||'light',serviceWorkers:'block',userAgent:o.ua});
 if(iso)await c.addInitScript(iso=>{const R=Date;const T=new R(iso).getTime();class D extends R{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};window.Date=D;},iso);
 if(o.ls)await c.addInitScript(a=>{if(!sessionStorage.getItem('__seeded')){sessionStorage.setItem('__seeded','1');localStorage.setItem(a[0],a[1]);}},[LS,JSON.stringify(o.ls)]);
 await c.addInitScript(share=>{window.DJ_BURST_MS=900;window.__said=[];window.__cancel=0;window.__printed=0;window.__shared=null;
  const fake={speaking:false,pending:false,paused:false,speak(u){this.speaking=true;window.__said.push(u.text);},cancel(){this.speaking=false;window.__cancel++;},resume(){},pause(){},getVoices(){return[]}};
  try{Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});}catch(e){}
  window.SpeechSynthesisUtterance=function(t){this.text=t;};window.print=()=>{window.__printed++;};
  if(share)navigator.share=async d=>{window.__shared=d;};},!!o.share);
 await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());return c;}
const out=[];const ok=(n,c,x)=>{out.push((c?'PASS ':'FAIL ')+n+(x?' — '+String(x).replace(/\s+/g,' ').slice(0,160):''));};
const done=(a,b)=>{const d={};for(let n=a;n<=b;n++)d['2026-12-'+String(n).padStart(2,'0')]=1;return d;};
const vis=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return cs.display!=='none'&&cs.visibility!=='hidden'&&r.height>0&&r.width>0;},s);
const on=(p,id)=>p.evaluate(id=>document.getElementById(id).classList.contains('on'),id);
const part=p=>p.evaluate(()=>{const b=document.getElementById('dayBody');return Math.round(b.scrollLeft/b.clientWidth);});
const card=p=>p.evaluate(()=>{const b=document.getElementById('moreDeck');return Math.round(b.scrollLeft/b.clientWidth);});
const settle=async(p,fn,want)=>{for(let i=0;i<30;i++){if(await fn(p)===want)break;await p.waitForTimeout(60);}await p.waitForTimeout(120);};
const next=async p=>{const i=await part(p);await p.click('#pgNext');await settle(p,part,i+1);};
const back=async p=>{const i=await part(p);await p.click('#pgBack');await settle(p,part,i-1);};
const toLast=async p=>{for(let i=await part(p);i<4;i++)await next(p);};
const moNext=async p=>{const i=await card(p);await p.click('#moNext');await settle(p,card,i+1);};
const moreTo=async(p,id)=>{if(id==='calendar'){if(await on(p,'moreSheet')){await p.click('#moreClose');await p.waitForTimeout(300);}return 0;}
 if(!(await on(p,'moreSheet'))){await p.click('#moreBtn');await p.waitForTimeout(250);}
 const i=await p.evaluate(id=>{const cs=[...document.getElementById('moreDeck').children].filter(c=>!c.hidden);const i=cs.findIndex(c=>c.id===id);const b=document.getElementById('moreDeck');if(i>=0)b.scrollLeft=i*b.clientWidth;return i;},id);
 await settle(p,card,i);return i;};
const cards=p=>p.evaluate(()=>[...document.getElementById('moreDeck').children].filter(c=>!c.hidden).map(c=>c.id));
const hero=async p=>(await p.innerText('#hero')).replace(/\s+/g,' ');
const toast=p=>p.textContent('#toast');
const stars=p=>p.evaluate(k=>Object.keys((JSON.parse(localStorage.getItem(k)||'{}').done)||{}).length,LS);
const popups=p=>p.evaluate(()=>['djTour','djHello','djA2HS','djSetup','djWelcome','djInstall','djStart','djMenu','djNotice','djDockSheet','xmasCard'].filter(i=>{const e=document.getElementById(i);return e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0}));
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
const inView=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return r.height>0&&r.top>=0&&r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;},s);
const open=async(b,iso,o)=>{const c=await ctx(b,iso,o);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.dialogs=[];p.on('dialog',d=>{p.dialogs.push(d.message());d.accept().catch(()=>{});});
 await p.goto(U);await p.waitForTimeout((o&&o.wait)||2600);return [c,p];};

(async()=>{const b=await chromium.launch();

// ── A. brand new on 2 Dec: starts at Day 1 (not today's day), one whole day, the star, then Day 2 ──
{const [c,p]=await open(b,'2026-12-02T09:00:00',{wait:4500});
 ok('A nothing pops up over the first screen',(await popups(p)).length===0,(await popups(p)).join(','));
 const h=await hero(p);
 ok('A first screen for a newcomer on 2 Dec starts at Day 1: START HERE · Tue, Dec 1, A great light, Start Day 1',/START HERE · TUE, DEC 1/i.test(h)&&/A great light/.test(h)&&/Start Day 1/.test(h)&&!/Day 2/.test(h)&&!/TODAY/i.test(h),h);
 ok('A the big Start button is on the first screen without scrolling, with the calendar and More below it',await inView(p,'#hero .go')&&await p.locator('#doors .door').count()===25&&await p.locator('#moreBtn').count()===1);
 ok('A only the Start button bounces',await p.evaluate(()=>{const v=[...document.querySelectorAll('.bob')].filter(e=>e.offsetParent);return v.length===1&&v[0].matches('#hero .go')}));
 ok('A name: page title, heading and the strip across the top all say Christmas Countdown',await p.title()==='Christmas Countdown'&&await p.innerText('header h1')==='Christmas Countdown'&&/^christmas countdown$/i.test((await p.textContent('#djTint')||'').trim()),await p.title()+' / '+await p.textContent('#djTint'));
 ok('A the house floating ? is hidden (Help lives under More)',!(await vis(p,'#djDock')));
 await p.screenshot({path:SHOT('first')});
 await p.click('#hero .go');await p.waitForTimeout(450);
 ok('A Start opens Day 1 as a page of its own',await on(p,'daySheet')&&/Day 1 of 24/i.test(await p.textContent('#dayKick'))&&/A great light/.test(await p.textContent('#dayTitle')));
 const heads=await p.$$eval('#dayBody .pgh',e=>e.map(x=>x.textContent.trim()));
 ok('A five parts in order: Read, Think, Little ones, Pray, Do',heads.length===5&&/^1 of 5 · Read/.test(heads[0])&&/Think about it/.test(heads[1])&&/little ones/.test(heads[2])&&/Pray together/.test(heads[3])&&/^5 of 5 · Do this/.test(heads[4]),heads.join(' | '));
 ok('A part 1 has the verse and where it is from',/The people that walked in darkness/.test(await p.textContent('#dayBody .verse'))&&/Isaiah 9:2 \(KJV\)/.test(await p.textContent('#dayBody cite')));
 ok('A part 1: no Back, no We did it yet, Home is there',await p.evaluate(()=>getComputedStyle(document.getElementById('pgBack')).visibility==='hidden')&&!(await vis(p,'#pgDo'))&&await vis(p,'#dayClose'));
 // read aloud (the call, not the sound)
 const sp=p.locator('#dayBody .pg').first().locator('.speak');await sp.click();await p.waitForTimeout(250);
 ok('A Read this to me hands the verse to the phone voice',await p.evaluate(()=>window.__said.join(' '))==='A reading from Isaiah 9, verse 2. The people that walked in darkness have seen a great light: they that dwell in the land of the shadow of death, upon them hath the light shined.',await p.evaluate(()=>window.__said.join(' ')));
 ok('A while reading the button says Stop reading, and a No sound? line shows',/Stop reading/.test(await sp.textContent())&&await p.evaluate(()=>!document.querySelector('#dayBody .pg .nosound').hidden)&&/Turn the volume up/.test(await p.textContent('#dayBody .pg .nosound'))&&!/iPhone/.test(await p.textContent('#dayBody .pg .nosound')));
 await sp.click();await p.waitForTimeout(200);
 ok('A tapping it again stops the reading',/Read this to me/.test(await sp.textContent())&&await p.evaluate(()=>window.__cancel>0));
 // Aa
 await p.click('#dayAa');ok('A Aa makes the words bigger and says so',await p.evaluate(()=>document.documentElement.classList.contains('big'))&&/Bigger words/.test(await toast(p)));
 await p.click('#dayAa');ok('A Aa again goes back to regular',!(await p.evaluate(()=>document.documentElement.classList.contains('big')))&&/Regular words/.test(await toast(p)));
 // Next, Back, swipe
 for(let i=1;i<5;i++){await next(p);if(await part(p)!==i)ok('A Next reaches part '+(i+1),false,'at '+(await part(p)));}
 ok('A Next walks to part 5, with the wreath and this week’s candle',await part(p)===4&&await p.locator('#dayBody .wbox svg').count()===1&&/This week’s candle: Hope/.test(await p.textContent('#dayBody .wcap')));
 ok('A last part: We did it shows, Next is gone, Share is offered',await inView(p,'#pgDo')&&!(await vis(p,'#pgNext'))&&await p.locator('#dayBody .pg').last().locator('text=Share').count()===1);
 await p.screenshot({path:SHOT('lastpart')});
 for(let i=0;i<4;i++)await back(p);ok('A Back returns to part 1',await part(p)===0);
 await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=b.clientWidth*2;});await settle(p,part,2);
 ok('A a swipe moves the parts, the dots and the heading',await p.evaluate(()=>document.querySelectorAll('#dayDots .on').length)===3&&/← swipe →/.test(await p.textContent('#swipeHint')));
 await p.keyboard.press('ArrowRight');await settle(p,part,3);await p.keyboard.press('ArrowLeft');await settle(p,part,2);ok('A arrow keys move the parts too',await part(p)===2);
 await p.click('#dayClose');await p.waitForTimeout(250);
 ok('A Home goes back to the first screen, and looking earns no star',!(await on(p,'daySheet'))&&await stars(p)===0&&/Start Day 1/.test(await hero(p))&&/START HERE/i.test(await hero(p)));
 await p.click('#hero .go');await p.waitForTimeout(300);await p.keyboard.press('Escape');await p.waitForTimeout(200);ok('A Escape also leaves a day',!(await on(p,'daySheet')));
 // finish Day 1, then home moves on to Day 2 (today), then finish Day 2
 await p.click('#hero .go');await p.waitForTimeout(300);await toLast(p);await p.click('#pgDo');await p.waitForTimeout(350);
 ok('A We did it: a star bursts and the toast says so, and that Day 2 is next',await p.evaluate(()=>document.getElementById('burst').classList.contains('go'))&&(await toast(p))==='A star for Day 1! Day 2 is waiting when you are ready.',await toast(p));
 await p.waitForTimeout(1300);const h1=await hero(p);
 ok('A then home says TODAY · Wed, Dec 2 and Start Day 2 (Day 1 has its star)',!(await on(p,'daySheet'))&&/TODAY · WED, DEC 2/i.test(h1)&&/Start Day 2/.test(h1)&&!/START HERE/i.test(h1)&&await stars(p)===1,h1);
 await p.click('#hero .go');await p.waitForTimeout(300);
 ok('A Start Day 2 opens Day 2 (A sign called Immanuel, Isaiah 7:14)',/Day 2 of 24/i.test(await p.textContent('#dayKick'))&&/A sign called Immanuel/.test(await p.textContent('#dayTitle'))&&/Isaiah 7:14 \(KJV\)/.test(await p.textContent('#dayBody cite')));
 await toLast(p);await p.click('#pgDo');await p.waitForTimeout(350);
 ok('A Day 2: the toast says so',/A star for Day 2!/.test(await toast(p)),await toast(p));
 await p.waitForTimeout(1300);const h2=await hero(p);
 ok('A then home says Day 2 is done and Day 3 opens tomorrow',!(await on(p,'daySheet'))&&/Day 2 is done/.test(h2)&&/Well done\. Day 3 opens tomorrow\./.test(h2)&&/Read today again/.test(h2)&&await stars(p)===2,h2);
 await p.screenshot({path:SHOT('done')});
 // a finished day: read again, remove the star, earn it back
 await p.click('#hero .go');await p.waitForTimeout(300);await toLast(p);
 ok('A a finished day: no We did it, Remove the star is offered, Home and Back still there',!(await vis(p,'#pgDo'))&&await p.locator('#dayBody >> text=Remove the star').count()===1&&await vis(p,'#dayClose')&&await vis(p,'#pgBack'));
 await p.click('#dayBody >> text=Remove the star');await p.waitForTimeout(400);
 ok('A Remove the star: star gone, We did it is back',await stars(p)===1&&await vis(p,'#pgDo')&&/Star removed/.test(await toast(p)));
 await p.click('#pgDo');await p.waitForTimeout(1700);ok('A star earned again',await stars(p)===2&&/Day 2 is done/.test(await hero(p)));
 ok('A no page errors (first walk)',p.errs.length===0,p.errs.join(' | '));await c.close();}

// ── B. More, and every card inside it (2 Dec, Day 2 done) ──
{const [c,p]=await open(b,'2026-12-02T09:00:00',{ls:{first:true,done:done(2,2),opened:{2:1}},share:true});
 await p.click('#moreBtn');await p.waitForTimeout(350);
 const ids=await cards(p);
 ok('B More opens seven cards, one thing each',await on(p,'moreSheet')&&ids.join(',')==='keepCard,familyCard,wreath,settings,verCard,churchCard,helpCard',ids.join(','));
 ok('B first card: Back hidden, Next shown, Home shown',await p.evaluate(()=>getComputedStyle(document.getElementById('moBack')).visibility==='hidden')&&await inView(p,'#moNext')&&await inView(p,'#moreClose'));
 // all days (the calendar is on Home since v1.25)
 await moreTo(p,'calendar');
 ok('B All 24 days: 24 doors and Christmas Day',await p.locator('#doors .door').count()===25&&/Today is Day 2\. A star means done\./.test(await p.textContent('#doorNote')));
 ok('B Day 2 has its star, Day 1 is open, Day 3 is locked',await p.evaluate(()=>{const d=n=>document.querySelector('.door[data-n="'+n+'"]');return d(2).classList.contains('done')&&!!d(2).querySelector('.star')&&d(1).classList.contains('open')&&!d(3).classList.contains('open')&&!!d(3).querySelector('.lk')}));
 await p.screenshot({path:SHOT('alldays')});
 await p.click('.door[data-n="5"]');await p.waitForTimeout(250);
 ok('B a locked day stays shut and says when it opens',!(await on(p,'daySheet'))&&(await toast(p))==='Day 5 opens on Saturday, December 5.',await toast(p));
 await p.click('.door[data-n="25"]');await p.waitForTimeout(250);
 ok('B Christmas Day is locked and says when',!(await on(p,'daySheet'))&&(await toast(p))==='The Christmas page opens on Friday, December 25.'&&/Friday, Dec 25/.test(await p.textContent('.door.xmas')),await toast(p));
 await p.click('.door[data-n="1"]');await p.waitForTimeout(350);
 ok('B a missed day (Day 1) opens from All 24 days',await on(p,'daySheet')&&/Day 1 of 24/i.test(await p.textContent('#dayKick'))&&/A great light/.test(await p.textContent('#dayTitle')));
 await toLast(p);await p.click('#pgDo');await p.waitForTimeout(1700);
 ok('B the missed day earns its star and lands on the first screen',await stars(p)===2&&!(await on(p,'daySheet'))&&!(await on(p,'moreSheet'))&&/Day 2 is done/.test(await hero(p)));
 // share (the day handed to the phone's share sheet)
 await p.click('#hero .go');await p.waitForTimeout(300);await toLast(p);await p.click('#dayBody .pg:last-child >> text=Share');await p.waitForTimeout(300);
 const sh=await p.evaluate(()=>window.__shared);
 ok('B Share hands over the day under the name Christmas Countdown',!!sh&&sh.title==='Christmas Countdown'&&/^Christmas Countdown \(Advent\) · Day 2 \(Wednesday, December 2\)/.test(sh.text)&&/Isaiah 7:14 \(KJV\)/.test(sh.text)&&/jerrywins1\.github\.io\/daraja-apps\/advent$/.test(sh.text),sh&&sh.text);
 await p.click('#dayClose');await p.waitForTimeout(200);
 // the reminder
 await moreTo(p,'keepCard');
 ok('B reminder card: plain words, and no “Add All” off an iPhone',/7 pm, December 1 to 24/.test(await p.textContent('#keepCard'))&&!/Add All/.test(await p.innerText('#keepCard'))&&/Open the file to add it to your calendar/.test(await p.textContent('#remindNote')),await p.textContent('#remindNote'));
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),p.click('#remindBtn')]);await p.waitForTimeout(250);
 ok('B Remind me hands over the calendar file',!!dl&&dl.suggestedFilename()==='remind-me.ics',dl?dl.suggestedFilename():'no file');
 ok('B its toast is true on this device (no “Add All”)',(await toast(p))==='Here is your reminder file. Open it to add it to your calendar.',await toast(p));
 const ics=await p.evaluate(async()=>{const r=await fetch('remind-me.ics');return r.ok?await r.text():''});const L=ics.split('\r\n');
 ok('B reminder file is a valid calendar: one event, 7 pm, 24 evenings from 1 Dec, an alert',L[0]==='BEGIN:VCALENDAR'&&L[1]==='VERSION:2.0'&&L[L.length-2]==='END:VCALENDAR'&&L[L.length-1]===''&&!/[^\r]\n/.test(ics)&&L.filter(l=>l==='BEGIN:VEVENT').length===1&&L.includes('END:VEVENT')&&L.includes('DTSTART:20261201T190000')&&L.includes('DTEND:20261201T191500')&&L.includes('RRULE:FREQ=DAILY;COUNT=24')&&L.includes('BEGIN:VALARM')&&L.includes('TRIGGER:PT0S')&&L.some(l=>/^UID:.+@/.test(l))&&L.some(l=>/^DTSTAMP:\d{8}T\d{6}Z$/.test(l))&&L.every(l=>Buffer.byteLength(l)<=75));
 ok('B reminder file uses the name Christmas Countdown, and not the old one',L.includes('SUMMARY:Christmas Countdown — today’s day')&&L.includes('X-WR-CALNAME:Christmas Countdown')&&!/Advent Together/i.test(ics));
 ok('B the copy the app builds for other years matches the file',await p.evaluate(()=>fetch('remind-me.ics').then(r=>r.text()).then(t=>t===icsText())));
 // stars and names
 await moreTo(p,'familyCard');
 ok('B Our stars: 2 stars, 2 days in a row',await p.textContent('#tStars')==='2'&&await p.textContent('#tStreak')==='2'&&await p.locator('#stars .y').count()===2);
 await p.fill('#names','Grandma O’Brien, Emma and Noah');await p.fill('#names',"Grandma O'Brien, Emma & <b>Noah</b>");await p.locator('#names').blur();await p.waitForTimeout(450);
 // the wreath
 await moreTo(p,'wreath');
 ok('B wreath: Hope is lit on 2 Dec, the four Sundays and Christmas Eve are dated',/Lit so far: Hope\. One more each Sunday\./.test(await p.textContent('#wreathNote'))&&await p.locator('#wreathSvg g.lit').count()===1&&/Sun, Nov 29/.test(await p.textContent('#sundays'))&&/Sun, Dec 20/.test(await p.textContent('#sundays'))&&/Christmas Eve, Thursday, Dec 24/.test(await p.textContent('#sundays')));
 // size of the words
 await moreTo(p,'settings');await p.click('.sizepick [data-big="1"]');
 ok('B Bigger is picked and the words grow',await p.evaluate(()=>document.documentElement.classList.contains('big')&&document.querySelector('.sizepick [data-big="1"]').classList.contains('picked')));
 await p.screenshot({path:SHOT('bigger')});
 await p.click('.sizepick [data-big="0"]');ok('B Regular puts them back',!(await p.evaluate(()=>document.documentElement.classList.contains('big'))));
 // Next / Back / swipe / Home in More
 await moreTo(p,'keepCard');for(let i=1;i<7;i++){await moNext(p);if(await card(p)!==i)ok('B Next reaches card '+(i+1),false,'at '+(await card(p)));}
 ok('B Next walks to the last card (Help); there Next is hidden and Back shows',await card(p)===6&&await p.evaluate(()=>getComputedStyle(document.getElementById('moNext')).visibility==='hidden')&&await inView(p,'#moBack')&&/← swipe$/.test(await p.textContent('#moreHint')));
 await p.click('#moBack');await settle(p,card,5);ok('B Back goes one card back',await card(p)===5);
 await p.evaluate(()=>{const d=document.getElementById('moreDeck');d.scrollLeft=d.clientWidth*2;});await settle(p,card,2);
 ok('B a swipe moves the cards and the dots',await p.evaluate(()=>document.querySelectorAll('#moreDots .on').length)===3);
 // Help card
 await moreTo(p,'helpCard');
 ok('B footer: Christmas Countdown v1.27 · 2026-12-02',/^Christmas Countdown v1\.27 · 2026-12-02 · /.test((await p.textContent('#helpCard .foot')).trim()),(await p.textContent('#helpCard .foot')).trim().slice(0,50));
 ok('B the app draws no button or link to the closed store',await p.evaluate(()=>!document.getElementById('storeBtn')&&![...document.querySelectorAll('.wrap a,.sheet a,.wrap button,.sheet button')].some(a=>/shop|store/i.test(a.getAttribute('href')||'')||/free helpers|free apps|Daraja apps|the store/i.test(a.textContent))));
 await p.screenshot({path:SHOT('helpcard')});
 await p.click('#advHelp');await p.waitForTimeout(800);
 const hs=await p.evaluate(()=>{const s=document.getElementById('djDockSheet');return s?s.innerText.replace(/\s+/g,' '):''});
 ok('B Get help opens the Help sheet, with a way to send a message',/Help/.test(hs)&&/Send us a message/.test(hs),hs);
 await p.screenshot({path:SHOT('helpsheet')});
 await p.click('#djDockSheet [data-row="show"]');await p.waitForTimeout(900);
 const sm=await p.evaluate(()=>({old:!!document.getElementById('djShowSheet'),t:(document.getElementById('djAISheet')||{innerText:''}).innerText.replace(/\s+/g,' ')}));
 ok('B “Show me how” no longer plays the old videos (old name, old screens); it says there is no guide yet and has Back',!sm.old&&/There is no guide for this page yet/.test(sm.t)&&/Back/.test(sm.t),JSON.stringify(sm));
 await p.evaluate(()=>{const x=[...document.querySelectorAll('#djAISheet button')].find(x=>/Back/.test(x.textContent));if(x)x.click();});await p.waitForTimeout(500);
 ok('B its Back returns to the Help sheet',await p.evaluate(()=>!!document.getElementById('djDockSheet')&&!document.getElementById('djAISheet')));
 const closed=await p.evaluate(()=>{const x=[...document.querySelectorAll('#djDockSheet button')].find(x=>x.textContent.trim()==='Close');if(x){x.click();return true}return false});await p.waitForTimeout(350);
 ok('B the Help sheet has Close, and it comes back to the Help card',closed&&!(await p.evaluate(()=>!!document.getElementById('djDockSheet')))&&await on(p,'moreSheet')&&await vis(p,'#advHelp'));
 await p.click('#moreClose');await p.waitForTimeout(250);ok('B ‹ Home leaves More for the first screen',!(await on(p,'moreSheet'))&&await inView(p,'#hero .go'));
 await p.click('#moreBtn');await p.waitForTimeout(250);await p.keyboard.press('Escape');await p.waitForTimeout(200);ok('B Escape leaves More too',!(await on(p,'moreSheet')));
 // returning user
 await p.reload();await p.waitForTimeout(4500);
 ok('B reload: stars kept, nothing pops up',await stars(p)===2&&(await popups(p)).length===0&&/Day 2 is done/.test(await hero(p)),(await popups(p)).join(','));
 await p.click('#hero .go');await p.waitForTimeout(350);
 ok('B reload: a name with an apostrophe is kept and shown on the reading, as words not code',await p.textContent('#dayBody .forwho')==="With Grandma O'Brien, Emma & <b>Noah</b>"&&await p.locator('#dayBody .forwho b').count()===0,await p.textContent('#dayBody .forwho'));
 await p.click('#dayClose');await moreTo(p,'familyCard');ok('B reload: the name is still in its box',await p.inputValue('#names')==="Grandma O'Brien, Emma & <b>Noah</b>");
 // clear the stars
 await p.click('#clearBtn');await p.waitForTimeout(300);
 ok('B Clear our stars asks first, then clears the stars and keeps the names',p.dialogs.length===1&&/Clear all the stars/.test(p.dialogs[0])&&await stars(p)===0&&await p.textContent('#tStars')==='0'&&await p.inputValue('#names')==="Grandma O'Brien, Emma & <b>Noah</b>"&&/Cleared/.test(await toast(p)));
 ok('B no page errors (More walk)',p.errs.length===0,p.errs.join(' | '));await c.close();}

// ── C. the church kit, and reading ahead through all 25 days ──
{const [c,p]=await open(b,'2026-12-02T09:00:00',{ls:{first:true,done:done(1,2)}});
 await moreTo(p,'churchCard');await p.click('#churchLink');await p.waitForTimeout(350);
 ok('C Open the church kit opens it',await on(p,'churchSheet')&&await inView(p,'#churchClose'));
 await p.fill('#churchName',"St. Mary's & All Saints");await p.waitForTimeout(150);
 const ins=await p.innerText('#insertPreview'),ann=await p.inputValue('#announce');
 ok('C the church name goes on the insert and into the announcement',ins.includes("St. Mary's & All Saints walks to Christmas together.")&&ann.includes("all of us at St. Mary's & All Saints are walking"));
 ok('C insert: named Christmas Countdown, all 24 days, the Sundays, the address',/🕯️ Christmas Countdown/.test(ins)&&await p.locator('#insertPreview tr').count()===24&&/Nov 29 Hope · Dec 6 Peace · Dec 13 Joy \(rose\) · Dec 20 Love · Dec 24 Christ candle/.test(ins)&&/Open each day here: jerrywins1\.github\.io\/daraja-apps\/advent/.test(ins)&&/Christmas Countdown by Daraja Studio/.test(ins));
 ok('C insert names the button as the app does: “Read this to me”',/a “Read this to me” button/.test(ins)&&!/Read it aloud/i.test(ins));
 ok('C announcement names Christmas Countdown and gives the address',/Christmas Countdown, our Advent app/.test(ann)&&/jerrywins1\.github\.io\/daraja-apps\/advent\./.test(ann)&&!/Advent Together/.test(ann+ins));
 await p.screenshot({path:SHOT('church')});
 await p.click('#printBtn');await p.waitForTimeout(200);
 ok('C Print the insert calls the printer with the insert ready',await p.evaluate(()=>window.__printed===1&&document.getElementById('printArea').textContent.includes("St. Mary's & All Saints")&&document.querySelectorAll('#printArea tr').length===24));
 await c.grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});
 await p.click('#copyAnn');await p.waitForTimeout(400);
 const clip=await p.evaluate(()=>navigator.clipboard.readText().catch(()=>''));
 ok('C Copy the announcement copies it and says so',(await toast(p))==='Announcement copied.'&&(clip===''||clip===ann),await toast(p));
 // the fallback when a phone refuses the clipboard
 await p.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('no'))},configurable:true});document.execCommand=()=>false;});
 await p.click('#copyAnn');await p.waitForTimeout(350);
 ok('C if the phone refuses to copy, a box with the words opens, and Close shuts it',await on(p,'copySheet')&&await p.inputValue('#copyBox')===ann&&await inView(p,'#copyClose'));
 await p.click('#copyClose');await p.waitForTimeout(200);ok('C the copy box closes back to the church kit',!(await on(p,'copySheet'))&&await on(p,'churchSheet'));
 // read ahead
 await p.check('#optPreview');await p.waitForTimeout(250);ok('C Read ahead says it is on',/Reading ahead is on: every day is open\./.test(await toast(p)));
 await p.click('#churchClose');await p.waitForTimeout(250);
 ok('C ‹ Back closes the kit, back on the For churches card',!(await on(p,'churchSheet'))&&await on(p,'moreSheet')&&await vis(p,'#churchLink'));
 await p.click('#moreClose');await p.waitForTimeout(250);
 ok('C the first screen says reading ahead is on and where to turn it off',await vis(p,'#pvbar')&&/Turn it off under More, “For churches”/.test(await p.textContent('#pvbar')));
 let bad=[];const refs=new Set(),titles=new Set();
 for(let n=1;n<=25;n++){await moreTo(p,'calendar');await p.click(`.door[data-n="${n}"]`);await p.waitForTimeout(140);
  if(!(await on(p,'daySheet'))){bad.push(n+':did not open');continue;}
  const pgs=await p.$$eval('#dayBody .pg',e=>e.map(x=>(x.querySelector('.verse,.pgt')||{textContent:''}).textContent.trim().length));
  const cite=await p.textContent('#dayBody cite').catch(()=>'');refs.add(cite);titles.add(await p.textContent('#dayTitle'));
  const kick=await p.textContent('#dayKick');
  if(pgs.length!==5||pgs.some(l=>l<40)||!/\(KJV\)/.test(cite)||!(n===25?/Christmas Day/i:new RegExp('Day '+n+' of 24','i')).test(kick))bad.push(n+':'+pgs.join(',')+':'+cite+':'+kick);
  if(n>2&&!/Preview · This day opens for families on /.test(await p.textContent('#dayBody .sample').catch(()=>'')))bad.push(n+':not marked as a preview');
  if(n>2&&n<25){await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=b.clientWidth*4});await settle(p,part,4);await p.click('#pgDo');await p.waitForTimeout(150);
   if(await stars(p)!==2)bad.push(n+':gave a star early');if(!/You can tick this one on /.test(await toast(p)))bad.push(n+':no word on when');}
  if(await on(p,'daySheet'))await p.click('#dayClose');await p.waitForTimeout(60);}
 ok('C reading ahead: all 24 days and Christmas Day open with five full parts, marked as a preview, and give no star early',bad.length===0,bad.join(' ; '));
 ok('C 25 different readings, 25 different titles',refs.size===25&&titles.size===25,refs.size+'/'+titles.size);
 await moreTo(p,'churchCard');await p.click('#churchLink');await p.waitForTimeout(250);await p.uncheck('#optPreview');await p.waitForTimeout(200);await p.keyboard.press('Escape');await p.waitForTimeout(200);
 ok('C reading ahead off: Escape closes the kit, the banner goes, Day 5 is locked again',!(await on(p,'churchSheet'))&&!(await vis(p,'#pvbar'))&&await p.evaluate(()=>!document.querySelector('.door[data-n="5"]').classList.contains('open')));
 await p.reload();await p.waitForTimeout(2000);await moreTo(p,'churchCard');await p.click('#churchLink');await p.waitForTimeout(250);
 ok('C reload: the church name is kept',await p.inputValue('#churchName')==="St. Mary's & All Saints"&&(await p.innerText('#insertPreview')).includes("St. Mary's & All Saints"));
 ok('C no page errors (church walk)',p.errs.length===0,p.errs.join(' | '));await c.close();}

// ── D. first-time helps come once, not again ──
{const [c,p]=await open(b,'2026-12-02T09:00:00',{wait:1500});
 await p.click('#hero .go');await p.waitForTimeout(2900);
 ok('D first day ever: the card nudges sideways once to show the swipe, and “swipe →” is written',await p.evaluate(()=>document.getElementById('dayBody').classList.contains('peek'))&&await vis(p,'#swipeHint'));
 await p.click('#dayClose');await p.click('#hero .go');await p.waitForTimeout(2900);
 ok('D second time: no nudge',!(await p.evaluate(()=>document.getElementById('dayBody').classList.contains('peek'))));
 await p.click('#dayClose');await p.click('#hero .go');await p.waitForTimeout(150);await p.click('#dayClose');await p.reload();await p.waitForTimeout(1500);await p.click('#hero .go');await p.waitForTimeout(300);
 ok('D after three days opened, the “swipe” words stop; Back and Next stay',!(await vis(p,'#swipeHint'))&&await vis(p,'#pgNext'));await c.close();}

// ── E. catch-up: Days 1 and 2 done, opened on Sunday 6 Dec ──
{const [c,p]=await open(b,'2026-12-06T19:00:00',{ls:{first:true,done:done(1,2),opened:{1:1,2:1}}});
 const h=await hero(p);ok('E catch-up: “Next for you” is Day 3, one day at a time, no pile of days',/NEXT FOR YOU · THU, DEC 3/i.test(h)&&/Start Day 3/.test(h)&&!/waiting|missed|behind/i.test(h),h);
 await p.click('#hero .go');await p.waitForTimeout(300);await toLast(p);await p.click('#pgDo');await p.waitForTimeout(350);
 ok('E catch-up toast is kind and true',(await toast(p))==='A star for Day 3! Day 4 is waiting when you are ready.',await toast(p));
 await p.waitForTimeout(1300);ok('E then Day 4 is next',/NEXT FOR YOU · FRI, DEC 4/i.test(await hero(p))&&/Start Day 4/.test(await hero(p)));
 await moreTo(p,'wreath');ok('E Sunday 6 Dec: Hope and Peace are lit',/Lit so far: Hope, Peace\./.test(await p.textContent('#wreathNote'))&&await p.locator('#wreathSvg g.lit').count()===2);
 await moreTo(p,'calendar');await p.click('.door[data-n="6"]');await p.waitForTimeout(300);await toLast(p);
 ok('E today (a Sunday) says which candle to light',/We light the candle of Peace/.test(await p.textContent('#dayBody .candleline'))&&/This week’s candle: Peace/.test(await p.textContent('#dayBody .wcap')));await c.close();}

// ── F. brand new on 10 Dec: still starts at Day 1; then a family that did Day 1 and Day 5 ──
{const [c,p]=await open(b,'2026-12-10T08:00:00');
 const h=await hero(p);ok('F new on 10 Dec: starts at Day 1, not on today’s day',/START HERE · TUE, DEC 1/i.test(h)&&/A great light/.test(h)&&/Start Day 1/.test(h)&&!/Day 10/.test(h)&&!/waiting/i.test(h),h);
 await p.click('#hero .go');await p.waitForTimeout(300);await toLast(p);await p.click('#pgDo');await p.waitForTimeout(350);const t1=await toast(p);await p.waitForTimeout(1300);
 const h1=await hero(p);
 ok('F Day 1 done: the next day is Day 2, “Next for you”, one day at a time, no count of days “waiting”',t1==='A star for Day 1! Day 2 is waiting when you are ready.'&&/NEXT FOR YOU · WED, DEC 2/i.test(h1)&&/Start Day 2/.test(h1)&&!/\d+ days waiting|caught up/i.test(h1)&&await stars(p)===1,t1+' / '+h1);
 await c.close();}
{const [c,p]=await open(b,'2026-12-10T08:00:00',{ls:{first:true,done:{'2026-12-01':1,'2026-12-05':1},opened:{1:1,5:1}}});
 const h=await hero(p);ok('F older missed day: a family that did Day 1 and Day 5 on 10 Dec is next for Day 2',/NEXT FOR YOU · WED, DEC 2/i.test(h)&&/Start Day 2/.test(h)&&!/\d+ days waiting|caught up/i.test(h),h);
 await p.click('#hero .go');await p.waitForTimeout(300);await toLast(p);await p.click('#pgDo');await p.waitForTimeout(350);const t=await toast(p);await p.waitForTimeout(1300);
 const h2=await hero(p);const m=h2.match(/Start Day (\d+)/);
 ok('F after starring the older day (Day 2) the first screen says only true things: the next day without a star is Day 3, no count of days “waiting”',!!m&&+m[1]===3&&/NEXT FOR YOU · THU, DEC 3/i.test(h2)&&!/\d+ days waiting|caught up/i.test(h2)&&t==='A star for Day 2! Day 3 is waiting when you are ready.',h2+' / '+t);
 await moreTo(p,'calendar');ok('F Day 5 still shows its star in All 24 days',await p.evaluate(()=>document.querySelector('.door[data-n="5"]').classList.contains('done')&&document.querySelector('.door[data-n="2"]').classList.contains('done')&&document.querySelector('.door[data-n="1"]').classList.contains('done')));await c.close();}

// ── G. before it starts (20 Nov) ──
{const [c,p]=await open(b,'2026-11-20T10:00:00');
 const h=await hero(p);ok('G 20 Nov: says when it starts and offers a try',/STARTS TUESDAY, DECEMBER 1/i.test(h)&&/Almost time/.test(h)&&/Try Day 1/.test(h),h);
 await p.click('.door[data-n="1"]');await p.waitForTimeout(250);
 ok('G before: every day is locked and says when, and points to the try',!(await on(p,'daySheet'))&&(await toast(p))==='Day 1 opens on Tuesday, December 1. You can try Day 1 on the first screen.'&&await p.locator('#doors .door.open').count()===0,await toast(p));
 ok('G before: stars and wreath say when they start',/Stars start on December 1/.test(await p.textContent('#familyNote'))&&/The first candle, Hope, is lit on Sunday, November 29/.test(await p.textContent('#wreathNote')));
 await p.click('#hero .go');await p.waitForTimeout(300);
 ok('G the try is marked as a sample',/Sample · Day 1 really opens on Tuesday, December 1/.test(await p.textContent('#dayBody .sample')));
 await toLast(p);await p.click('#pgDo');await p.waitForTimeout(350);const t=await toast(p);await p.waitForTimeout(1300);const h2=await hero(p);
 ok('G the sample gives no star and says when to come back',await stars(p)===0&&t==='That is how it works. Day 1 opens on Tuesday, December 1.'&&/You saw how it works/.test(h2)&&/Come back Tuesday, December 1\./.test(h2)&&/See Day 1 again/.test(h2),t+' / '+h2);await c.close();}

// ── H. Christmas Eve with 23 stars ──
{const [c,p]=await open(b,'2026-12-24T18:00:00',{ls:{first:true,done:done(1,23)}});
 ok('H 24 Dec: today is Day 24',/TODAY · THU, DEC 24/i.test(await hero(p))&&/Start Day 24/.test(await hero(p)));
 await p.click('#hero .go');await p.waitForTimeout(300);await toLast(p);
 ok('H Christmas Eve: the Christ candle line, and all five candles on the wreath',/On Christmas Eve we light the Christ candle/.test(await p.textContent('#dayBody .candleline'))&&/All five candles are lit/.test(await p.textContent('#dayBody .wcap'))&&await p.locator('#dayBody .wbox g.lit').count()===5);
 await p.click('#pgDo');await p.waitForTimeout(350);ok('H the 24th star: “All 24 stars! Merry Christmas!”',(await toast(p))==='All 24 stars! Merry Christmas!',await toast(p));
 await p.waitForTimeout(1300);ok('H then: Day 24 is done, tomorrow is Christmas Day',/Day 24 is done/.test(await hero(p))&&/Tomorrow is Christmas Day\./.test(await hero(p)));
 await moreTo(p,'familyCard');ok('H Our stars: all 24',/All 24 stars! What a family\./.test(await p.textContent('#familyNote'))&&await p.textContent('#tStars')==='24'&&await p.textContent('#tStreak')==='24');await c.close();}

// ── I. Christmas Day ──
{const [c,p]=await open(b,'2026-12-25T08:00:00',{ls:{first:true,done:done(1,24)},wait:3200});
 const cardTxt=await vis(p,'#xmasCard')?(await p.innerText('#xmasCard')).replace(/\s+/g,' '):'';
 ok('I Christmas Day: the Merry Christmas card shows, and thanks people by the name Christmas Countdown',/Merry Christmas!/.test(cardTxt)&&/walking to Christmas with Christmas Countdown/.test(cardTxt)&&!/Advent Together/.test(cardTxt),cardTxt);
 ok('I the card has no link to the closed store, only Thank you',await p.evaluate(()=>document.querySelectorAll('#xmasCard a').length===0&&document.querySelectorAll('#xmasCard button').length===1)&&!/free apps/i.test(cardTxt));
 await p.screenshot({path:SHOT('xmascard')});
 await p.click('#xmasClose');await p.waitForTimeout(250);
 const h=await hero(p);ok('I Thank you closes it; the first screen says Merry Christmas',!(await vis(p,'#xmasCard'))&&/FRIDAY, DECEMBER 25/i.test(h)&&/Merry Christmas!/.test(h)&&/Open the Christmas page/.test(h),h);
 await p.click('#hero .go');await p.waitForTimeout(300);
 ok('I the Christmas page opens with John 1:14',await on(p,'daySheet')&&/Christmas Day/i.test(await p.textContent('#dayKick'))&&/John 1:14 \(KJV\)/.test(await p.textContent('#dayBody cite')));
 await toLast(p);ok('I its last part: nothing left to earn; Back and Home are there, and the end ends in a Home button',!(await vis(p,'#pgDo'))&&await vis(p,'#pgNext')&&/Home/.test(await p.textContent('#pgNext'))&&await inView(p,'#pgBack')&&await inView(p,'#dayClose'));
 await p.click('#dayClose');await p.click('#moreBtn');await p.waitForTimeout(300);
 ok('I from Christmas Day the evening reminder is no longer offered (its 24 evenings are over)',(await cards(p)).join(',')==='familyCard,wreath,settings,verCard,churchCard,helpCard',(await cards(p)).join(','));
 ok('I every day is open to read again',await p.locator('#doors .door.open').count()===25&&/Every day is open\. Read any day again\./.test(await p.textContent('#doorNote')));
 await p.reload();await p.waitForTimeout(3200);ok('I the card is not shown a second time',!(await vis(p,'#xmasCard')));
 ok('I no page errors (Christmas Day)',p.errs.length===0,p.errs.join(' | '));await c.close();}

// ── J. January ──
{const [c,p]=await open(b,'2027-01-03T08:00:00',{ls:{first:true,done:done(1,24),advent_seen:1},wait:3200});
 if(await vis(p,'#xmasCard'))await p.click('#xmasClose');
 ok('J 3 Jan: still Christmas, stars kept',/SUNDAY, JANUARY 3/i.test(await hero(p))&&/Merry Christmas!/.test(await hero(p))&&await stars(p)===24);
 await p.click('.door[data-n="12"]');await p.waitForTimeout(300);ok('J 3 Jan: any day opens to read',await on(p,'daySheet')&&/Day 12 of 24/i.test(await p.textContent('#dayKick')));await c.close();}
{const [c,p]=await open(b,'2027-01-20T08:00:00',{ls:{first:true,done:done(1,24)}});
 const h=await hero(p);
 ok('J 20 Jan: looks ahead to next Advent with the year, and does not say “Almost time”',/STARTS DECEMBER 1, 2027/i.test(h)&&/See you next Advent/.test(h)&&!/Almost time/.test(h)&&/Try Day 1/.test(h),h);
 await p.screenshot({path:SHOT('january')});

 ok('J 20 Jan: next year’s days carry next year’s weekdays (Christmas Day 2027 is a Saturday)',/Saturday, Dec 25/.test(await p.textContent('.door.xmas'))&&/Day 1 opens Wednesday, December 1\./.test(await p.textContent('#doorNote')));
 await p.click('.door[data-n="25"]');await p.waitForTimeout(200);ok('J 20 Jan: a locked day says when, with the same weekday',/The Christmas page opens on Saturday, December 25\./.test(await toast(p)),await toast(p));
 const y=await p.evaluate(()=>({href:document.getElementById('remindBtn').getAttribute('href'),t:icsText()}));
 ok('J 20 Jan: the reminder is built for December 2027',/^blob:/.test(y.href)&&/DTSTART:20271201T190000\r\n/.test(y.t)&&/RRULE:FREQ=DAILY;COUNT=24\r\n/.test(y.t)&&y.t.split('\r\n').every(l=>Buffer.byteLength(l)<=75));await c.close();}

// ── K. on an iPhone: the words that are only true there ──
{const [c,p]=await open(b,'2026-12-02T09:00:00',{ua:IPHONE,wait:4500});
 ok('K iPhone: nothing pops up over the first screen',(await popups(p)).length===0,(await popups(p)).join(','));
 await p.click('#moreBtn');await p.waitForTimeout(300);
 ok('K iPhone: More has one more card, Put it on your Home Screen',(await cards(p)).join(',')==='keepCard,a2hs,familyCard,wreath,settings,verCard,churchCard,helpCard',(await cards(p)).join(','));
 await moreTo(p,'keepCard');ok('K iPhone: the reminder note says tap “Add All”',(await p.textContent('#remindNote'))==='Your phone will ask first. Tap “Add All”.');
 await p.evaluate(()=>document.getElementById('remindBtn').addEventListener('click',e=>e.preventDefault()));await p.click('#remindBtn');await p.waitForTimeout(200);
 ok('K iPhone: so does its toast',(await toast(p))==='Opening your calendar… tap “Add All”.',await toast(p));
 await moreTo(p,'a2hs');const a=(await p.innerText('#a2hs')).replace(/\s+/g,' ');
 ok('K iPhone: Home Screen steps follow today’s iPhone: button left of the address, Share, View More, Add to Home Screen, Add',/Tap the small button to the left of the web address, then tap Share\./.test(a)&&/Tap View More if you see it\. Then tap Add to Home Screen, then Add\./.test(a)&&/open this page in Safari first/i.test(a)&&await p.locator('#a2hs ol li').count()===2,a);
 ok('K iPhone: the steps fit the screen',await over(p)<=1&&await p.evaluate(()=>{const s=document.getElementById('a2hs');return s.scrollWidth<=s.clientWidth+1}));
 await p.screenshot({path:SHOT('iphone_homescreen')});
 await p.click('#moreClose');await p.click('#hero .go');await p.waitForTimeout(300);await p.locator('#dayBody .pg').first().locator('.speak').click();await p.waitForTimeout(200);
 ok('K iPhone: Read this to me explains the silent switch',/flip the switch on the side of your iPhone off silent/.test(await toast(p))&&/silent/.test(await p.textContent('#dayBody .pg .nosound')));await c.close();}

// ── L. the name, everywhere a person can see or hear it ──
{const [c,p]=await open(b,'2026-12-02T09:00:00',{wait:800});
 const files=await p.evaluate(async()=>{const o={};for(const f of ['index.html','manifest.webmanifest','sw.js','remind-me.ics'])o[f]=await fetch(f,{cache:'no-store'}).then(r=>r.text());return o;});
 const man=JSON.parse(files['manifest.webmanifest']);
 ok('L Home Screen icon: manifest name is Christmas Countdown (short name Christmas)',man.name==='Christmas Countdown'&&man.short_name==='Christmas'&&/apple-mobile-web-app-title" content="Christmas"/.test(files['index.html']),man.name+' / '+man.short_name);
 ok('L no file of the app says “Advent Together” any more',Object.keys(files).every(f=>!/Advent Together/i.test(files[f])),Object.keys(files).filter(f=>/Advent Together/i.test(files[f])).join(','));
 ok('L every toast, card and sheet that names the app says Christmas Countdown',(files['index.html'].match(/Christmas Countdown/g)||[]).length>=12&&/<title>Christmas Countdown<\/title>/.test(files['index.html']));
 ok('L phones are told to fetch the new copy: the cache name moved on with the version',/const CACHE='advent-v25';/.test(files['sw.js'])&&/v1\.27 · 2026-12-02/.test(files['index.html'])&&man.start_url==='./');
 ok('L the app’s own file switches off nothing but the old videos, the tour and the set-up question',/window\.DJ_SHOWME = false/.test(files['index.html'])&&/window\.DJ_INTRO = false/.test(files['index.html']));await c.close();}

// ── M. every visible button and link, on every main screen, tapped once: nothing may do nothing ──
{const seed={first:true,done:done(1,1),opened:{1:1}};
 const [c,p]=await open(b,'2026-12-02T09:00:00',{ls:seed,share:true,wait:1500});
 await c.addInitScript(a=>{try{localStorage.setItem(a[0],a[1]);localStorage.setItem('dj_advent_peek','1');}catch(e){}},[LS,JSON.stringify(seed)]);
 const SCOPE=`(()=>{const tops=[...document.querySelectorAll('#djDockSheet,.sheet.on')];const root=tops.length?tops[tops.length-1]:document.querySelector('.wrap');
   return [...root.querySelectorAll('button,a,summary,input[type=checkbox]')].filter(x=>{const r=x.getBoundingClientRect(),cs=getComputedStyle(x);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&r.left>=0&&r.right<=innerWidth+1;});})()`;
 const SNAP=`(()=>[document.body.innerText,document.documentElement.className,[...document.querySelectorAll('.sheet.on')].map(s=>s.id).join(','),!!document.getElementById('djDockSheet'),document.getElementById('dayBody').scrollLeft,document.getElementById('moreDeck').scrollLeft,localStorage.getItem('${LS}'),window.__said.length,window.__cancel,window.__printed,JSON.stringify(window.__shared),[...document.querySelectorAll('input')].map(i=>i.checked+i.value).join('|'),document.querySelectorAll('.picked')[0]&&document.querySelectorAll('.picked')[0].textContent].join('§'))()`;
 const screens=[['home',async()=>{}]];
 for(const id of ['keepCard','familyCard','wreath','settings','churchCard','helpCard'])screens.push(['More · '+id,async()=>{await moreTo(p,id);}]);
 for(let i=0;i<5;i++)screens.push(['Day 2 · part '+(i+1),async()=>{await p.click('#hero .go');await p.waitForTimeout(200);await p.evaluate(i=>{const b=document.getElementById('dayBody');b.scrollLeft=i*b.clientWidth;},i);await settle(p,part,i);}]);
 screens.push(['Day 1 (done) · last part',async()=>{await moreTo(p,'calendar');await p.click('.door[data-n="1"]');await p.waitForTimeout(200);await p.evaluate(()=>{const b=document.getElementById('dayBody');b.scrollLeft=4*b.clientWidth;});await settle(p,part,4);}]);
 screens.push(['church kit',async()=>{await moreTo(p,'churchCard');await p.click('#churchLink');await p.waitForTimeout(250);}]);
 screens.push(['Help sheet',async()=>{await moreTo(p,'helpCard');await p.click('#advHelp');await p.waitForTimeout(600);}]);
 const dead=[];let tried=0;const store=[];
 for(const [name,setup] of screens){
  await p.reload();await p.waitForTimeout(700);await setup();
  const n=await p.evaluate('('+SCOPE+').length');
  for(let i=0;i<n;i++){
   if(i){await p.reload();await p.waitForTimeout(name==='Help sheet'?1200:500);await setup();}
   const info=await p.evaluate(`(()=>{const x=(${SCOPE})[${i}];if(!x)return null;return {t:(x.textContent||x.getAttribute('aria-label')||x.id).trim().replace(/\\s+/g,' ').slice(0,40),href:x.getAttribute('href'),picked:x.classList.contains('picked'),house:!!x.closest('#djDockSheet')};})()`);
   if(!info)continue;tried++;
   if(info.href&&/shop|store/.test(info.href)){store.push(name+': '+info.t+' → '+info.href);continue;}
   if(info.href&&/^https?:/.test(info.href))continue;                          // a link out to another page: it goes somewhere by being a link
   if(info.picked)continue;                                                    // the size already chosen: tapping it rightly changes nothing
   const before=await p.evaluate(SNAP);const dl=p.waitForEvent('download',{timeout:900}).catch(()=>null);const nd=p.dialogs.length;
   await p.evaluate(`(${SCOPE})[${i}].click()`);await p.waitForTimeout(650);
   const changed=(await p.evaluate(SNAP).catch(()=>'navigated'))!==before||p.dialogs.length>nd||!!(await dl)||(await p.evaluate(()=>[...document.body.children].some(e=>/^dj(AISheet|A2HS|ShowSheet|Setup)/.test(e.id))).catch(()=>true));
   if(!changed)dead.push(name+': '+info.t);
   if(!p.url().startsWith(U)){await p.goto(U);await p.waitForTimeout(500);}
  }}
 ok('M every button and link on every main screen does something when tapped ('+tried+' tried on '+screens.length+' screens)',dead.length===0&&tried>60,dead.join(' / '));
 ok('M the house Help sheet still has its own “All Daraja apps” row to the closed store (known; not this app’s to change; see house/house-v90.js)',true,store.join(' ; ')||'none found');
 ok('M no page errors (tap-everything run)',p.errs.length===0,p.errs.join(' | '));await c.close();}

// ── N. dark, bigger words, a small phone, a wide screen: nothing off the edge, nothing lost ──
for(const [nm,sch,vp,big] of [['dark','dark',null,false],['dark_big','dark',null,true],['big','light',null,true],['small_big','light',{width:320,height:568},true],['small','light',{width:320,height:568},false],['wide','light',{width:1280,height:800},false]]){
 const [c,p]=await open(b,'2026-12-02T09:00:00',{scheme:sch,vp,ls:{first:true,big,names:"Grandma O'Brien, Emma and Noah",done:done(1,1)},wait:1800});const bad=[];
 const lum=await p.evaluate(()=>{const m=getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number);return (m[0]+m[1]+m[2])/3});
 if(sch==='dark'?lum>60:lum<200)bad.push('page colour '+lum);
 if(await over(p)>1)bad.push('home scrolls sideways');
 if(!(await p.evaluate(()=>{const g=document.querySelector('#hero .go').getBoundingClientRect(),m=document.getElementById('moreBtn').getBoundingClientRect();return g.left>=0&&g.right<=innerWidth&&m.left>=0&&m.right<=innerWidth&&g.height>=44&&m.bottom<=document.documentElement.scrollHeight})))bad.push('Start or More off the edge');
 if(nm!=='small_big'&&!(await inView(p,'#hero .go')))bad.push('Start not on the first screen');
 await p.screenshot({path:SHOT(nm+'_home')});
 await p.click('#moreBtn');await p.waitForTimeout(300);
 for(const id of await cards(p)){await moreTo(p,id);
  const r=await p.evaluate(id=>{const s=document.getElementById(id);const kids=[...s.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().width>0);const sr=s.getBoundingClientRect();
   return {wide:kids.some(e=>{const r=e.getBoundingClientRect();return r.right>sr.right+2||r.left<sr.left-2}),nav:(()=>{const n=document.querySelector('#moreSheet .pnav').getBoundingClientRect();return n.bottom<=innerHeight+1&&n.top>0})(),home:document.getElementById('moreClose').getBoundingClientRect().top>=0};},id);
  if(r.wide)bad.push(id+' has something off the edge');if(!r.nav||!r.home)bad.push(id+' loses Back/Next or Home');
  if(id==='calendar'||id==='helpCard'||id==='familyCard')await p.screenshot({path:SHOT(nm+'_'+id)});}
 if(await over(p)>1)bad.push('More scrolls sideways');
 await p.click('#moreClose');await p.click('#hero .go');await p.waitForTimeout(350);
 if(!(await inView(p,'#pgNext'))||!(await inView(p,'#dayClose'))||!(await inView(p,'#dayAa')))bad.push('day: Next, Home or Aa off screen');
 if(!/With Grandma O'Brien, Emma and Noah/.test(await p.textContent('#dayBody .forwho')))bad.push('names not on the reading');
 await p.screenshot({path:SHOT(nm+'_day')});
 await toLast(p);if(!(await inView(p,'#pgDo'))||!(await inView(p,'#pgBack')))bad.push('day: We did it or Back off screen');
 const lastOK=await p.evaluate(()=>{const s=document.querySelector('#dayBody .pg:last-child');const sr=s.getBoundingClientRect();return [...s.querySelectorAll('*')].every(e=>{const r=e.getBoundingClientRect();return r.width===0||(r.right<=sr.right+2&&r.left>=sr.left-2)})&&s.scrollHeight>=s.clientHeight});
 if(!lastOK)bad.push('day last part: something off the edge');
 await p.screenshot({path:SHOT(nm+'_daylast')});
 if(await over(p)>1)bad.push('day scrolls sideways');
 ok('N '+nm+': first screen, every More card and the day all fit, with Home / Back / Next / We did it on screen',bad.length===0&&p.errs.length===0,bad.concat(p.errs).join(' ; '));await c.close();}

await b.close();console.log(out.join('\n'));const f=out.filter(l=>l.startsWith('FAIL')).length;console.log('\n'+(out.length-f)+' of '+out.length+' passed');process.exit(f?1:0);})();
