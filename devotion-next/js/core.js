/* Devotion core: saved state, dates, reading plan, Bible text, read-aloud, opening other apps. Plain JS, no build. */
var DV_VERSION='v2.5.0 · 2026-12-14';
var DV_KEY='dv_state_v1';
var mem=null;
function loadState(){
  if(mem) return mem;
  try{ var raw=localStorage.getItem(DV_KEY); try{ mem=raw?JSON.parse(raw):null; }catch(pe){ mem=null; try{ localStorage.setItem('dv_state_corrupt_copy',raw); }catch(x){} } }catch(e){ mem=null; }
  if(Array.isArray(mem)) mem=null;
  if(!mem||typeof mem!=='object') mem={};
  var d={name:'',bible:'',apps:[],pace:'year',start:'',order:null,setupDone:false,tourDone:false,
    checkins:{},tiles:[],journal:[],prayers:[],group:null,team:null,church:null,size:'normal',reminder:'06:30'};
  /* before the simpler screens: keep one untouched copy of what was here */
  try{ if(mem.setupDone&&!mem.v2s) localStorage.setItem('dv_state_before_simple',localStorage.getItem(DV_KEY)); }catch(e){}
  mem.v2s=1;
  for(var k in d) if(!(k in mem)) mem[k]=d[k];
  return mem;
}
function saveState(){ if(window.DV_DEMO) return true; try{ localStorage.setItem(DV_KEY,JSON.stringify(mem)); window.DV_SAVE_FAIL=false; return true; }catch(e){ window.DV_SAVE_FAIL=true; try{ showSaveNote(); }catch(x){} return false; } }
function showSaveNote(){ if(document.getElementById('dvSaveNote')||!document.body) return; var d=document.createElement('div'); d.id='dvSaveNote'; d.setAttribute('role','alert');
  d.style.cssText='position:fixed;left:12px;right:12px;top:56px;z-index:9999;background:#FFF3CD;color:#5a4400;border:1px solid #E0C36A;border-radius:12px;padding:12px 14px;font:15px/1.4 sans-serif';
  d.innerHTML='Your changes could not be saved on this device. This can happen in a private window or when storage is full. Use <b>Save a copy</b> in Settings so nothing is lost. <button style="margin-top:8px;min-height:36px">Okay</button>'; d.querySelector('button').onclick=function(){ d.remove(); }; document.body.appendChild(d); }
function keepMyData(){ try{ if(navigator.storage&&navigator.storage.persist) navigator.storage.persist(); }catch(e){} }

/* dates */
function ymd(d){ d=d||new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function dayNum(s){ var p=s.split('-'); return Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/86400000); }
function daysBetween(a,b){ return dayNum(b)-dayNum(a); }
function greeting(){ var h=new Date().getHours(); return h<12?'Good morning':h<18?'Good afternoon':'Good evening'; }
function longDate(){ return new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}); }

/* books and plan */
function bookBy(o){ for(var i=0;i<BOOKS.length;i++) if(BOOKS[i].o===o) return BOOKS[i]; return null; }
function chapterSeq(ids){
  var out=[]; BOOKS.forEach(function(b){ if(ids&&ids.indexOf(b.o)<0) return; for(var c=1;c<=b.c;c++) out.push({o:b.o,c:c,e:c}); });
  return out;
}
function paceBooks(p){ if(p.nt) return BOOKS.filter(function(b){return b.t==='NT';}).map(function(b){return b.o;}); return p.books||null; }
function planDayRefs(paceId,dayIndex){
  var p=PACES.filter(function(x){return x.id===paceId;})[0]||PACES[0];
  var ch=chapterSeq(paceBooks(p)), days=p.days, base=Math.floor(ch.length/days), rem=ch.length%days;
  var i=dayIndex%days; var from=i*base+Math.min(i,rem), take=base+(i<rem?1:0);
  var seg=ch.slice(from,from+take), out=[];
  seg.forEach(function(r){ var last=out[out.length-1]; if(last&&last.o===r.o&&last.e===r.c-1) last.e=r.c; else out.push({o:r.o,c:r.c,e:r.c}); });
  return out;
}
function refLabel(r){ var b=bookBy(r.o); return (b?b.n:r.o)+' '+(r.e>r.c?r.c+'-'+r.e:r.c); }
function refsLabel(rs){ return rs.map(refLabel).join('; '); }
function todayRefs(){ var s=loadState(); if(!s.start) s.start=ymd(); return planDayRefs(s.pace,Math.max(0,daysBetween(s.start,ymd()))); }

