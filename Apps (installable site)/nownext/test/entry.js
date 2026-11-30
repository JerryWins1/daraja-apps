// usage: node 'Apps (installable site)/nownext/test/entry.js' <outdir>   (server on :8731 at the repo root). What a person sees 0.15–12 s after opening, fresh and returning. Fresh: one set-up, in order. Returning: the same screen in every shot, no box over it.
const { chromium, devices } = require('playwright');
const U='http://localhost:8731/Apps%20(installable%20site)/nownext/', OUT=process.argv[2];
const T=[150,400,800,1500,3000,6000,12000];
(async()=>{ const b=await chromium.launch(); 
 const run=async(tag, seed)=>{ const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
  await p.goto(U+'?code=TESTING'); await p.evaluate(seed); await p.goto(U+(tag==='fresh'?'?code=TESTING':'')); let t0=0; console.log(tag);
  for(const ms of T){ await p.waitForTimeout(ms-t0); t0=ms;
   const s=await p.evaluate(()=>{ const vis=e=>{ if(!e) return false; const c=getComputedStyle(e); const r=e.getBoundingClientRect(); return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05&&r.width>100&&r.height>60; };
     const ov=[...document.body.querySelectorAll('body > *, #djAISheet, #djMenu')].filter(e=>{ const c=getComputedStyle(e); return (c.position==='fixed')&&vis(e)&&e.getBoundingClientRect().height>200; }).map(e=>e.id||e.className||e.tagName);
     const bg=getComputedStyle(document.body).backgroundImage.slice(0,40)+' '+getComputedStyle(document.body).backgroundColor;
     const top=document.elementFromPoint(195,300); return 'overlays=['+ov.join(',')+'] center='+(top?(top.closest('[id]')||{}).id:'')+' body='+document.body.className; });
   console.log('  '+ms+': '+s); await p.screenshot({path:OUT+'/'+tag+'_'+ms+'.png'}); }
  await ctx.close(); };
 await run('fresh', ()=>localStorage.clear());
 await run('returning', ()=>{ localStorage.clear(); const td=new Date().toISOString().slice(0,10); localStorage.setItem('now_next_profiles_v1', JSON.stringify({list:[{id:'a',name:'Ruth',mode:'adult',em:'👵'}],cur:'a'}));
   localStorage.setItem('now_next_v1_a', JSON.stringify({tasks:[{id:'t1',text:'Call the insurance company',mins:10,done:false}],history:{},dayKey:td,mode:'adult'}));
   localStorage.setItem('nn_level_v1', JSON.stringify({level:3,auto:false,intro:1,nudge:false,since:td})); localStorage.setItem('fs_coach_nownext',JSON.stringify({seen:1,on:0,fin:1,done:{}})); localStorage.setItem('nn_guide_v1', JSON.stringify({done:true,step:9,day:td,daily:{routine:1,look:1,one:1}})); });
 await b.close(); })();
