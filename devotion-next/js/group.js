/* "Our group this week" and the Church tab.
   The only part of Devotion that goes online: the group's week and each person's answer.
   Journal, prayers and reading never leave the phone. */
var GRP_API='https://devotion-group.daraja-studio.workers.dev';
var GR={data:null,busy:false,err:'',screen:'',draft:null,flash:'',at:0,pick:'',form:null};
var APP_URL='https://jerrywins1.github.io/daraja-apps/devotion-next/';

function team(){ return S.team&&S.team.code?S.team:null; }
function newId(){ var a=new Uint8Array(24); crypto.getRandomValues(a); return Array.prototype.map.call(a,function(b){return 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'[b%56];}).join(''); }
function cleanCode(s){ s=String(s||''); var m=/#g=([A-Za-z0-9\-]+)/.exec(s); if(m) s=m[1]; s=s.toUpperCase().replace(/[^A-Z0-9]/g,''); return s.length===8?s:''; }
function codeShow(c){ return c.slice(0,4)+'-'+c.slice(4); }
function joinLink(c){ return APP_URL+'#g='+c; }
function safeUrl(u){ return /^https?:\/\//i.test(u||'')?u:''; }
function grpCall(op,body){
  var ctl=window.AbortController?new AbortController():null, t=ctl&&setTimeout(function(){ctl.abort();},15000);
  return fetch(GRP_API+'/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:ctl?ctl.signal:undefined})
    .then(function(r){ return r.json().then(function(j){ if(t) clearTimeout(t); return {s:r.status,j:j}; }); })
    .catch(function(){ if(t) clearTimeout(t); return {s:0,j:{}}; });
}
function T_(){ return team()||{}; }
function who(extra){ var T=team(), o={code:T.code,memberId:T.mid}; if(T.key) o.key=T.key; for(var k in extra) o[k]=extra[k]; return o; }
function keepCache(v){ var T=team(); if(!T||!v||!v.week) return; T.cache=v; GR.data=v; GR.at=Date.now(); saveState(); }
function cached(){ var T=team(); return GR.data||(T&&T.cache)||null; }
/* fetch the latest; redraw only if something changed and the person is not typing */
/* a redraw must never land while a finger is down, or the tap is lost */
var FINGER=false;
document.addEventListener('pointerdown',function(){ FINGER=true; },true);
['pointerup','pointercancel'].forEach(function(n){ document.addEventListener(n,function(){ setTimeout(function(){ FINGER=false; },80); },true); });
function redrawSoon(force){
  if(FINGER) return setTimeout(function(){ redrawSoon(force); },150);
  /* never redraw under someone who is typing or has a question or a fold open */
  var busy=(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))||!!app.querySelector('details[open],#gdm button,[data-sure],#gtext:not(.hide),#csave,#tw1');
  if((busy&&!force)||GR.screen) return;
  var y=window.pageYOffset;
  if(S.rerun) return;
  if(tab==='group') group(); else if(tab==='church') churchTab(); else if(tab==='today'&&S.setupDone) today(); else return;
  window.scrollTo(0,y);
}
function grpRefresh(force){
  var T=team(); if(!T||window.DV_DEMO) return Promise.resolve();
  if(!force&&Date.now()-GR.at<15000) return Promise.resolve();
  GR.busy=true;
  return grpCall('get',who({})).then(function(r){ GR.busy=false; var before=JSON.stringify(T.cache||null), was=GR.err;
    if(r.s===200){ GR.err=''; keepCache(r.j); }
    else if(r.s===404){ GR.err='gone'; }
    else GR.err='offline';
    if(before!==JSON.stringify(T.cache||null)||was!==GR.err||force) redrawSoon(force);
  });
}
function leadKey(s){ return (/[#&]lead=([A-Z0-9]+)/.exec(String(s||''))||[])[1]||''; }
function joinGroup(code,key){
  if(!S.team||S.team.code!==code){
    if(!S.was||typeof S.was!=='object') S.was={};
    if(S.team&&S.team.code) S.was[S.team.code]=S.team;   /* keep the leader key and the people, in case they come back */
    S.team=S.was[code]||{code:code,mid:newId(),key:'',name:'',cache:null};
    delete S.was[code];
  }
  if(key) S.team.key=key;
  GR.data=null; GR.err=''; GR.at=0; GR.screen=''; GR.form=null; saveState();
}
/* a link from the leader: ...#g=CODE (members) or ...#g=CODE&lead=KEY (the leader's second phone) */
var GRP_LINK=null;
function readGroupLink(){
  var h=location.hash||'', m=/[#&]g=([A-Za-z0-9\-]+)/.exec(h); if(!m) return false;
  var code=cleanCode(m[1]); if(!code) return false;
  var lead=(/[#&]lead=([A-Z0-9]+)/.exec(h)||[])[1]||'';
  var nm=''; try{ nm=decodeURIComponent((/[#&]n=([^&]*)/.exec(h)||[])[1]||'').trim().slice(0,40); }catch(e){}
  try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){}
  if(S.team&&S.team.code&&S.team.code!==code){ GRP_LINK={code:code,lead:lead}; return true; }
  joinGroup(code,lead); if(nm&&!S.team.name) S.team.name=nm; saveState(); return true;
}

/* ---------- words ---------- */
function meetWords(w){
  if(!w||!w.date) return '';
  var d=dayName(w.date);
  if(w.time){ var p=w.time.split(':'), x=new Date(); x.setHours(+p[0],+p[1],0,0); d+=' at '+x.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}); }
  return d;
}
function passageRefs(text){
  var m=/^\s*([1-3]?\s?[A-Za-z][A-Za-z .]*?)\s*(\d{1,3})(?:\s*(?::\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?|[-–]\s*(\d{1,3})))?\s*$/.exec(text||''); if(!m) return null;
  var want=m[1].toLowerCase().replace(/[^a-z0-9]/g,'');
  var b=BOOKS.filter(function(x){ return [x.n,x.o].concat(x.a||[]).some(function(n){return n.toLowerCase().replace(/[^a-z0-9]/g,'')===want;}); })[0];
  if(!b) return null;
  var c=+m[2], e=m[5]?+m[5]:c; if(c<1||c>b.c||e<c||e>b.c||e-c>5) return null;
  return {o:b.o,c:c,e:e,v1:m[3]?+m[3]:0,v2:m[3]?+(m[4]||m[3]):0};
}
function nextDate(d){ var n=d||''; if(!n) return ''; var guard=0; do{ var p=n.split('-'), x=new Date(+p[0],+p[1]-1,+p[2]+7); n=ymd(x); }while(n<ymd()&&++guard<400); return n; }
function meetingIcs(T,v){
  var w=v.week, d=w.date.replace(/-/g,''), start, lines;
  if(w.time){ start='DTSTART:'+d+'T'+w.time.replace(':','')+'00'; lines=[start,'DURATION:PT90M']; }
  else lines=['DTSTART;VALUE=DATE:'+d];
  function e(s){ return String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/([,;])/g,'\\$1'); }
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Daraja Studio//Devotion//EN','BEGIN:VEVENT','UID:devotion-'+T.code+'-'+v.weekId+'@daraja','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,'')]
    .concat(lines,['SUMMARY:'+e(v.name),'LOCATION:'+e(w.place),'DESCRIPTION:'+e((w.passage?'We are reading '+w.passage+'. ':'')+(w.question||'')),'END:VEVENT','END:VCALENDAR','']).join('\r\n');
}
function download(name,text,type){ var u=URL.createObjectURL(new Blob([text],{type:type})), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(u);},60000); }
function shareText(text,noteId){
  var n=document.getElementById(noteId);
  if(navigator.share){ navigator.share({text:text}).catch(function(){}); return; }
  var done=function(){ if(n) n.textContent='Copied ✓ Now paste it into your group text.'; }, no=function(){ if(n){ n.innerHTML='Copy this:<textarea rows="4" readonly style="margin-top:6px">'+esc(text)+'</textarea>'; n.querySelector('textarea').select(); } };
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done,no); else no();
}
function inviteText(v){ return 'Our group page for '+v.name+': this week’s plan, and tell us if you are coming.\n'+joinLink(team().code); }
function weekText(v){ var w=v.week, a=[v.name]; if(w.date) a.push(meetWords(w)+(w.place?', '+w.place:'')); if(w.passage) a.push('We are reading '+w.passage+'.'); if(w.question) a.push('Think about: '+w.question); a.push('Are you coming? Answer here:\n'+joinLink(team().code)); return a.join('\n'); }

/* ---------- our people: kept on the leader's phone only. Pick them once; never type them twice. ---------- */
function folk(){ var T=team(); if(!T) return []; if(!Array.isArray(T.people)) T.people=[]; return T.people; }
function digits(p){ return String(p||'').replace(/[^\d+]/g,''); }
function addFolk(list){ var have=folk(), n=0; (list||[]).forEach(function(x){ var name=String(x.n||'').trim().slice(0,40), p=String(x.p||'').trim(); if(!name) return; var d=digits(p);
    if(have.some(function(h){ return (d&&digits(h.p)===d)||h.n.toLowerCase()===name.toLowerCase(); })) return; have.push({n:name,p:p}); n++; }); saveState(); return n; }
/* lists already on this phone: Who's Coming groups, and the list an earlier Devotion kept */
function phoneGroups(){ var out=[];
  try{ var d=JSON.parse(localStorage.getItem('dj_whoscoming_v1')||'{}'); (d.groups||[]).forEach(function(g){ if(/\(example\)/i.test(g.name||'')) return; var p=(g.people||[]).map(function(x){return {n:x.name,p:x.phone||''};}).filter(function(x){return x.n;}); if(p.length) out.push({name:g.name||'Group',from:'Who’s Coming',people:p}); }); }catch(e){}
  if(S.group&&(S.group.members||[]).length) out.push({name:S.group.name||'My list',from:'your earlier list',people:S.group.members.map(function(m){return {n:m.n,p:m.p||''};})});
  return out; }
function firstWord(s){ return String(s||'').trim().toLowerCase().split(/\s+/)[0]||''; }
function answerOf(person,v){ var rs=v.replies||[], n=person.n.trim().toLowerCase();
  var hit=rs.filter(function(r){ return r.name.trim().toLowerCase()===n; })[0]; if(hit) return hit;
  var f=firstWord(n); if(folk().filter(function(x){return firstWord(x.n)===f;}).length>1) return null;
  return rs.filter(function(r){ return firstWord(r.name)===f; })[0]||null; }
function smsUrl(nums,body){ var ios=isIOS()||/Macintosh/.test(navigator.userAgent), b=encodeURIComponent(body);
  if(nums.length===1) return 'sms:'+nums[0]+(ios?'&':'?')+'body='+b;
  return ios?'sms://open?addresses='+nums.join(',')+'&body='+b:'sms:'+nums.join(';')+'?body='+b; }
function textPeople(list,body,noteId){
  var nums=list.map(function(p){return digits(p.p);}).filter(function(d){return d.length>=7;});
  if(!nums.length) return shareText(body,noteId);
  var left=list.filter(function(p){return digits(p.p).length<7;}).map(function(p){return p.n;}), n=document.getElementById(noteId);
  if(n) n.textContent='Opening your messages…'+(left.length?' No number for '+left.join(', ')+', so send it to them another way.':'');
  location.href=smsUrl(nums,body);
}
function personLink(p){ return joinLink(team().code)+'&n='+encodeURIComponent(p.n); }
function peopleCard(v){
  var ppl=folk(), h='<div class="card" id="gppl"><h2>Who is in your group'+(ppl.length?' ('+ppl.length+')':'')+'</h2>';
  if(!ppl.length) h+='<p class="soft">Pick them once from your contacts. Then one tap texts them all, and you see who has not answered.</p>';
  else h+=ppl.map(function(p,i){ var r=answerOf(p,v); return '<div class="trow"><div class="row" style="align-items:center"><span style="flex:1;min-width:7em;word-break:break-word"><b>'+esc(p.n)+'</b><br><span class="note">'+(r?({yes:'coming',maybe:'maybe',no:'can’t make it'})[r.coming]:'no answer yet')+'</span></span><button data-pt="'+i+'" aria-label="Text '+esc(p.n)+'">Text</button><button data-pr="'+i+'" aria-label="Take '+esc(p.n)+' off the list">✕</button></div></div>'; }).join('');
  h+='<div class="row" style="margin-top:10px"><button id="padd"'+(ppl.length?'':' class="primary"')+'>'+(ppl.length?'Add more people':'Pick from my contacts')+'</button></div>';
  var quiet=ppl.filter(function(p){return !answerOf(p,v);});
  if(ppl.length&&quiet.length&&quiet.length<ppl.length) h+='<div class="row" style="margin-top:8px"><button id="pnudge">Remind the '+quiet.length+' who have not answered</button></div>';
  return h+'<p class="note" style="margin:8px 0 0">Names and numbers stay on this phone. Nothing is sent until you press send.</p><div id="pnote" class="note" aria-live="polite" style="margin-top:6px"></div></div>';
}
function bindPeople(v){
  var a=document.getElementById('padd'); if(a) a.onclick=function(){ GR.screen='p-add'; group(); toTop(); };
  var n=document.getElementById('pnudge'); if(n) n.onclick=function(){ textPeople(folk().filter(function(p){return !answerOf(p,v);}),'Quick reminder from '+v.name+': are you coming? Answer here:\n'+joinLink(team().code),'pnote'); };
  [].forEach.call(app.querySelectorAll('[data-pt]'),function(b){ b.onclick=function(){ var p=folk()[+b.dataset.pt]; if(!p) return; textPeople([p],(v.week&&v.week.date?v.name+', '+meetWords(v.week)+'.':v.name+'.')+' Are you coming? Answer here:\n'+personLink(p),'pnote'); }; });
  [].forEach.call(app.querySelectorAll('[data-pr]'),function(b){ b.onclick=function(){ if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Take off?'; return; } folk().splice(+b.dataset.pr,1); saveState(); var y=window.pageYOffset; group(); window.scrollTo(0,y); }; });
}
function parseVcf(text){ var out=[]; String(text).split(/BEGIN:VCARD/i).slice(1).forEach(function(card){
  card=card.replace(/\r?\n[ \t]/g,'');
  var fn=(card.match(/^FN[^:\r\n]*:(.+)$/im)||[])[1]||'', n=card.match(/^N[^:\r\n]*:([^;\r\n]*);([^;\r\n]*)/im)||[];
  var name=(fn||((n[2]||'')+' '+(n[1]||''))).replace(/\\,/g,',').trim(), tel=(card.match(/^(?:item\d+\.)?TEL[^:\r\n]*:(.+)$/im)||[])[1]||'';
  if(name) out.push({n:name,p:digits(tel)}); });
  return out.sort(function(a,b){return a.n.localeCompare(b.n);}); }
function addedThenBack(n,asked){ if(S.gstep==='who') return gStep('week'); GR.screen=''; GR.picks=null; GR.flash=n?n+(n===1?' person added ✓':' people added ✓'):(asked?'They are already on your list.':''); group(); var e=document.getElementById('gppl'); if(e&&n) e.scrollIntoView({block:'start'}); }
function typedList(text){ return String(text).split(/\n|;/).map(function(l){ l=l.trim(); if(!l) return null; var m=l.match(/(\+?\d[\d\s().-]{5,}\d)/), p=m?m[1]:''; return {n:l.replace(p,'').replace(/^[\s,:–-]+|[\s,:–-]+$/g,''),p:digits(p)}; }).filter(function(x){return x&&x.n;}); }

/* ---------- starting a group: name it (step 1), who is in it, this week, then send. Each can be skipped. ---------- */
function inSetup(){ return !S.setupDone||!!S.rerun; }
function gStep(step){ S.gstep=step; GR.screen=''; GR.picks=null; GR.form=null; saveState(); group(); toTop(); }
function gEnd(){ delete S.gstep; GR.screen=''; GR.form=null; saveState(); if(inSetup()) setup(); else group(); toTop(); }
function groupSteps(){
  if(GR.screen.indexOf('p-')===0) return peopleScreen();
  var v=cached();
  if(S.gstep==='week') return weekForm(v);
  if(S.gstep==='who'){
    app.innerHTML='<div class="card" style="border:2px solid var(--brand)"><p class="note" style="margin:0">Step 2 of 3</p><h2>Who is in your group?</h2><label for="gwl">Type names, one on a line</label><textarea id="gwl" rows="5" placeholder="Ann 555 0100&#10;Bob"></textarea><p class="note" style="margin-top:4px">Add a number after a name to text them. Names and numbers stay on this phone.</p><button class="primary big" id="gwadd">Add them</button><button class="big" id="gwpick" style="width:100%;margin-top:8px">Pick from my contacts</button><div id="gwm" class="note" aria-live="polite" style="margin-top:6px"></div><p style="margin:10px 0 0;text-align:center"><button class="lnk" id="gwskip">Skip for now</button></p></div>';
    document.getElementById('gwadd').onclick=function(){ var list=typedList(document.getElementById('gwl').value); if(!list.length){ document.getElementById('gwm').textContent='Type at least one name, or tap Skip for now.'; return; } addedThenBack(addFolk(list),list.length); };
    document.getElementById('gwpick').onclick=function(){ GR.screen='p-add'; group(); toTop(); };
    document.getElementById('gwskip').onclick=function(){ gStep('week'); };
    return; }
  var w=v.week||{}, has=!!(w.date||w.place||w.passage||w.question||(w.links||[]).length), n=folk().length;
  app.innerHTML='<div class="card" style="border:2px solid var(--brand)"><h2>Your group is ready ✓</h2><p><b>'+esc(v.name)+'</b></p>'+(w.date?'<p>'+esc(meetWords(w))+(w.place?'<br>'+esc(w.place):'')+'</p>':'')+'<p>'+(n?n+(n===1?' person':' people'):'No names added yet. You can add them on the Group tab.')+'</p><p class="note">Group code: <b style="white-space:nowrap">'+codeShow(team().code)+'</b></p><button class="primary big" id="gsnow">'+(has?'Send it to my group':'Send an invitation')+'</button><button class="big" id="gnot" style="width:100%;margin-top:8px">Not now</button><div id="gsn" class="note" aria-live="polite" style="margin-top:8px"></div><p class="note" style="margin-top:8px">Nothing is sent until you press send in your own messages app.</p></div>';
  document.getElementById('gsnow').onclick=function(){ var body=has?weekText(v):inviteText(v); document.getElementById('gnot').textContent='Done'; if(folk().length) textPeople(folk(),body,'gsn'); else shareText(body,'gsn'); };
  document.getElementById('gnot').onclick=gEnd;
}

function peopleScreen(){
  var back='<p><button id="gb">‹ Back</button></p>';
  if(GR.screen==='p-paste'){
    app.innerHTML=back+'<h1>Paste a list</h1><div class="card"><label for="pl">One person on each line: a name, then the number if you have it</label><textarea id="pl" rows="7" placeholder="Sue 847 555 0100&#10;Pastor Mike"></textarea><div class="row" style="margin-top:10px"><button class="primary" id="plgo">Add them</button></div><div id="plm" class="note" aria-live="polite" style="margin-top:6px"></div></div>';
    document.getElementById('gb').onclick=function(){ GR.screen='p-add'; group(); toTop(); };
    document.getElementById('plgo').onclick=function(){ var list=typedList(document.getElementById('pl').value);
      if(!list.length){ document.getElementById('plm').textContent='Type at least one name.'; return; } addedThenBack(addFolk(list),list.length); };
    return; }
  if(GR.screen==='p-pick'){
    var all=GR.picks||[];
    app.innerHTML=back+'<h1>Tick who is in your group</h1><div class="card"><label for="pq2">Find a name</label><input id="pq2" autocomplete="off"><div id="plist" style="margin-top:8px">'+all.map(function(p,i){ return '<label class="pp" data-name="'+esc(p.n.toLowerCase())+'" style="display:flex;gap:12px;align-items:center;min-height:44px;font-weight:400"><input type="checkbox" data-i="'+i+'" style="width:26px;height:26px;min-height:26px;flex:none"><span>'+esc(p.n)+(p.p?'':' <span class="note">(no number)</span>')+'</span></label>'; }).join('')+'</div></div><div style="position:sticky;bottom:84px"><button class="primary big" id="pgo">Add the ticked people</button></div>';
    document.getElementById('gb').onclick=function(){ GR.screen='p-add'; GR.picks=null; group(); toTop(); };
    document.getElementById('pq2').oninput=function(){ var q=this.value.trim().toLowerCase(); [].forEach.call(app.querySelectorAll('.pp'),function(l){ l.style.display=l.dataset.name.indexOf(q)>=0?'flex':'none'; }); };
    var go2=document.getElementById('pgo'); go2.onclick=function(){ var t=[].filter.call(app.querySelectorAll('#plist input'),function(c){return c.checked;}).map(function(c){return all[+c.dataset.i];}); if(!t.length){ go2.textContent='Tick a name first'; return; } addedThenBack(addFolk(t),t.length); };
    return; }
  var groups=phoneGroups(), picker=!!(navigator.contacts&&navigator.contacts.select), ios=isIOS();
  var steps=ios?['Open the <b>Contacts</b> app. Tap <b>Lists</b> at the top left.','Press and hold <b>All Contacts</b> (or a list you made for your group), then tap <b>Export</b>.','If a list of details appears, tap <b>Done</b>.','Tap <b>Save to Files</b>, then <b>Save</b>.','Come back here, tap the button below, and choose that file.']
    :['In your contacts app, find <b>Export</b> (often under <b>Fix &amp; manage</b> or the menu).','Save the file. Its name ends in <b>.vcf</b>.','Come back here, tap the button below, and choose that file.'];
  app.innerHTML=back+'<h1>Who is in your group?</h1>'+
    (groups.length?'<div class="card"><h2>Already on this phone</h2>'+groups.map(function(g,i){ return '<div class="row" style="margin-bottom:8px"><button class="primary" data-pg="'+i+'">Use “'+esc(g.name)+'” ('+g.people.length+')</button></div><p class="note" style="margin:-2px 0 10px">From '+g.from+'.</p>'; }).join('')+'</div>':'')+
    '<div class="card"><h2>From my contacts</h2>'+(picker?'<div class="row"><button class="primary big" id="pc">Pick people</button></div>':'<p class="soft">'+(ios?'An iPhone does not let a web page open your contacts in one tap. Make a contacts file once, then tick who is in your group.':'Make a contacts file once, then tick who is in your group.')+'</p><ol style="padding-left:22px;margin:8px 0">'+steps.map(function(x){return '<li style="margin-bottom:6px">'+x+'</li>';}).join('')+'</ol><button class="big" id="pf">Pick the contacts file</button><input type="file" id="pfile" accept=".vcf,text/vcard,text/x-vcard" class="hide">')+'<div id="pm" class="note" aria-live="polite" style="margin-top:6px"></div></div>'+
    '<div class="card"><h2>Or type them</h2><div class="row"><button id="pp">Paste or type a list</button></div></div>';
  document.getElementById('gb').onclick=function(){ GR.screen=''; group(); toTop(); };
  document.getElementById('pp').onclick=function(){ GR.screen='p-paste'; group(); toTop(); };
  [].forEach.call(app.querySelectorAll('[data-pg]'),function(b){ b.onclick=function(){ var g=groups[+b.dataset.pg]; addedThenBack(addFolk(g.people),g.people.length); }; });
  var pc=document.getElementById('pc'); if(pc) pc.onclick=function(){ navigator.contacts.select(['name','tel'],{multiple:true}).then(function(cs){ if(!cs.length) return; addedThenBack(addFolk(cs.map(function(c){return {n:(c.name||[])[0]||'',p:(c.tel||[])[0]||''};})),cs.length); }).catch(function(){ document.getElementById('pm').textContent='Your contacts did not open. Paste or type a list below.'; }); };
  var pf=document.getElementById('pf'); if(pf){ var inp=document.getElementById('pfile'); pf.onclick=function(){ inp.value=''; inp.click(); };
    inp.onchange=function(){ var f=inp.files[0]; if(!f) return; f.text().then(function(t){ var list=parseVcf(t); if(!list.length){ document.getElementById('pm').textContent='No names found in that file. Choose the file ending in .vcf.'; return; } GR.picks=list; GR.screen='p-pick'; group(); toTop(); }); }; }
}

/* ---------- Group tab ---------- */
function group(){
  if(window.DV_DEMO){ app.innerHTML=demoGroup(); return; }
  if(GRP_LINK){ app.innerHTML='<h1>Group</h1><div class="card"><h2>Switch groups?</h2><p>This link is for a different group than the one on this phone. Devotion shows one group at a time. To go back to this one later, type its code again: <b>'+codeShow(team().code)+'</b>.</p><div class="row"><button class="primary" id="gsw">Switch to the new group</button><button id="gkeep">Stay in this one</button></div></div>';
    document.getElementById('gsw').onclick=function(){ var l=GRP_LINK; GRP_LINK=null; joinGroup(l.code,l.lead); group(); grpRefresh(true); };
    document.getElementById('gkeep').onclick=function(){ GRP_LINK=null; group(); }; return; }
  if(S.gstep){ if(team()&&team().key&&cached()) return groupSteps(); delete S.gstep; }
  if(GR.screen==='own') return ownList();
  if(!team()) return groupStart();
  var T=team(), v=cached();
  if(GR.err==='gone'){ app.innerHTML='<h1>Group</h1><div class="card"><h2>This group is not there</h2><p>The code <b>'+codeShow(T.code)+'</b> did not find a group. Check it with your leader.</p><div class="row"><button class="primary" id="gagain">Type the code again</button></div></div>';
    document.getElementById('gagain').onclick=function(){ S.team=null; GR.data=null; GR.err=''; saveState(); GR.screen='join'; group(); }; return; }
  if(!v){ app.innerHTML='<h1>Group</h1><div class="card"><p id="gwait">'+(GR.err==='offline'?'No connection. Your group page needs the internet the first time.':'Getting your group…')+'</p>'+(GR.err==='offline'?'<div class="row"><button class="primary" id="gtry">Try again</button></div>':'')+'</div>';
    var tr=document.getElementById('gtry'); if(tr) tr.onclick=function(){ GR.err=''; group(); grpRefresh(true); }; if(!GR.busy&&!GR.err) grpRefresh(true); return; }
  if(GR.screen==='edit'&&v.youLead) return weekForm(v);
  if(GR.screen.indexOf('p-')===0&&v.youLead) return peopleScreen();
  weekView(T,v); grpRefresh(false);
}
function groupStart(){
  var own=S.group&&((S.group.members||[]).length||(S.group.meetings||[]).length);
  if(GR.screen==='join'){
    app.innerHTML='<h1>Join your group</h1><div class="card"><label for="gc">Group code from your leader</label><input id="gc" autocapitalize="characters" autocorrect="off" autocomplete="off" placeholder="ABCD-2345"><p class="note" style="margin-top:6px">8 letters and numbers. You can also paste the whole link.</p><div class="row"><button class="primary" id="gj">Join</button><button id="gb">Back</button></div><div id="gmsg" class="note" aria-live="polite" style="margin-top:8px"></div></div>';
    document.getElementById('gb').onclick=function(){ GR.screen=''; group(); };
    document.getElementById('gj').onclick=function(){ var c=cleanCode(document.getElementById('gc').value), m=document.getElementById('gmsg'), b=this;
      if(!c){ m.textContent='That is not a full code. It has 8 letters and numbers.'; return; }
      b.disabled=true; m.textContent='Looking for your group…';
      var k=leadKey(document.getElementById('gc').value);
      grpCall('get',{code:c,key:k||undefined}).then(function(r){ b.disabled=false;
        if(r.s===200){ joinGroup(c,r.j.youLead?k:''); if(r.j.youLead||!T_().key) keepCache(r.j); group(); grpRefresh(true); toTop(); }
        else m.textContent=r.s===404?'No group has that code. Check it with your leader.':'No connection just now. Try again in a moment.'; }); };
    return; }
  if(GR.screen==='create'){
    app.innerHTML='<h1>Name your group</h1><div class="card"><p class="note" style="margin:0">Step 1 of 3</p><label for="gn2">What is your group called?</label><input id="gn2" maxlength="60" placeholder="Tuesday group" value="'+esc(S.group?S.group.name:'')+'"><label for="gl">Your first name</label><input id="gl" maxlength="40" autocomplete="given-name" value="'+esc(S.name)+'"><div class="ask"><b>What goes online</b><p class="note" style="margin:6px 0 0">The meeting, the study, your links, and each person’s answer: name, coming or not, what they bring, and any note. <b>Anyone who has your group code can see them.</b> Journals and prayer lists stay on each phone.</p></div><div class="row" style="margin-top:12px"><button class="primary" id="gc2">Start the page</button><button id="gb">Back</button></div><div id="gmsg" class="note" aria-live="polite" style="margin-top:8px"></div></div>';
    document.getElementById('gb').onclick=function(){ GR.screen=''; group(); };
    document.getElementById('gc2').onclick=function(){ var n=document.getElementById('gn2').value.trim(), l=document.getElementById('gl').value.trim(), m=document.getElementById('gmsg'), b=this;
      if(!n){ m.textContent='Give your group a name.'; document.getElementById('gn2').focus(); return; }
      if(!l){ m.textContent='Add your first name, so people know whose group it is.'; document.getElementById('gl').focus(); return; }
      b.disabled=true; m.textContent='Making your group page…';
      grpCall('create',{groupName:n,leaderName:l}).then(function(r){
        if(r.s!==200){ b.disabled=false; m.textContent=r.s===429?'Too many new groups from here today. Try again tomorrow.':'No connection just now. Nothing was made. Try again.'; return; }
        S.team={code:r.j.code,key:r.j.key,mid:newId(),name:l,cache:{name:n,leader:l,weekId:1,week:{links:[]},church:{links:[]},replies:[],youLead:true}}; if(!S.name) S.name=l; GR.data=null; GR.err=''; GR.at=0; gStep('who'); }); };
    return; }
  app.innerHTML='<h1>Our group this week</h1><p class="soft">One page for your group: when you meet, what you are studying, and who is coming. No accounts.</p>'+
    '<div class="card"><h2>Someone gave me a code</h2><div class="row"><button class="primary big" id="gjoin">Join my group</button></div></div>'+
    '<div class="card"><h2>I lead a group</h2><p class="soft">Bible study, small group, or any group that meets.</p><div class="row"><button class="big" id="gnew">Start our group page</button></div></div>'+
    (own?'<p class="quiet"><button class="lnk" id="gown">The list I kept on this phone before</button></p>':'');
  document.getElementById('gjoin').onclick=function(){ GR.screen='join'; group(); toTop(); };
  document.getElementById('gnew').onclick=function(){ GR.screen='create'; group(); toTop(); };
  var o=document.getElementById('gown'); if(o) o.onclick=function(){ GR.screen='own'; group(); toTop(); };
}
function ownList(){
  var g=S.group||{members:[],meetings:[]};
  app.innerHTML='<p><button id="gb">‹ Back</button></p><h1>'+esc(g.name||'My list')+'</h1><p class="soft">The list you kept on this phone. It was never sent anywhere.</p><div class="card"><h2>People</h2>'+((g.members||[]).map(function(m){return '<p>'+esc(m.n)+(m.p?' <span class="note">'+esc(m.p)+'</span>':'')+'</p>';}).join('')||'<p class="soft">Nobody listed.</p>')+'</div><div class="card"><h2>Dates</h2>'+((g.meetings||[]).map(function(m){return '<p>'+esc(dayName(m.d))+(m.host?' <span class="note">at '+esc(m.host)+'’s</span>':'')+'</p>';}).join('')||'<p class="soft">No dates.</p>')+'</div>';
  document.getElementById('gb').onclick=function(){ GR.screen=''; group(); };
}
function weekView(T,v){
  var w=v.week||{}, lead=v.youLead, mine=(v.replies||[]).filter(function(r){return r.mine;})[0]||null;
  var empty=!w.date&&!w.place&&!w.passage&&!w.question&&!(w.links||[]).length;
  var past=w.date&&w.date<ymd();
  var h='<h1>'+esc(v.name)+'</h1>'+(v.leader&&!lead?'<p class="soft">'+esc(v.leader)+' leads</p>':'');
  if(GR.err==='offline') h+='<p class="note">No connection. This is what you saw last.</p>';
  var study='';
  if(GR.flash){ h+='<div class="card" role="status" style="border-color:var(--ok)"><b>'+GR.flash+'</b></div>'; GR.flash=''; }
  if(empty) h+='<div class="card"><p>'+(lead?'Nothing posted yet.':'Your leader has not posted this week yet. Look again later.')+'</p>'+(lead?'<div class="row"><button class="primary big" id="ged">Post this week</button></div>':'')+'</div>';
  else{
    h+='<div class="card">'+(w.date?'<h2>'+esc(meetWords(w))+'</h2>':'<h2>This week</h2>')+(past?'<p class="note">This meeting has passed.'+(lead?' Tap <b>Plan the next one</b> below.':'')+'</p>':'')+(w.place?'<p>'+esc(w.place)+' · <a href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(w.place)+'" target="_blank" rel="noopener">Map</a></p>':'')+(w.date&&!past?'<div class="row"><button id="gcal">Add to my calendar</button></div><p class="note" id="gcaln" aria-live="polite" style="margin:6px 0 0"></p>':'')+'</div>';
    var ref=passageRefs(w.passage);
    if(w.passage||w.question||(w.links||[]).length){
      study='<div class="card"><h2>Before we meet</h2>'+(w.passage?'<p><b>Read:</b> '+esc(w.passage)+'</p>'+(ref?'<div class="row" style="margin-bottom:8px"><button id="grd">Read it here</button></div><div id="gtext" class="verse hide"></div>':''):'')+
        (w.question?'<p style="margin-top:8px"><b>Think about:</b><br>'+esc(w.question).replace(/\n/g,'<br>')+'</p>':'')+
        (w.links||[]).filter(function(l){return safeUrl(l.url);}).map(function(l){return '<p style="margin:8px 0"><a class="btn" href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.label||'Open the link')+' ↗</a></p>';}).join('')+'</div>';
    }
  }
  /* answer: coming first, then only what follows from it */
  if(!empty&&!past){
    var f=GR.form||(mine?{coming:mine.coming,name:mine.name,bringing:mine.bringing,note:mine.note}:{coming:'',name:T.name||S.name||'',bringing:'',note:''});
    var done=mine&&!GR.form;
    h+='<div class="card" id="gans"><h2>Will you be there?</h2>';
    if(done) h+='<p><b>'+({yes:'You said yes',maybe:'You said maybe',no:'You said you can’t make it'})[mine.coming]+'</b>'+(mine.bringing?' · bringing '+esc(mine.bringing):'')+'</p>'+(mine.note?'<p class="note">'+esc(mine.note)+'</p>':'')+'<div class="row"><button id="gchg">Change my answer</button></div>';
    else{
      h+='<div class="row">'+[['yes','Yes'],['maybe','Maybe'],['no','Can’t']].map(function(o){return '<button class="chip'+(f.coming===o[0]?' on':'')+'" aria-pressed="'+(f.coming===o[0])+'" data-co="'+o[0]+'">'+o[1]+'</button>';}).join('')+'</div>';
      if(f.coming){
        var others=(v.replies||[]).filter(function(r){return !r.mine&&r.bringing;}).map(function(r){return r.bringing+' ('+r.name+')';});
        h+=(f.name&&f.name===(T.name||S.name)&&!f.other)?'<p style="margin:10px 0 0">Answering as <b>'+esc(f.name)+'</b> <button class="lnk" id="rnot">Not you?</button></p>':'<label for="rn2">Your name</label><input id="rn2" maxlength="40" autocomplete="given-name" value="'+esc(f.name)+'">';
        if(f.coming!=='no') h+='<label for="rb">What are you bringing? <span class="note">(optional)</span></label>'+(w.bring?'<p class="note" style="margin:0 0 4px">Asked for: '+esc(w.bring)+'</p>':'')+(others.length?'<p class="note" style="margin:0 0 4px">Already coming: '+esc(others.join(', '))+'</p>':'')+'<input id="rb" maxlength="80" value="'+esc(f.bringing)+'">';
        h+='<label for="rno">Anything for the group? <span class="note">(optional)</span></label><textarea id="rno" rows="2" maxlength="400">'+esc(f.note)+'</textarea>'+talkBtn('rno')+'<p class="note" style="margin:8px 0">Your group will see your name and answer.</p><button class="primary big" id="rsend">Send my answer</button><div id="rmsg" class="note" aria-live="polite" style="margin-top:8px"></div>';
      }
    }
    h+='</div>';
  }
  h+=study;
  var rs=(v.replies||[]).slice().sort(function(a,b){ var o={yes:0,maybe:1,no:2}; return o[a.coming]-o[b.coming]; });
  if(rs.length){ var n=rs.filter(function(r){return r.coming==='yes';}).length, m=rs.filter(function(r){return r.coming==='maybe';}).length;
    h+='<div class="card"><h2>'+n+' coming'+(m?', '+m+' maybe':'')+'</h2>'+rs.map(function(r){return '<div class="trow"><div class="row" style="align-items:center"><span style="flex:1;min-width:0;word-break:break-word"><b>'+esc(r.name)+'</b> · '+({yes:'coming',maybe:'maybe',no:'can’t'})[r.coming]+(r.bringing?' · '+esc(r.bringing):'')+'</span>'+(lead?'<button data-rmv="'+esc(r.rid)+'" aria-label="Remove '+esc(r.name)+'’s answer">✕</button>':'')+'</div>'+(r.note?'<p class="note" style="margin:4px 0 0">'+esc(r.note)+'</p>':'')+'</div>';}).join('')+'</div>';
  } else if(!empty&&!past&&lead) h+='<p class="soft">No answers yet. Send the page to your group.</p>';
  if(lead){
    h+=peopleCard(v)+'<div class="card"><h2>You lead this group</h2>'+(empty?'':(past?'':'<div class="row" style="margin-bottom:8px"><button class="primary" id="gsend">Send this week to the group</button></div>')+'<div class="row" style="margin-bottom:8px"><button id="gnext"'+(past?' class="primary"':'')+'>Plan the next one</button><button id="ged">'+(past?'Fix the date':'Edit this week')+'</button></div>')+
      '<p style="margin:12px 0 4px">Invite people. Group code: <b style="font-size:21px;letter-spacing:1px;white-space:nowrap">'+codeShow(T.code)+'</b></p><div class="row"><button id="ginv">Send an invitation</button><button id="gco">Church links</button></div><div id="gsn" class="note" aria-live="polite" style="margin-top:8px"></div><p class="note" style="margin-top:8px">Nothing is sent until you press send in your own messages app.</p>'+
      '<details><summary>More for the leader</summary><p class="note">To lead from another phone of yours, send yourself this private link. Do not give it to the group.</p><div class="row"><button id="gkey">Send myself the leader link</button></div><p class="note" style="margin-top:12px">Ending the group removes the page and all answers for everyone.</p><div class="row"><button id="gdel">End this group</button></div><div id="gdm" class="note" aria-live="polite"></div></details></div>';
  } else h+='<div class="card"><p>Group code: <b>'+codeShow(T.code)+'</b></p><p class="note">If you put Devotion on your phone later, tap <b>Group</b> there and type this code.</p><div class="row"><button id="gleave">Leave this group</button></div><div id="gdm" class="note" aria-live="polite"></div></div>';
  h+='<p><button id="gref" class="lnk">Check for new answers</button></p>';
  app.innerHTML=h; bindWeek(T,v,ref_(w)); bindTalk();
}
function ref_(w){ return passageRefs(w.passage); }
function keepForm(){ var f=GR.form; if(!f) return; var a=document.getElementById('rn2'), b=document.getElementById('rb'), c=document.getElementById('rno'); if(a) f.name=a.value; if(b) f.bringing=b.value; if(c) f.note=c.value; }
function bindWeek(T,v,ref){
  function on(id,fn){ var e=document.getElementById(id); if(e) e.onclick=fn; }
  function redraw(){ var y=window.pageYOffset; group(); window.scrollTo(0,y); }
  var mine=(v.replies||[]).filter(function(r){return r.mine;})[0];
  on('ged',function(){ GR.screen='edit'; GR.form=null; group(); toTop(); });
  on('gnext',function(){ GR.screen='edit'; var w=v.week; GR.form={next:1,date:nextDate(w.date),time:w.time,place:w.place,passage:'',question:'',bring:w.bring,links:[]}; group(); toTop(); });
  on('gsend',function(){ if(folk().length) textPeople(folk(),weekText(v),'gsn'); else shareText(weekText(v),'gsn'); });
  bindPeople(v);
  on('ginv',function(){ shareText(inviteText(v),'gsn'); });
  on('gkey',function(){ shareText('My private leader link for '+v.name+' (do not forward):\n'+joinLink(T.code)+'&lead='+T.key,'gsn'); });
  on('gco',function(){ go('church'); });
  on('gcal',function(){ download('group-meeting.ics',meetingIcs(T,v),'text/calendar;charset=utf-8'); document.getElementById('gcaln').textContent='If your phone shows the event, tap Add.'; });
  on('grd',function(){ var t=document.getElementById('gtext'), b=this; if(!t.classList.contains('hide')){ t.classList.add('hide'); b.textContent='Read it here'; return; }
    t.classList.remove('hide'); b.textContent='Hide the words'; t.textContent='Loading…';
    passageFor([ref]).then(function(x){ if(ref.v1&&ref.c===ref.e) x=x.filter(function(q){return q.v>=ref.v1&&q.v<=ref.v2;});
      t.innerHTML=x.length?x.map(function(q){return (q.first?'<br><b>Chapter '+q.c+'</b><br>':'')+'<sup>'+q.v+'</sup>'+esc(q.t)+' ';}).join('')+'<div class="note">'+bibleName()+'</div>':'Could not load the words. Check your connection.'; }); });
  [].forEach.call(app.querySelectorAll('[data-co]'),function(b){ b.onclick=function(){ keepForm(); if(!GR.form) GR.form={coming:'',name:(mine&&mine.name)||T.name||S.name||'',bringing:(mine&&mine.bringing)||'',note:(mine&&mine.note)||''}; GR.form.coming=b.dataset.co; redraw(); }; });
  on('rnot',function(){ keepForm(); if(!GR.form) GR.form={coming:(mine&&mine.coming)||'',name:'',bringing:'',note:''}; GR.form.other=1; GR.form.name=''; redraw(); });
  on('gchg',function(){ GR.form={coming:mine.coming,name:mine.name,bringing:mine.bringing,note:mine.note}; redraw(); });
  ['rn2','rb','rno'].forEach(function(id){ var e=document.getElementById(id); if(e) e.oninput=keepForm; });
  on('rsend',function(){ keepForm(); var f=GR.form, m=document.getElementById('rmsg'), b=this;
    if(!f.name.trim()){ m.textContent='Add your name, so they know who answered.'; var rn=document.getElementById('rn2'); if(rn) rn.focus(); return; }
    var twin=!mine&&!f.twin&&(v.replies||[]).filter(function(r){return !r.mine&&r.name.trim().toLowerCase()===f.name.trim().toLowerCase();})[0];
    if(twin){ m.innerHTML='There is already an answer from <b>'+esc(twin.name)+'</b>. Was that you?<div class="row" style="margin-top:8px"><button class="primary" id="tw1">Yes, replace it</button><button id="tw2">No, that is someone else</button></div>';
      document.getElementById('tw1').onclick=function(){ f.twin={rid:twin.rid}; document.getElementById('rsend').click(); };
      document.getElementById('tw2').onclick=function(){ m.textContent='Add your last initial, so they can tell you apart.'; var x=document.getElementById('rn2'); if(!x){ f.other=1; redraw(); x=document.getElementById('rn2'); } if(x) x.focus(); };
      return; }
    b.disabled=true; m.textContent='Sending…';
    grpCall('reply',who({weekId:v.weekId,name:f.name.trim(),coming:f.coming,bringing:(f.bringing||'').trim(),note:(f.note||'').trim(),replaces:f.twin?f.twin.rid:undefined})).then(function(r){
      if(r.s===200){ T.name=f.name.trim(); if(!S.name) S.name=T.name; GR.form=null; GR.flash='Sent ✓ Your group can see it.'; keepCache(r.j); group(); toTop(); }
      else if(r.s===409){ GR.form=null; GR.flash='Your leader just posted a new week. Please answer for this one.'; keepCache(r.j.view); group(); toTop(); }
      else { b.disabled=false; m.textContent=r.s===429?'This group’s list is full. Tell your leader.':'Not sent: no connection. Your words are still here. Try again.'; } }); });
  [].forEach.call(app.querySelectorAll('[data-rmv]'),function(b){ b.onclick=function(){ if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Remove?'; return; } grpCall('remove',who({rid:b.dataset.rmv})).then(function(r){ if(r.s===200){ keepCache(r.j); redraw(); } else b.textContent='Try again'; }); }; });
  on('gleave',function(){ var d=document.getElementById('gdm'); d.innerHTML='Leave the group? Your answer is taken off too.<div class="row" style="margin-top:8px"><button class="primary" id="gly">Yes, leave</button><button id="gln">Stay</button></div>';
    on('gln',function(){ d.textContent=''; }); on('gly',function(){ grpCall('unreply',who({})).then(function(r){ if(r.s!==200&&r.s!==404){ d.textContent='No connection, so you are still in the group. Try again in a moment.'; return; } S.team=null; GR.data=null; GR.form=null; saveState(); group(); toTop(); }); }); });
  on('gdel',function(){ var d=document.getElementById('gdm'); d.innerHTML='End it for everyone?<div class="row" style="margin-top:8px"><button class="primary" id="gdy">Yes, end it</button><button id="gdn">Keep it</button></div>';
    on('gdn',function(){ d.textContent=''; }); on('gdy',function(){ grpCall('delete',who({})).then(function(r){ if(r.s===200){ S.team=null; GR.data=null; saveState(); group(); toTop(); } else d.textContent='No connection. The group was not ended.'; }); }); });
  on('gref',function(){ var b=this; b.textContent='Checking…'; grpRefresh(true).then(function(){ var x=document.getElementById('gref'); if(x){ x.textContent=GR.err?'No connection. Try again.':'Up to date ✓'; } }); });
}
/* the leader's form. Time and place carry over from last time; the date moves on a week. */
function linkRows(a){ var o=''; for(var i=0;i<Math.max(2,Math.min(5,a.length+1));i++){ var l=a[i]||{label:'',url:''}; o+='<div class="ask" style="border-width:1px"><label for="ll'+i+'">Link '+(i+1)+': what is it?</label><input id="ll'+i+'" maxlength="60" placeholder="'+(i?'Sermon notes':'Study guide')+'" value="'+esc(l.label)+'"><label for="lu'+i+'">Its web address</label><input id="lu'+i+'" inputmode="url" autocapitalize="off" autocorrect="off" placeholder="paste it here" value="'+esc(l.url)+'"></div>'; } return o; }
function weekForm(v){
  var f=GR.form||{date:v.week.date||'',time:v.week.time||'',place:v.week.place||'',passage:v.week.passage||'',question:v.week.question||'',bring:v.week.bring||'',links:v.week.links||[]};
  var step=S.gstep==='week', study=!!(f.passage||f.question||(f.links||[]).length);
  app.innerHTML='<p><button id="gb">‹ Back</button></p>'+(step?'<p class="note" style="margin:0">Step 3 of 3</p>':'')+'<h1>'+(f.next?'The next meeting':step?'When do you meet next?':'This week')+'</h1>'+(f.next?'<p class="soft">Time and place are filled in from last time. Answers start fresh.</p>':'<p class="soft">Fill what you know. Anything can wait.</p>')+
   '<div class="card"><label for="wd">Meeting date</label><input type="date" id="wd" value="'+esc(f.date)+'"><label for="wt">Time</label><input type="time" id="wt" value="'+esc(f.time)+'"><label for="wp">Where</label><input id="wp" maxlength="120" placeholder="Ann’s house, or Room 4" value="'+esc(f.place)+'"><div id="wbx"'+(f.bring?'':' class="hide"')+'><label for="wb">Ask people to bring <span class="note">(optional)</span></label><input id="wb" maxlength="160" placeholder="a snack, a drink" value="'+esc(f.bring)+'"></div>'+(study?'':'<p style="margin:10px 0 0"><button class="lnk" id="wsmore">+ Add something to study</button></p>')+(f.bring?'':'<p style="margin:8px 0 0"><button class="lnk" id="wbmore">+ Ask people to bring something</button></p>')+'</div>'+
   '<div class="card'+(study?'':' hide')+'" id="wsx"><h2>Study</h2><label for="wr">Bible passage <span class="note">(optional)</span></label><input id="wr" maxlength="80" placeholder="John 4:1-26" value="'+esc(f.passage)+'"><p class="note" id="wrn" aria-live="polite" style="margin-top:4px"></p><label for="wq2">A question to think about</label><textarea id="wq2" rows="3" maxlength="500">'+esc(f.question)+'</textarea><p class="note" style="margin-top:10px">For a document, paste its share link below (Google Drive, your church website, a PDF).</p>'+linkRows(f.links)+'</div>'+
   '<button class="primary big" id="wsave">Post it for the group</button><div id="wmsg" class="note" aria-live="polite" style="margin-top:8px"></div>'+(step?'<p style="text-align:center"><button class="lnk" id="wskip">Skip for now</button></p>':'');
  [['wsmore','wsx','wr'],['wbmore','wbx','wb']].forEach(function(x){ var b=document.getElementById(x[0]); if(b) b.onclick=function(){ document.getElementById(x[1]).classList.remove('hide'); b.parentNode.remove(); document.getElementById(x[2]).focus(); }; });
  var sk=document.getElementById('wskip'); if(sk) sk.onclick=function(){ gStep('ready'); };
  function note(){ var p=document.getElementById('wr').value.trim(); document.getElementById('wrn').textContent=p?(passageRefs(p)?'Members can read this inside Devotion.':'Members will see the words you typed. To let them read it here, write it like John 4 or John 4:1-26.'):''; }
  note(); document.getElementById('wr').oninput=note;
  document.getElementById('gb').onclick=function(){ if(S.gstep) return gStep('who'); GR.screen=''; GR.form=null; group(); toTop(); };
  document.getElementById('wsave').onclick=function(){
    var val=function(id){ var e=document.getElementById(id); return e?e.value.trim():''; }, m=document.getElementById('wmsg'), b=this, links=[], bad=0;
    for(var i=0;i<5;i++){ var u=val('lu'+i), l=val('ll'+i); if(!u){ continue; } var c=cleanAddress(u); if(!c||c.length>2000){ bad=i+1; break; } links.push({label:l,url:c}); }
    if(bad){ m.textContent='Link '+bad+' does not look like a web address. Copy it from the top of the web page and paste it.'; document.getElementById('lu'+(bad-1)).focus(); return; }
    var w={date:val('wd'),time:val('wt'),place:val('wp'),passage:val('wr'),question:val('wq2'),bring:val('wb'),links:links};
    if(!w.date&&!w.place&&!w.passage&&!w.question&&!links.length){ m.textContent='Add at least a date, a passage, a question or a link.'; return; }
    if(f.next&&!w.date){ m.textContent='Pick the date of the next meeting.'; return; }
    b.disabled=true; m.textContent='Posting…';
    grpCall('save',who({week:w,newWeek:!!f.next})).then(function(r){
      if(r.s===200&&S.gstep){ keepCache(r.j); gStep('ready'); }
      else if(r.s===200){ GR.screen=''; GR.form=null; GR.flash=folk().length?'Posted ✓ Now send it to your group, below.':'Posted ✓ Next, pick who is in your group, below.'; keepCache(r.j); group(); toTop(); }
      else { b.disabled=false; m.textContent='Not posted: no connection. Your words are still here. Try again.'; } }); };
}
function demoGroup(){ return '<h1>Tuesday group</h1><div class="card" id="gex"><h2>Tuesday at 7:00 PM</h2><p><b>Read:</b> John 4</p><p><b>Think about:</b><br>Where do you need living water this week?</p></div><div class="card" id="gans"><h2>Will you be there?</h2><div class="row"><button class="chip on">Yes</button><button class="chip">Maybe</button><button class="chip">Can’t</button></div></div><div class="card"><h2>2 coming</h2><p><b>Ann</b> · coming · cookies</p><p><b>Bob</b> · coming</p></div>'; }
/* a line on Today when the group is waiting for an answer */
function groupToday(){
  var T=team(); if(!T||window.DV_DEMO) return ''; var v=cached(); if(!v||!v.week||!v.week.date||v.week.date<ymd()) return '';
  var mine=(v.replies||[]).filter(function(r){return r.mine;})[0];
  return '<div class="card" id="gtoday"><p style="margin:0 0 8px"><b>'+esc(v.name)+'</b>: '+esc(meetWords(v.week))+(v.week.passage?' · '+esc(v.week.passage):'')+'</p><button data-goto="group"'+(!mine&&!v.youLead?' class="primary"':'')+'>'+(mine||v.youLead?'See our group':'Are you coming?')+'</button></div>';
}

/* ---------- Church tab ---------- */
function hasChurch(c){ return !!(c&&(c.site||c.youtube||(c.links||[]).length)); }
function churchTab(){
  if(window.DV_DEMO){ app.innerHTML='<h1>Church</h1><div class="card" id="chx"><p><a class="btn">Church website ↗</a></p><p><a class="btn">Watch on YouTube ↗</a></p></div>'; return; }
  var v=cached(), lead=!!(team()&&v&&v.youLead), shared=team()&&v&&hasChurch(v.church)?v.church:null;
  var c=lead?(v.church||{}):(shared||S.church||{}), mineEd=!lead&&!shared, editing=GR.screen==='church'||(!hasChurch(c)&&(lead||mineEd));
  var name=c.name||'';
  var h='<h1>'+esc(name||'Church')+'</h1>';
  if(GR.flash){ h+='<div class="card" role="status" style="border-color:var(--ok)"><b>'+GR.flash+'</b></div>'; GR.flash=''; }
  if(!editing){
    h+='<div class="card">'+(safeUrl(c.site)?'<p><a class="btn primary big" href="'+esc(c.site)+'" target="_blank" rel="noopener">Church website ↗</a></p>':'')+(safeUrl(c.youtube)?'<p><a class="btn big" href="'+esc(c.youtube)+'" target="_blank" rel="noopener">Watch on YouTube ↗</a></p>':'')+(c.links||[]).filter(function(l){return safeUrl(l.url);}).map(function(l){return '<p><a class="btn big" href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.label||'Open the link')+' ↗</a></p>';}).join('')+'<p class="note">'+backHow()+'</p></div>'+
      (shared&&!lead?'<p class="note">Your group leader set these for the group.</p>':'<p><button id="cch">Change these links</button></p>');
  } else {
    var ls=(c.links||[]);
    h+='<p class="soft">'+(lead?'Set these once. Everyone in your group gets them.':'Put your church one tap away.')+'</p><div class="card"><label for="cn">Church name</label><input id="cn" maxlength="60" value="'+esc(c.name||'')+'"><label for="cs">Website</label><input id="cs" inputmode="url" autocapitalize="off" autocorrect="off" placeholder="yourchurch.org" value="'+esc(c.site||'')+'"><label for="cy">YouTube page</label><input id="cy" inputmode="url" autocapitalize="off" autocorrect="off" placeholder="youtube.com/@yourchurch" value="'+esc(c.youtube||'')+'">'+
      [0,1].map(function(i){var l=ls[i]||{label:'',url:''};return '<label for="cl'+i+'">Another link: what is it? <span class="note">(optional)</span></label><input id="cl'+i+'" maxlength="60" placeholder="'+(i?'Sermon notes':'Reading plan')+'" value="'+esc(l.label)+'"><label for="cu'+i+'">Its web address</label><input id="cu'+i+'" inputmode="url" autocapitalize="off" autocorrect="off" value="'+esc(l.url)+'">';}).join('')+
      '<div class="row" style="margin-top:12px"><button class="primary" id="csave">'+(lead?'Save for the group':'Save')+'</button>'+(hasChurch(c)?'<button id="ccancel">Cancel</button>':'')+'</div><div id="cmsg" class="note" aria-live="polite" style="margin-top:8px"></div></div>';
  }
  app.innerHTML=h;
  var e=document.getElementById('cch'); if(e) e.onclick=function(){ GR.screen='church'; churchTab(); toTop(); };
  e=document.getElementById('ccancel'); if(e) e.onclick=function(){ GR.screen=''; churchTab(); toTop(); };
  e=document.getElementById('csave'); if(e) e.onclick=function(){
    var val=function(id){ return document.getElementById(id).value.trim(); }, m=document.getElementById('cmsg'), b=this, out={name:val('cn'),site:'',youtube:'',links:[]}, bad='';
    [['cs','site','Website'],['cy','youtube','YouTube page']].forEach(function(x){ var a=val(x[0]); if(!a) return; var u=cleanAddress(a); if(!u) bad=x[2]; else out[x[1]]=u; });
    [0,1].forEach(function(i){ var a=val('cu'+i); if(!a) return; var u=cleanAddress(a); if(!u) bad='Another link'; else out.links.push({label:val('cl'+i),url:u}); });
    if(bad){ m.textContent=bad+' does not look like a web address. Copy it from the top of the page and paste it.'; return; }
    if(!hasChurch(out)){ m.textContent='Add at least a website, a YouTube page or a link.'; return; }
    if(lead){ b.disabled=true; m.textContent='Saving…'; grpCall('save',who({church:out})).then(function(r){ if(r.s===200){ GR.screen=''; GR.flash='Saved ✓ Your group has these now.'; keepCache(r.j); churchTab(); toTop(); } else { b.disabled=false; m.textContent='Not saved: no connection. Try again.'; } }); }
    else { S.church=out; saveState(); GR.screen=''; GR.flash='Saved ✓'; churchTab(); toTop(); }
  };
  if(team()) grpRefresh(false);
}