/* Bible text, one small file per book. All three are free for anyone (public domain). */
var BIBLES=[{id:'BSB',name:'Berean Standard Bible',say:'Modern and easy to read.'},{id:'KJV',name:'King James Version',say:'The classic wording.'},{id:'WEB',name:'World English Bible',say:'Modern and plain.'}];
/* people who set up before there was a choice keep King James */
function bibleVer(){ return BIBLES.some(function(b){return b.id===S.ver;})?S.ver:'KJV'; }
function bibleName(){ var v=bibleVer(); return BIBLES.filter(function(b){return b.id===v;})[0].name; }
/* the version asked for in the person's own Bible app, where its link takes one */
var APPVERS=['NIV','NASB','ESV','NLT','KJV','Other'];
var YVID={NIV:111,NASB:2692,ESV:59,NLT:116,KJV:1};
function takesVersion(slug){ return slug==='youversion'||slug==='bible-gateway'; }
var bookCache={};
function loadBook(o){
  var dir=bibleVer().toLowerCase(), key=dir+'/'+o;
  if(bookCache[key]) return Promise.resolve(bookCache[key]);
  return fetch('bible/'+key+'.json').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
    .then(function(d){ bookCache[key]=d; return d; }).catch(function(){ return null; });
}
function passageFor(refs){
  return Promise.all(refs.map(function(r){ return loadBook(r.o).then(function(doc){
    var out=[]; if(!doc) return out;
    for(var c=r.c;c<=r.e;c++){ var ch=doc.chapters[String(c)]||[]; var first=true; ch.forEach(function(t,i){ if(!t) return; out.push({c:c,v:i+1,t:t,first:first}); first=false; }); }
    return out; }); })).then(function(parts){ var all=[]; parts.forEach(function(p){ all=all.concat(p); }); return all; });
}
function minutesFor(n){ return Math.max(1,Math.round(n*25/150)); }

/* read aloud: chopped into small pieces so no browser engine gives up part-way */
var speaking=false, queue=[], speechId=0;
function splitForSpeech(text,max){
  max=max||180; var clean=text.replace(/\s+/g,' ').trim(); if(!clean) return [];
  var sentences=clean.match(/[^.!?]+[.!?]*\s*/g)||[clean], out=[], cur='';
  sentences.forEach(function(s){ if(cur&&(cur+s).length>max){ out.push(cur.trim()); cur=''; } cur+=s; });
  if(cur.trim()) out.push(cur.trim()); return out;
}
function speechOK(){ return 'speechSynthesis' in window; }
/* sound with the ring switch on silent: ask iOS for "playback" and hold a silent clip while the voice reads.
   Not proven on a real phone yet. */
var QUIET=null;
function silentWav(){ var n=8000, b='RIFF', w=function(v,l){ for(var i=0;i<l;i++) b+=String.fromCharCode((v>>(8*i))&255); }; w(36+n,4); b+='WAVEfmt '; w(16,4); w(1,2); w(1,2); w(8000,4); w(8000,4); w(1,2); w(8,2); b+='data'; w(n,4); for(var i=0;i<n;i++) b+='\x80'; return 'data:audio/wav;base64,'+btoa(b); }
/* keep the screen from locking while the voice reads (iPhone home-screen apps: iOS 18.4 and later) */
var WAKE=null, WAKEWANT=false;
function screenOn(){ WAKEWANT=true; try{ if(!navigator.wakeLock||WAKE) return; navigator.wakeLock.request('screen').then(function(l){ if(!WAKEWANT){ l.release(); return; } WAKE=l; l.addEventListener('release',function(){ if(WAKE===l) WAKE=null; }); }).catch(function(){}); }catch(e){} }
function screenOff(){ WAKEWANT=false; try{ if(WAKE) WAKE.release(); }catch(e){} WAKE=null; }
function soundOn(){ screenOn(); try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){} try{ if(!isIOS()) return; if(!QUIET){ QUIET=new Audio(silentWav()); QUIET.loop=true; QUIET.setAttribute('playsinline',''); } var p=QUIET.play(); if(p&&p.catch) p.catch(function(){}); }catch(e){} }
function soundOff(){ screenOff(); try{ if(QUIET) QUIET.pause(); }catch(e){} try{ if(navigator.audioSession) navigator.audioSession.type='auto'; }catch(e){} }
function stopSpeech(){ soundOff(); speaking=false; queue=[]; speechId++; try{ speechSynthesis.cancel(); }catch(e){} }
/* Read aloud with follow-along. `full` is the exact text; hooks.onWord(absCharOffset) fires when the voice reports a word,
   hooks.onChunk(startOffset,length,gotWordsSoFar) fires as each small piece starts, hooks.onNoWords() fires once if a
   piece has played for a moment with no word reports (so the page can fall back to following by verse). */
