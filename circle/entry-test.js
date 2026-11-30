// My Circle's copy of familydash/test/entry.js — what a person sees 0.15-3s after opening.
const { chromium, devices } = require('playwright');
const D='/tmp/claude-0/-home-user-daraja-apps/736e34ad-b880-59f9-bc78-f2b5b396affb/scratchpad/entry/';
(async()=>{
  const b=await chromium.launch(); let bad=0;
  const grab=async(p,tag)=>{
    const out=[]; const marks=[150,400,800,1500,3000];
    for(let i=0;i<marks.length;i++){
      await p.waitForTimeout(marks[i]-(i?marks[i-1]:0));
      const st=await p.evaluate(()=>{
        const chat=!!document.querySelector('.gdc');
        const sheet=!!document.querySelector('.sheet');
        const house=!!document.querySelector('#djSetup,#djHello,#djTour,#djMenu,#djInstall');
        const bg=getComputedStyle(document.body).backgroundImage;
        return (chat?'[CHAT] ':'')+(sheet?'[SHEET] ':'')+(house?'[HOUSE] ':'')+'bg='+(/linear-gradient/.test(bg)?'slate':/radial/.test(bg)?'RADIAL':bg==='none'?'NONE':'other');
      });
      out.push(marks[i]+'ms  '+st);
      await p.screenshot({path:D+'en_'+tag+'_'+marks[i]+'.png'});
    }
    console.log('\n'+tag);
    out.forEach(x=>console.log('   '+x));
    const states=out.map(x=>x.split('  ')[1]);
    const same=states.every(s=>s===states[0]);
    console.log((same?'ok  ':'FAIL')+'  all five the same screen'+(same?'':' — it changes under them'));
    if(!same) bad++;
    return out;
  };

  // a brand-new visitor
  let ctx=await b.newContext({...devices['iPhone 13']}); let p=await ctx.newPage();
  await p.goto('http://localhost:8731/circle/index.html');
  await p.evaluate(()=>localStorage.clear());
  await p.goto('http://localhost:8731/circle/index.html');
  await grab(p,'fresh'); await ctx.close();

  // someone already set up
  ctx=await b.newContext({...devices['iPhone 13']}); p=await ctx.newPage();
  await p.goto('http://localhost:8731/circle/index.html');
  await p.evaluate(()=>{ localStorage.clear();
    localStorage.setItem('dj_circle_setup','done');
    localStorage.setItem('dj_circle_v1', JSON.stringify({me:{name:'Jerry',town:'Antioch'},
      people:[{id:'a',name:'Mary',rel:'Spouse'}],home:{who:'me and Mary'},work:{},
      share:{me:true,people:true,home:true,work:true}})); });
  await p.goto('http://localhost:8731/circle/index.html');
  await grab(p,'returning'); await ctx.close();

  console.log('\n'+(bad?bad+' FAILED':'both steady'));
  await b.close(); process.exit(bad?1:0);
})();
