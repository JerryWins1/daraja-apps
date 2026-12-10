/* Devotion core: saved state, dates, reading plan, KJV text, read-aloud, opening other apps. Plain JS, no build. */
var DV_VERSION='v2.0.0-a3 · 2026-12-10';
var DV_KEY='dv_state_v1';
var mem=null;
function loadState(){
  if(mem) return mem;
  try{ var raw=localStorage.getItem(DV_KEY); mem=raw?JSON.parse(raw):null; }catch(e){ mem=null; }
  if(!mem||typeof mem!=='object') mem={};
  var d={name:'',bible:'',apps:[],pace:'year',start:'',order:null,setupDone:false,tourDone:false,
    checkins:{},tiles:[],journal:[],prayers:[],group:null,size:'normal',reminder:'06:30'};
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

/* KJV text, one small file per book */
var bookCache={};
function loadBook(o){
  if(bookCache[o]) return Promise.resolve(bookCache[o]);
  return fetch('bible/kjv/'+o+'.json').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
    .then(function(d){ bookCache[o]=d; return d; }).catch(function(){ return null; });
}
function passageFor(refs){
  return Promise.all(refs.map(function(r){ return loadBook(r.o).then(function(doc){
    var out=[]; if(!doc) return out;
    for(var c=r.c;c<=r.e;c++){ var ch=doc.chapters[String(c)]||[]; ch.forEach(function(t,i){ out.push({c:c,v:i+1,t:t,first:i===0}); }); }
    return out; }); })).then(function(parts){ var all=[]; parts.forEach(function(p){ all=all.concat(p); }); return all; });
}
function minutesFor(n){ return Math.max(1,Math.round(n*25/150)); }

/* read aloud: chopped into small pieces so no browser engine gives up part-way */
var speaking=false, queue=[];
function splitForSpeech(text,max){
  max=max||180; var clean=text.replace(/\s+/g,' ').trim(); if(!clean) return [];
  var sentences=clean.match(/[^.!?]+[.!?]*\s*/g)||[clean], out=[], cur='';
  sentences.forEach(function(s){ if(cur&&(cur+s).length>max){ out.push(cur.trim()); cur=''; } cur+=s; });
  if(cur.trim()) out.push(cur.trim()); return out;
}
function speechOK(){ return 'speechSynthesis' in window; }
function stopSpeech(){ speaking=false; queue=[]; try{ speechSynthesis.cancel(); }catch(e){} }
function speak(text,onEnd){
  if(!speechOK()) return false; stopSpeech(); speaking=true; queue=splitForSpeech(text);
  (function next(){ if(!speaking||!queue.length){ speaking=false; if(onEnd) onEnd(); return; }
    var u=new SpeechSynthesisUtterance(queue.shift()); u.rate=0.95; u.onend=next; u.onerror=next; try{ speechSynthesis.speak(u); }catch(e){ speaking=false; } })();
  return true;
}

/* opening other apps */
function providerBySlug(s){ for(var i=0;i<PROVIDERS.length;i++) if(PROVIDERS[i].slug===s) return PROVIDERS[i]; return null; }
function isIOS(){ return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1); }
function fill(t,refs){ if(!refs||!refs.length) return t.replace(/\{ref(Text)?\}/g,'').replace(/[?&]$/,'');
  var r=refs[0], b=bookBy(r.o), text=refLabel(r); return t.replace(/\{ref\}/g,r.o+'.'+r.c).replace(/\{refText\}/g,encodeURIComponent(text)); }
function launchCandidates(p,refs){
  var out=[]; var rf=p.ref?refs:null;
  if(p.scheme&&isIOS()) out.push(fill(p.scheme,rf));   // a web page cannot open an app by address on a computer
  if(p.web) out.push(fill(p.web,rf));
  if(p.ios&&isIOS()) out.push(p.ios);
  return out;
}
function openProvider(p,refs){
  // Must run straight from the tap, or the browser blocks the new tab.
  var urls=launchCandidates(p,refs); if(!urls.length) return false;
  try{ var w=window.open(urls[0],'_blank'); return !!w||true; }catch(e){ return false; }
}

/* morning order */
function morningOrder(){ var d=['apps','read'], o=Array.isArray(S.order)?S.order.filter(function(x){return d.indexOf(x)>=0;}):[]; d.forEach(function(x){ if(o.indexOf(x)<0) o.push(x); }); return o; }
function moveOrder(k,by){ var o=morningOrder(), i=o.indexOf(k), j=i+by; if(j<0||j>=o.length) return; var t=o[i]; o[i]=o[j]; o[j]=t; S.order=o; saveState(); }
var PART_LABEL={apps:'Listen: my apps and shortcuts',read:'Read: today\u2019s passage'};
/* shortcuts: check an address before saving it */
function cleanAddress(a){ a=(a||'').trim(); if(!a) return null; if(!/^https?:\/\//i.test(a)) a='https://'+a; try{ var u=new URL(a); if(!/^https?:$/.test(u.protocol)||u.hostname.indexOf('.')<0) return null; return u.href; }catch(e){ return null; } }
/* life group rotation */
function nextDates(cadence,count,from){ var step=cadence==='weekly'?7:cadence==='biweekly'?14:30, out=[], n=dayNum(from||ymd());
  for(var i=0;i<count;i++){ var d=new Date((n+i*step)*86400000); out.push(d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')); } return out; }
/* bring a copy back, including one saved by the old Devotion app */
function importBackup(d){
  if(d&&d.app==='devotion'&&d.tables){ var t=d.tables, n={journal:0,prayers:0,days:0};
    (t.journal_entries||[]).forEach(function(e){ var b={}; try{ b=JSON.parse(e.body_json||'{}'); }catch(x){}
      var txt=[b.text,b.scripture,b.observation,b.application,b.prayer].filter(Boolean).join('\n\n'); if(!txt&&!e.one_word) return;
      S.journal.push({d:e.local_date||'',t:txt||e.one_word||'',old:true}); n.journal++; });
    (t.prayers||[]).forEach(function(p){ S.prayers.push({id:Date.now()+n.prayers,t:p.text,at:p.created_at,ans:!!p.answered_at,note:p.answer_note||'',arch:!!p.archived}); n.prayers++; });
    (t.sessions||[]).forEach(function(s){ if(s.confirmed&&s.local_date&&!S.checkins[s.local_date]){ S.checkins[s.local_date]=true; n.days++; } });
    var kv={}; (t.kv||[]).forEach(function(r){ kv[r.key]=r.value; });
    var g=(t.groups||[])[0]; if(g&&!S.group){ S.group={name:g.name,kind:g.kind||'weekly',members:(t.group_members||[]).filter(function(m){return m.group_id===g.id;}).map(function(m){return {n:m.name,p:m.phone||''};}),meetings:[]}; }
    S.setupDone=true; S.tourDone=true; saveState(); return n; }
  if(d&&typeof d==='object'&&('setupDone' in d)){ Object.assign(S,d); saveState(); return {journal:0,prayers:0,days:0,same:true}; }
  return null;
}
