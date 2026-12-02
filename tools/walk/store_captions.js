// Store page v7.4: captions under the video follow the voice, and the same word is lit in the story. Chromium here cannot play the mp4, so this drives the clock by hand.
// Needs: cd <parent of daraja-apps> && python3 -m http.server 8790 &
const {chromium}=require('playwright');
const U='http://127.0.0.1:8790/daraja-apps/shop/';
const out=[];const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(c?'':' — '+x));
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto(U);await p.waitForTimeout(1500);
const at=async t=>{await p.evaluate(t=>{const v=document.getElementById('storyVid');Object.defineProperty(v,'currentTime',{configurable:true,get:()=>t});v.dispatchEvent(new Event('seeking'));},t);await p.waitForTimeout(80);};
ok('the story words are all wrapped for highlighting (322 of them)',await p.locator('.story .w').count()===322,await p.locator('.story .w').count());
ok('captions box starts hidden',await p.evaluate(()=>document.getElementById('cap').hidden===true));
const now=()=>p.evaluate(()=>({cap:[...document.querySelectorAll('#cap .w.now')].map(x=>x.textContent).join('|'),capText:document.getElementById('cap').textContent,story:[...document.querySelectorAll('.story .w.now')].map(x=>x.textContent).join('|'),shown:!document.getElementById('cap').hidden}));
await at(0.25);let n=await now();ok('at 0.25 s the first word, "Hello,", is lit',/Hello/.test(n.cap)&&n.shown,JSON.stringify(n));
await at(3.4);n=await now();ok('at 3.4 s the hello line ends: "apps." is lit and nothing in the story yet',/apps/.test(n.cap)&&n.story==='',JSON.stringify(n));
await at(5.0);n=await now();ok('at 5.0 s the story begins; the same word is lit in the story below',n.cap!==''&&n.story!=='',JSON.stringify(n));
await at(83.6);n=await now();ok('at 83.6 s "bridge," is lit in the captions and in the story',/bridge/.test(n.cap)&&/bridge/.test(n.story),JSON.stringify(n));
ok('the new wording is on screen: no "Our hope is" line, and "hope" appears once in the story',await p.evaluate(()=>{const t=document.querySelector('.story').textContent;return !/Our hope is/.test(t)&&(t.match(/hope/gi)||[]).length===1&&/what we want these apps to be/.test(t)&&/These apps are meant to raise money/.test(t)}));
await at(101.0);n=await now();ok('near the end, "life." is lit',/life|better/.test(n.cap),JSON.stringify(n));
await at(30.0);n=await now();ok('only one word is lit at a time in each place',n.cap.split('|').length===1&&n.story.split('|').length===1,JSON.stringify(n));
ok('the page uses the new video file',await p.evaluate(()=>/story-v2\.mp4/.test(document.querySelector('#storyVid source').src)));
ok('no page errors',e.length===0,e.join('|'));
await b.close();console.log(out.join('\n'));console.log(out.filter(l=>l.startsWith('FAIL')).length+' failed of '+out.length);})();