function speakFollow(full,onEnd,hooks){
  hooks=hooks||{};
  if(!speechOK()) return false; stopSpeech(); soundOn(); speaking=true; var my=speechId;
  var parts=splitForSpeech(full), cursor=0, got=false, warned=false, items=[];
  parts.forEach(function(p){ var k=full.indexOf(p.slice(0,20),cursor); if(k<0) k=cursor; items.push({t:p,o:k}); cursor=k+p.length; });
  var n=0;
  (function next(){ if(my!==speechId) return;
    if(!speaking||n>=items.length){ speaking=false; soundOff(); if(onEnd) onEnd(); return; }
    var it=items[n++], u=new SpeechSynthesisUtterance(it.t), timer=null; u.rate=0.95;
    u.onboundary=function(e){ if(my!==speechId) return; if(e&&(e.name==='word'||e.name===undefined)&&typeof e.charIndex==='number'){ got=true; if(hooks.onWord) hooks.onWord(it.o+e.charIndex); } };
    u.onstart=function(){ if(my!==speechId) return; if(hooks.onChunk) hooks.onChunk(it.o,it.t.length,got);
      timer=setTimeout(function(){ if(my===speechId&&!got&&!warned){ warned=true; if(hooks.onNoWords) hooks.onNoWords(); } },1500); };
    u.onend=function(){ clearTimeout(timer); next(); }; u.onerror=function(){ clearTimeout(timer); next(); };
    try{ if(window.djSayNow) window.djSayNow(); speechSynthesis.speak(u); }catch(e){ speaking=false; } })();
  return true;
}
function speak(text,onEnd){ return speakFollow(text,onEnd,null); }

/* opening other apps */
function providerBySlug(s){ for(var i=0;i<PROVIDERS.length;i++) if(PROVIDERS[i].slug===s) return PROVIDERS[i]; return null; }
function isIOS(){ return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1); }
function dated(t){ var n=new Date(); return t.replace(/\{yyyy\}/g,n.getFullYear()).replace(/\{mm\}/g,String(n.getMonth()+1).padStart(2,'0')).replace(/\{dd\}/g,String(n.getDate()).padStart(2,'0')); }
/* a saved odb.org front page goes to the ministry home page, not today's reading */
function shortcutUrl(u){ return /^https?:\/\/(www\.)?odb\.org\/?$/i.test(u||'')?dated('https://odb.org/{yyyy}/{mm}/{dd}'):u; }
function isIPhone(){ return /iPhone|iPod/.test(navigator.userAgent); }
/* an added link with no name of its own: a human name instead of "youtube.com" */
function tileName(t){ var n=(t&&t.label)||''; if(!/^((www|m)\.)?(youtube\.com|youtu\.be)$/i.test(n)) return n; var m=/youtube\.com\/(?:@|c\/|user\/)([^\/?#]+)/i.exec(t.url||''); if(!m) return 'Your video'; var x=m[1]; try{x=decodeURIComponent(x);}catch(e){} return x.replace(/[_.\-]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').trim()||'Your video'; }
/* "add your own": is it one we already know, by name or address? */
function knownApp(name,addr){ var n=(name||'').toLowerCase().replace(/[^a-z0-9]/g,''), h=''; try{ h=new URL(cleanAddress(addr)).hostname.replace(/^www\./,''); }catch(e){}
  var ad=(addr||'').trim();
  var alias={odb:'our-daily-bread',dailybread:'our-daily-bread',utmost:'utmost',myutmost:'utmost',lectio:'lectio-365'};
  for(var i=0;i<PROVIDERS.length;i++){ var p=PROVIDERS[i]; if(p.kind!=='devotion') continue; var pn=p.name.toLowerCase().replace(/[^a-z0-9]/g,''), ph=''; try{ ph=new URL(dated(p.web)).hostname.replace(/^www\./,''); }catch(e){}
    var front=h&&h===ph&&/^(https?:\/\/)?[^\/]+\/?$/i.test(ad);
    var byName=n&&(n===pn||alias[n]===p.slug);
    if(front||(byName&&(!ad||h===ph))) return p; }
  return null; }
function fill(t,refs){ t=dated(t); if(!refs||!refs.length) return t.replace(/\{ref(Text)?\}/g,'').replace(/[?&]$/,'');
  var r=refs[0], b=bookBy(r.o), text=refLabel(r); return t.replace(/\{ref\}/g,r.o+'.'+r.c).replace(/\{refText\}/g,encodeURIComponent(text)); }
function launchCandidates(p,refs){
  var out=[]; var rf=p.ref?refs:null;
  if(p.scheme&&isIOS()&&!p.web) out.push(fill(p.scheme,rf));   // a web page cannot open an app by address on a computer; a web address opens the app too when the phone knows it
  if(p.web){ var u=fill(p.web,rf), v=S.appver;
    if(v&&v!=='Other'&&p.slug==='youversion') u=u.replace('/bible/111/','/bible/'+YVID[v]+'/');
    if(v&&v!=='Other'&&p.slug==='bible-gateway') u+='&version='+v;
    out.push(u); }
  if(p.ios&&isIOS()) out.push(p.ios);
  return out;
}
function openProvider(p,refs){
  // Must run straight from the tap, or the browser blocks the new tab.
  var urls=launchCandidates(p,refs); if(!urls.length) return false;
  try{ var w=window.open(urls[0],'_blank'); return !!w||true; }catch(e){ return false; }
}

/* morning order */
function morningOrder(){ var d=['read','apps'], o=Array.isArray(S.order)?S.order.filter(function(x){return d.indexOf(x)>=0;}):[]; d.forEach(function(x){ if(o.indexOf(x)<0) o.push(x); }); return o; }
function moveOrder(k,by){ var o=morningOrder(), i=o.indexOf(k), j=i+by; if(j<0||j>=o.length) return; var t=o[i]; o[i]=o[j]; o[j]=t; S.order=o; saveState(); }
var PART_LABEL={apps:'My devotion apps',read:'Read: today\u2019s passage'};
/* shortcuts: check an address before saving it */
function cleanAddress(a){ a=(a||'').trim(); if(!a) return null; if(!/^https?:\/\//i.test(a)) a='https://'+a; try{ var u=new URL(a); if(!/^https?:$/.test(u.protocol)||u.hostname.indexOf('.')<0) return null; return u.href; }catch(e){ return null; } }
/* life group rotation */
function pad2(n){ return String(n).padStart(2,'0'); }
function nextDates(cadence,count,from){ var f=(from||ymd()).split('-'), y=+f[0], m=+f[1]-1, d=+f[2], out=[];
  for(var i=0;i<count;i++){ var dt;
    if(cadence==='monthly'){ var tm=m+i, ty=y+Math.floor(tm/12); tm=((tm%12)+12)%12; var dim=new Date(Date.UTC(ty,tm+1,0)).getUTCDate(); dt=new Date(Date.UTC(ty,tm,Math.min(d,dim))); }
    else dt=new Date(Date.UTC(y,m,d+i*(cadence==='weekly'?7:14)));
    out.push(dt.getUTCFullYear()+'-'+pad2(dt.getUTCMonth()+1)+'-'+pad2(dt.getUTCDate())); } return out; }
/* bring a copy back, including one saved by the old Devotion app */
function arr(x){ return Array.isArray(x)?x:[]; }
function importBackup(d){
  if(!d||typeof d!=='object') return null;
  if(d.app==='devotion'&&d.tables){ var t=d.tables, n={journal:0,prayers:0,days:0}, have={};
    S.journal.forEach(function(e){ have['j'+e.d+'|'+e.t]=1; }); S.prayers.forEach(function(p){ have['p'+p.t]=1; });
    var addJ=[];
    arr(t.journal_entries).forEach(function(e){ try{ var b={}; try{ b=JSON.parse(e.body_json||'{}')||{}; }catch(x){ b={}; }
      var txt=[b.text,b.scripture,b.observation,b.application,b.prayer].filter(Boolean).join('\n\n'); if(!txt&&!e.one_word) return;
      var k='j'+(e.local_date||'')+'|'+(txt||e.one_word); if(have[k]) return; have[k]=1;
      addJ.push({d:String(e.local_date||''),t:String(txt||e.one_word||''),old:true}); n.journal++; }catch(x){} });
    addJ.sort(function(a,b){return a.d<b.d?-1:1;}); S.journal=addJ.concat(S.journal);
    arr(t.prayers).forEach(function(p){ try{ if(!p.text||have['p'+p.text]) return; have['p'+p.text]=1; S.prayers.push({id:Date.now()+n.prayers,t:String(p.text),at:p.created_at||'',ans:!!p.answered_at,note:String(p.answer_note||''),arch:!!p.archived}); n.prayers++; }catch(x){} });
    arr(t.sessions).forEach(function(s){ if(s&&s.confirmed&&s.local_date&&!S.checkins[s.local_date]){ S.checkins[s.local_date]=true; n.days++; } });
    var g=arr(t.groups)[0]; if(g&&!S.group){ S.group={name:String(g.name||'Group'),kind:g.kind||'weekly',members:arr(t.group_members).filter(function(m){return m.group_id===g.id;}).map(function(m){return {n:String(m.name||''),p:String(m.phone||'')};}),meetings:[]}; }
    S.setupDone=true; S.tourDone=true; saveState(); return n; }
  if('setupDone' in d){ var keep={name:'string',bible:'string',pace:'string',start:'string',reminder:'string',size:'string'}, ok=true;
    ['apps','tiles','journal','prayers'].forEach(function(k){ if(k in d&&!Array.isArray(d[k])) ok=false; });
    if(!ok||(d.checkins&&typeof d.checkins!=='object')) return null;
    var snap=JSON.stringify(S); try{ localStorage.setItem('dv_before_restore',snap); }catch(x){}
    ['name','bible','pace','start','reminder','size'].forEach(function(k){ if(typeof d[k]==='string'&&(d[k]||!S[k])) S[k]=d[k]; });
    /* what is on this phone stays; what is only in the copy is added */
    function obj(x){ return x&&typeof x==='object'&&!Array.isArray(x); }
    function add(k,key){ if(!Array.isArray(d[k])) return; if(!Array.isArray(S[k])) S[k]=[]; var have={}; S[k].forEach(function(x){ have[key(x)]=1; }); d[k].forEach(function(x){ if(x===null||x===undefined) return; var id=key(x); if(!have[id]){ have[id]=1; S[k].push(x); } }); }
    add('journal',function(e){ return String(e&&e.d)+'|'+String(e&&e.t)+'|'+((e&&e.img)||'').length; });
    add('prayers',function(p){ return String(p&&p.t); });
    add('apps',String); add('tiles',function(t){ return JSON.stringify(t); });
    if(obj(d.checkins)){ if(!obj(S.checkins)) S.checkins={}; for(var c in d.checkins) if(d.checkins[c]) S.checkins[c]=d.checkins[c]; }
    if(d.group&&typeof d.group==='object'&&Array.isArray(d.group.members)&&Array.isArray(d.group.meetings)&&!(S.group&&((S.group.members||[]).length||(S.group.meetings||[]).length))) S.group=d.group;
    if(obj(d.team)&&d.team.code){ if(!S.team) S.team=d.team; else if(S.team.code===d.team.code){ if(!S.team.key&&d.team.key) S.team.key=d.team.key; if(!(S.team.people||[]).length&&d.team.people) S.team.people=d.team.people; } } if(obj(d.was)&&!S.was) S.was=d.was; if(obj(d.church)&&!S.church) S.church=d.church;
    if(Array.isArray(d.order)) S.order=d.order;
    if(Array.isArray(d.seq)) S.seq=d.seq; if(obj(d.how)) S.how=d.how;
    ['showGroup','noPray','noWrite'].forEach(function(k){ if(typeof d[k]==='boolean') S[k]=d[k]; }); if(obj(d.off)) S.off=d.off;
    if(obj(d.draft)&&!S.draft) S.draft=d.draft;
    if(obj(d.days)){ if(!obj(S.days)) S.days={}; for(var y in d.days){ var a=d.days[y], h=S.days[y]; if(!obj(a)) continue; if(!h){ S.days[y]=a; continue; } h.done=(h.done||[]).concat((a.done||[]).filter(function(x){ return (h.done||[]).indexOf(x)<0; })); if(!h.list&&a.list) h.list=a.list; } }
    if(obj(d.names)){ if(!obj(S.names)) S.names={}; for(var m in d.names) if(!S.names[m]) S.names[m]=d.names[m]; }
    S.setupDone=true; S.tourDone=true; saveState(); return {journal:0,prayers:0,days:0,same:true}; }
  return null;
}
