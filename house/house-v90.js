
/* 4 Oct 2026 — Jerry: "why is it talking to me … turn them all off right now." One switch for every app:
   nothing speaks unless the person turns the voice on (localStorage dj_voice = 'on'). Exceptions: the store's
   videos (you pressed ▶) and Rafiki (talking is the whole app; it has its own mute). */
(function(){ try{
  if(!window.speechSynthesis || /\/shop\/watch\.html|\/rafiki\//.test(location.pathname)) return;
  var real = speechSynthesis.speak.bind(speechSynthesis);
  /* v62 (7 Oct deep check): a button the person taps to HEAR something ("🔊 Read it to me", "Listen") is asking
     for the voice, so it speaks even when the voice switch is off. Only for a few seconds after that tap. */
  var askedAt = 0, ASK = /read (it|this|that)( out)?( to me)?|read to me|read aloud|🔊|listen|hear it|say it again/i;
  document.addEventListener('click', function(e){ try{ var t = e.target && e.target.closest && e.target.closest('button,a,[role="button"]'); if(!t) return;
    var words = (t.textContent || '') + ' ' + (t.getAttribute('aria-label') || '') + ' ' + (t.title || '');
    if(ASK.test(words) && !/turn (the )?voice|voice is on|sound (on|off)|mute/i.test(words)) askedAt = Date.now(); }catch(err){} }, true);
  window.djSayNow = function(){ askedAt = Date.now(); };
  speechSynthesis.speak = function(u){ try{ if(localStorage.getItem('dj_voice') === 'on' || Date.now() - askedAt < 6000) return real(u); }catch(e){} };
}catch(e){} })();

/* ═══ Daraja house standard — safety net, local dates, talk-into-any-box ═══ */
(function(){
  if(window.__djHouse) return; window.__djHouse = true;

  /* ── v90 · THE SIMPLICITY PASS (30 Nov 2026) ─────────────────────────────────
     Jerry approved the plan in Plans & Reports/2026-11-30 Simplicity review v1: "Yes, go tonight."
     The bar: an 8-year-old and an 80-year-old get any app in 30 seconds. Measured at 360x780 as a
     first-time visitor, it took 15-17 taps of house layers before the app itself. So, in every app:
       · nothing opens on top of the app by itself: no welcome tour, no made-up intro, no start
         menu, no splash, no daily hello, no weekly note, no "updated" banner, no setup offer,
         no Home Screen card, no Levels popup, no keep-or-start-fresh question
       · one floating button, "?", and it holds exactly four things: Show me how · Bigger text ·
         Send us a message · All Daraja apps; with Start fresh small at the bottom (still asks twice)
       · version numbers only at the foot of the ? sheet
     The tour and the intro are still there, from ? -> Show me how. The safety net, the guarded saves,
     the back-stack, Start fresh's own checks and the voice switch (off) are untouched.
     To undo all of it at once for one page: window.DJ_SIMPLE = false before this script. */
  var DJ_SIMPLE = window.DJ_SIMPLE !== false;
  (function(){ if(!DJ_SIMPLE) return; try{
    var st = document.createElement('style'); st.id = 'djSimpleCSS';
    st.textContent = '#dsSplash,#splash,#djShowMe,#djHello,#djWeekly,#djUpdated,#djFreshLink,#djFreshLink2,#djTell,#djAIBtn,#djAa,#djMore,#pwaTip{display:none!important}'
      + '#djExamples{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 12px;padding:8px 12px;border-radius:12px;'
      + 'background:#FFF6E0;color:#4A3A10;border:1px solid #E8CF8A;font:600 14.5px/1.35 -apple-system,system-ui,sans-serif}'
      + '#djExamples button{font:inherit;font-weight:800;background:none;border:0;color:#23504F;text-decoration:underline;min-height:44px;padding:0 4px;cursor:pointer}'
      + '@media print{#djExamples{display:none!important}}';
    (document.head || document.documentElement).appendChild(st);
  }catch(e){} })();
  /* The Levels popup (Our Table, One Thing): off for launch. It is removed when it turns up by
     itself; if the person tapped something that asked for it a moment ago, it stays. */
  var DJ_TAP_AT = 0;
  (function(){ if(!DJ_SIMPLE) return; try{
    document.addEventListener('pointerdown', function(){ DJ_TAP_AT = Date.now(); }, true);
    document.addEventListener('click', function(){ DJ_TAP_AT = Date.now(); }, true);
    /* and the older "Start here" welcome card (#djStart, the First Steps engine) closes the app's own
       way, which marks it seen; "?" -> Show me how brings it back */
    var kill = function(){ if(Date.now() - DJ_TAP_AT <= 1500) return;
      ['djLevelSheet','nnLevelSheet'].forEach(function(id){ var e = document.getElementById(id); if(e){ try{ e.remove(); }catch(x){} } });
      var ds = document.getElementById('djStart'); if(ds){ try{ if(window.djStartClose) window.djStartClose(); }catch(x){} ds = document.getElementById('djStart'); if(ds){ try{ ds.remove(); }catch(x){} } } };
    var go = function(){ try{ new MutationObserver(kill).observe(document.body, { childList:true, subtree:true }); kill(); }catch(e){} };
    if(document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  }catch(e){} })();

  /* ── 0 · 🧪 the test copy (v57 · 4 Oct 2026) ─────────────────────────────────
     Jerry: "If we're in test mode and I want to test as a first-time user, what do I do?"
     ?dj_sandbox=1 opens a fresh copy that has never seen this person: every save goes to this
     browser TAB only (sessionStorage, prefix sbx:), IndexedDB names get an sbx_ prefix, and the
     real data is never read or written. Close the tab and the test copy is gone. If the browser
     refuses the swap, it says so and does NOT pretend: the real data would be at risk. */
  (function(){
    var on = false, q = ''; try{ q = location.search; }catch(e){}
    try{
      if(/[?&]dj_sandbox=1/.test(q)){ var s0 = window.sessionStorage; for(var i = s0.length - 1; i >= 0; i--){ var k0 = s0.key(i); if(k0 && k0.indexOf('sbx:') === 0) s0.removeItem(k0); } s0.setItem('dj_sandbox', '1'); on = true; try{ history.replaceState(null, '', location.href.replace(/([?&])dj_sandbox=1&?/, '$1').replace(/[?&](#|$)/, '$1')); }catch(e){} }
      /* 10 Nov 2026: this page keeps the tester's own place in the steps, so it must never run as a test copy. The app opens
         in the same tab for some testers, sets this flag, and the steps page then read its progress from an empty copy and
         sent them back to step 1 (Emmanuel). Only an explicit ?dj_sandbox=1 puts this page in a test copy. */
      else if(window.sessionStorage.getItem('dj_sandbox') === '1' && !/\/testers\//.test(location.pathname)) on = true;
    }catch(e){ on = false; }
    if(!on) return;
    var S = window.sessionStorage, P = 'sbx:';
    function keys(){ var ks = []; for(var i = 0; i < S.length; i++){ var k = S.key(i); if(k && k.indexOf(P) === 0) ks.push(k.slice(P.length)); } return ks; }
    var api = { getItem:function(k){ return S.getItem(P + k); }, setItem:function(k, v){ if(window.__djErasing && window.__djErasing[String(k)]) return; S.setItem(P + k, String(v)); }, removeItem:function(k){ S.removeItem(P + k); },
      clear:function(){ keys().forEach(function(k){ S.removeItem(P + k); }); }, key:function(n){ var ks = keys(); return ks[n] == null ? null : ks[n]; } };
    var fake = new Proxy({}, {
      get:function(t, p){ if(p === 'length') return keys().length; if(Object.prototype.hasOwnProperty.call(api, p)) return api[p]; if(typeof p === 'string'){ var v = S.getItem(P + p); return v === null ? undefined : v; } return undefined; },
      set:function(t, p, v){ api.setItem(p, v); return true; }, deleteProperty:function(t, p){ api.removeItem(p); return true; },
      has:function(t, p){ return Object.prototype.hasOwnProperty.call(api, p) || p === 'length' || S.getItem(P + p) !== null; },
      ownKeys:function(){ return keys(); },
      getOwnPropertyDescriptor:function(t, p){ var v = S.getItem(P + p); return v === null ? undefined : { value:v, enumerable:true, configurable:true, writable:true }; } });
    var ok = false;
    try{ Object.defineProperty(window, 'localStorage', { configurable:true, get:function(){ return fake; } }); ok = (window.localStorage === fake); }catch(e){ ok = false; }
    if(!ok){
      try{ window.sessionStorage.removeItem('dj_sandbox'); }catch(e){}
      alert('This browser won’t open a separate test copy. To see the app as a new person, open it in a Private window instead. Your real data is untouched.');
      try{ location.replace(location.href.replace(/([?&])dj_sandbox=1&?/, '$1').replace(/[?&]$/, '')); }catch(e){}
      return;
    }
    try{ var idb = window.indexedDB, o = idb.open.bind(idb), d = idb.deleteDatabase.bind(idb);
      idb.open = function(n, v){ return v === undefined ? o('sbx_' + n) : o('sbx_' + n, v); }; idb.deleteDatabase = function(n){ return d('sbx_' + n); }; }catch(e){}
    window.__djSandbox = true;
    function leave(){ try{ api.clear(); window.sessionStorage.removeItem('dj_sandbox'); }catch(e){} location.href = location.href.replace(/([?&])dj_sandbox=1&?/, '$1').replace(/[?&]$/, ''); }
    window.djSandboxLeave = leave;
    /* v64 (10 Oct 2026, the test-script builders): the purple bar sat across the bottom 64px of every app and covered
       Save/Cancel rows, bottom tabs, "Start it", toasts — and it printed. It is now a small "🧪 Test copy" pill that
       looks for a free spot (top band first, then the bottom band, then the sides), never on a button, a word, a box
       or anything floating, and moves when the screen changes. Tap it for the words and Leave. Never printed. */
    var SBX_OBST = 'a[href],button,input,select,textarea,label,summary,[onclick],[role="button"],[role="tab"],[role="link"],[role="checkbox"],[contenteditable="true"]';
    function sbxCSS(){ if(document.getElementById('djSbxCSS') || !document.head) return; var st = document.createElement('style'); st.id = 'djSbxCSS';
      st.textContent = '@media print{#djSbx,#djSbxPop{display:none !important}}#djSbx{position:fixed;z-index:2147483001;display:flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:999px;border:0;background:#5B3FA0;color:#fff;font:800 14px/1 -apple-system,system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.28);cursor:pointer;white-space:nowrap;box-sizing:border-box;transition:opacity .2s}#djSbx.djSbxTight{visibility:hidden;pointer-events:none}#djSbx.djSbxMini{width:44px;padding:0;justify-content:center}#djSbx.djSbxMini span+span{display:none}#djSbxPop{position:fixed;z-index:2147483002;left:8px;right:8px;max-width:360px;margin:0 auto;background:#fff;color:#1F2622;border:2px solid #5B3FA0;border-radius:16px;padding:12px 14px;font:15px/1.4 -apple-system,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3);box-sizing:border-box}#djSbxPop b{color:#5B3FA0}#djSbxPop .djSbxRow{display:flex;gap:8px;margin-top:10px}#djSbxPop button{flex:1;font:inherit;font-weight:800;min-height:44px;border-radius:12px;cursor:pointer}';
      document.head.appendChild(st); }
    /* 15 Nov 2026 — found by the Store Manager chat driving Business Manager, traced here.
       safeTop() used to probe the DOM on EVERY place(): append a hidden div to body, read its
       height, remove it. place() runs several times a second, and the pill's own
       MutationObserver in bar() watches body's children, so each probe triggered the next
       place() — a loop that produced about 21 body mutations a second for as long as a test
       copy was open. Every other house routine that waits 250-300 ms for the page to settle is
       a clearTimeout debounce — dock(), yieldDock(), liftTip(), floatPad(), floors(),
       inputFloor(), buttonInk(), backupHome() — so inside a test copy NONE of them ever ran:
       measured 161 such timers cleared and 0 fired over a quiet 5 seconds, against 34 fired
       and 2 cleared outside a test copy. What the testers saw was the round ? sitting over the
       right half of the bottom tab bar, because the dock never got to lift it.
       The inset only changes when the window does, so it is measured once and kept; the resize
       handler in bar() throws the cached value away. Do not put a DOM write back in here. */
    var SAFE_TOP = null;
    function safeTop(){
      if(SAFE_TOP !== null) return SAFE_TOP;
      if(!document.body) return 0;   /* never cache a 0 measured before there is a body to measure in */
      try{ var p = document.createElement('div'); p.style.cssText = 'position:fixed;top:0;left:0;width:1px;visibility:hidden;padding-top:env(safe-area-inset-top)'; document.body.appendChild(p); SAFE_TOP = p.offsetHeight; p.remove(); }
      catch(e){ SAFE_TOP = 0; }
      return SAFE_TOP;
    }
    function obstacles(pill){
      /* everything the pill must not sit on, each with a kind: tap (a control), box (something floating), head (a title),
         txt (words), media (a picture). Only what is really on top counts — the page under an open sheet or the tour is not in the way. */
      var out = [], W = window.innerWidth, H = window.innerHeight, all = document.documentElement.getElementsByTagName('*'), pop = document.getElementById('djSbxPop');
      var vis0 = pill ? pill.style.visibility : ''; if(pill) pill.style.visibility = 'hidden';
      try{
      for(var i = 0; i < all.length; i++){
        var el = all[i], tn = el.tagName;
        if(tn === 'HTML' || tn === 'BODY' || tn === 'HEAD' || tn === 'SCRIPT' || tn === 'STYLE' || tn === 'LINK' || tn === 'META' || tn === 'TITLE' || tn === 'NOSCRIPT' || tn === 'BR' || tn === 'OPTION') continue;
        if(el === pill || (pill && pill.contains(el)) || el === pop || (pop && pop.contains(el))) continue;
        var r = el.getBoundingClientRect(); if(r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= H || r.right <= 0 || r.left >= W) continue;
        var kind = '';
        try{ if(el.matches(SBX_OBST)) kind = 'tap'; }catch(e){}
        if(!kind && (tn === 'IMG' || tn === 'SVG' || tn === 'svg' || tn === 'CANVAS' || tn === 'VIDEO' || tn === 'IFRAME')) kind = 'media';
        if(!kind){ for(var c = el.firstChild; c; c = c.nextSibling){ if(c.nodeType === 3 && /\S/.test(c.nodeValue)){ kind = /^H[1-3]$/.test(tn) || (el.closest && el.closest('header,h1,h2,h3,[role="banner"]')) ? 'head' : 'txt'; break; } } }
        var cs = null;
        if(!kind){ cs = getComputedStyle(el); if(cs.position === 'fixed' || cs.position === 'sticky') kind = 'box'; }
        if(!kind) continue;
        cs = cs || getComputedStyle(el);
        if(cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
        if(kind === 'box' && cs.pointerEvents === 'none' && !/\S/.test(el.textContent || '')) continue;   /* a painted background (OCC's #djBg) is not in the way */
        if(r.width * r.height > W * H * 0.5) continue;   /* a full-screen card or shade: its own buttons and words count, not the whole sheet */
        if(kind === 'box' && cs.position === 'sticky'){ var top0 = parseFloat(cs.top); if(isNaN(top0)) kind = ''; }   /* sticky with no top is just in the flow */
        if(!kind) continue;
        /* covered by something else (an open sheet, the tour)? then it cannot be tapped or read, and is not in the way */
        var cx = Math.min(W - 1, Math.max(0, (r.left + r.right) / 2)), cy = Math.min(H - 1, Math.max(0, (r.top + r.bottom) / 2)), top = null;
        try{ top = document.elementFromPoint(cx, cy); }catch(e){}
        if(top && top !== el && !el.contains(top) && !top.contains(el)) continue;
        out.push({ r:r, k:kind });
      }
      }catch(e){}
      if(pill) pill.style.visibility = vis0;
      return out;
    }
    /* tier 0: nothing at all under it · tier 1: plain words may sit under it (never a control, a title, a picture or a floating thing) */
    var TIER_KINDS = [ {tap:1, box:1, head:1, txt:1, media:1}, {tap:1, box:1, head:1, media:1} ];
    function freeAt(x, y, w, h, obs, tier){ var a = x - 4, b = y - 4, c = x + w + 4, d = y + h + 4, ks = TIER_KINDS[tier || 0];
      for(var i = 0; i < obs.length; i++){ var o = obs[i], r = o.r; if(!ks[o.k]) continue; if(!(c <= r.left || r.right <= a || d <= r.top || r.bottom <= b)) return false; } return true; }
    var placing = false, lastPos = null;
    var fullW = 0;
    function place(){
      var b = document.getElementById('djSbx'); if(!b || placing) return; placing = true;
      try{
        if(!fullW){ b.classList.remove('djSbxMini'); fullW = b.offsetWidth || 120; }
        var W = window.innerWidth, H = window.innerHeight, h = b.offsetHeight || 44, st = safeTop(), obs = obstacles(b);
        var wNow = b.classList.contains('djSbxMini') ? 44 : fullW;
        if(lastPos && lastPos.W === W && lastPos.H === H && lastPos.tier === 0 && !lastPos.mini && freeAt(lastPos.x, lastPos.y, wNow, h, obs, 0)){ b.classList.remove('djSbxTight'); placing = false; return; }
        function search(w, tier){
          var xs = [W - w - 8, 8, Math.round((W - w) / 2)], x;
          for(x = W - w - 8 - 24; x > 8; x -= 24) xs.push(x);
          var spots = [], y;
          for(y = st + 4; y <= Math.max(st + 4, H * 0.28); y += 6) xs.forEach(function(x){ spots.push([x, y]); });
          for(y = H - h - 8; y >= H * 0.6; y -= 6) xs.forEach(function(x){ spots.push([x, y]); });
          for(y = Math.round(H * 0.28); y < H * 0.6; y += 8) [xs[0], xs[1]].forEach(function(x){ spots.push([x, y]); });
          if(lastPos && lastPos.W === W && lastPos.H === H && lastPos.w === w && freeAt(lastPos.x, lastPos.y, w, h, obs, tier)) return [lastPos.x, lastPos.y, tier];   /* stay put when the spot is still good enough */
          for(var i = 0; i < spots.length; i++){ if(freeAt(spots[i][0], spots[i][1], w, h, obs, tier)) return [spots[i][0], spots[i][1], tier]; }
          return null;
        }
        /* full "🧪 Test copy" first; then just the 🧪 (44px); and when even that has nowhere to go, it steps out of
           sight until the screen changes — it never sits on a control or a title. Leave is in the ? sheet too. */
        /* 11 Oct: a clear spot for the small 🧪 beats the full pill sitting on words; words only as a last resort */
        var w = fullW, pick = search(w, 0), mini = false;
        if(!pick){ w = 44; pick = search(w, 0); mini = !!pick; }
        if(!pick){ w = 44; pick = search(w, 1); mini = !!pick; }
        b.classList.toggle('djSbxMini', mini);
        b.classList.toggle('djSbxTight', !pick);
        if(!pick) pick = [W - fullW - 8, st + 4, 9];
        b.style.left = pick[0] + 'px'; b.style.top = pick[1] + 'px'; b.style.right = 'auto'; b.style.bottom = 'auto';
        lastPos = { x:pick[0], y:pick[1], W:W, H:H, w:w, tier:pick[2], mini:mini };
      }catch(e){}
      placing = false;
    }
    function pop(){
      var old = document.getElementById('djSbxPop'); if(old){ old.remove(); return; }
      var b = document.getElementById('djSbx'); if(!b) return; var r = b.getBoundingClientRect(), H = window.innerHeight;
      var p = document.createElement('div'); p.id = 'djSbxPop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Test copy');
      p.innerHTML = '<b>🧪 This is a test copy.</b><br>You are a brand-new user here. Nothing you do is kept, and your real information is safe.<div class="djSbxRow"><button type="button" data-a="leave" style="background:#5B3FA0;color:#fff;border:0">Leave the test copy</button><button type="button" data-a="close" style="background:#fff;color:#1F2622;border:1.5px solid #C9C1AE">Close</button></div>';
      if(r.top < H / 2) p.style.top = Math.round(r.bottom + 8) + 'px'; else p.style.bottom = Math.round(H - r.top + 8) + 'px';
      p.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('button[data-a]'); if(!t) return; if(t.getAttribute('data-a') === 'leave') leave(); else p.remove(); });
      document.body.appendChild(p);
      setTimeout(function(){ document.addEventListener('click', function off(e){ if(!p.contains(e.target) && e.target !== b){ p.remove(); document.removeEventListener('click', off, true); } }, true); }, 0);
    }
    /* a throttle, not a debounce: the house and the apps change the page many times a second, and a debounce never fired */
    var placeT = null; function placeSoon(ms){ if(placeT) return; placeT = setTimeout(function(){ placeT = null; place(); setTimeout(place, 400); }, ms == null ? 200 : ms); }
    function bar(){
      if(!document.body) return; sbxCSS();
      if(document.getElementById('djSbx')){ placeSoon(0); return; }
      var b = document.createElement('button'); b.type = 'button'; b.id = 'djSbx'; b.setAttribute('aria-label', 'Test copy — you are a brand-new user here. Tap for more, or to leave.');
      b.innerHTML = '<span aria-hidden="true">🧪</span><span>Test copy</span>';
      b.style.top = '-200px'; b.style.left = '8px';
      b.onclick = pop;
      document.body.appendChild(b); place();
      window.addEventListener('resize', function(){ SAFE_TOP = null; lastPos = null; placeSoon(150); });
      window.addEventListener('scroll', function(){ placeSoon(200); }, true);
      document.addEventListener('transitionend', function(e){ if(e.target && e.target.id !== 'djSbx') placeSoon(60); }, true);   /* a sheet that slides in changes no attribute when it arrives */
      document.addEventListener('animationend', function(){ placeSoon(60); }, true);
      try{ new MutationObserver(function(recs){ for(var i = 0; i < recs.length; i++){ var t = recs[i].target; if(t && t.id !== 'djSbx' && t.id !== 'djSbxPop' && !(t.closest && t.closest('#djSbx,#djSbxPop'))){ placeSoon(); return; } } })
        .observe(document.documentElement, { childList:true, subtree:true, attributes:true, attributeFilter:['class','style','hidden','open'] }); }catch(e){}
      setInterval(function(){ if(!document.hidden) place(); }, 2000);
    }
    window.djSandboxPlace = function(){ lastPos = null; place(); };
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar); else bar();
    setTimeout(bar, 1500);
  })();

  /* v62: a Start fresh that erased an app's file store finishes here, before the app opens it again */
  (function(){ try{ var w = JSON.parse(localStorage.getItem('dj_idb_wipe') || 'null'); if(!Array.isArray(w) || !w.length) return; var left = w.length;
    w.forEach(function(n){ var r = indexedDB.deleteDatabase(String(n)); r.onsuccess = function(){ if(--left <= 0){ try{ localStorage.removeItem('dj_idb_wipe'); }catch(e){} } }; }); }catch(e){} })();

  /* v62 (found #51): a tour that was closed half way put the app on Level 3 for good. Put the level back. */
  (function(){ try{ for(var i = localStorage.length - 1; i >= 0; i--){ var k = localStorage.key(i); if(!k || k.indexOf('dj_tour_lvl_') !== 0) continue;
      var o = JSON.parse(localStorage.getItem(k) || 'null'); if(!o || o.path !== location.pathname) continue;
      Object.keys(o.keys || {}).forEach(function(x){ if(o.keys[x] === null) localStorage.removeItem(x); else localStorage.setItem(x, o.keys[x]); });
      localStorage.removeItem(k); } }catch(e){} })();

  /* ── 1 · the real local day ──────────────────────────────────────────────
     toISOString() converts to UTC. At 7pm in Illinois that is already tomorrow,
     so "today" landed on the wrong date and daily streaks broke overnight. */
  window.djYMD = function(d){
    d = d || new Date();
    if(typeof d === 'string') d = new Date(d + (d.length === 10 ? 'T12:00:00' : ''));
    return d.getFullYear() + '-' +
           String(d.getMonth()+1).padStart(2,'0') + '-' +
           String(d.getDate()).padStart(2,'0');
  };

  /* ── 2 · saving must never fail silently ─────────────────────────────────
     Every app writes with localStorage.setItem. If the phone refuses, the old
     code threw, the save function stopped halfway, and nobody was told. */
  try{
    var proto = window.Storage && Storage.prototype;
    if(proto && !proto.__djGuarded){
      var realSet = proto.setItem;
      /* v62 (7 Oct deep check): Our Table, Every Day, Who's Coming and My Circle keep their data under dj_ names,
         so skipping every dj_ key meant they never said "Saved ✓". Skip only the house's own bookkeeping. */
      var HOUSE_KEY = /^dj_(textsize|hello_|tour_|seen_|a2hs_|tipseen_|lastopen|menu_seen_|voice|ai_choice|circle_include|sandbox|level_|glass_|tester_code|idb_wipe|name$|.*_seen$|.*_tip|.*_intro)/;
      proto.setItem = function(k, v){
        if(window.__djErasing && window.__djErasing[String(k)]) return undefined;   /* v64: an app saving on its way out must not put back what Start fresh just erased */
        try{ var r = realSet.call(this, k, v); if(!HOUSE_KEY.test(String(k)) && String(k).indexOf('sbx:dj_tour') !== 0) savedPulse(); return r; }
        catch(err){ djSaveFailed(err); return undefined; }
      };
      proto.__djGuarded = true;
    }
  }catch(e){}

  var toldOnce = false;
  function djSaveFailed(err){
    if(toldOnce) return; toldOnce = true; setTimeout(function(){ toldOnce = false; }, 60000);   /* if saving keeps failing, tell them again a minute later rather than once per page load */
    var full = err && (err.name === 'QuotaExceededError' ||
               err.code === 22 || err.code === 1014);
    djBanner(
      full ? 'This phone is out of room, so that did not save.'
           : 'This phone would not let the app save that.',
      full ? 'Free up some space in Settings › General › iPhone Storage, then tap Try again. Nothing you can see on screen has been lost yet — but do not close the app until it saves.'
           : 'This usually means private browsing, or Settings › Safari › Block All Cookies is switched on. Turn that off and tap Try again.',
      [['Try again', function(){ location.reload(); }]]
    );
  }

  /* ── 3 · nothing white-screens without a way out ─────────────────────────
     A single bad record used to leave a blank page and no route back. */
  var netShown = false;
  function net(msg){
    if(netShown) return; netShown = true;
    djBanner('Something went wrong on this screen.',
      'Your saved work is untouched. Reloading fixes almost everything.' +
      (msg ? '\n\n(' + String(msg).slice(0,120) + ')' : ''),
      [['Reload', function(){ location.reload(); }]]);
  }
  /* v44 (22 Sep 2026): a service worker that fails to update is a leftover from a page that moved
     (the old store under Apps (installable site)/store/, archived 12 Sep) — not this app's fault.
     Jerry could not get rid of the bar it raised. Never show it for that; throw the leftover away. */
  function swNoise(m){ return /ServiceWorker|service worker/i.test(String(m || '')); }
  window.addEventListener('error', function(e){
    if(e && e.target && e.target !== window && e.target.tagName) return; /* a missing image is not a crash */
    if(swNoise(e && e.message)) return;
    /* Chrome's “ResizeObserver loop…” is a harmless layout notice, and “Script error.” with no detail comes from another site's script — neither is this app breaking */
    if(/ResizeObserver loop|^Script error\.?$/i.test(String(e && e.message || ''))) return;
    net(e && e.message);
  });
  window.addEventListener('unhandledrejection', function(e){
    var m = e && e.reason && e.reason.message;
    if(swNoise(m)){ try{ e.preventDefault(); }catch(_){} return; }
    net(m);
  });
  function tidyWorkers(){
    try{ if(!navigator.serviceWorker || !navigator.serviceWorker.getRegistrations) return;
      navigator.serviceWorker.getRegistrations().then(function(rs){ rs.forEach(function(r){
        try{ fetch(r.scope, {method:'HEAD', cache:'no-store'}).then(function(x){ if(x.status === 404) r.unregister(); }, function(){}); }catch(e){}
      }); }, function(){}); }catch(e){}
  }
  setTimeout(tidyWorkers, 4000);

  /* one calm bar, never an alert() the person cannot read at their own pace */
  function djBanner(title, body, buttons){
    if(!document.body){ document.addEventListener('DOMContentLoaded', function(){ djBanner(title, body, buttons); }); return; }
    var old = document.getElementById('djBanner'); if(old) old.remove();
    var w = document.createElement('div');
    w.id = 'djBanner';
    w.setAttribute('role','alert');
    w.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;'
      + 'background:#7A2E1E;color:#fff;padding:16px 16px calc(16px + env(safe-area-inset-bottom));'
      + 'font:15px/1.45 -apple-system,system-ui,sans-serif;box-shadow:0 -6px 26px rgba(0,0,0,.35)';
    var h = document.createElement('div');
    h.style.cssText = 'font-weight:800;font-size:16px;margin-bottom:4px'; h.textContent = title;
    var p = document.createElement('div');
    p.style.cssText = 'opacity:.94;white-space:pre-wrap'; p.textContent = body;
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;margin-top:12px;flex-wrap:wrap';
    (buttons||[]).forEach(function(b){
      var el = document.createElement('button');
      el.textContent = b[0];
      el.style.cssText = 'font:inherit;font-weight:800;min-height:44px;padding:10px 16px;border:none;'
        + 'border-radius:12px;background:#fff;color:#7A2E1E;cursor:pointer';
      el.onclick = b[1]; row.appendChild(el);
    });
    var x = document.createElement('button');
    x.textContent = 'Dismiss';
    x.setAttribute('aria-label','Dismiss this message');
    x.style.cssText = 'font:inherit;font-weight:700;min-height:44px;padding:10px 16px;border:1px solid rgba(255,255,255,.55);'
      + 'border-radius:12px;background:transparent;color:#fff;cursor:pointer';
    x.onclick = function(){ w.remove(); };
    row.appendChild(x);
    w.appendChild(h); w.appendChild(p); w.appendChild(row);
    document.body.appendChild(w);
  }
  window.djBanner = djBanner;

  /* ── 4 · talking into a box: the keyboard on a phone, a button on a computer ──
     TAKEN OUT 24 Nov 2026 AND PUT BACK THE SAME DAY, for computers only. Both halves are
     Jerry's and both are here so nobody has to guess which way round it went.

     OUT: he tested Business Manager on his iPhone on 23 Nov. The house's floating microphone
     heard him the first round or two on a page and then started and heard nothing — worked
     twice, not a third time — while the microphone on his keyboard worked every time. Asked
     whether to change one app or all of them he chose "Yes, every app": "it should've worked
     the same way throughout the whole app… stick to using the phone mic button itself."

     BACK: the next day, using Family Money on his desktop — "now I'm using the app on my
     desktop and I don't have a microphone button anywhere… can you distinguish between the app
     running on a desktop and the phone?" Offered a 🎤 beside the box on computers only, or one
     corner button everywhere, he chose COMPUTERS ONLY. A desktop keyboard has no 🎤, which is
     the cost this file recorded when the button was removed.

     SO: a phone uses its keyboard's 🎤 and sees nothing of ours. A computer gets the button
     back, beside whichever box you click into.

     HOW A COMPUTER IS TOLD APART, and why not the user agent: hover and a fine pointer. A
     tablet with a keyboard case still counts as a phone by that test, which is right — it has
     a keyboard 🎤 and no mouse to click a small round button with. A user-agent string would
     have put the iPad on the wrong side.

     WHAT IS DELIBERATELY UNCHANGED, against the suggestion that came with the ask: continuous
     stays ON, a session the browser closes is still started again, and four seconds of silence
     still ends it. The suggestion was one phrase per tap. That is exactly the 20 November
     complaint — Jerry, on his Mac in Chrome: "I hit the microphone, and the microphone would
     shut off after every word" — and it was fixed by turning continuous on. The 23 November
     failure was the PHONE, and the phone does not use this any more. Putting one-phrase-per-tap
     back on the only device that ever complained about it would undo the right fix with the
     wrong one. */
  function djComputer(){
    try{ return !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches); }catch(e){ return false; }
  }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, micBtn = null, curBox = null, recStop = 0, recHush = null;

  function eligible(el){
    if(!el || el.dataset.djMic === 'off' || el.hasAttribute('data-nomic')) return false;   /* v63: an app with its own 🎤 marks the box data-nomic */
    var t = (el.tagName||'').toLowerCase();
    if(t === 'textarea') return true;
    if(t !== 'input') return false;
    var ty = (el.type||'text').toLowerCase();
    if(['text','search','tel','url','email'].indexOf(ty) < 0) return false;
    if(el.readOnly || el.disabled) return false;
    /* Leave alone any box that already has its own microphone — Rafiki, Feedback
       Studio and In My Own Words built their own and theirs are better placed.
       Stop at <body>: once our own button is on the page its emoji is inside body's
       text, which would make every box after the first one look already-served. */
    /* 24 Nov: this guard reads a 🎤 near the box as "this app has its own". The house's OWN
       sheets have one in their furniture — "🎤 Tell it" is the heading, and the line under it
       now says where the microphone is — so the Tell it box failed its own eligibility and the
       sheet promised a button that never appeared. Measured on a computer before shipping. The
       guard is about an APP's microphone, so the house's own sheets are exempt from it. */
    if(!(el.closest && el.closest('#djAISheet, #djDockSheet'))){
      var p = el.parentElement;
      for(var i=0; i<3 && p && p !== document.body && p !== document.documentElement; i++, p = p.parentElement){
        var t = p.textContent || '';
        if(micBtn && p.contains(micBtn)) t = t.split('\u{1F3A4}').join('');
        if(t.indexOf('\u{1F3A4}') >= 0) return false;
      }
    }
    return true;
  }

  function place(box){
    if(!micBtn){
      micBtn = document.createElement('button');
      micBtn.type = 'button';
      micBtn.id = 'djMic';
      micBtn.textContent = '\u{1F3A4}';
      micBtn.setAttribute('aria-label','Say it instead of typing');
      micBtn.title = 'Say it instead of typing';
      /* every app has its own button styling — min-height:44px, padding, box-sizing —
         so this one states its shape outright or it comes out the wrong size */
      micBtn.style.cssText = 'position:absolute !important;z-index:2147482000;'
        + 'box-sizing:border-box !important;width:40px !important;height:40px !important;'
        + 'min-width:40px !important;min-height:40px !important;max-width:40px !important;'
        + 'max-height:40px !important;padding:0 !important;margin:0 !important;'
        + 'border-radius:50% !important;border:1px solid rgba(128,128,128,.4);background:#fff;'
        + 'color:#1F2622;font-size:19px;line-height:1;cursor:pointer;'
        + 'box-shadow:0 2px 8px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center';
      micBtn.addEventListener('mousedown', function(e){ e.preventDefault(); });
      micBtn.addEventListener('click', function(e){ e.preventDefault(); talk(); });
      document.body.appendChild(micBtn);
    }
    var r = box.getBoundingClientRect();
    /* scrolled out of sight — inside a sheet or off the page — so show nothing */
    if(r.bottom < 4 || r.top > window.innerHeight - 4 || r.width < 60){ hide(); return; }
    micBtn.hidden = false; micBtn.style.setProperty('display','flex','important');
    /* measure what the browser actually made, rather than trusting the numbers above */
    var m = micBtn.getBoundingClientRect();
    var w = m.width  || 40, h = m.height || 40;
    micBtn.style.top  = (window.scrollY + r.top + (r.height - h)/2) + 'px';
    micBtn.style.left = (window.scrollX + r.right - w - 6) + 'px';
    /* a short box would be swallowed by the button — sit just outside it instead */
    if(r.width < w + 90) micBtn.style.left = (window.scrollX + r.right + 6) + 'px';
  }
  function hide(){ if(micBtn){ micBtn.hidden = true; micBtn.style.setProperty('display','none','important'); } }

  /* 20 Nov. Jerry, testing on his Mac in Chrome: "I hit the microphone, and the microphone
     would shut off after every word." Chrome ends a recognition session at the first pause
     unless continuous is on — and it was on only for a <textarea>, so every one-line box
     stopped after a word. It is on for every box now. Two things come with that: a session
     Chrome ends on its own is started again, so a long sentence survives it, and four seconds
     of silence is what finishes the dictation, since nothing else would. */
  function talk(){
    var box = curBox; if(!box) return;
    if(rec){ recStop = 1; try{ rec.stop(); }catch(e){} return; }
    recStop = 0;
    var base = (box.value || '').trim();
    micBtn.textContent = '⏹';
    micBtn.style.background = '#D96C4F';
    micBtn.setAttribute('aria-label','Stop listening');
    function hush(){
      if(recHush) clearTimeout(recHush);
      recHush = setTimeout(function(){ recStop = 1; if(rec){ try{ rec.stop(); }catch(e){} } }, 4000);
    }
    function done(){
      if(recHush){ clearTimeout(recHush); recHush = null; }
      rec = null; recStop = 0;
      if(micBtn){ micBtn.textContent = '\u{1F3A4}'; micBtn.style.background = '#fff';
                  micBtn.setAttribute('aria-label','Say it instead of typing'); }
      box.dispatchEvent(new Event('change', {bubbles:true}));
    }
    function go(){
      rec = new SR();
      rec.lang = navigator.language || 'en-US';
      rec.interimResults = true;
      rec.continuous = true;
      rec.onresult = function(e){
        var t = '';
        for(var i=0; i<e.results.length; i++) t += e.results[i][0].transcript;
        box.value = (base ? base + ' ' : '') + t;
        box.dispatchEvent(new Event('input', {bubbles:true}));
        hush();
      };
      /* no-speech and aborted are how Chrome closes a quiet session; onend decides what next */
      rec.onerror = function(e){ var k = e && e.error; if(k !== 'no-speech' && k !== 'aborted') recStop = 1; };
      rec.onend = function(){
        if(recStop){ done(); return; }
        base = (box.value || '').trim();   /* a fresh session restarts e.results from empty */
        try{ go(); }catch(err){ done(); }
      };
      try{ rec.start(); }catch(e){ done(); }
    }
    hush(); go();
  }



  /* ── 5 · the floating helpers must not sit on the words ──────────────────
     The ? and the 💡 were each pinned to the right edge about 150px up from the
     bottom. On a 5.4" phone that is the middle of the screen, so both sat on top
     of whatever was written there — and in The Key they landed on exactly the same
     spot as each other, which hid one of them completely. They now share one dock
     in the bottom-right corner, stacked, and the dock lifts itself above whatever
     bottom bar the app has so it never covers a menu. */

  /* ── 6 · "Start fresh" must actually clear this app, and only this app ───────
     The first registry I shipped listed key names I had assumed rather than read.
     Against what the apps really write, 21 of 26 were wrong: The Key saves under
     'daraja_thekey_v1', so a person who had filled in their whole will-and-papers
     page was told "there is nothing saved in this app yet". These names were read
     out of each app's own source. Anything belonging to another app is protected
     even when a pattern would otherwise match it. */
  var OWNS = {
    nownext:      {k:['now_next_v1','now_next_profiles_v1','nn7_prefs','nn_code_v1','hz_prefs_v1',
                      'nn_dev','nn_fam_since','nn_family','nn_ph_reg','nn_week_v1'], p:['now_next_v1_','nn_']},
    ahead:        {k:['ahead_v1'], p:['ahead_'], idb:['ahead_papers']},   /* v62: the papers pocket (attached policies, statements) lives in IndexedDB */
    breakeven:    {k:['breakeven_v1'], p:['breakeven_']},
    compass:      {k:['daraja_compass_v1','compassTipSeen'], p:['compass_']},
    nextstep:     {k:['nextstep_board_v1'], p:['nextstep_','nsb_']},
    occ:          {k:['occ_counter_v1','occTipSeen'], p:['occ_']},
    drive:        {k:['occ_counter_v1','occTipSeen'], p:['drive_','church_drive_']},
    safety:       {k:['my_safety_plan_v1'], p:['safety_']},
    zuri:         {k:['zuri_ops_v1'], p:['zuri_']},
    academy:      {k:['daraja_academy_v1'], p:['academy_']},
    feedback:     {k:['feedback_studio_v1'], p:['fbs_']},
    storykeeper:  {k:['story_keeper_v1','story_ask_v1'], p:['story_'], idb:['story_voice']},   /* v63: Start fresh also erases the voice recordings */
    thekey:       {k:['daraja_thekey_v1','daraja_thekey_v2'], p:[]},   /* v62: v2 = the accounts, papers and people entries */
    churchkey:    {k:['daraja_churchkey_v1'], p:[]},
    drumbeat:     {k:['drumbeat_v1','drumbeat_groups_v1'], p:['drumbeat_']},
    flipkit:      {k:['flipkit_v1','flipkit_aa','flipkit_seen'], p:['flipkit_']},
    rafiki:       {k:['rafiki_v1','rafiki_aa'], p:['rafiki_']},
    pitwall:      {k:['pitwall_state_v1'], p:['pitwall_','f1_']},
    churchhq:     {k:['church_hq_v1'], p:['church_hq_']},
    steward:      {k:['steward_v1'], p:['steward_']},
    serve:        {k:['serveboard_v1'], p:['serveboard_','serve_']},
    clubhouse:    {k:['clubhouse_stars'], p:['clubhouse_']},
    gameday:      {k:[], p:['gameday_','church_gameday_']},
    /* 20 Nov: the merge that made Ahead of It out of three apps kept only the new key, so Start fresh
       erased aheadofit_v1 and left ahead_v1, steward_v1 and goodstanding_v1 on the phone — which the
       app then migrated straight back in on the next open, so the person's own list went and three old
       ones arrived. The papers pocket went the same way: ahead_papers was on the old entry and was
       dropped. The three old addresses are redirect pages carrying no house block (checked), so naming
       their keys here cannot reach a living app; their prefixes are deliberately NOT listed, because
       steward_ would be another app's if Church Steward ever came back. */
    aheadofit: {k:['aheadofit_v1','ahead_v1','steward_v1','goodstanding_v1'], p:['aheadofit_'], idb:['ahead_papers']},
    receipts:     {k:['receiptmaker_org_v1','receipts_v1'], p:['receiptmaker_','receipts_']},
    /* v64 (10 Oct): the newer apps keep their data under dj_ names, which the old erase skipped outright.
       Read out of each app's own source; each app ALSO declares window.DJ_OWNS, and that wins when present. */
    advent:       {k:['dj_advent_v1'], p:['dj_advent_']},
    everyday:     {k:['dj_everyday_v1','dj_everyday_seen'], p:['dj_everyday_']},
    whoscoming:   {k:['dj_whoscoming_v1','dj_whoscoming_seen'], p:['dj_whoscoming_']},
    ourtable:     {k:['dj_ourtable_v1','dj_ourtable_plan','dj_ourtable_seen'], p:['dj_ourtable_']},
    quickquote:   {k:['dj_quickquote_v1'], p:['dj_quickquote_']},
    businessmanager: {k:['bizmgr_v1'], p:['bizmgr_'], idb:['bizmgr_files']},
    circle:       {k:['dj_circle_v1'], p:[]},
    ff:           {k:['myscores.mgr.v1','myscores.picks','myscores.picks.v2','ff_push','sleeper.players.cache'], p:['myscores.']},
    keepsake:     {k:[], p:['keepsake_']}
  };
  /* v64: names several apps read and write together (your name, My Circle, the tester sign-in, One Thing's
     profiles, the house's own settings). Start fresh in one app never erases these — only My Circle's own
     Start fresh may clear My Circle. */
  var SHARED_KEYS = { dj_name:1, dj_who:1, dj_line:1, dj_family:1, dj_testers_v1:1, dj_founding:1, dj_tester_code:1, dj_circle_v1:1,
                      dj_textsize:1, dj_voice:1, dj_ai_choice:1, dj_circle_include:1, dj_lastopen:1, dj_sandbox:1, dj_idb_wipe:1, dj_weekly_seen:1,
                      now_next_profiles_v1:1, occ_counter_v1:1, occTipSeen:1, pwaTipSeen:1 };
  var SHARED_PAT = /^dj_(textsize|hello_|tour_|seen_|a2hs_|tipseen_|lastopen|menu_seen_|voice|ai_choice|circle_include|sandbox|level_|glass_|tester|idb_wipe|start_)/;
  /* an app's own declaration: window.DJ_OWNS = ['key', …]  or  { k:[…], p:[prefixes], idb:[databases] } */
  function declared(){
    var d = window.DJ_OWNS; if(!d) return null;
    if(Array.isArray(d)) return { k:d.map(String), p:[], idb:[] };
    if(typeof d === 'object') return { k:(d.k || d.keys || []).map(String), p:(d.p || d.prefixes || []).map(String), idb:(d.idb || []).map(String) };
    return null;
  }
  function ownsFor(me){
    var a = OWNS[me], d = declared();
    if(!a && !d) return null;
    var o = { k:[], p:[], idb:[] };
    [a, d].forEach(function(x){ if(!x) return; o.k = o.k.concat(x.k || []); o.p = o.p.concat(x.p || []); o.idb = o.idb.concat(x.idb || []); });
    return o;
  }

  /* 21 Nov: a copy of an app at <app>/beta/ is the SAME app, waiting its turn. Everything keyed on
     the slug — its saved work, its backup entry, its tour, its Home Screen record — has to agree, or
     a tester trying the next version would find an empty app called "beta". */
  function djBetaPath(){ try{ return /\/beta\/?$/.test(location.pathname.replace(/\/index\.html$/,'')); }catch(e){ return false; } }
  function slugOf(){
    var p = location.pathname.replace(/\/index\.html$/,'').split('/').filter(Boolean);
    if(p[p.length - 1] === 'beta') p.pop();
    var s = (window.DJ_START && window.DJ_START.slug) || (p.pop() || '');
    s = String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
    var alias = {churchkey:'churchkey', thekey:'thekey', churchserve:'serve', churchsteward:'steward',
                 churchhq:'churchhq', churchdrive:'drive', churchclubhouse:'clubhouse',
                 churchgameday:'gameday', ahead:'aheadofit', npreceipts:'receipts',
                 f1:'pitwall', feedbackstudio:'feedback', storykeeper:'storykeeper', bizmgr:'businessmanager'};
    return alias[s] || s;
  }

  function myKeys(){
    var me = slugOf(), mine = ownsFor(me);
    if(!mine) return null;                            /* unknown app — do not guess */
    var guard = {};
    Object.keys(OWNS).forEach(function(a){
      if(a === me) return;
      OWNS[a].k.forEach(function(x){ guard[x] = a; });
    });
    /* two apps genuinely share the shoebox count, so neither may erase it; the shared names are never erased
       by any app except the one that owns them by name (My Circle may clear dj_circle_v1) */
    var shared = {'now_next_v1':(me !== 'nownext') ? 1 : 0};
    var out = [];
    try{
      for(var i=0; i<localStorage.length; i++){
        var k = localStorage.key(i); if(!k) continue;
        var named = mine.k.indexOf(k) >= 0;
        if(shared[k]) continue;
        if((SHARED_KEYS[k] || SHARED_PAT.test(k)) && !(named && ((me === 'circle' && k === 'dj_circle_v1') || (me === 'nownext' && k === 'now_next_profiles_v1')))) continue;   /* 14 Oct: One Thing's own Start fresh clears its people too */
        if(/(_seen|TipSeen|_intro(_.*)?)$/.test(k) || /^daraja_intro_/.test(k)) continue;   /* v64: "I have seen the welcome" flags stay — erasing them made Every Day, Our Table and Who's Coming put their examples straight back */
        var owned = named;
        if(!owned) for(var j=0; j<mine.p.length; j++) if(mine.p[j] && k.indexOf(mine.p[j]) === 0){ owned = true; break; }
        if(!owned && k.indexOf('fs_coach_' + me) === 0) owned = true;
        /* 22 Nov: the house keeps two things per app that belong to that app and must go with it —
           the four setup answers and any reports kept here. Neither matches the app's own prefixes,
           so without this Start fresh left both behind and the app came back already set up. */
        if(!owned && (k === 'dj_profile_' + me || k === 'dj_setup_no_' + me || k.indexOf('dj_reports_' + me) === 0)) owned = true;
        if(!owned) continue;
        if(guard[k] && !named) continue;   /* another app's, by name */
        out.push(k);
      }
    }catch(e){}
    return out;
  }
  window.djOwnedKeys = myKeys;   /* for the checks: which saved names Start fresh would erase here */

  function startFresh(){
    var keys = myKeys();
    if(keys === null){ alert('This app is not set up to erase itself yet — tell Jerry.'); return; }
    var dbs = (ownsFor(slugOf()) || {}).idb || [];
    if(!keys.length && !dbs.length){ alert('There is nothing saved in this app yet — nothing to erase.'); return; }
    var appNm = ''; try{ appNm = (document.title || '').split(/ [·|—–-] /)[0].trim(); }catch(e){}
    if(!confirm('Erase your ' + (appNm || 'app') + ' information on this phone?' + (dbs.length ? '\n\nThis includes the files and recordings you added.' : '') +
                '\n\nYour other Daraja apps are not touched. This cannot be undone.')) return;   /* v63: plain words, not storage key names */
    if(!confirm('Last check — erase this app’s data?')) return;
    try{ window.__djErasing = {}; keys.forEach(function(k){ window.__djErasing[k] = 1; }); }catch(e){}   /* v64: Our Table, Every Day and Who's Coming save again as the page closes — that brought it all back */
    try{ keys.forEach(function(k){ localStorage.removeItem(k); }); }catch(e){}
    /* v62 (7 Oct deep check): Start fresh left Ahead of It's attached papers on the phone. The person chose to erase,
       so the app's own file store goes too. The page reloads once the phone says it is gone (or after 2 s). */
    try{ if(dbs.length) localStorage.setItem('dj_idb_wipe', JSON.stringify(dbs)); }catch(e){}   /* finished on the next open, before the app opens its store */
    var left = dbs.length, went = false;
    function away(){ if(went) return; went = true; location.replace(location.pathname); }
    if(!left){ away(); return; }
    dbs.forEach(function(n){ try{ var r = indexedDB.deleteDatabase(n); r.onsuccess = r.onerror = r.onblocked = function(){ if(--left <= 0) away(); }; }catch(e){ if(--left <= 0) away(); } });
    setTimeout(away, 2000);
  }

  /* The older erase layer sits at the end of the page, so it assigns AFTER this one
     and its guessed key names win. Claim the name again once the page is built. */
  window.djStartFresh = startFresh;
  function claimStartFresh(){
    window.djStartFresh = startFresh;
    setTimeout(function(){ window.djStartFresh = startFresh; }, 300);
    setTimeout(function(){ window.djStartFresh = startFresh; }, 1500);
  }


  /* ── 7 · the 425-things audit (10 Sep 2026, every page at 360×780) ────────
     257 pieces of text under 13px · 49 tap targets under 40px · 36 typing boxes
     whose only label is a placeholder that vanishes the moment you type · 10 boxes
     under 40px tall. Fixed here for every app at once. */
  function auditFixCSS(){
    if(document.getElementById('djAuditCSS') || !document.head) return;
    var st = document.createElement('style'); st.id = 'djAuditCSS';
    st.textContent =
      /* nothing a person reads may be under 13px — the earlier floor missed div, button, headings */
      'div,button,a,h1,h2,h3,h4,h5,h6,th,strong,b,em,i,time,summary,figcaption,dt,dd,legend,option,' +
      'blockquote,cite,q,code,pre,address,caption{font-size:max(13px,1em);}' +
      /* a box you type in is at least a fingertip tall */
      'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),' +
      'select,textarea{min-height:44px;}' +
      /* the label that stays: shown above a box once it has words in it, from its placeholder */
      '.dj-stay{display:block;font-size:12.5px;font-weight:700;letter-spacing:.04em;opacity:.75;margin:6px 0 2px;line-height:1.2;}' +
      /* store cards: the little links under the buttons were 21px tall */
      '.app > a,.app .row a{display:flex;align-items:center;justify-content:center;min-height:44px;padding:8px 10px;}';
    document.head.appendChild(st);
  }

  /* placeholder-only boxes get (a) a spoken name and (b) a label that appears above
     them the moment there are words inside, so what the box is for never disappears */
  function stayLabels(){
    var boxes = document.querySelectorAll('input[placeholder],textarea[placeholder]');
    for(var i=0;i<boxes.length;i++){
      var b = boxes[i];
      if(b.__djStay) continue;
      if(/^(hidden|button|submit|checkbox|radio)$/.test(b.type||'')) continue;
      var id = b.id;
      var has = (id && document.querySelector('label[for="'+id.replace(/"/g,'')+'"]')) || b.closest('label') || b.getAttribute('aria-label') || b.getAttribute('aria-labelledby');
      if(has) continue;
      var words = (b.placeholder||'').replace(/^e\.g\.\s*/i,'').replace(/…|\.\.\.$/,'').trim();
      if(!words) continue;
      b.setAttribute('aria-label', words);
      b.__djStay = true;
      (function(box, text){
        var lab = null;
        function sync(){
          var on = !!box.value;
          if(on && !lab){
            var par = box.parentNode, pd = '';
            try{ pd = getComputedStyle(par).display; }catch(e){}
            if(pd === 'flex' || pd === 'grid' || pd === 'inline-flex' || pd === 'inline-grid') return;   /* inserting here would shove the row's other cells sideways */
            lab = document.createElement('span'); lab.className='dj-stay'; lab.textContent = text;
            par.insertBefore(lab, box);
          } else if(!on && lab){ lab.remove(); lab = null; }
        }
        box.addEventListener('input', sync); box.addEventListener('change', sync); sync();
      })(b, words.length > 48 ? words.slice(0,45) + '…' : words);
    }
  }

  /* buttons that are only an emoji get a name a screen reader can say */
  var NAMES = {wkBtn:'Week view', sermonNotesBtn:'Sermon notes', fab:'Add', qsBtn:'Quick setup'};
  function nameButtons(){
    var els = document.querySelectorAll('button,a,[role="button"]');
    for(var i=0;i<els.length;i++){
      var e = els[i];
      if(e.getAttribute('aria-label') || e.getAttribute('title')) continue;
      var t = (e.textContent||'').trim();
      if(!t || /[A-Za-z0-9]/.test(t)) continue;               /* has real words already */
      var guess = NAMES[e.id] || (e.className && typeof e.className==='string' && NAMES[e.className.split(' ')[0]]) || null;
      if(guess) e.setAttribute('aria-label', guess);
    }
  }

  /* Ahead of It family: the round ＋ sat on top of the Quick setup button */
  function fabLift(){
    var fab = document.querySelector('button.fab'); if(!fab) return;
    var f = fab.getBoundingClientRect(), top = null;
    /* anything else parked in the bottom corner: the app's own quick-start, our dock */
    [document.getElementById('qsBtn'), document.getElementById('djDock')].forEach(function(o){
      if(!o) return; var q = o.getBoundingClientRect(); if(!q.width) return;
      if(f.right<=q.left||q.right<=f.left||f.bottom<=q.top||q.bottom<=f.top) return;
      if(top===null || q.top<top) top = q.top;
    });
    if(top===null) return;
    var lift = (window.innerHeight - top) + 10;
    fab.style.setProperty('bottom', 'calc(' + Math.round(lift) + 'px + env(safe-area-inset-bottom))', 'important');
  }


  /* ── 8 · the floors that actually hold ───────────────────────────────────
     v14 set font-size:max(13px,1em) on div/button/etc. It measured almost no
     change: an app's own ".lbl{font-size:12px}" is a class selector and outranks
     an element selector, so the app won every time. Reading the computed size and
     writing an inline value is the only thing that beats every stylesheet. Same
     for tap targets: buttons and links the app styled at 21px tall. */
  function floors(){
    var MIN_FONT = 13, MIN_TAP = 44, n = 0;
    var all = document.body ? document.body.getElementsByTagName('*') : [];
    for(var i=0; i<all.length; i++){
      var el = all[i];
      if(el.__djFloored) continue;
      var tag = el.tagName;
      if(tag==='SCRIPT'||tag==='STYLE'||tag==='SVG'||tag==='PATH') continue;
      var cs = getComputedStyle(el);
      if(cs.display==='none') continue;
      /* text: only elements that carry their own words */
      var own = false;
      for(var c = el.firstChild; c; c = c.nextSibling){ if(c.nodeType===3 && c.textContent.trim().length>1){ own = true; break; } }
      if(own){
        var fs = parseFloat(cs.fontSize);
        if(fs && fs < MIN_FONT){
          el.style.setProperty('font-size', MIN_FONT+'px', 'important');
          var lh = parseFloat(cs.lineHeight);
          if(lh && lh < MIN_FONT*1.2) el.style.setProperty('line-height', '1.25', 'important');
          n++;
        }
      }
      /* taps: real controls that were styled too small to hit */
      var isCtl = tag==='BUTTON' || tag==='SELECT' || el.getAttribute('role')==='button' ||
                  (tag==='A' && el.getAttribute('href') && cs.display!=='inline');
      if(isCtl){
        var r = el.getBoundingClientRect();
        if(r.height>0 && r.height < 40){
          el.style.setProperty('min-height', MIN_TAP+'px', 'important');
          if(cs.display==='inline-block' || cs.display==='block') { el.style.setProperty('display','inline-flex','important'); el.style.setProperty('align-items','center','important'); }
          n++;
        }
        /* a 23px-wide arrow button is as hard to hit as a 23px-tall one */
        if(tag==='BUTTON' && r.width>0 && r.width < 32){
          el.style.setProperty('min-width', MIN_TAP+'px', 'important');
          el.style.setProperty('justify-content', 'center', 'important');
          n++;
        }
      }
      /* the browser's 13px checkbox is the smallest thing on any screen */
      if(tag==='INPUT' && (el.type==='checkbox' || el.type==='radio')){
        var rc = el.getBoundingClientRect();
        if(rc.width>0 && rc.width < 22){ el.style.setProperty('width','22px','important'); el.style.setProperty('height','22px','important'); n++; }
      }
      /* a box that was empty at first (a version line filled in later) is measured again when its words arrive */
      if(own || isCtl) el.__djFloored = true;
    }
    return n;
  }
  /* the dock and the app's own bars keep moving for a few seconds after load, so the + button is re-checked on the same schedule */
  function floorsSoon(){ [0, 700, 2200, 4500, 7000].forEach(function(ms){ setTimeout(function(){ try{ floors(); }catch(e){} try{ contrastFloor(); }catch(e){} try{ buttonInk(); }catch(e){} try{ backupHome(); }catch(e){} try{ inputFloor(); }catch(e){} try{ nameButtons(); }catch(e){} try{ fabLift(); }catch(e){} }, ms); }); }

  function auditFixes(){
    try{ auditFixCSS(); }catch(e){}
    try{ stayLabels(); }catch(e){}
    try{ nameButtons(); }catch(e){}
    try{ fabLift(); }catch(e){}
  }

  function occupied(){
    /* How far up the bottom edge is already spoken for — by a bottom bar across the
       screen, OR by another floating button already parked in the bottom-right.
       Without the second test the dock lands straight on top of an app's own round
       button, which is exactly what happened to My Productive Partner's calendar. */
    var bar = 0, right = 0;
    var all = document.body ? document.body.getElementsByTagName('*') : [];
    var VH = window.innerHeight, VW = window.innerWidth;
    for(var i=0; i<all.length; i++){
      var el = all[i];
      if(el.id === 'djDock' || (dockEl && dockEl.contains(el)) || el.id === 'djSbx' || el.id === 'djSbxPop') continue;   /* v64: the test-copy pill finds its own free spot */
      var cs = getComputedStyle(el);
      if(cs.position !== 'fixed' && cs.position !== 'sticky') continue;
      if(cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      var r = el.getBoundingClientRect();
      if(r.height < 20 || r.width < 20) continue;
      if(r.height > VH * 0.5) continue;                 /* a full-screen overlay is not a bar */
      if(r.bottom < VH * 0.45) continue;                /* only the lower half matters */
      if(el.id === 'pwaTip' || el.id === 'djA2HS') continue;   /* the install tip lifts itself above us — counting it would chase in circles; v62: the Home Screen card hides the dock instead */
      if(r.width > VW * 0.5 && r.bottom > VH * 0.6){
        bar = Math.max(bar, VH - r.top);                /* a bar spanning the screen — at the bottom, or just above the nav (Ahead of It's coach bar, 22 Sep) */
      } else if(VW - r.right < 92){
        right = Math.max(right, VH - r.top);            /* something already in our corner */
      }
    }
    return Math.max(bar, right);
  }

  var dockEl = null;
  /* v55: when an app's own box is open (a note sheet, an edit sheet…), the corner dock steps behind it —
     Jerry saw the ? sitting on One Thing's "anything to remember for next time?" box. */
  function yieldDock(){
    if(typeof dockEl === 'undefined' || !dockEl) return;
    var open = false, H = innerHeight, list = document.querySelectorAll('[role="dialog"], .sheet, .modal, [id$="Sheet"], [id$="sheet"], [id$="Modal"]');
    for(var i = 0; i < list.length && !open; i++){
      var el = list[i]; if(/^dj/.test(el.id || '')) continue; if(dockEl.contains(el) || el.contains(dockEl)) continue;
      var cs = getComputedStyle(el); if(cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      var r = el.getBoundingClientRect(); if(r.height < H * 0.28 || r.top >= H - 40 || r.bottom <= 40 || r.width < 200) continue;
      open = true;
    }
    /* v62 (7 Oct deep check): the ? sat on the main button of full-screen intros (One Thing's "Set it up with me",
       Ahead's "6 minutes →"), and the Home Screen card pushed it up onto My Circle's name box. Step aside for those too. */
    if(!open){ ['fsIntro','introOv','djA2HS'].forEach(function(id){ var e = document.getElementById(id); if(!e || open) return; var c = getComputedStyle(e); if(c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0 && e.getBoundingClientRect().height > 40) open = true; }); }
    dockEl.style.visibility = open ? 'hidden' : '';
  }
  function dock(){
    var wanted = ['djHelp', 'dTipDot', 'introDot', 'djDays', 'djAa', 'djTell', 'djAIBtn', 'djMore'];   /* introDot: Ahead of It’s “What am I doing here?” ? — it sat top-right on its own (21 Sep) */  /* the days-left badge sat on the app title */
    var found = [];
    for(var i=0; i<wanted.length; i++){
      var el = document.getElementById(wanted[i]);
      if(el) found.push(el);
    }
    if((!found.length && !(DJ_SIMPLE && !embedded && !storePage())) || !document.body) return;   /* v90: the ? is on every app -- v90.6: the store is not an app */
    if(!dockEl){
      dockEl = document.createElement('div');
      dockEl.id = 'djDock';
      dockEl.style.cssText = 'position:fixed;z-index:2147481000;display:flex;'
        + 'flex-direction:column;gap:8px;align-items:flex-end;pointer-events:none';
      document.body.appendChild(dockEl);
    }
    for(var j=0; j<found.length; j++){
      var b = found[j];
      if(b.parentElement === dockEl) continue;
      b.style.setProperty('position','static','important');
      ['top','bottom','left','right','margin'].forEach(function(p){ b.style.setProperty(p,'',''); });
      b.style.setProperty('margin','0','important');
      b.style.setProperty('pointer-events','auto','');
      b.style.setProperty('flex','0 0 auto','');
      dockEl.appendChild(b);
    }
    var lift = occupied();
    dockEl.style.right  = 'calc(10px + env(safe-area-inset-right))';
    dockEl.style.bottom = 'calc(' + (lift + 10) + 'px + env(safe-area-inset-bottom))';

    /* On a 5.4" phone three floating helpers stacked up the right-hand edge still
       sit on the words underneath. Below 560px they fold into ONE button that opens
       them, so nothing covers the page until the person asks for it. */
    /* v65 (17 Oct, Kenya testers on computers): the one ? button now shows on EVERY screen size — on a computer
       the helpers used to spread out as separate icons and the ? (Start menu, tour, start fresh) never appeared. */
    var narrow = true;
    if(narrow && !toggleBtn){
      toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.id = 'djDockToggle';
      toggleBtn.textContent = '?';
      toggleBtn.setAttribute('aria-label', DJ_SIMPLE ? 'Help' : 'Help and settings');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.style.cssText = 'pointer-events:auto;width:44px;height:44px;min-height:44px;'
        + 'padding:0;margin:0;border-radius:50%;border:1.5px solid rgba(128,128,128,.45);'
        + 'background:rgba(250,246,238,.94);color:#25303a;font:800 19px/1 -apple-system,system-ui,sans-serif;'
        + 'cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.28);flex:0 0 auto';
      /* On a phone the helpers used to unfold into a column of four little circles that sat
         on top of the page (Jerry, 21 Sep: "the three little options in the corner are
         overlaying each other"). Now the ? opens one plain sheet with words. */
      toggleBtn.onclick = function(){ dockSheet(); };
      dockEl.appendChild(toggleBtn);
    }
    /* v90.4 · 5 Dec 2026: only move the ? when it is not already last. Putting it back in the same place takes it out of the page for an instant, and a real press that was down at that instant was lost (found by humanpress.py: Jar by Jar 0 of 3, Every Day and GameDay 1 of 3). */
    if(toggleBtn && dockEl.lastElementChild !== toggleBtn) dockEl.appendChild(toggleBtn);   /* always the bottom of the stack */
    var smp = document.getElementById('djShowMe'); if(smp && toggleBtn && smp.nextSibling !== toggleBtn) dockEl.insertBefore(smp, toggleBtn);
    paint();
    dockSeat();
  }

  /* v90.1 · 4 Dec 2026 — THE ? SITS ON THE TOP BAR. Jerry, after the 3 Dec test run of every app
     ("the floating ? and Saved cover text"): "Yes, fix it." Measured first at 360x780: floating in
     the bottom corner, the ? was on top of a button, a box or a line of words in 19 of the 24 apps
     that show it. The house's own bar across the top already pays for its 44px and keeps its right
     end empty (the name is padded both sides by the width of the way-back link), so the ? goes
     there and covers nothing. When the bar is away -- the store, the crisis page, a kids page, or
     while an app's own welcome is up -- the ? is back in the bottom corner exactly as before.
     To undo: make dockSeat() return at its first line. */
  var DOCK_Q_CSS = null;
  function barUp(){ try{ var b = document.getElementById('djTint'); return !!(b && b.style.display !== 'none' && b.getBoundingClientRect().height > 0); }catch(e){ return false; } }
  function dockSeat(){
    try{
      if(!dockEl) return;
      if(toggleBtn && DOCK_Q_CSS === null) DOCK_Q_CSS = toggleBtn.style.cssText;
      var up = barUp();
      if(up){
        dockEl.style.top = 'env(safe-area-inset-top,0px)';
        dockEl.style.bottom = 'auto';
        dockEl.style.right = 'calc(2px + env(safe-area-inset-right))';
        if(toggleBtn){
          var wb = document.getElementById('djWayBack'), ink = (wb && wb.style.color) || '#1F2622';
          /* still 44x44 to the finger; the ring is drawn inside it so it reads as part of the bar */
          toggleBtn.style.setProperty('background', 'radial-gradient(circle at center, transparent 0 13.5px, currentColor 14px 15.5px, transparent 16px)', 'important');
          toggleBtn.style.setProperty('color', ink, 'important');
          toggleBtn.style.setProperty('border', '0', 'important');
          toggleBtn.style.setProperty('box-shadow', 'none', 'important');
          toggleBtn.style.setProperty('font-size', '16px', 'important');
        }
      } else if(dockEl.__djUp){
        dockEl.style.top = 'auto';
        if(toggleBtn && DOCK_Q_CSS !== null) toggleBtn.style.cssText = DOCK_Q_CSS;
        var lift = occupied();
        dockEl.style.right  = 'calc(10px + env(safe-area-inset-right))';
        dockEl.style.bottom = 'calc(' + (lift + 10) + 'px + env(safe-area-inset-bottom))';
      }
      dockEl.__djUp = up;
    }catch(e){}
  }

  var toggleBtn = null, openDock = false;

  var DOCK_LABELS = { djAa:['Aa','Text size — bigger or smaller'], djTell:['🎤','Tell it — add a to-do, a shopping item, a bill'], djAIBtn:['✨','Ask an AI about this screen'], djMore:['\u{1F309}','All the Daraja apps — go back to the list'], djHelp:['?','Help, backup, start fresh'], dTipDot:['\u{1F4A1}','Tips for this screen'], introDot:['?','What am I doing here? — the 30-second intro'], djDays:['⏳','Days left on your code'] };
  /* the version a person should be told, wherever the app happens to print it */
  function appStamp(){
    try{
      var best = null, bestN = -1;
      var spots = document.querySelectorAll('.foot, .muted, footer, #ver, .ver, .version, #dsSplash div');
      for(var i = 0; i < spots.length; i++){
        var txt = spots[i].textContent || '', m, rx = /v\s?(\d+)\.(\d+)[^·\n]{0,4}(\s*·\s*\d{4}-\d{2}-\d{2})?/g;
        while((m = rx.exec(txt))){
          var n = (+m[1]) * 1000 + (+m[2]);
          if(n > bestN){ bestN = n; best = m[0].replace(/\s+/g, ' ').trim(); }
        }
      }
      return best;
    }catch(e){ return null; }
  }
  window.djAppVersion = appStamp;
  /* v62 (found #26): a children's page (The Clubhouse sets window.DJ_KIDS = true) gets no grown-up tools —
     no Tell it, no Ask an AI (an outside site), no My Circle, no AI picker. */
  /* v62 (7 Oct deep check): someone answering a Who's Coming reply link (?r=…) is a guest, not the organiser.
     No tour, no Start menu, no Home Screen card, no daily hello on top of their question. An app can also set window.DJ_GUEST. */
  function guestVisit(){ try{ return !!window.DJ_GUEST || (/[?&]r=/.test(location.search) && /\/whoscoming\//.test(location.pathname)); }catch(e){ return false; } }
  function kidsPage(){ try{ return !!window.DJ_KIDS || !!document.querySelector('meta[name="dj-kids"]'); }catch(e){ return false; } }
  /* v63: the crisis tool (My Safety Plan) gets no outside-AI or Tell-it buttons — a plan's names and numbers must never be sent anywhere — and its 988 bar stays on top of the ? sheet */
  function crisisPage(){ try{ return /\/safety\//.test(location.pathname) || !!document.getElementById('crisis'); }catch(e){ return false; } }
  /* v90.6 · 10 Dec 2026: the store's own pages are not apps. Nearly every part of the house
     already says so by path (the hello, the welcome, the tour, the My apps note -- see the
     /(shop|home|control|...)/ tests further down), but the colour strip and the ? dock did not,
     and the store's video player is the one /shop/ page that carries the house. The suite's own
     "same look" check has always read "the store is not an app, so it has no strip". */
  function storePage(){ try{ return /\/shop\//.test(location.pathname); }catch(e){ return false; } }
  /* v62 (found #25): the ? sheet row said "Help, backup, start fresh" but only reopened the welcome card.
     It now opens exactly those three things (backup only where the app has one). */
  function btn_lab(c, lab){ if(c.id !== 'djHelp') return lab; return ['?', document.getElementById('djBackup') ? 'Help, backup, start fresh' : 'Help and start fresh']; }
  function helpSheet(helpBtn){
    var w = document.createElement('div'); w.id = 'djDockSheet'; w.setAttribute('role','dialog'); w.setAttribute('aria-label','Help, backup, start fresh');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147482400;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;font:16px/1.4 -apple-system,system-ui,sans-serif';
    var box = document.createElement('div');
    /* the ❓ menu is a box standing on its own, so the second weight of the rule. */
    box.style.cssText = 'background:#FAF6EE;border-top:var(--gl2,2px solid #F2B25B);color:#1F2622;width:100%;max-width:640px;border-radius:22px 22px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.35)';
    /* 30 Nov. Jerry, of this sheet opened in My Scores: "I would put an x on the top of the
       screen for help. There is a close button but you ... Can't see it, it's Barried below."
       At his text size the sheet runs about two and a half screens and Close is the last thing
       in it. So the heading row now carries an X, and it is STICKY rather than merely first:
       first would scroll away with everything else, which is the same fault one step along. */
    var TITLE_ = 'Help, backup, start fresh';
    (function(){
      var hd = document.createElement('div');
      hd.style.cssText = 'position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;'
        + 'background:#FAF6EE;margin:-14px -14px 4px;padding:10px 10px 8px';
      var ti = document.createElement('div');
      ti.style.cssText = 'flex:1;font-weight:900;font-size:18px;margin:0 0 0 4px';
      ti.textContent = TITLE_;
      var xb = document.createElement('button'); xb.type = 'button';
      xb.setAttribute('aria-label', 'Close');
      xb.textContent = '\u2715';
      xb.style.cssText = 'flex:0 0 auto;width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;'
        + 'border:var(--gl1,1px solid rgba(242,178,91,.85));background:#fff;color:#1F2622;'
        + 'font:800 18px/1 -apple-system,system-ui,sans-serif;cursor:pointer';
      xb.onclick = function(){ djHouseClose(); };
      hd.appendChild(ti); hd.appendChild(xb); box.appendChild(hd);
    })();

    var RS = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
    function row(em, t, sub, fn){ var r = document.createElement('button'); r.type = 'button'; r.style.cssText = RS; r.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">' + em + '</span><span style="flex:1">' + t + (sub ? '<br><small style="font-weight:600;color:#55605B">' + sub + '</small>' : '') + '</span>'; r.onclick = function(){ w.remove(); fn(); }; box.appendChild(r); }
    row('👋', 'The welcome card — what this app is for', '', function(){ try{ helpBtn.click(); }catch(e){} });
    var bk = document.getElementById('djBackup'), bb = bk ? bk.querySelectorAll('button') : [];
    if(bb[0]) row('💾', 'Save a copy', 'a small file you keep in Files, iCloud or an email to yourself', function(){ bb[0].click(); });
    if(bb[1]) row('📂', 'Bring a copy back', 'from a file you saved before', function(){ bb[1].click(); });
    if(window.djStartFresh) row('🧹', 'Start fresh — erase this app’s data', 'asks twice before anything is erased', function(){ window.djStartFresh(); });
    var x = document.createElement('button'); x.type = 'button'; x.textContent = 'Close';
    x.style.cssText = 'display:block;width:100%;font:inherit;font-weight:800;min-height:48px;border-radius:14px;border:0;background:#23504F;color:#fff;cursor:pointer;margin-top:2px';
    x.onclick = function(){ djHouseClose(); }; box.appendChild(x);
    w.addEventListener('click', function(e){ if(e.target === w) djHouseClose(); });
    w.appendChild(box); document.body.appendChild(w);
  }
  /* v90: what "Show me how" opens -- the app's own tour, else the app's own welcome card, else
     the made-up intro, else its videos. One of them nearly always exists. */
  function showMeHow(){
    if(window.DJ_TOUR){ djTour.start(); return; }
    var own = document.getElementById('djHelp') || document.getElementById('introDot') || document.getElementById('dTipDot');
    if(own){ try{ own.click(); return; }catch(e){} }
    if(tourT()){ djTour.start(); return; }
    if(!smOff()){ smSheet(null); return; }
    var b = sheet('<div style="font-weight:900;font-size:19px;margin-bottom:6px">Show me how</div><p style="margin:0 0 12px;color:#55605B">There is no guide for this page yet. Tap <b>Send us a message</b> under the <b>?</b> and we will help.</p>');
    return b;
  }
  function simpleSheet(){
    var old = document.getElementById('djDockSheet'); if(old){ djHouseClose(); return; }
    if(DJ_MARK < 0 || !djHouseSheet()) DJ_MARK = DJ_BACK.length;   /* no house sheet open now: mark afresh, or a sheet that was cancelled leaves a stale mark that later wipes the app's own Back trail */
    djHistOn();
    var w = document.createElement('div'); w.id = 'djDockSheet'; w.setAttribute('role','dialog'); w.setAttribute('aria-label','Help');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147482400;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;font:16px/1.4 -apple-system,system-ui,sans-serif';
    if(crisisPage()){ try{ var cb = document.getElementById('crisis'); if(cb){ cb.style.setProperty('z-index','2147483647','important'); w.style.setProperty('padding-bottom','104px','important'); } }catch(e){} }
    var box = document.createElement('div');
    box.style.cssText = 'background:#FAF6EE;border-top:var(--gl2,2px solid #F2B25B);color:#1F2622;width:100%;max-width:640px;max-height:92%;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;border-radius:22px 22px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.35);box-sizing:border-box';
    var hd = document.createElement('div');
    hd.style.cssText = 'position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;background:#FAF6EE;margin:-14px -14px 4px;padding:10px 10px 8px';
    hd.innerHTML = '<div style="flex:1;font-weight:900;font-size:18px;margin:0 0 0 4px">Help</div>';
    var xb = document.createElement('button'); xb.type = 'button'; xb.setAttribute('aria-label', 'Close'); xb.textContent = '✕';
    xb.style.cssText = 'flex:0 0 auto;width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;border:var(--gl1,1px solid rgba(242,178,91,.85));background:#fff;color:#1F2622;font:800 18px/1 -apple-system,system-ui,sans-serif;cursor:pointer';
    xb.onclick = function(){ djHouseClose(); }; hd.appendChild(xb); box.appendChild(hd);
    var RS = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:18px;min-height:58px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer;text-decoration:none;box-sizing:border-box';
    function row(id, em, t, fn, href){
      var r = document.createElement(href ? 'a' : 'button'); if(href) r.href = href; else r.type = 'button';
      r.className = 'djHelpRow'; r.setAttribute('data-row', id); r.style.cssText = RS;
      r.innerHTML = '<span style="font-size:24px;width:34px;text-align:center" aria-hidden="true">' + em + '</span><span style="flex:1">' + t + '</span>';
      if(fn) r.onclick = function(e){ fn(e, r); };
      box.appendChild(r); return r;
    }
    row('show', '▶️', 'Show me how', function(){ w.remove(); djBackPush(simpleSheet); showMeHow(); });
    /* 3 Dec: an app with a spoken welcome gets ONE way back to it, here, rather than each app
       inventing its own. One Thing had grown a footer link and a floating pill for this; a
       person looking for something the house gave them should find it under the ❓. */
    if(window.djRead && djRead.has()) row('read', '\u{1F50A}', 'Hear the welcome again',
      function(){ w.remove(); djBackClear(); djRead.open(); });
    var sizeWord = function(){ var v = textSize(); return v === 1 ? 'normal' : v === 1.15 ? 'bigger' : 'biggest'; };
    var big = row('text', 'Aa', 'Bigger text <small style="font-weight:600;color:#55605B">(now ' + sizeWord() + ')</small>', function(e, r){
      var i = (SIZES.indexOf(textSize()) + 1) % SIZES.length; try{ localStorage.setItem('dj_textsize', String(SIZES[i])); }catch(x){} applyTextSize();
      r.innerHTML = '<span style="font-size:24px;width:34px;text-align:center" aria-hidden="true">Aa</span><span style="flex:1">Bigger text <small style="font-weight:600;color:#55605B">(now ' + sizeWord() + ')</small></span>'; });
    /* 1 Dec, and the same argument as the two rows below: nothing opens by itself, but a
       control a person needs has to be somewhere. Light or dark is the one on this list that
       is not a feature but an accessibility setting -- the suite's rule is that the row is
       offered EXACTLY where the look actually changes, and on v90 it was offered nowhere while
       still changing on ff and church-hq (measured). looksWork() is the same guard v89 uses,
       so an app where the row would do nothing still does not get it. */
    if(looksWork()){
      var curLook = lookNow();
      row('look', curLook === 'light' ? '\u2600\ufe0f' : '\u{1F319}',
          'Light or dark <small style="font-weight:600;color:#55605B">(now ' + curLook + ', for every Daraja app)</small>',
          function(){ setLook(lookNow() === 'light' ? 'dark' : 'light'); djHouseClose(); });
    }
    var helpUrl = 'https://jerrywins1.github.io/daraja-apps/help/?app=' + encodeURIComponent(djRefKey(slugOf()));
    if(!djFeedbackOff()) row('msg', '✉️', 'Send us a message', function(){ w.remove(); djBackPush(simpleSheet); djFeedback(); });
    else row('msg', '✉️', 'Send us a message', null, helpUrl);
    /* 1 Dec, put back by the house-layer chat. The simplified sheet dropped the Home Screen
       row. Measured on an iPhone user agent across the 52 apps on this build: there was no way
       to reach the install help from the menu at all. That help is the thing Jerry calls "the
       biggest problem I have in the whole App Store", and it was rebuilt twice tonight -- for
       web views (#1004) and for the iOS 26 Share button (#1015) -- so leaving it unreachable
       would have quietly undone both. It hides itself on a computer and once the app is
       installed, which is why it looked absent in a plain desktop browser. */
    if(!djHomeScreenOff()) row('a2hs', '\u{1F4F2}', 'Put Daraja on your phone',
      function(){ w.remove(); djBackClear(); homeScreenGuide(true); });
    /* 1 Dec, the same argument as the Home Screen row above, and the same fix.
       "NOTHING OPENS BY ITSELF" IS NOT "THERE IS NO WAY TO REACH IT". The simplified sheet
       answered Jerry's complaint about being interrupted by taking the interruption AND the
       door away, so on the 52 apps on this build neither of these could be reached at all:
         · Make it mine -- the setup questions and the report they build. setupOffer() is
           gated on !force && DJ_SIMPLE, so it never came up, and no row called it.
         · Tell it -- say a date or a job and it lands in the app that owns it. Its only
           two ways in were the floating 🎤 and this menu, and v90 has neither.
       Measured, not assumed: the mine group went 17/42 and the tell box could not be opened
       on any route. Both still work -- the tell routing passes with DJ_SIMPLE off, and the
       interview passes when it is forced -- so this was reach, not function.
       A float is NOT the answer. Jerry had the house's floating 🎤 taken out of every app
       on 24 Nov, and v90 is right to leave it out. The menu is where a door belongs: it opens
       only when he taps the ❓, so nothing interrupts anyone and nothing is lost.
       To undo either, delete its row. */
    if(!djMineOff()){
      row('mine', '✨', 'Make it mine',
          function(){ w.remove(); djBackPush(simpleSheet); setupSheet(); });
      /* setupSheet, not setupOffer, and this is the difference that matters: setupSheet is the
         whole door -- it shows how the app is set up for you, offers the five questions, AND
         offers "ask for something", which is the half that builds a report. Wiring the row
         straight to setupOffer reached the questions and left the asking unreachable. */
      var rpN = djReports().length;
      if(rpN) row('rp', '\u{1F4CA}', 'My reports <small style="font-weight:600;color:#55605B">(' + rpN + ' kept on this phone)</small>',
                  function(){ w.remove(); djBackPush(simpleSheet); reportsSheet(); });
    }
    if(!(kidsPage() || crisisPage() || /\/control\//.test(location.pathname)))
      row('tell', '✍️', 'Tell it a date or a job',
          function(){ w.remove(); djBackPush(simpleSheet); openTell(); });
    /* v90.3: My apps first (the page the Daraja picture opens), then the store. */
    if(!djFrontDoor()) row('myapps', '\u{1F5C2}', 'My apps', null, 'https://jerrywins1.github.io/daraja-apps/home/');
    row('apps', '🌉', 'All Daraja apps', null, 'https://jerrywins1.github.io/daraja-apps/shop/');
    if(window.__djSandbox){   /* a tester's test copy: the way back out stays */
      row('sbx', '🧪', 'Leave the test copy', function(){ djHouseClose(); try{ window.djSandboxLeave(); }catch(e){} });
    }
    var x = document.createElement('button'); x.type = 'button'; x.textContent = 'Close';
    x.style.cssText = 'display:block;width:100%;font:inherit;font-weight:800;min-height:48px;border-radius:14px;border:0;background:#23504F;color:#fff;cursor:pointer;margin-top:2px';
    x.onclick = function(){ djHouseClose(); }; box.appendChild(x);
    /* the small print: Start fresh (asks twice, as it always has) and the version */
    var foot = document.createElement('div'); foot.style.cssText = 'margin:14px 4px 0;text-align:center;font-size:13px;color:#55605B';
    if(window.djStartFresh && !crisisPage() && myKeys() !== null && !/\/(control|shop|home|founding|testers|help|welcome|whats-new|testday|inspect|kenya)\//.test(location.pathname)){
      var sf = document.createElement('button'); sf.type = 'button'; sf.setAttribute('data-row', 'erase');
      sf.textContent = 'Start fresh — erase this app’s data';
      sf.style.cssText = 'font:inherit;font-size:13.5px;font-weight:700;background:none;border:0;color:#8A2E1F;text-decoration:underline;min-height:44px;padding:0 6px;cursor:pointer';
      sf.onclick = function(){ djHouseClose(); window.djStartFresh(); };
      foot.appendChild(sf);
    }
    var v = appStamp(); if(v){ var vl = document.createElement('div'); vl.textContent = v; vl.style.cssText = 'font-size:12px;opacity:.8;margin-top:2px'; foot.appendChild(vl); }
    if(foot.childNodes.length) box.appendChild(foot);
    w.addEventListener('click', function(e){ if(e.target === w) djHouseClose(); });
    w.appendChild(box); document.body.appendChild(w);
  }
  /* v90: examples are labelled where the house can tell there are some (an app's own
     DJ_TOUR.hasExamples, or the demo the person watched from ? -> Show me how). Never invented. */
  function examplesNote(){
    if(!DJ_SIMPLE || embedded || !document.body || document.getElementById('djExamples')) return;
    var T = window.DJ_TOUR; if(!T || !T.fresh) return;
    var slug = T.slug || slugOf(), on = false;
    try{ on = localStorage.getItem('dj_examples_' + slug) === '1'; }catch(e){}
    if(!on && T.hasExamples){ try{ on = !!(new Function('return (' + T.hasExamples + ')'))(); }catch(e){ on = false; } }
    if(!on) return;
    var n = document.createElement('div'); n.id = 'djExamples'; n.setAttribute('role', 'note');
    n.innerHTML = '<span style="flex:1;min-width:150px">🧪 These are examples, to show how it works.</span>';
    var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Clear examples';
    b.onclick = function(){
      if(!confirm('Clear the examples? The app will be empty, ready for your own.')) return;
      try{ localStorage.removeItem('dj_examples_' + slug); localStorage.setItem(TOUR_DONE(slug), 'fresh ' + djYMD()); }catch(e){}
      n.remove(); tourRun(T.fresh);
    };
    n.appendChild(b);
    var host = document.querySelector('main') || document.body;
    host.insertBefore(n, host.firstChild);
  }
  function dockSheet(){
    if(DJ_SIMPLE){ simpleSheet(); return; }
    var old = document.getElementById('djDockSheet'); if(old){ djHouseClose(); return; }
    if(DJ_MARK < 0 || !djHouseSheet()) DJ_MARK = DJ_BACK.length;   /* no house sheet open now: mark afresh, or a sheet that was cancelled leaves a stale mark that later wipes the app's own Back trail */   /* everything from here up is the house's own */
    djHistOn();
    var w = document.createElement('div'); w.id = 'djDockSheet'; w.setAttribute('role','dialog'); w.setAttribute('aria-label','Help and settings');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147482400;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;font:16px/1.4 -apple-system,system-ui,sans-serif';
    if(crisisPage()){ try{ var cb = document.getElementById('crisis'); if(cb){ cb.style.setProperty('z-index','2147483647','important'); w.style.setProperty('padding-bottom','104px','important'); } }catch(e){} }   /* v63: the 988 bar is never covered by the ? sheet */   /* after cssText, which would otherwise wipe this padding and leave the last rows under the 988 bar */
    var box = document.createElement('div');
    /* 29 Nov, §1.2: a box standing on its own. #825 put the edge on helpSheet()'s box
       instead — that is the Help row's own sheet. THIS one is dockSheet(), what the ❓
       toggle opens, so it is the ❓ menu the relay meant. Both have it now. */
    box.style.cssText = 'background:#FAF6EE;border-top:var(--gl2,2px solid #F2B25B);color:#1F2622;width:100%;max-width:640px;max-height:92%;max-height:92%;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;border-radius:22px 22px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.35)';   /* 26 Nov: on a 360×780 phone the sheet had 14 rows and no scroll, so the top ones (Text size, Ask an AI) were off the screen for good */
    /* 30 Nov. Jerry, of this sheet opened in My Scores: "I would put an x on the top of the
       screen for help. There is a close button but you ... Can't see it, it's Barried below."
       At his text size the sheet runs about two and a half screens and Close is the last thing
       in it. So the heading row now carries an X, and it is STICKY rather than merely first:
       first would scroll away with everything else, which is the same fault one step along. */
    var TITLE_ = 'Help and settings';
    (function(){
      var hd = document.createElement('div');
      hd.style.cssText = 'position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;'
        + 'background:#FAF6EE;margin:-14px -14px 4px;padding:10px 10px 8px';
      var ti = document.createElement('div');
      ti.style.cssText = 'flex:1;font-weight:900;font-size:18px;margin:0 0 0 4px';
      ti.textContent = TITLE_;
      var xb = document.createElement('button'); xb.type = 'button';
      xb.setAttribute('aria-label', 'Close');
      xb.textContent = '\u2715';
      xb.style.cssText = 'flex:0 0 auto;width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;'
        + 'border:var(--gl1,1px solid rgba(242,178,91,.85));background:#fff;color:#1F2622;'
        + 'font:800 18px/1 -apple-system,system-ui,sans-serif;cursor:pointer';
      xb.onclick = function(){ djHouseClose(); };
      hd.appendChild(ti); hd.appendChild(xb); box.appendChild(hd);
    })();

    /* Which version am I on? On five apps the stamp sat inside a tab you had to find first,
       so nobody could answer that. It is now always one tap away, in every app. (21 Sep 2026) */
    var vLine = document.createElement('div');
    vLine.style.cssText = 'margin:0 4px 10px;font-size:13.5px;color:#55605B';
    vLine.textContent = 'You are on ' + (appStamp() || 'a version this app does not show');
    box.appendChild(vLine);
    /* 14c: the app's own videos, played right here — this screen's part first when there is one */
    if(!smOff()){
      var sm = document.createElement('button'); sm.type = 'button';
      sm.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
      sm.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">▶</span><span style="flex:1">Show me how it works<br><small style="font-weight:600;color:#55605B">' + (SM_BEST ? 'this screen, or the whole video — played right here' : 'this app’s videos, played right here') + '</small></span>';
      sm.onclick = function(){ w.remove(); djBackPush(dockSheet); smSheet(null); };
      box.appendChild(sm);
    }
    var n = 0;
    for(var i = 0; i < dockEl.children.length; i++){
      var c = dockEl.children[i]; if(c === toggleBtn || c.id === 'djShowMe') continue;
      var lab = DOCK_LABELS[c.id] || [ (c.textContent||'').trim().slice(0,2), c.getAttribute('aria-label') || c.title || 'Option' ];
      (function(btn, lab){
        var row = document.createElement('button'); row.type = 'button';
        row.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
        row.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">' + lab[0] + '</span><span style="flex:1">' + lab[1] + '</span>';
        row.onclick = function(){ w.remove(); djBackPush(dockSheet); if(btn.id === 'djHelp'){ helpSheet(btn); return; } try{ btn.click(); }catch(e){} };
        box.appendChild(row); n++;
      })(c, btn_lab(c, lab));
    }
    if(!n){ var p = document.createElement('div'); p.style.cssText = 'color:#55605B;margin:0 4px 8px'; p.textContent = 'Nothing extra on this screen.'; box.appendChild(p); }
    var djProbs = djProblems();
    if(djProbs.length){
      var pb = document.createElement('button'); pb.type = 'button';
      pb.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
      pb.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">⚠️</span><span style="flex:1">Recent problems<br><small style="font-weight:600;color:#55605B">' + djProbs.length + ' message' + (djProbs.length === 1 ? '' : 's') + ' that flashed up · copy them to send on</small></span>';
      pb.onclick = function(){ w.remove(); djBackPush(dockSheet); problemsSheet(); };
      box.appendChild(pb);
    }
    /* The ? menu itself, not the Help sheet under it: only 18 of the 54 apps have a #djHelp
       button, so a row in there would be missing from two thirds of them, and Jerry asked for
       every app. */
    if(!djFeedbackOff()){
      var fb = document.createElement('button'); fb.type = 'button';
      fb.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
      fb.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">✉️</span><span style="flex:1">Send us a message<br><small style="font-weight:600;color:#55605B">a problem, an idea, or a question</small></span>';
      fb.onclick = function(){ w.remove(); djBackPush(dockSheet); djFeedback(); };
      box.appendChild(fb);
    }
    /* 22 Nov, Jerry: "a way for you to interview the user to see what they would like to see in
       the system … either build what they're looking for or add it to the system as a feature". */
    if(!djMineOff()){
      var mi = document.createElement('button'); mi.type = 'button';
      mi.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
      var mp = djProfile();
      mi.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">\u2728</span><span style="flex:1">Make it mine<br><small style="font-weight:600;color:#55605B">' + (mp.done ? 'how it is set up, and ask for something new' : 'five questions, or ask for something new') + '</small></span>';
      mi.onclick = function(){ w.remove(); djBackPush(dockSheet); setupSheet(); };
      box.appendChild(mi);
      var rpN = djReports().length;
      if(rpN){
        var rp = document.createElement('button'); rp.type = 'button';
        rp.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
        rp.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">\u{1F4CA}</span><span style="flex:1">My reports<br><small style="font-weight:600;color:#55605B">' + rpN + ' kept on this phone</small></span>';
        rp.onclick = function(){ w.remove(); djBackPush(dockSheet); reportsSheet(); };
        box.appendChild(rp);
      }
    }
    if(!djHomeScreenOff()){
      var hs = document.createElement('button'); hs.type = 'button';
      hs.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
      hs.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">\u{1F4F2}</span><span style="flex:1">Put Daraja on your Home Screen<br><small style="font-weight:600;color:#55605B">one icon for every Daraja app, this one included</small></span>';
      hs.onclick = function(){ w.remove(); djBackClear(); homeScreenGuide(true); };
      box.appendChild(hs);
    }
    /* v62 (7 Oct deep check): the AI picker said "change it any time from the ? button" — now it really is here */
    if(!kidsPage() && !/\/control\//.test(location.pathname)){
      var ai = document.createElement('button'); ai.type = 'button';
      ai.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
      var ch = aiChoice(), chn = ASSISTANTS[ch] ? ASSISTANTS[ch].name : (ch === 'none' ? 'none' : 'not chosen yet');
      ai.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">🤖</span><span style="flex:1">Which AI do you use?<br><small style="font-weight:600;color:#55605B">now: ' + esc(chn) + '</small></span>';
      ai.onclick = function(){ w.remove(); djBackPush(dockSheet); pickAssistant(); };
      box.appendChild(ai);
    }
    if(!window.__djSandbox && !crisisPage() && !/\/(control|shop|home|founding|testers|help|welcome|whats-new|testday|inspect)\//.test(location.pathname)){
      var nu = document.createElement('button'); nu.type = 'button';
      nu.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
      nu.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">🧪</span><span style="flex:1">See it as a new user<br><small style="font-weight:600;color:#55605B">a fresh test copy in a new tab · your data stays safe</small></span>';
      nu.onclick = function(){ djHouseClose(); var u = location.href.split('#')[0]; u = u + (u.indexOf('?') >= 0 ? '&' : '?') + 'dj_sandbox=1'; var t = null; try{ t = window.open(u, '_blank'); }catch(e){} if(!t) location.href = u; };
      box.appendChild(nu);
    }
    if(window.__djSandbox){   /* v64: Leave is always here too — the pill steps out of sight when a screen has no free spot */
      var lv = document.createElement('button'); lv.type = 'button';
      lv.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #5B3FA0;background:#fff;color:#1F2622;cursor:pointer';
      lv.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">🧪</span><span style="flex:1">Leave the test copy<br><small style="font-weight:600;color:#55605B">back to your real information</small></span>';
      lv.onclick = function(){ djHouseClose(); try{ window.djSandboxLeave(); }catch(e){} };
      box.appendChild(lv);
    }
    /* v64: apps without the older welcome-card "?" (Advent, Every Day, Who's Coming, Our Table…) had no Start fresh at all */
    if(!document.getElementById('djHelp') && window.djStartFresh && myKeys() !== null && !/\/(control|shop|home|founding|testers|help|welcome|whats-new|testday|inspect|kenya)\//.test(location.pathname)){   /* not on the shared pages: a tester's sign-in lives there */
      var sf = document.createElement('button'); sf.type = 'button';
      sf.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
      sf.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">🧹</span><span style="flex:1">Start fresh — erase this app’s data<br><small style="font-weight:600;color:#55605B">asks twice before anything is erased</small></span>';
      sf.onclick = function(){ djHouseClose(); window.djStartFresh(); };
      box.appendChild(sf);
    }
    if(window.DJ_MENU){
      var mr = document.createElement('button'); mr.type = 'button';
      mr.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
      mr.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">🏠</span><span style="flex:1">Start menu: what would you like to do?</span>';
      mr.onclick = function(){ djHouseClose(); djMenu.open(); };
      box.appendChild(mr);
    }
    if(tourT()){
      var tr = document.createElement('button'); tr.type = 'button';
      tr.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
      tr.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">🎬</span><span style="flex:1">What is this app? \u2014 the introduction again</span>';
      tr.onclick = function(){ djHouseClose(); djTour.start(); };
      box.appendChild(tr);
    }
    /* ... and only where it does something. See looksWork(). */
    if(looksWork()){
    /* 29 Nov: changeable any time, as Jerry asked -- "have it in the set up be toggle",
       and the set-up questions only come up on a fresh app, so it needs a way back. */
    var lr = document.createElement('button'); lr.type = 'button';
    lr.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
    (function(){ var cur = lookNow();
      lr.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">' + (cur === 'light' ? '☀️' : '🌙') + '</span>'
        + '<span style="flex:1">Light or dark — now ' + cur + ', for every Daraja app</span>'; })();
    lr.onclick = function(){ setLook(lookNow() === 'light' ? 'dark' : 'light'); djHouseClose(); };
    box.appendChild(lr);
    }
    if(location.pathname.indexOf('/circle/') < 0 && !kidsPage()){
      var cr = document.createElement('a'); cr.href = djCircle.url;
      cr.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;text-decoration:none;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;box-sizing:border-box';
      var cn = djCircle.count();
      cr.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">👪</span><span style="flex:1">My Circle — ' + (cn ? cn + ' ' + (cn === 1 ? 'person' : 'people') + ' your AI can know' : 'tell your apps about your people') + '</span>';
      box.appendChild(cr);
    }
    var x = document.createElement('button'); x.type = 'button'; x.textContent = 'Close';
    x.style.cssText = 'display:block;width:100%;font:inherit;font-weight:800;min-height:48px;border-radius:14px;border:0;background:#23504F;color:#fff;cursor:pointer;margin-top:2px';
    x.onclick = function(){ djHouseClose(); }; box.appendChild(x);
    w.addEventListener('click', function(e){ if(e.target === w) djHouseClose(); });
    w.appendChild(box); document.body.appendChild(w);
  }


  /* Steward and Nonprofit Filings both carry a rule of their own —
     "#introDot, #djHelp, #dTipDot { display:flex !important }" — so neither the
     hidden attribute nor an inline style could put these buttons away. A rule with
     more specific aim than a bare id wins, and this one is aimed at our dock. */
  function hideRule(){
    if(document.getElementById('djDockCSS') || !document.head) return;
    var st = document.createElement('style');
    st.id = 'djDockCSS';
    st.textContent = '#djDock > [data-dj-hide], #djDock > [data-dj-hide]:hover' +
                     '{ display:none !important; visibility:hidden !important; }';
    document.head.appendChild(st);
  }
  function show(el, on){
    hideRule();
    if(on) el.removeAttribute('data-dj-hide');
    else   el.setAttribute('data-dj-hide', '');
    el.hidden = !on;
  }
  function paint(){
    if(!dockEl) return;
    var narrow = true;   /* v65: same folded dock everywhere */
    for(var i=0; i<dockEl.children.length; i++){
      var c = dockEl.children[i];
      if(c === toggleBtn){ show(c, narrow); continue; }
      if(c.id === 'djShowMe') continue;   /* 14c: the ▶ Show me pill shows itself, only when this screen has a part */
      show(c, !narrow || openDock);
    }
  }

  function start(){
    if(!SR || !djComputer()) return;   /* a phone has its keyboard's own; show nothing of ours */
    document.addEventListener('focusin', function(e){
      if(eligible(e.target)){ curBox = e.target; place(e.target); }
      else if(e.target !== micBtn){ hide(); }
    });
    document.addEventListener('focusout', function(e){
      setTimeout(function(){
        if(document.activeElement !== curBox && document.activeElement !== micBtn){
          if(rec){ try{ rec.stop(); }catch(err){} }
          hide(); curBox = null;
        }
      }, 120);
    });
    /* capture, so a scroll inside a sheet or panel moves the button too */
    window.addEventListener('scroll', function(){ if(curBox && micBtn) place(curBox); }, {passive:true, capture:true});
    window.addEventListener('resize', function(){ if(curBox && micBtn) place(curBox); });
  }
  /* Each app builds its 💡 on its own timer, so a fixed list of delays always loses
     the race in some app — Steward's arrived after the last pass and stayed on
     screen. Watch for it instead of guessing when it turns up. */
  function dockPasses(){
    var run = function(){ try{ dock(); }catch(e){} };
    [0, 400, 1200, 2400].forEach(function(ms){ setTimeout(run, ms); });
    try{
      var mo = new MutationObserver(function(recs){
        for(var i=0; i<recs.length; i++){
          var added = recs[i].addedNodes;
          for(var j=0; j<added.length; j++){
            var n = added[j];
            if(n.nodeType !== 1) continue;
            if(dockEl && dockEl.contains(n)) continue;
            if(n.id === 'djHelp' || n.id === 'dTipDot' || n.id === 'djDays' || n.id === 'djAa' || n.id === 'djAIBtn' || n.id === 'djTell'){ run(); return; }
          }
        }
      });
      if(document.body) mo.observe(document.body, {childList:true, subtree:true});
    }catch(e){}
    window.addEventListener('resize', run);
    window.addEventListener('orientationchange', function(){ setTimeout(run, 300); });
  }
  /* ── 9 · what the research said seniors need (10 Sep 2026) ───────────────
     Toptal / Springer 2025: unmistakable feedback after every action; adjustable
     text; new features introduced with a word of explanation, never silently. */
  var pulseEl = null, pulseLast = Date.now();   /* v48: no pill for saves an app makes while it opens — only for the person's own */
  function savedPulse(){
    try{
      var now = Date.now(); if(now - pulseLast < 2500 || !document.body) return; pulseLast = now;
      if(!pulseEl){
        pulseEl = document.createElement('div'); pulseEl.id = 'djSaved'; pulseEl.setAttribute('role','status'); pulseEl.setAttribute('aria-live','polite');
        pulseEl.textContent = 'Saved ✓';
        pulseEl.style.cssText = 'position:fixed;left:calc(12px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147481001;'
          + 'background:#2F6E52;color:#fff;font:700 14px/1 -apple-system,system-ui,sans-serif;padding:9px 12px;border-radius:999px;'
          + 'box-shadow:0 4px 14px rgba(0,0,0,.25);pointer-events:none;opacity:0;transition:opacity .25s';
        document.body.appendChild(pulseEl);
      }
      try{ var H = window.innerHeight, top = H;   /* v48: sit above a bottom tab bar, never on it */
        Array.prototype.forEach.call(document.body.children, function(el){ if(el === pulseEl) return; var c = getComputedStyle(el); if(c.position !== 'fixed' || c.display === 'none') return; var r = el.getBoundingClientRect(); if(r.bottom > H - 4 && r.height < H * 0.3 && r.width > window.innerWidth * 0.5 && r.top < top) top = r.top; });
        pulseEl.style.bottom = top < H ? 'calc(' + Math.round(H - top + 8) + 'px + env(safe-area-inset-bottom))' : 'calc(14px + env(safe-area-inset-bottom))'; }catch(e){}
      /* v90.1 · 4 Dec: with the house bar up, "Saved" shows ON the bar for its second, over the app's
         name, instead of over whatever the app has in its bottom-left corner. No bar: as before. */
      try{ var tb = document.getElementById('djTint'); if(tb && tb.style.display !== 'none' && tb.getBoundingClientRect().height > 0){ pulseEl.style.top = 'calc(6px + env(safe-area-inset-top,0px))'; pulseEl.style.bottom = 'auto'; pulseEl.style.left = '50%'; pulseEl.style.transform = 'translateX(-50%)'; }
           else { pulseEl.style.top = 'auto'; pulseEl.style.left = 'calc(12px + env(safe-area-inset-left))'; pulseEl.style.transform = 'none'; } }catch(e){}
      pulseEl.style.opacity = '1';
      setTimeout(function(){ if(pulseEl) pulseEl.style.opacity = '0'; }, 1100);
    }catch(e){}
  }

  /* one text-size setting for every app: they share an address, so they share this */
  var SIZES = [1, 1.15, 1.3];
    function textSize(){ try{ return parseFloat(localStorage.getItem('dj_textsize') || '1') || 1; }catch(e){ return 1; } }   /* Block All Cookies makes this throw; it used to take the whole pass down with it */
  function applyTextSize(){ try{ var v = textSize(); if(document.body){ if(v === 1) document.body.style.removeProperty('zoom'); else document.body.style.setProperty('zoom', String(v)); } }catch(e){} }
  function aaButton(){
    if(document.getElementById('djAa') || !document.body) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'djAa';
    b.style.cssText = 'width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;border:1.5px solid rgba(128,128,128,.45);'
      + 'background:rgba(250,246,238,.94);color:#25303a;font:800 15px/1 -apple-system,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.28)';
    function label(){ var v = textSize(); var w = (v===1?'normal':v===1.15?'larger':'largest'); b.textContent = 'Aa'; b.title = 'Text size: ' + w; b.setAttribute('aria-label', 'Text size, now ' + w + '. Tap to change'); }
    b.onclick = function(){ var i = (SIZES.indexOf(textSize()) + 1) % SIZES.length; try{ localStorage.setItem('dj_textsize', String(SIZES[i])); }catch(e){} applyTextSize(); label(); };
    label(); document.body.appendChild(b);
  }

  /* offline: say so once, calmly — the app keeps working, everything saves on the phone */
  function offlineNote(){
    /* v64 (10 Oct): inside Feedback Studio (or the Daraja door) the page around the app already says "No connection",
       so the app inside showed a second strip right under it. One is enough: the outer page speaks. */
    try{ if(window.top !== window.self && window.parent.__djHouse) return; }catch(e){}
    var bar = null;
    function paintNet(){
      var off = (navigator.onLine === false);
      if(off && !bar && document.body){
        bar = document.createElement('div'); bar.id = 'djOffline'; bar.setAttribute('role','status');
        bar.textContent = 'No connection right now — the app still works and saves on this phone.';
        bar.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147481002;background:#5A4A12;color:#fff;font:600 14px/1.3 -apple-system,system-ui,sans-serif;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;text-align:center;pointer-events:none'   /* it is a notice, not a control — taps go through to the app underneath */;
        document.body.appendChild(bar);
      }
      if(!off && bar){ bar.remove(); bar = null; }
    }
    window.addEventListener('online', paintNet); window.addEventListener('offline', paintNet); paintNet();
  }

  /* updated since last visit: one line, one tap, then it is gone */
  function updatedNote(){
    try{
      var els = document.querySelectorAll('#ver, .foot, footer, .footer, .stamp, p'); var stamp = null;
      for(var i = els.length - 1; i >= 0 && !stamp; i--){ var m = /v\d+\.\d+[^\n]{0,40}?20\d\d-\d\d-\d\d/.exec(els[i].textContent || ''); if(m) stamp = m[0].split(' ')[0]; }
      if(!stamp) return;
      var key = 'dj_seen_' + slugOf(), seen = localStorage.getItem(key);
      if(seen === stamp) return;
      localStorage.setItem(key, stamp);
      if(!seen || embedded || DJ_SIMPLE) return;        /* first visit: nothing to announce · v90: never a banner */
      var n = document.createElement('div'); n.id = 'djUpdated';
      n.style.cssText = 'position:fixed;left:10px;right:10px;top:calc(8px + env(safe-area-inset-top));z-index:2147481001;background:#1C2B29;color:#fff;border-radius:14px;padding:10px 12px;font:600 15px/1.3 -apple-system,system-ui,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 6px 20px rgba(0,0,0,.3)';
      var t = document.createElement('span'); t.style.flex = '1'; t.textContent = '✨ Updated to ' + stamp;
      /* v46: "What changed" opens the notes right here (a new tab looked like the note just vanished),
         and the note stays put once touched — it only tidies itself away if nobody touches it. */
      n.style.flexWrap = 'wrap';
      var a = document.createElement('button'); a.type = 'button'; a.textContent = 'What changed'; a.style.cssText = 'color:#F2B134;font:800 15px/1.2 -apple-system,system-ui,sans-serif;min-height:44px;display:inline-flex;align-items:center;padding:0 6px;white-space:nowrap;border:0;background:transparent;cursor:pointer';
      var x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label','Dismiss'); x.style.cssText = 'font:800 16px/1 system-ui;min-width:44px;min-height:44px;border:0;background:transparent;color:#fff;cursor:pointer';
      var box = document.createElement('div'); box.style.cssText = 'flex-basis:100%;font:500 14.5px/1.45 -apple-system,system-ui,sans-serif;display:none;max-height:50vh;overflow:auto';
      var timer = setTimeout(function(){ if(n.parentNode) n.remove(); }, 30000);
      n.addEventListener('pointerdown', function(){ clearTimeout(timer); });
      x.onclick = function(){ n.remove(); };
      a.onclick = function(){
        clearTimeout(timer);
        if(box.style.display === 'block'){ box.style.display = 'none'; return; }
        box.style.display = 'block'; box.textContent = 'Loading…';
        var here = location.pathname.replace(/index\.html$/,'');
        fetch('https://jerrywins1.github.io/daraja-apps/control/fixed.json?' + Date.now()).then(function(r){ return r.json(); }).then(function(list){
          var mine = (Array.isArray(list) ? list : []).filter(function(e){ try{ return new URL(e.url).pathname.replace(/index\.html$/,'') === here; }catch(err){ return false; } }).slice(0, 4);
          box.innerHTML = '';
          if(!mine.length){ box.textContent = 'Small fixes — nothing you need to learn.'; }
          mine.forEach(function(e){ var d = document.createElement('div'); d.style.cssText = 'padding:8px 0;border-top:1px solid rgba(255,255,255,.15)';
            var h = document.createElement('b'); h.textContent = (e.version || '') + (e.date ? ' · ' + e.date : ''); h.style.color = '#F2B134';
            var p = document.createElement('div'); p.textContent = String(e.note || '').replace(/^[^:]{2,30}:\s*/, '');
            d.append(h, p); box.appendChild(d); });
          var more = document.createElement('a'); more.href = 'https://jerrywins1.github.io/daraja-apps/whats-new/'; more.target = '_blank'; more.rel = 'noopener'; more.textContent = 'Everything that changed, in every app ›'; more.style.cssText = 'color:#F2B134;display:inline-block;padding:8px 0 2px;font-weight:700';
          box.appendChild(more);
        }).catch(function(){ box.textContent = 'Could not load the notes — check your signal.'; });
      };
      n.append(t, a, x, box); document.body.appendChild(n);
    }catch(e){}
  }
  /* ── 10 · the Home Screen guide (research patrol, 10 Sep 2026) ─────────────
     iOS never offers to install a web app; the person must find Share → Add to
     Home Screen on their own, and most never do. So on the second visit in Safari
     — not the first, not while installed, not inside Feedback Studio — one card
     shows the three taps, with a real arrow to where the Share button lives. */
  /* v66: Chrome on Android offers its install prompt once it decides the page can be installed; keep it for our own button. */
  window.addEventListener('beforeinstallprompt', function(e){ try{ e.preventDefault(); window.__djBIP = e; var is = document.getElementById('djInstall'); if(is && is.__up){ is.__up(); return; } if(!document.getElementById('djA2HS')) setTimeout(homeScreenGuide, 800); }catch(err){} });
  window.addEventListener('appinstalled', function(){ try{ localStorage.setItem('dj_a2hs_' + DJ_HOME_SLUG, 'done'); var c = document.getElementById('djA2HS'); if(c) c.remove(); var i = document.getElementById('djInstall'); if(i){ DJ_HOLD = 0; i.remove(); var go = djGoParam(); if(go){ setTimeout(function(){ try{ location.replace(go); }catch(e){ location.href = go; } }, 250); } /* installed from the browser's own menu: carry on to the app they came for, as the card's own buttons do */ } }catch(err){} });
  /* 21 Nov, Jerry through the front door: "We also need a way to show them how to put the app on
     the shortcut… for the app." The card above still appears on its own, once, on a second visit;
     this is the way to ask for it deliberately, any time. Not offered where there is nothing to
     add it to: already installed, inside a frame, or a browser with no Home Screen at all. */
  /* 1 Dec. Every Home Screen card used to sit at z-index 2147481003 while the Start menu
     sits at 2147482950, so tapping "Put Daraja on your Home Screen" in the ? menu drew the
     card UNDERNEATH the Start menu: measured, invisible and untappable, with elementFromPoint
     landing outside the card. A person asked for this card and got a blank screen, which is
     part of what Jerry watched happen. They are now at 2147482990 -- above the Start menu,
     below the tour at 2147483000 and the store's install screen at 2147483100, both of which
     still come first on purpose. */
  /* ── Where is this page actually running? ────────────────────────────────
     1 Dec. Jerry watched a first-time person open Advent Together from a test email and
     called it "the biggest problem I have in the whole App Store":

       "no one's going to know how to load the app on their phone and create an icon ...
        on hers, it says hit the share button, but there's no share button on her screen ...
        there's going to be a lot of old people and a lot of people that aren't familiar."

     There was no Share button because she was not in Safari. A link opened from Gmail,
     Facebook or Messenger runs inside THAT app's own browser, where iOS offers no Add to
     Home Screen at all. The house was showing Safari's three steps to someone who could not
     possibly follow them, and the steps were the only thing on offer.

     So the first question is not "which phone" but "which browser", and the honest answer in
     a web view is: you cannot do it here, let me get you somewhere you can.

     Returns one of:
       installed      already on the Home Screen -- never ask again
       ios-safari     iPhone or iPad in Safari: the Share steps really work
       ios-inapp      iPhone or iPad in anything else (Gmail, Facebook, Chrome, Instagram...)
       android        Android in a real browser
       android-inapp  Android inside another app's web view
       desktop        a computer, where there is no Home Screen to add to
       unknown        a phone we cannot name -- ask the person instead of guessing */
  function djWhere(){
    try{
      if(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)) return 'installed';
      var ua = navigator.userAgent || '';
      var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
      var android = /Android/.test(ua);
      /* the apps people actually arrive from */
      var social = /(FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|LinkedInApp|Line\/|Twitter|WhatsApp|Snapchat|Pinterest|MicroMessenger|YJApp)/i.test(ua);
      var googleApp = /\bGSA\/|\bGoogleApp\//.test(ua);                 /* the Google / Gmail app */
      /* On iOS every browser is Safari underneath, but only Safari ITSELF offers Add to Home
         Screen in a way an older person will find. Chrome, Firefox and Edge on iPhone are
         treated as "open it in Safari" -- that advice is never wrong, and a wrong instruction
         here is the whole fault being fixed. */
      var otherIosBrowser = ios && /\bCriOS\/|\bFxiOS\/|\bEdgiOS\/|\bOPT\/|\bDuckDuckGo\//.test(ua);
      var androidWebView = android && /\bwv\b|Version\/[\d.]+ Chrome/.test(ua);
      if(ios) return (social || googleApp || otherIosBrowser) ? 'ios-inapp' : 'ios-safari';
      if(android) return (social || googleApp || androidWebView) ? 'android-inapp' : 'android';
      if(/Mobi|Tablet/i.test(ua)) return 'unknown';
      return 'desktop';
    }catch(e){ return 'unknown'; }
  }
  /* ── the steps, written once and used by BOTH install paths ──────────────
     1 Dec, second round. Jerry on his own iPhone: "What button do you hit". The screen showed
     "Tap the Share button at the bottom of Safari" and his toolbar has no Share button at all:
     a back arrow, an address pill with a lines button at its left and reload at its right, and
     the tabs button. That is iOS 26's COMPACT layout, which is the default, and Share moved
     behind the button beside the address.
     Checked rather than taken on trust: Apple's own support page calls that the Page Menu
     button; another guide calls it More on iOS 26 and Page Menu on 27. Since its NAME is not
     dependable, the step describes where it sits and what it looks like instead, and names
     Share only once it is open. The Bottom and Top layouts still show Share in the toolbar,
     so the old wording is kept for older iOS.

     AND IT LIVES IN ONE PLACE NOW. The screen Jerry saw was installScreen() -- the one a store
     link opens -- while #1004 rebuilt homeScreenGuide(). Two copies of the same instructions,
     and I fixed one of them. That is the same shape as Advent carrying its own house. */
  function djIosMajor(){
    try{ var m = (navigator.userAgent || '').match(/(?:iPhone )?OS (\d+)[_ ]/); return m ? +m[1] : 0; }catch(e){ return 0; }
  }
  function djStepsHTML(opts){
    opts = opts || {};
    var ua = navigator.userAgent || '';
    var shareAtBottom = /iPhone|iPod/.test(ua);            /* iPad puts the toolbar at the top */
    var hidden = djIosMajor() >= 26;                        /* Compact layout: Share is behind the page menu */
    var blue = opts.blue || '#1F6BA8';
    /* v90.2 · 4 Dec 2026 — ONE STEP AT A TIME. Jerry, reading the steps on his own iPhone:
       "there could be 5 of them in a row... how would you walk somebody through each one of
       these steps one at a time?" All the steps used to show at once, and the card covered the
       very screen the person had to look at. Now one step shows, with Back and Next, and
       "See all the steps" for anyone who wants the whole list. Same words, same pictures. */
    var STEPS = [];
    var row = function(n, html){
      STEPS.push('<div data-s style="display:' + (STEPS.length ? 'none' : 'flex') + ';gap:12px;align-items:flex-start;margin:0 0 10px;text-align:left;font-size:17px">'
        + '<div aria-hidden="true" style="flex:none;width:30px;height:30px;border-radius:50%;background:' + blue + ';'
        + 'color:#fff;font-weight:900;font-size:16px;line-height:30px;text-align:center">' + n + '</div>'
        + '<div style="flex:1;min-width:0">' + html + '</div></div>');
      return '';
    };
    var small = function(t){ return '<div style="color:#55605B;font-size:14.5px">' + t + '</div>'; };
    var out = '<div data-djst="0" style="margin:0 0 10px">';
    if(hidden){
      out += row(1, 'At the ' + (shareAtBottom ? 'bottom' : 'top') + ' of the screen, find the bar with the web '
              + 'address in it. Tap the small button just to its <b>left</b> '
              + '<span style="color:' + blue + '">' + djMenuIcon(22) + '</span>.'
              + small('It has a few short lines on it, or three dots.'))
        + row(2, 'In the list that opens, tap <b>Share</b>.'
              + small('It has a square with an arrow coming out of it ' + djShareIcon(18) + '.'))
        + row(3, 'In the row of round buttons, tap <b>View More</b> \u2014 the one at the end, '
              + 'with a small arrow pointing down.'
              + small('If you can already see <b>Add to Home Screen</b>, just tap that and skip this.'))
        + row(4, 'Tap <b>Add to Home Screen</b>.')
        + row(5, 'Tap <b>Add</b>, at the top right.' + small('The icon appears with your other apps.'));
    } else {
      out += row(1, 'Tap this button <span style="color:' + blue + '">' + djShareIcon(24) + '</span> '
              + (shareAtBottom ? 'at the <b>bottom middle</b> of the screen.' : 'at the <b>top</b> of the screen.')
              + small('It is a square with an arrow coming out of it.'))
        + row(2, 'Slide the list that comes up until you see <b>Add to Home Screen</b>, and tap it.')
        + row(3, 'Tap <b>Add</b>, at the top right.' + small('The icon appears with your other apps.'));
    }
    var NB = 'font:inherit;font-weight:800;font-size:16px;min-height:44px;padding:8px 16px;border-radius:12px;cursor:pointer;';
    var GO = "var r=this.closest('[data-djst]'),s=r.querySelectorAll('[data-s]'),i=+r.getAttribute('data-djst')+D;"
      + "if(i>=0&&i<s.length){r.setAttribute('data-djst',i);for(var k=0;k<s.length;k++)s[k].style.display=k===i?'flex':'none';"
      + "r.querySelector('[data-n]').textContent='Step '+(i+1)+' of '+s.length;"
      + "r.querySelector('[data-bk]').style.visibility=i?'visible':'hidden';"
      + "r.querySelector('[data-nx]').style.display=i===s.length-1?'none':'';}";
    var ALL = "var r=this.closest('[data-djst]'),s=r.querySelectorAll('[data-s]');for(var k=0;k<s.length;k++)s[k].style.display='flex';"
      + "r.querySelector('[data-nav]').style.display='none';this.style.display='none';";
    out += STEPS.join('')
      + '<div data-nav style="display:flex;align-items:center;gap:8px;margin:2px 0 6px">'
      + '<button type="button" data-bk aria-label="Back one step" onclick="' + GO.replace('D', '-1') + '" style="' + NB + 'visibility:hidden;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622">\u2039 Back</button>'
      + '<span data-n aria-live="polite" style="flex:1;text-align:center;font-weight:700;color:#55605B;font-size:15px">Step 1 of ' + STEPS.length + '</span>'
      + '<button type="button" data-nx aria-label="Next step" onclick="' + GO.replace('D', '1') + '" style="' + NB + 'border:0;background:' + blue + ';color:#fff">Next \u203A</button></div>'
      + '<button type="button" onclick="' + ALL + '" style="font:inherit;font-size:14.5px;font-weight:700;min-height:44px;padding:4px 2px;border:0;background:transparent;color:' + blue + ';text-decoration:underline;cursor:pointer">See all the steps</button>';
    return out + '</div>';
  }
  /* the page-menu button beside the address bar: short lines, drawn rather than named */
  function djMenuIcon(size){
    var s = size || 22;
    return '<svg aria-hidden="true" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none"'
      + ' stroke="currentColor" stroke-width="2" stroke-linecap="round"'
      + ' style="vertical-align:-5px"><path d="M5 8h14"/><path d="M5 12h14"/><path d="M5 16h9"/></svg>';
  }

  /* the real iOS Share glyph, drawn rather than described, because "the share button" means
     nothing to someone who has never noticed it. */
  function djShareIcon(size){
    var s = size || 26;
    return '<svg aria-hidden="true" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none"'
      + ' stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
      + ' style="vertical-align:-6px">'
      + '<path d="M12 15V3"/><path d="M8 7l4-4 4 4"/>'
      + '<path d="M7 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2"/>'
      + '</svg>';
  }
  /* A link that jumps out of a web view into the real browser. x-safari-https:// is Apple's
     own scheme and works from most web views; the intent:// form is Chrome's on Android.
     Neither is guaranteed, which is why Copy the link is always offered beside it. */
  function djEscapeHref(where){
    try{
      var u = location.href.split('#')[0];
      if(where === 'ios-inapp') return 'x-safari-' + u;
      if(where === 'android-inapp') return 'intent://' + u.replace(/^https?:\/\//, '')
        + '#Intent;scheme=https;package=com.android.chrome;end';
      return u;
    }catch(e){ return location.href; }
  }

  /* The card for someone who cannot do it where they are standing. This is the one Jerry's
     tester needed: a link opened from an email runs inside that app's own browser, where iOS
     offers no Add to Home Screen at all. Telling her to "tap the Share button" was asking for
     something that was not on her screen.
     So it says so plainly and gives ONE action. Copy the link sits beside it because neither
     escape scheme is guaranteed from every web view, and a dead button would be the same
     fault again. */
  function djInAppCard(where, onLater){
    if(document.getElementById('djA2HS')) return;
    var inSafari = where === 'ios-inapp';
    var browser = inSafari ? 'Safari' : 'Chrome';
    var w = document.createElement('div'); w.id = 'djA2HS';
    w.setAttribute('role','dialog'); w.setAttribute('aria-label','Open this in ' + browser);
    w.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(64px + env(safe-area-inset-bottom));'
      + 'z-index:2147482990;max-width:620px;margin:0 auto;background:#FFFDF8;color:#1F2622;'
      + 'border:2px solid #C9982A;border-radius:16px;padding:14px;'
      + 'font:16px/1.5 -apple-system,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)';
    var big = 'display:flex;align-items:center;justify-content:center;gap:8px;width:100%;'
      + 'font:inherit;font-weight:800;font-size:17px;min-height:52px;padding:10px 14px;'
      + 'border-radius:14px;border:0;background:#1F6BA8;color:#fff;cursor:pointer;text-decoration:none';
    var plain = 'font:inherit;font-weight:700;min-height:44px;padding:8px 14px;border-radius:12px;'
      + 'border:1.5px solid #C9C1AE;background:#fff;color:#1F2622;cursor:pointer';
    w.innerHTML = '<div style="font-weight:900;font-size:19px;margin-bottom:6px">First, open this in ' + browser + '</div>'
      + '<p style="margin:0 0 12px">You are looking at this inside another app, and a phone will only '
      + 'add an icon from ' + browser + '. It takes one tap and you will be in the same place.</p>'
      + '<a href="' + esc(djEscapeHref(where)) + '" style="' + big + '">Open in ' + browser + ' ›</a>'
      + '<p style="margin:12px 0 8px;color:#55605B;font-size:14.5px">If that does nothing, copy the link, '
      + 'open ' + browser + ' yourself and paste it in.</p>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
      + '<button type="button" data-a="copy" style="' + plain + '">Copy the link</button>'
      + '<button type="button" data-a="later" style="' + plain + '">Not now</button></div>';
    w.addEventListener('click', function(e){
      var b = e.target && e.target.closest && e.target.closest('button[data-a]'); if(!b) return;
      if(b.getAttribute('data-a') === 'copy'){
        var done = function(){ b.textContent = '✅ Copied'; };
        try{
          var cp = navigator.clipboard && navigator.clipboard.writeText(location.href.split('#')[0]);
          if(cp && cp.then) cp.then(done, function(){ prompt('Copy this link:', location.href.split('#')[0]); });
          else prompt('Copy this link:', location.href.split('#')[0]);
        }catch(err){ try{ prompt('Copy this link:', location.href.split('#')[0]); }catch(e2){} }
        return;
      }
      w.remove(); if(typeof onLater === 'function') onLater();
    });
    document.body.appendChild(w);
  }
  /* And the card for a phone we could not name: one question, two big buttons, no guessing.
     Jerry: "maybe ask them what they have, if it's an iPhone... as an Android, do another one?" */
  function djWhichPhoneCard(onPick){
    if(document.getElementById('djA2HS')) return;
    var w = document.createElement('div'); w.id = 'djA2HS';
    w.setAttribute('role','dialog'); w.setAttribute('aria-label','Which phone do you have?');
    w.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(64px + env(safe-area-inset-bottom));'
      + 'z-index:2147482990;max-width:620px;margin:0 auto;background:#FFFDF8;color:#1F2622;'
      + 'border:2px solid #C9982A;border-radius:16px;padding:14px;'
      + 'font:16px/1.5 -apple-system,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)';
    var big = 'width:100%;font:inherit;font-weight:800;font-size:18px;min-height:56px;margin-bottom:8px;'
      + 'border-radius:14px;border:0;background:#1F6BA8;color:#fff;cursor:pointer';
    w.innerHTML = '<div style="font-weight:900;font-size:19px;margin-bottom:8px">Which phone do you have?</div>'
      + '<button type="button" data-p="ios-safari" style="' + big + '">iPhone or iPad</button>'
      + '<button type="button" data-p="android" style="' + big + '">Android</button>'
      + '<button type="button" data-p="later" style="font:inherit;font-weight:700;min-height:44px;'
      + 'padding:8px 14px;border-radius:12px;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622;cursor:pointer">Not now</button>';
    w.addEventListener('click', function(e){
      var b = e.target && e.target.closest && e.target.closest('button[data-p]'); if(!b) return;
      var p = b.getAttribute('data-p'); w.remove();
      if(p !== 'later' && typeof onPick === 'function') onPick(p);
    });
    document.body.appendChild(w);
  }

  function djHomeScreenOff(){
    try{
      if(embedded) return true;
      if(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)) return true;
      var ua = navigator.userAgent || '';
      var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
      /* 1 Dec: a phone we cannot name still has a Home Screen. It used to be refused outright,
         so the ? menu row vanished for anyone on a browser this list has not met -- and the
         person least likely to be on a browser we recognise is exactly the person Jerry is
         worried about. It asks them instead. A computer is still refused: nothing to add to. */
      if(!ios && !/Android/.test(ua) && /Mobi|Tablet/i.test(ua)) return false;
      return !(ios || /Android/.test(ua));
    }catch(e){ return true; }
  }
  function homeScreenGuide(force){
    if(document.getElementById('djA2HS')) return;
    /* 22 Nov: never behind, or straight after, the install screen — that was the pile-up. */
    if(!force && (djHold() || window.__djIS)) return;
    if(!force && (DJ_TOURED || document.getElementById('djSetup'))) return;   /* 26 Nov: not on the visit that already had a welcome tour, a welcome card or the setup offer — next time */
    try{
      var ua = navigator.userAgent || '';
      var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
      force = force === true || /[?&]dj_a2hs=1/.test(location.search);
      /* v66 (15 Oct, Jerry: "there should be a way to load it on their Home Screen easier"): Android too. Chrome hands us
         its install prompt, so there it is ONE tap (Install); without it, the card shows Chrome's own two taps. */
      var android = /Android/.test(ua), bip = window.__djBIP || null;
      /* if they told us which phone they have, that answer beats anything the user agent says */
      try{ if(window.__djPhone === 'ios-safari'){ ios = true; android = false; }
           else if(window.__djPhone === 'android'){ android = true; ios = false; } }catch(err){}
      var installed = navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
      /* 1 Dec: a phone we cannot name used to be turned away here, before it could be asked
         what it was. That is the wrong way round: the person on an unrecognised browser is
         exactly the person who most needs the help. A computer is still turned away. */
      var unknownPhone = (!ios && !android && /Mobi|Tablet/i.test(ua));
      if(embedded || installed || (!ios && !android && !unknownPhone) || (!force && !ios && !unknownPhone && !bip)) return;
      if(!force && guestVisit()) return;
      if(!force && /\/(welcome|watch\.html|feedback-studio|testers|help|testday|control|safety)(\/|$)/.test(location.pathname)) return;   /* v47: tester and helper pages are visited, not kept */
      /* 1 Dec, from the store: this card slid up over the app cards the moment Jerry tapped a
         group button. The store is where a person is CHOOSING; interrupting them there is the
         opposite of helping. So it never comes up by itself on the store, and any page can say
         window.DJ_A2HS = false to the same effect. The ? menu's own entry is untouched: asking
         for it still works everywhere. */
      try{ if(!force && window.DJ_A2HS === false) return; }catch(err){}
      if(!force && /\/shop(\/|$)/.test(location.pathname)) return;
      var key = 'dj_a2hs_' + DJ_HOME_SLUG, st = localStorage.getItem(key) || '';   /* 22 Nov: one icon, one record */
      if(st === 'done' || st === 'no') return;
      var visits = parseInt(st || '0', 10) || 0;
      if(!force && visits < 1){ if(!window.__djA2C){ window.__djA2C = 1; localStorage.setItem(key, String(visits + 1)); } return; }   /* first visit: just count (once, even if Chrome's prompt calls again) */
      if(!force && cardOpen()){ setTimeout(function(){ homeScreenGuide(force); }, 4000); return; }   /* v47: wait until the welcome card is closed */
      /* 1 Dec. BEFORE anything else: can they even do it from where they are standing?
         In a web view -- a link opened from Gmail, Facebook, Messenger -- there is no Add to
         Home Screen, so neither the steps NOR the walk to the front door is any use. This is
         the fault Jerry watched happen: "it says hit the share button, but there's no share
         button on her screen." Say so, and give one way out.
         'later' leaves the counter alone so it offers again next time, because they have not
         refused anything -- they have been sent somewhere else to do it. */
      var whereNow = djWhere();
      if(whereNow === 'ios-inapp' || whereNow === 'android-inapp'){
        djInAppCard(whereNow, function(){ try{ localStorage.setItem(key, '0'); }catch(err){} });
        return;
      }
      /* and if we cannot name the phone, ask rather than guess wrong at them */
      if(whereNow === 'unknown'){
        djWhichPhoneCard(function(pick){
          try{ window.__djPhone = pick; }catch(err){}
          homeScreenGuide(true);
        });
        return;
      }
      var name = (document.title || 'this app').split(/ [—·|-] /)[0].trim();
      var shareAtBottom = /iPhone|iPod/.test(ua);   /* iPad puts Share at the top */
      /* 22 Nov: one Daraja icon. Inside an app this card cannot do the job itself - Safari's Add
         to Home Screen bookmarks the page you are standing on, so following its steps here would
         make a Who's Coming icon, which is the thing Jerry decided against. So in an app it makes
         the offer and walks them to the front door, where the steps really do add Daraja. On the
         front door it is the card it always was. */
      if(!djFrontDoor()){
        var bkb = document.getElementById('djBackup'), bkbs = bkb ? bkb.querySelectorAll('button') : [];
        var wA = document.createElement('div'); wA.id = 'djA2HS'; wA.setAttribute('role','dialog'); wA.setAttribute('aria-label','Put Daraja on your Home Screen');
        wA.style.cssText = 'position:fixed;left:10px;right:10px;' + (shareAtBottom ? 'bottom:calc(64px + env(safe-area-inset-bottom));' : 'top:calc(64px + env(safe-area-inset-top));')
          + 'z-index:2147482990;background:#FFFDF8;color:#1F2622;border:1.5px solid #C9982A;border-radius:16px;padding:14px 14px 12px;'
          + 'font:15px/1.45 -apple-system,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)';
        var btnA = 'font:inherit;font-weight:800;min-height:44px;padding:8px 14px;border-radius:12px;border:0;background:#2F6E52;color:#fff;cursor:pointer';
        var plain = 'font:inherit;font-weight:700;min-height:44px;padding:8px 14px;border-radius:12px;border:1px solid #C9C1AE;background:#fff;color:#1F2622;cursor:pointer';
        var nameA = (document.title || 'this app').split(/ [\u2014\u00b7|-] /)[0].trim().replace(/[<>&]/g, '');
        /* 1 Dec, Jerry's standard for tonight: "simple words, no slang, assume they do not know
           what an app or an icon is." The old line was "Daraja holds X and the rest behind one
           icon. Add it once and they all open from there, full screen." -- which asks you to
           already know what an icon is and what holding apps behind one means. */
        wA.innerHTML = '<div style="font-weight:800;font-size:17px;margin-bottom:6px">Keep this on your phone</div>'
          + '<p style="margin:0 0 10px">You can put a picture of Daraja on your phone screen, next to your other things. '
          + 'Tap it and your apps are there, ' + (/^(shop|store)$/.test(slugOf()) ? 'the store' : esc(nameA)) + ' included. '
          + 'You only do this once.</p>'
          /* the line Jerry asked for after choosing one icon. To undo it, say "take the save-a-copy
             line off the Home Screen card". Only where the app really has a Save a copy button to
             offer, and it says "can" because whether a Home Screen app starts with its own clean
             slate is an iOS question no cloud chat has been able to settle. */
          + (bkbs[0] ? '<p style="margin:0 0 10px;color:#55605B;font-size:14px">Already put things in here? Save a copy first \u2014 a Home Screen app can start with its own clean slate.</p>' : '')
          + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
          + '<button type="button" data-a="go" style="' + btnA + '">\u{1F4F2} Show me how</button>'
          + (bkbs[0] ? '<button type="button" data-a="save" style="' + plain + '">Save a copy</button>' : '')
          + '<button type="button" data-a="later" style="' + plain + '">Later</button>'
          + '<button type="button" data-a="no" style="font:inherit;font-weight:700;min-height:44px;padding:8px 14px;border-radius:12px;border:0;background:transparent;color:#55605B;cursor:pointer">Don\u2019t ask again</button></div>';
        wA.addEventListener('click', function(e){
          var bb = e.target && e.target.closest && e.target.closest('button[data-a]'); if(!bb) return;
          var aa = bb.getAttribute('data-a');
          if(aa === 'save'){ try{ bkbs[0].click(); }catch(err){} return; }
          if(aa === 'go'){ wA.remove(); djToFrontDoor(location.href); return; }
          try{ localStorage.setItem('dj_a2hs_' + DJ_HOME_SLUG, aa === 'no' ? 'no' : '0'); }catch(err){}
          wA.remove();
        });
        document.body.appendChild(wA);
        return;
      }
      var w = document.createElement('div'); w.id = 'djA2HS'; w.setAttribute('role','dialog'); w.setAttribute('aria-label','Put this app on your Home Screen');
      w.style.cssText = 'position:fixed;left:10px;right:10px;' + (shareAtBottom ? 'bottom:calc(64px + env(safe-area-inset-bottom));' : 'top:calc(64px + env(safe-area-inset-top));')
        + 'z-index:2147482990;background:#FFFDF8;color:#1F2622;border:1.5px solid #C9982A;border-radius:16px;padding:14px 14px 12px;'
        + 'font:15px/1.45 -apple-system,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)';
      var btn = 'font:inherit;font-weight:800;min-height:44px;padding:8px 14px;border-radius:12px;border:0;background:#2F6E52;color:#fff;cursor:pointer';
      w.innerHTML = '<div style="font-weight:800;font-size:17px;margin-bottom:6px">Keep ' + name.replace(/[<>&]/g,'') + ' on your Home Screen</div>'
        + (!ios ? (bip ? '<p style="margin:0 0 10px">One tap puts it next to your other apps. It opens full screen, and every Daraja app is inside.</p>'
            + '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-a="install" style="' + btn + '">📲 Install ' + name.replace(/[<>&]/g,'') + '</button>'
          : '<ol style="margin:0 0 10px 20px;padding:0"><li>Tap the <b>⋮</b> menu at the top right of Chrome</li><li>Tap <b>Add to Home screen</b> (or <b>Install app</b>)</li><li>Tap <b>Install</b>. It opens like any other app, full screen.</li></ol>'
            + '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-a="done" style="' + btn + '">I did it</button>')
          + '<button type="button" data-a="later" style="font:inherit;font-weight:700;min-height:44px;padding:8px 14px;border-radius:12px;border:1px solid #C9C1AE;background:#fff;color:#1F2622;cursor:pointer">Later</button>'
          + '<button type="button" data-a="no" style="font:inherit;font-weight:700;min-height:44px;padding:8px 14px;border-radius:12px;border:0;background:transparent;color:#55605B;cursor:pointer">Don’t ask again</button></div>' : '')
        /* 1 Dec. The steps were an <ol> of three lines with an emoji arrow standing in for the
           Share button. Jerry, watching a first-time person: "there's going to be a lot of old
           people and a lot of people that aren't familiar... we got to make sure we get it
           right." So each step is its own row with a big number, the Share button is DRAWN as
           the glyph iOS actually shows rather than named, and the step says where on the screen
           to look -- bottom middle on an iPhone, top on an iPad. */
        /* 1 Dec: the same one copy the store's install screen uses. It was written out twice
           here and there, and only one of them learned about iOS 26. */
        + (!ios ? '' : djStepsHTML()
        + '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-a="done" style="font:inherit;font-weight:800;min-height:44px;padding:8px 14px;border-radius:12px;border:0;background:#2F6E52;color:#fff;cursor:pointer">I did it</button>'
        + '<button type="button" data-a="later" style="font:inherit;font-weight:700;min-height:44px;padding:8px 14px;border-radius:12px;border:1px solid #C9C1AE;background:#fff;color:#1F2622;cursor:pointer">Later</button>'
        + '<button type="button" data-a="no" style="font:inherit;font-weight:700;min-height:44px;padding:8px 14px;border-radius:12px;border:0;background:transparent;color:#55605B;cursor:pointer">Don’t ask again</button></div>')
        + (ios && shareAtBottom ? '<div aria-hidden="true" style="position:absolute;left:50%;bottom:-30px;transform:translateX(-50%);font-size:28px;line-height:1;color:#C9982A">&#x2B07;</div>' : '');
      w.addEventListener('click', function(e){
        var b = e.target && e.target.closest && e.target.closest('button[data-a]'); if(!b) return;
        var a = b.getAttribute('data-a');
        if(a === 'install' && bip){ bip.prompt(); bip.userChoice.then(function(c){ localStorage.setItem(key, c && c.outcome === 'accepted' ? 'done' : '0'); }).catch(function(){}); window.__djBIP = null; w.remove(); return; }
        if(a === 'done' || a === 'no') localStorage.setItem(key, a); else localStorage.setItem(key, '0');   /* later: ask again in two visits */
        w.remove();
      });
      document.body.appendChild(w);
    }catch(e){}
  }

  /* ── 10b · the install screen, for someone arriving from the store (22 Nov 2026) ──
     Jerry: "I'd also like to improve the store so we download an app that has an icon on it
     right away rather than having to horse around and download it and all that stuff."

     WHAT HE WAS SEEING. Measured on an iPhone 13 before a line of this was written: a first
     open of whoscoming built four things in two and a half seconds — the welcome tour at
     1.0s (full screen, 72% shade), the greeting at 1.5s and the Home Screen card at 2.5s,
     both UNDERNEATH it, plus the app's own first card. The greeting spent its whole eight
     seconds invisible under the shade, and the Home Screen card — the one thing he wanted
     seen — was buried deepest of all. That is the horsing around.

     SO: a link from the store carries ?dj_install=1, and that one screen comes first and
     alone. Nothing else is let up until it is answered — the tour waits, the greeting waits,
     the start menu waits, and the app's own card is covered. One answer either way and the
     app opens as normal. It never appears once the app is installed, inside a frame, or in a
     browser with no Home Screen at all, which includes every laptop: there a store link just
     opens the app.

     It sits ABOVE the tour on purpose, 2147483100 against 2147483000. Merely equal would have
     made it a race between two setTimeouts, which is the fault being fixed. */
  var DJ_HOLD = 0;
  function djHold(){ return DJ_HOLD === 1; }
  window.djHoldOn = djHold;
  function djFromStore(){ try{ return /[?&]dj_install=1/.test(location.search); }catch(e){ return false; } }
  function djAppName(){ return (document.title || 'this app').split(/ [—·|-] /)[0].trim(); }
  function djAppIcon(){
    try{ var l = document.querySelector('link[rel="apple-touch-icon"]');
      if(l && l.getAttribute('href')) return l.getAttribute('href'); }catch(e){}
    return 'icon.svg';
  }
  /* 22 Nov, later the same night. Jerry was asked whether the store should hand out an icon per
     app or one Daraja icon that holds them all, and chose ONE DARAJA ICON. That is not a wording
     change, it is a different install, and the reason is in how phones actually work:

       - iOS does not install a manifest. Safari's Add to Home Screen bookmarks THE PAGE YOU ARE
         ON, with that page's apple-touch-icon and title. Stand on /whoscoming/ and you get a
         Who's Coming icon, whatever any manifest says.
       - Android installs the manifest OF THE PAGE YOU ARE ON. Same result.

     So one Daraja icon cannot be offered from inside an app at all - the person has to be
     standing on the front door when they add it. The store's Get links therefore go to
     home/?dj_install=1&go=<the app>, the front door shows this screen, and whichever way they
     answer it they are sent straight on to the app they tapped. An app reached with the marker
     any other way forwards itself there once. */
  var DJ_HOME_SLUG = 'home';
  var DJ_SITE = 'https://jerrywins1.github.io/daraja-apps/';
  /* Where the front door lives. The first version worked this out by walking up from the current
     path, which was wrong for the eight apps under "Apps (installable site)/": it sent them to
     /Apps (installable site)/home/, a page that does not exist. The live address is already
     hardcoded a few lines further down for control/ai.json, so it is hardcoded here too, and
     anything not on the live site is taken to be a copy served from the repo root, which is what
     every local server and every check here does. */
  function djSiteBase(){
    try{ if(location.href.indexOf(DJ_SITE) === 0) return DJ_SITE; }catch(e){}
    try{ return location.origin + '/'; }catch(e){ return '/'; }
  }
  /* Never an open redirect: only a page on this site. And never THIS page, which is not a
     theoretical worry — the first version passed an empty string straight to new URL(), which
     resolves to the current address, so answering the screen on the front door with no app to go
     on to sent the person back to the same URL, marker and all, and the screen came straight back.
     An endless loop, caught by the check that asks whether tapping Install really calls Chrome. */
  function djSafeGo(u){
    var v = String(u || '').trim(); if(!v) return '';
    try{
      var a = new URL(v, location.href);
      if(a.href.indexOf(djSiteBase()) !== 0) return '';
      var here = location.href.split('#')[0], there = a.href.split('#')[0];
      return there === here ? '' : a.href;
    }catch(e){ return ''; }
  }
  function djGoParam(){ try{ return djSafeGo(new URLSearchParams(location.search).get('go') || ''); }catch(e){ return ''; } }
  /* 1 Dec. There is ONE page now. Jerry put Daraja on his Home Screen, tapped it, landed on
     the old front door and did not recognise it, so home/ was made to hand straight on to the
     store (#1017). That broke a loop into the house: from the store the ? menu offered "Show
     me how", which walked to home/, which forwarded back to the store, which offered it again.
     The suite caught it -- "answering it with nowhere to go on to does not loop" came back
     pointing at /shop/.
     So the store counts as the front door. It is where the icon is added from, and the icon
     Jerry ended up with on his own phone is called Daraja Store. The storage key still uses
     DJ_HOME_SLUG, so nobody's "already added it" is forgotten. */
  /* v90.3 · 4 Dec 2026 — MY APPS. Jerry: "I would have a Daraja Studio app. I open that, and then any of
     my personal apps could be on there. I get another button for the store. Then you only have to
     download the shortcut once." He saw a picture and said "Yes, build it". So home/ is a real page
     again (Daraja · My apps) and it no longer forwards to the store, which means the store stops
     counting as the front door: the picture is added from My apps, is called Daraja, and opens My apps.
     To undo: put the two store names back in the line below and restore home/ v1.10. */
  function djFrontDoor(){ var s = slugOf(); return s === DJ_HOME_SLUG; }
  /* The list My apps shows. Written on this phone only, never sent: which app folders were opened,
     when, and under what name. Not for a guest answering a link, a test copy, a page inside a frame,
     the crisis tool, or the pages that are visited rather than kept. */
  function djMyAppsNote(){
    try{
      if(embedded || guestVisit() || window.__djSandbox || djFrontDoor() || crisisPage()) return;
      var base = '/'; try{ base = new URL(djSiteBase()).pathname; }catch(e){}
      var p = decodeURIComponent(location.pathname).replace(/\/index\.html$/, '').replace(/\/beta\/?$/, '');
      if(p.indexOf(base) === 0) p = p.slice(base.length);
      p = p.replace(/^\/+|\/+$/g, '').toLowerCase();
      if(!p || /\.[a-z0-9]+$/.test(p)) return;
      if(/(^|\/)(shop|store|home|install|help|welcome|control|whats-new|testers|testday|feedback-studio|founding|join|start|story|house|give|kenya|friends|business|organize|church-apps|church)$/.test(p)) return;
      var rec = {}; try{ rec = JSON.parse(localStorage.getItem('dj_myapps') || '{}') || {}; }catch(e){ rec = {}; }
      var m = /[?&]mode=([a-z0-9_-]+)/i.exec(location.search || '');
      var old = rec[p] || {};
      rec[p] = { t: Date.now(), n: djAppName().slice(0, 40), m: m ? m[1].toLowerCase() : (old.m || '') };
      var ks = Object.keys(rec);
      if(ks.length > 60){ ks.sort(function(a, b){ return (rec[a].t || 0) - (rec[b].t || 0); }); for(var i = 0; i < ks.length - 60; i++) delete rec[ks[i]]; }
      localStorage.setItem('dj_myapps', JSON.stringify(rec));
    }catch(e){}
  }
  function djToFrontDoor(go){
    var u = djSiteBase() + DJ_HOME_SLUG + '/?dj_install=1';
    if(go) u += '&go=' + encodeURIComponent(go);
    try{ location.replace(u); }catch(e){ location.href = u; }
  }
  function installScreen(){
    if(!djFromStore() || document.getElementById('djInstall') || !document.documentElement) return;
    var key;
    try{
      if(djHomeScreenOff() || guestVisit()) return;
      key = 'dj_a2hs_' + DJ_HOME_SLUG;   /* one icon, so one record of having it */
      var g0 = djGoParam();
      /* v90.3: someone who already said "I've added it" and came from an app goes straight on, as
         before. With nowhere to go on to, they ASKED for the steps (the how-to page's button, or the
         button on My apps), so they get them again instead of a page with no explanation. */
      if(localStorage.getItem(key) === 'done' && (g0 || !djFrontDoor())){ if(g0 && djFrontDoor()) location.replace(g0); return; }
      /* the marker reached an app rather than the front door: send it where it can be answered */
      if(!djFrontDoor()){ djToFrontDoor(location.href.replace(/([?&])dj_install=1&?/, '$1').replace(/[?&]$/, '')); return; }
      /* v90.3: Chrome or Firefox on an iPhone, or a link opened inside Gmail or Facebook. This screen
         showed Safari's steps there, and those buttons are not on that screen. Same card the ? menu
         path has used since 1 Dec: open it in Safari, or copy the link. */
      var wn = djWhere();
      if(wn === 'ios-inapp' || wn === 'android-inapp'){
        djInAppCard(wn, function(){ var gl = djGoParam(); if(gl){ try{ location.replace(gl); }catch(e2){ location.href = gl; } } });
        return;
      }
    }catch(e){ return; }
    DJ_HOLD = 1; window.__djIS = 1;
    var ua = navigator.userAgent || '';
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var shareAtBottom = /iPhone|iPod/.test(ua);
    var name = 'Daraja';
    var goTo = djGoParam(), goName = '';
    /* 1 Dec. Jerry, from a store link: "One icon for every Daraja app, Index.Html included."
       go= pointed at shop/index.html and the name was taken off the FILE. Drop a trailing file
       name first, then ask the catalogue what the app is really called, and say nothing at all
       rather than something that looks like a mistake.

       9 Dec: it still said "Whoscoming included" -- a folder name with a capital letter on the
       front, which is the same fault in a smaller hat. The catalogue WAS being asked; it just is
       not loaded yet when this paints, because the screen comes up the moment the marker is seen
       and the app list is fetched. So the fallback did the talking almost every time, and only
       looked right for apps whose folder happens to match their name.

       THE FALLBACK IS GONE. There is no way to turn a folder into a name: who-is-coming,
       whoscoming and ourtable are not "Who's Coming" and "Our Table" by any rule. If the
       catalogue does not know the app, the sentence simply stops at "One icon for every Daraja
       app." -- which is true, and is what the 1 Dec note above already said to do.

       And rather than settle for that, it now goes and gets the list, then paints again. */
    var goSeg = '';
    /* TWO LISTS, TWO SHAPES, and this is why the 1 Dec fix never worked. The store catalogue is
       an object keyed by app: APPS.whoscoming.name === "Who\u2019s Coming". The front door keeps
       its OWN list, an array of {k, em, n, f, sub}. This screen only ever runs on the front door
       -- an app carrying the marker forwards there, a few lines above -- so APPS[seg] was always
       undefined and the name always came from the folder. Read both shapes. */
    function nameFromCatalogue(){
      try{
        if(!goSeg) return '';
        if(/^(shop|store)$/i.test(goSeg)) return 'the Daraja store';
        if(typeof APPS === 'undefined' || !APPS) return '';
        if(Array.isArray(APPS)){
          for(var i = 0; i < APPS.length; i++){
            var a = APPS[i]; if(!a) continue;
            var k = a.k || String(a.f || '').replace(/\/$/, '');
            if(k === goSeg) return a.n || a.name || '';
          }
          return '';
        }
        return (APPS[goSeg] && (APPS[goSeg].name || APPS[goSeg].n)) || '';
      }catch(e){ return ''; }
    }
    try{ if(goTo){
      var path = goTo.replace(/[?#].*$/, '').replace(/\/[^\/]*\.[a-z0-9]+$/i, '').replace(/\/$/, '');
      var seg = path.split('/').pop() || '';
      if(/^(shop|store)$/i.test(seg) || /^[a-z0-9][a-z0-9-]*$/i.test(seg)) goSeg = seg;
      goName = nameFromCatalogue();
    } }catch(e){}
    var w = document.createElement('div'); w.id = 'djInstall';
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.setAttribute('aria-label', 'Put ' + name + ' on your Home Screen');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:#F7F4EC;color:#1F2622;'
      + 'font:17px/1.5 -apple-system,system-ui,sans-serif;overflow:auto;-webkit-overflow-scrolling:touch;'
      + 'padding:calc(26px + env(safe-area-inset-top)) 20px calc(26px + env(safe-area-inset-bottom));box-sizing:border-box';
    var card = document.createElement('div');
    card.style.cssText = 'max-width:460px;margin:0 auto;text-align:center';
    w.appendChild(card);
    function paint(){
      var bip = window.__djBIP || null;
      var BTN = 'font:inherit;font-weight:800;font-size:18px;min-height:56px;padding:12px 18px;border-radius:14px;border:0;background:#2F6E52;color:#fff;cursor:pointer;width:100%;max-width:340px';
      var LNK = 'font:inherit;font-size:15px;font-weight:700;color:#55605B;background:none;border:0;min-height:48px;padding:10px;cursor:pointer;text-decoration:underline';
      var OL = 'text-align:left;margin:0 auto 18px;padding-left:24px;max-width:340px';
      /* 1 Dec: the same steps the ? menu uses, from djStepsHTML, instead of a second copy.
         This screen is the one Jerry met from a store link, and it still said "Tap the Share
         button at the bottom of Safari" after #1004 rebuilt the other path. */
      var steps = ios
        ? djStepsHTML({ blue: '#2F6E52' })
        : (bip ? '' : '<ol style="' + OL + '"><li style="margin-bottom:8px">Tap the <b>&#x22EE;</b> menu at the top right of Chrome</li>'
          + '<li style="margin-bottom:8px">Tap <b>Add to Home screen</b> (or <b>Install app</b>)</li>'
          + '<li>Tap <b>Install</b></li></ol>');
      card.innerHTML = '<img id="djInstallIcon" src="' + esc(djFrontDoor() ? 'icon-180.png' : djAppIcon()) + '" alt="" width="96" height="96" style="width:96px;height:96px;border-radius:22px;display:block;margin:0 auto 14px;box-shadow:0 6px 18px rgba(0,0,0,.18)">'
        + '<div style="font-weight:900;font-size:24px;line-height:1.25;margin-bottom:6px">' + esc(name) + '</div>'
        + '<p style="margin:0 0 6px;color:#55605B;font-size:16px">Put it on your Home Screen and it opens like any other app — full screen, straight from the icon.</p>'
        /* Jerry approved the line above at 05:06 on 22 Nov and it is unchanged. The one below is
           new and is mine: one icon means the person who tapped Get on an app has to be told
           where that app went. To undo it, say "drop the second line on the install screen". */
        + '<p style="margin:0 0 18px;color:#55605B;font-size:15px">One icon for every Daraja app'
        + (goName ? ', ' + esc(goName) + ' included' : '') + '.' + (goTo ? ' You go straight there next.' : '') + '</p>'
        + steps
        + '<button type="button" data-a="' + (!ios && bip ? 'install' : 'did') + '" style="' + BTN + '">'
        + (!ios && bip ? '\u{1F4F2} Install ' + esc(name) : 'I’ve added it') + '</button>'
        + '<div style="margin-top:10px"><button type="button" data-a="skip" style="' + LNK + '">' + (goTo ? 'Not now, just open it' : 'Not now') + '</button></div>';
    }
    paint();
    /* Chrome decides a page is installable on its own schedule, and on a cold load it is
       usually AFTER this screen is up. The old card could not take a late prompt at all —
       its first line was "if the card exists, do nothing" — so on Android it showed three
       manual steps and never became the one-tap Install, measured 22 Nov. This takes it. */
    w.__up = function(){ if(w.parentNode) paint(); };
    /* the list was not there when this painted, so go and get it and say the real name */
    if(goSeg && !goName && typeof loadApps === 'function'){
      try{ loadApps(function(){ try{ var n = nameFromCatalogue(); if(n && w.parentNode){ goName = n; paint(); } }catch(e){} }); }catch(e){}
    }
    function close(how){
      DJ_HOLD = 0;
      try{ localStorage.setItem(key, how); }catch(e){}
      if(w.parentNode) w.parentNode.removeChild(w);
      var go = djGoParam();
      if(go){ setTimeout(function(){ try{ location.replace(go); }catch(e){ location.href = go; } }, 250); return; }
      /* 9 Dec: with nowhere to go on to, this left dj_install=1 sitting in the address. The
         screen was answered and gone, but the marker that summons it was still there, so a
         reload, a back, or anything that returned to that address put the full-screen takeover
         up again. Take the marker out of the bar as we leave. replaceState, so there is nothing
         new to go back to -- and it changes only the address, never where anyone lands. */
      try{
        if(/[?&]dj_install=1/.test(location.search)){
          var clean = location.pathname + location.search.replace(/([?&])dj_install=1&?/, '$1').replace(/[?&]$/, '') + location.hash;
          history.replaceState(null, '', clean);
        }
      }catch(e){}
      /* one at a time, never both: the setup offer takes its turn once this is answered */
      setTimeout(function(){ try{ setupOffer(); }catch(e){} }, 400);
    }
    w.addEventListener('click', function(e){
      var b = e.target && e.target.closest && e.target.closest('button[data-a]'); if(!b) return;
      var a = b.getAttribute('data-a'), bip = window.__djBIP || null;
      if(a === 'install' && bip){
        window.__djBIP = null;
        try{ bip.prompt(); bip.userChoice.then(function(c){ close(c && c.outcome === 'accepted' ? 'done' : '0'); }, function(){ close('0'); }); }
        catch(err){ close('0'); }
        return;
      }
      close(a === 'did' ? 'done' : '0');
    });
    document.documentElement.appendChild(w);
  }

  /* ── 10c · Make it mine — the interview, the report it builds, and the profile (22 Nov 2026) ──
     Jerry: "a way for you to interview the user to see what they would like to see in the system,
     and they could give you something, and then you determine the questions to ask, and then
     either build what they're looking for or add it to the system as a feature… like 'I would
     like to have a report', and then ask him what's on the report that would be special for
     them… If you can build those into all the AI logic, that'd be really cool."

     THE LINE THAT HOLDS, and everything below is built around it: the AI ARRANGES WHAT THE APP
     ALREADY HAS. It never writes code onto the phone, it never invents a number, and a report
     says where each figure came from. A plan that names a figure this app does not keep is not
     rendered blank and it is not guessed at — it is dropped, and the report says it was dropped.

     ONE CONFIRMATION FOR A WHOLE INTERVIEW, not one per question. The door's own rule since
     15 November is that the words are shown before they are sent, and that rule is kept: the
     interview shows what is about to go, in full, once, before the first question — including
     that each answer tapped afterwards goes the same way. Four confirm sheets inside one
     four-question interview would be the pile-up of 21 November wearing a different hat, and a
     sheet nobody reads is worse than one they do. */

  /* Per app, not shared. The four questions ask about THIS app ("what will you mostly use this
     for"), so one answer cannot stand for all of them — and a per-app key goes with that app's
     own Start fresh, which a shared one must not. myKeys() is told to own both names. */
  function djProfileKey(){ return 'dj_profile_' + djRefKey(slugOf()); }
  function djProfile(){ try{ return JSON.parse(localStorage.getItem(djProfileKey()) || '{}') || {}; }catch(e){ return {}; } }
  function djProfileSet(p){ try{ localStorage.setItem(djProfileKey(), JSON.stringify(p || {})); }catch(e){} }
  function djReportsKey(){ return 'dj_reports_' + djRefKey(slugOf()); }
  function djReports(){ try{ return JSON.parse(localStorage.getItem(djReportsKey()) || '[]') || []; }catch(e){ return []; } }
  function djReportsSet(a){ try{ localStorage.setItem(djReportsKey(), JSON.stringify(a || [])); }catch(e){} }

  /* Nowhere near a kids' page or the crisis tool, and not on the pages that are visited
     rather than kept. Same list the rest of the house uses. */
  function djMineOff(){
    try{
      /* An app says no with window.DJ_MINE = false. Church HQ asked whether an internal tool
         should be exempt — that is its own chat's call, not this one's, so the house gives them
         the switch rather than deciding about their app from here. The test copy is already
         exempt, which is why church-demo never saw any of it. */
      if(window.DJ_MINE === false) return true;
      /* 29 Nov, from the tester pack (#879): a test copy was exempt from Make it mine, so the
         testers could not test it at all and the steps had to come out of Our Table and Kenya
         Business Manager. The exemption is still right by default -- a casual test copy should
         not be interrupted by a set-up offer -- so the tester page turns it on deliberately
         instead, with dj_mine=1 on the test copy's URL (or window.DJ_MINE = true).
         IT LIFTS THE SANDBOX EXEMPTION AND NOTHING ELSE. A kids' page, the crisis tool, a
         guest answering a reply link and an embedded copy stay exempt whatever the URL says:
         those are not about tidiness, and a flag in a link must not be able to undo them. */
      var askedFor = false;
      try{ askedFor = window.DJ_MINE === true || /[?&]dj_mine=1/.test(location.search); }catch(e){}
      if(embedded || kidsPage() || crisisPage() || guestVisit()) return true;
      if(djSandbox() && !askedFor) return true;
      return /\/(welcome|testers|help|testday|control|whats-new|thanks|inspect|watch\.html)(\/|$)/.test(location.pathname);
    }catch(e){ return true; }
  }

  /* ── what this app can put in a report ──────────────────────────────────────
     An app says what it has with window.djReportSource = { name, fields:[{key,label,kind}], get(period) }.
     kind is 'number', 'text', 'list' (array of strings) or 'table' (array of arrays, first row the
     headings). get(period) returns { key: value } and may leave a key out.

     The house ships its own source so the engine is real in EVERY app from the first day instead
     of waiting on 54 chats, and so there is something to drive in a test. Everything in it is
     already on this phone and was put there by the house itself. */
  function djHouseSource(){
    return {
      name: 'Daraja',
      fields: [
        { key: 'days_here',  label: 'days you have opened this app',            kind: 'number' },
        { key: 'apps_here',  label: 'Daraja apps with something saved on this phone', kind: 'number' },
        { key: 'app_list',   label: 'which Daraja apps those are',              kind: 'list' },
        { key: 'problems',   label: 'problems this app recorded',               kind: 'number' },
        { key: 'problem_list', label: 'what those problems said',               kind: 'list' },
        { key: 'text_size',  label: 'your text size setting',                   kind: 'text' }
      ],
      get: function(){
        var out = {}, slug = slugOf();
        try{ var h = JSON.parse(localStorage.getItem('dj_hello_' + slug) || '{}'); out.days_here = h.days || 0; }catch(e){}
        var names = [];
        try{
          for(var k in OWNS){ if(!Object.prototype.hasOwnProperty.call(OWNS, k)) continue;
            var own = OWNS[k], hit = false;
            for(var i = 0; i < (own.k || []).length; i++){ if(localStorage.getItem(own.k[i]) != null){ hit = true; break; } }
            if(hit) names.push(k);
          }
        }catch(e){}
        out.apps_here = names.length; out.app_list = names.sort();
        var pr = djProblems();
        out.problems = pr.length;
        out.problem_list = pr.slice(0, 10).map(function(p){ return (p.t || '') + ' — ' + (p.m || ''); });
        var z = textSize();
        out.text_size = z === 1 ? 'normal' : (z > 1 ? 'larger (' + z + '×)' : 'smaller (' + z + '×)');
        return out;
      }
    };
  }
  function djSource(){ return window.djReportSource || djHouseSource(); }

  /* ── the interview ──────────────────────────────────────────────────────────
     djAI.interview({ kind:'report'|'idea', goal:'…' }). One question at a time, each with
     tappable answers where the AI can offer them and a box where it cannot, and it stops as
     soon as it knows enough. Up to MAX_Q questions, so the number of asks is knowable and can
     be said out loud before it starts — an interview is several asks against the daily cap and
     somebody paying for it should be told that first. */
  var IV_MAX_Q = 5;
  function ivWordsFor(st){
    var s = djSource(), f = (s.fields || []).map(function(x){ return x.key + ' (' + x.label + ')'; }).join('; ');
    var p = djProfile();
    var who = p.use ? ('\nThe person says they use this app for: ' + p.use + '.') : '';
    var base = 'You are interviewing someone who uses an app called "' + (document.title || 'this app').split(/ [—·|-] /)[0].trim()
      + '". They said what they want in their own words below. Ask ONE short question at a time to find out exactly what they want, '
      + 'and stop as soon as you know enough. Never ask more than ' + IV_MAX_Q + ' questions in total. '
      + 'Offer tappable answers whenever you reasonably can.' + who + '\n\n';
    /* 22 Nov, from the Ahead of It chat, and they were right. Until now a keyword test on the
       person's own first sentence decided whether this was a report or a request:
           /\breport|summary|statement|overview|chart|totals?\b/i
       So "a packet for the board meeting" went down the request path and was offered to us by
       email, for something this app could have built out of its own figures there and then. Their
       own first run hit it: they wrote the goal the way an HOA treasurer would, and had to put the
       word "report" in it to get anything built. "A one-pager for the trustees", "what do I owe
       this month", "something I can print for the fridge" would all have missed the same way.

       THE AI DECIDES NOW, AND IT COSTS NOTHING: there was always exactly one ask here either way,
       and all the keyword test ever changed was which prompt that ask carried. So the fields go in
       every time and the model answers with a plan or with a summary. A plan that names nothing
       this app actually keeps is a request too - see ivFinish. */
    base += 'This app can show only these figures, and nothing else:\n  ' + f + '\n'
      + 'If what they want can be put together out of that list - whatever they happen to call it - reply with a finished PLAN.\n'
      + 'If it cannot, reply with a SUMMARY of what they asked for instead, in their own words where you can. Never promise anything outside the list.\n'
      + 'When you know enough, reply with the plan or the summary instead of another question.\n\n'
      + 'Reply with ONE JSON object and nothing else, in one of these three shapes:\n'
      + '{"done":false,"question":"\u2026","options":["\u2026","\u2026"]}\n'
      + '{"done":true,"plan":{"title":"\u2026","period":"all"|"month"|"week","items":[{"field":"<one key from the list>","as":"number"|"text"|"list"|"table","label":"\u2026"}],"watch":"one short sentence"}}\n'
      + '{"done":true,"summary":"\u2026"}\n';
    base += '\nWhat they said they want:\n' + st.goal + '\n';
    if(st.qa.length){ base += '\nWhat you have asked so far, and what they answered:\n';
      st.qa.forEach(function(x){ base += '  Q: ' + x.q + '\n  A: ' + x.a + '\n'; }); }
    return base;
  }

  function ivSheet(html){ var b = sheet(html); return b; }
  function ivWait(msg){ return ivSheet('<div style="font-weight:900;font-size:19px;margin-bottom:6px">Make it mine</div><p style="margin:0;color:#55605B;font-size:15px">' + esc(msg) + '</p>'); }

  async function ivRun(st){
    for(var n = 0; n < IV_MAX_Q + 1; n++){
      ivWait(st.qa.length ? 'Thinking about your answer…' : 'Thinking of the first question…');
      var raw = await doorPost({ prompt: ivWordsFor(st), want: 'json' });
      if(raw == null){ ivFailed(st); return; }
      var j = extractJSON(raw);
      if(!j){ ivFailed(st, 'that came back in a shape I could not read'); return; }
      if(j.done || st.qa.length >= IV_MAX_Q){ ivFinish(st, j); return; }
      var answered = await ivAsk(st, String(j.question || '').trim(), Array.isArray(j.options) ? j.options.slice(0, 4) : []);
      if(answered === null) return;   /* they backed out: cancel means cancel */
      st.qa.push({ q: String(j.question || '').trim(), a: answered });
    }
  }

  function ivAsk(st, question, options){
    return new Promise(function(done){
      var BT = 'display:block;width:100%;text-align:left;font:inherit;font-weight:800;font-size:16px;min-height:52px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622;cursor:pointer';
      var html = '<div style="font-weight:900;font-size:19px;margin-bottom:2px">Make it mine</div>'
        + '<p style="margin:0 0 10px;color:#55605B;font-size:13px">Question ' + (st.qa.length + 1) + ' of up to ' + IV_MAX_Q + '</p>'
        + '<p style="margin:0 0 12px;font-size:17px;font-weight:700">' + esc(question) + '</p>'
        + '<div id="ivOpts"></div>'
        + '<textarea id="ivBox" aria-label="Your answer" placeholder="' + (options.length ? 'or say it your own way…' : 'your answer…') + '" style="width:100%;box-sizing:border-box;min-height:70px;font:inherit;font-size:16px;padding:10px;border-radius:12px;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622"></textarea>'
        + '<button type="button" id="ivGo" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px;margin-top:10px">Next →</button>'
        + '<div style="text-align:center;margin-top:6px"><button type="button" id="ivStop" style="font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline">stop here</button></div>';
      var b = ivSheet(html);
      var og = b.querySelector('#ivOpts');
      options.forEach(function(o){
        var t = String(o || '').trim(); if(!t) return;
        var btn = document.createElement('button'); btn.type = 'button'; btn.style.cssText = BT; btn.textContent = t;
        btn.onclick = function(){ closeAISheet(); done(t); };
        og.appendChild(btn);
      });
      b.querySelector('#ivGo').onclick = function(){
        var v = (b.querySelector('#ivBox').value || '').trim();
        if(!v) return;
        closeAISheet(); done(v);
      };
      b.querySelector('#ivStop').onclick = function(){ closeAISheet(); done(null); };
    });
  }

  function ivFailed(st, why){
    var b = ivSheet('<div style="font-weight:900;font-size:19px;margin-bottom:6px">That did not work</div>'
      + '<p style="margin:0 0 12px;color:#55605B;font-size:15px">' + esc(why || 'Daraja’s own AI did not answer just now') + '. Nothing was lost — you can try again, or send us what you were after and we will look at it ourselves.</p>'
      + '<button type="button" id="ivAgain" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px">Try again</button>'
      + (djFeedbackOff() ? '' : '<button type="button" id="ivSend" style="' + BTN + ';width:100%;min-height:50px;margin-top:8px">Send it to us instead</button>')
      + '<div style="text-align:center;margin-top:6px"><button type="button" id="ivNo" style="font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline">leave it</button></div>');
    b.querySelector('#ivAgain').onclick = function(){ closeAISheet(); ivRun(st); };
    var sb = b.querySelector('#ivSend');
    if(sb) sb.onclick = function(){ closeAISheet(); ivHandOver(st, ''); };
    b.querySelector('#ivNo').onclick = function(){ djHouseClose(); };
  }

  /* 4 · what it cannot build becomes a request. It goes down the same path as Send us a
     message, as an idea, carrying the interview so the nightly job files exactly what was
     wanted — and nothing about who they are unless they add it themselves on that sheet. */
  function ivTranscript(st, summary){
    var t = 'WHAT THEY ASKED FOR: ' + st.goal + '\n';
    st.qa.forEach(function(x){ t += '\nQ: ' + x.q + '\nA: ' + x.a + '\n'; });
    if(summary) t += '\nWHAT THE INTERVIEW UNDERSTOOD: ' + summary + '\n';
    return t;
  }
  function ivHandOver(st, summary){
    if(djFeedbackOff()) return;
    djFeedback('idea');
    setTimeout(function(){
      try{
        var box = document.querySelector('#djAISheet textarea');
        if(box && !box.value){ box.value = ivTranscript(st, summary); box.dispatchEvent(new Event('input', { bubbles: true })); }
      }catch(e){}
    }, 250);
  }

  function ivFinish(st, j){
    /* A plan that names nothing this app keeps is not a report, it is a request with a title on
       it. Rendering it would be a page of "nothing recorded yet" where the offer to send it to us
       should be. */
    if(j && j.plan){
      var clean = reportClean(j.plan);
      if(clean.items.length){ reportSave(st, j.plan); return; }
    }
    var sum = String((j && (j.summary || j.plan && j.plan.title)) || '').trim() || 'what you described';
    var b = ivSheet('<div style="font-weight:900;font-size:19px;margin-bottom:6px">Here is what I understood</div>'
      + '<p style="margin:0 0 12px;font-size:16px;white-space:pre-wrap">' + esc(sum) + '</p>'
      + '<p style="margin:0 0 12px;color:#55605B;font-size:14.5px">This app cannot build that by itself. If you send it to us it goes on the list with your own words on it.</p>'
      + (djFeedbackOff() ? '' : '<button type="button" id="ivSend" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px">Send it to us</button>')
      + '<div style="text-align:center;margin-top:6px"><button type="button" id="ivNo" style="font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline">no thanks</button></div>');
    var sb = b.querySelector('#ivSend');
    if(sb) sb.onclick = function(){ closeAISheet(); ivHandOver(st, sum); };
    b.querySelector('#ivNo').onclick = function(){ djHouseClose(); };
  }

  /* ── the report the plan describes ──────────────────────────────────────────
     Nothing here runs anything the AI sent. The plan is read as data: a title, a period, and
     a list of field keys. A key that is not in this app's own registry is DROPPED and said to
     have been dropped, because a figure that is quietly missing and a figure that is quietly
     wrong look the same on a page. */
  function reportClean(plan){
    var s = djSource(), known = {}, kept = [], dropped = [];
    (s.fields || []).forEach(function(f){ known[f.key] = f; });
    var items = Array.isArray(plan && plan.items) ? plan.items : [];
    items.slice(0, 12).forEach(function(it){
      var k = String((it && it.field) || '').trim();
      if(known[k]) kept.push({ field: k, label: String((it && it.label) || known[k].label), as: known[k].kind });
      else if(k) dropped.push(k);
    });
    return {
      title: String((plan && plan.title) || 'My report').slice(0, 80),
      period: ['all', 'month', 'week'].indexOf(String(plan && plan.period)) >= 0 ? plan.period : 'all',
      watch: String((plan && plan.watch) || '').slice(0, 200),
      items: kept, dropped: dropped, source: s.name || 'this app'
    };
  }
  function reportHTML(plan){
    var s = djSource(), data = {};
    try{ data = s.get ? (s.get(plan.period) || {}) : {}; }catch(e){ data = {}; }
    var h = '<div style="font-weight:900;font-size:20px;margin-bottom:2px">' + esc(plan.title) + '</div>'
      + '<p style="margin:0 0 12px;color:#55605B;font-size:13px">Every figure below comes from ' + esc(plan.source) + '’s own records on this phone. Nothing is worked out anywhere else.</p>';
    var shown = 0;
    plan.items.forEach(function(it){
      var v = data[it.field];
      if(v === undefined || v === null){ h += '<div style="margin:0 0 10px;color:#55605B;font-size:14.5px"><b>' + esc(it.label) + '</b><br>nothing recorded yet</div>'; return; }
      shown++;
      if(it.as === 'list' && Array.isArray(v)){
        h += '<div style="margin:0 0 12px"><b style="font-size:15px">' + esc(it.label) + '</b><ul style="margin:4px 0 0 18px;padding:0;font-size:15px">'
           + (v.length ? v.map(function(x){ return '<li>' + esc(String(x)) + '</li>'; }).join('') : '<li style="color:#55605B">nothing yet</li>') + '</ul></div>';
      } else if(it.as === 'table' && Array.isArray(v)){
        h += '<div style="margin:0 0 12px"><b style="font-size:15px">' + esc(it.label) + '</b><div style="overflow:auto"><table style="border-collapse:collapse;font-size:14.5px;margin-top:4px">'
           + v.slice(0, 40).map(function(row, i){
               var cell = i === 0 ? 'th' : 'td';
               return '<tr>' + (Array.isArray(row) ? row : [row]).map(function(c){
                 return '<' + cell + ' style="border:1px solid #E2DCCF;padding:4px 8px;text-align:left">' + esc(String(c)) + '</' + cell + '>'; }).join('') + '</tr>';
             }).join('') + '</table></div></div>';
      } else {
        h += '<div style="margin:0 0 12px"><b style="font-size:15px">' + esc(it.label) + '</b><div style="font-size:26px;font-weight:900;line-height:1.2">' + esc(String(v)) + '</div></div>';
      }
    });
    if(!plan.items.length) h += '<p style="margin:0 0 12px;color:#55605B">There was nothing on this app’s list that matched what you asked for.</p>';
    if(plan.watch) h += '<p style="margin:12px 0 0;padding:10px 12px;background:#F7F4EC;border-radius:12px;font-size:15px"><b>What to watch for:</b> ' + esc(plan.watch) + '</p>';
    if(plan.dropped.length) h += '<p style="margin:10px 0 0;color:#55605B;font-size:13px">Left out because this app does not keep it: ' + esc(plan.dropped.join(', ')) + '.</p>';
    return h;
  }
  function reportShow(plan){
    var b = ivSheet(reportHTML(plan)
      + '<button type="button" id="rpOk" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px;margin-top:12px">Done</button>');
    b.querySelector('#rpOk').onclick = function(){ djHouseClose(); };
  }
  function reportSave(st, raw){
    var plan = reportClean(raw);
    var b = ivSheet(reportHTML(plan)
      + '<button type="button" id="rpKeep" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px;margin-top:12px">Keep this report</button>'
      + '<div style="text-align:center;margin-top:6px"><button type="button" id="rpNo" style="font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline">don’t keep it</button></div>');
    b.querySelector('#rpKeep').onclick = function(){
      var all = djReports();
      all.unshift({ id: 'r' + Date.now(), title: plan.title, plan: plan, made: djYMD() });
      djReportsSet(all.slice(0, 20));
      closeAISheet(); reportShow(plan);
    };
    b.querySelector('#rpNo').onclick = function(){ djHouseClose(); };
  }
  function reportsSheet(){
    var all = djReports();
    var h = '<div style="font-weight:900;font-size:19px;margin-bottom:8px">My reports</div>';
    if(!all.length) h += '<p style="margin:0 0 12px;color:#55605B">None yet. "Make it mine" in this menu builds one.</p>';
    var b = ivSheet(h + '<div id="rpList"></div>'
      + '<button type="button" id="rpNew" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px;margin-top:4px">Make another →</button>');
    var L = b.querySelector('#rpList');
    all.forEach(function(r){
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:8px';
      row.innerHTML = '<button type="button" class="rpOpen" style="flex:1;text-align:left;font:inherit;font-weight:800;font-size:16px;min-height:52px;padding:10px 14px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer">'
        + esc(r.title) + '<br><small style="font-weight:600;color:#55605B">kept ' + esc(r.made || '') + '</small></button>'
        + '<button type="button" class="rpRen" aria-label="Rename" style="font:inherit;font-size:18px;min-height:52px;width:48px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;cursor:pointer">✎</button>'
        + '<button type="button" class="rpDel" aria-label="Delete" style="font:inherit;font-size:18px;min-height:52px;width:48px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;cursor:pointer">\u{1F5D1}</button>';
      row.querySelector('.rpOpen').onclick = function(){ closeAISheet(); djBackPush(reportsSheet); reportShow(r.plan); };
      row.querySelector('.rpRen').onclick = function(){
        var nm = prompt('What should this report be called?', r.title);
        if(nm == null) return;
        nm = String(nm).trim().slice(0, 80); if(!nm) return;
        var a = djReports(); for(var i = 0; i < a.length; i++) if(a[i].id === r.id){ a[i].title = nm; a[i].plan.title = nm; }
        djReportsSet(a); closeAISheet(); reportsSheet();
      };
      row.querySelector('.rpDel').onclick = function(){
        if(!confirm('Delete “' + r.title + '”? The app’s own information is not touched.')) return;
        djReportsSet(djReports().filter(function(x){ return x.id !== r.id; }));
        closeAISheet(); reportsSheet();
      };
      L.appendChild(row);
    });
    b.querySelector('#rpNew').onclick = function(){ closeAISheet(); djBackPush(reportsSheet); mineStart(); };
  }

  /* ── the way in ─────────────────────────────────────────────────────────────
     What they want, in their own words, typed or spoken. Then ONE confirmation covering the
     whole interview, then the questions. */
  function mineStart(){
    var s = djSource(), list = (s.fields || []).map(function(f){ return f.label; }).join(', ');
    var b = ivSheet('<div style="font-weight:900;font-size:19px;margin-bottom:4px">Make it mine</div>'
      + '<p style="margin:0 0 12px;color:#55605B;font-size:15px">Tell me what you wish this app did, or what you would like to see. I will ask you a few questions and build it if I can.</p>'
      + '<textarea id="mnBox" aria-label="What would you like?" placeholder="I would like a report that…" style="width:100%;box-sizing:border-box;min-height:88px;font:inherit;font-size:16px;padding:10px;border-radius:12px;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622"></textarea>'
      + '<button type="button" id="mnGo" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px;margin-top:10px">Start →</button>'
      + '<p style="margin:10px 0 0;color:#55605B;font-size:13px">This app can show: ' + esc(list) + '.</p>');
    b.querySelector('#mnGo').onclick = async function(){
      var v = (b.querySelector('#mnBox').value || '').trim(); if(!v) return;
      var st = { goal: v, qa: [] };
      closeAISheet();
      var ok = await mineConfirm(st);
      if(!ok) return;
      ivRun(st);
    };
  }
  /* the one confirmation — the whole of what goes, said once, before anything goes */
  function mineConfirm(st){
    return new Promise(function(done){
      var words = ivWordsFor(st);
      var b = ivSheet('<div style="font-weight:900;font-size:19px;margin-bottom:6px">Before we start</div>'
        + '<p style="margin:0 0 10px;color:#55605B;font-size:15px">This goes to <b>Daraja’s own AI</b>, and so does every answer you give. Up to ' + (IV_MAX_Q + 1) + ' asks out of your household’s ' + 200 + ' a day. Nothing about who you are is sent.</p>'
        + '<button type="button" id="mnShow" style="font:inherit;font-size:13px;font-weight:800;color:#23504F;background:none;border:0;padding:6px 0;min-height:32px;cursor:pointer;text-decoration:underline">see exactly what is sent</button>'
        + '<pre id="mnWords" style="display:none;white-space:pre-wrap;font:inherit;font-size:12.5px;color:#55605B;background:#F7F4EC;border-radius:12px;padding:10px;max-height:34vh;overflow:auto;margin:8px 0 0"></pre>'
        + '<button type="button" id="mnOk" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px;margin-top:12px">Start the questions →</button>'
        + '<div style="text-align:center;margin-top:6px"><button type="button" id="mnNo" style="font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline">cancel</button></div>');
      b.querySelector('#mnWords').textContent = words;
      b.querySelector('#mnShow').onclick = function(){ var w = b.querySelector('#mnWords'); w.style.display = ''; this.style.display = 'none'; };
      b.querySelector('#mnOk').onclick = function(){ closeAISheet(); done(true); };
      b.querySelector('#mnNo').onclick = function(){ djHouseClose(); done(false); };
    });
  }

  /* ── 3 · the setup interview ────────────────────────────────────────────────
     Four questions, fixed, all tappable, no typing and NO AI AT ALL. That is a reshape of the
     ask and here is why: these four answers are the same four whatever the app and whatever the
     person, so sending them to a model would spend asks off the daily cap, need the door to be
     up, need a wait between each question, and could come back with a question nobody chose the
     wording of. Four taps beats all of that. The AI's turn is "Make it mine", above, which is
     where an open-ended want really does need a thinking partner. */
  var DJ_SETUP_Q = [
    { k: 'use',   q: 'What will you mostly use this for?',  a: ['My family', 'My home', 'My work or business', 'My church or group', 'Just me'] },
    { k: 'who',   q: 'Who else is in it with you?',          a: ['Nobody, just me', 'One other person', 'A few of us', 'A whole group'] },
    { k: 'first', q: 'When you open it, what do you want first?', a: ['What is due now', 'The whole picture', 'Somewhere to add something', 'Whatever changed'] },
    { k: 'style', q: 'How do you like answers?',             a: ['Short and plain', 'With a bit of explanation', 'As much detail as there is'] },
    /* the one question whose answer is kept for EVERY Daraja app, not just this one */
    { k: 'look',  q: 'Which do you like?',                a: ['Light', 'Dark'] }
  ];
  /* 22 Nov, from The Church App chat after they used the DJ_MINE switch, and measured: the fix
     for the stacking moved the interruption rather than removing it. On church-hq the moment a
     secretary taps "Start with the basics", the setup card opens over the Basics form and sits
     there while f_name already holds "Grace Chapel Nakuru". They were right that for a form-shaped
     app the screen after the welcome IS the task, and right that the switch answers it for THEIR
     app. But a person typing is a person typing in any app, so the house owes them this much:
     ONCE SOMEBODY HAS STARTED PUTTING SOMETHING IN, the offer does not come this visit at all. It
     is not recorded as a refusal, so it asks on a later open when they are not mid-sentence, and
     the row in the ? menu is there the whole time either way.

     A first `input` event, once, rather than looking at field values: an app that prefills a box
     would otherwise look busy from the first millisecond and never be offered anything. */
  var DJ_TYPED = 0;
  /* Only a person's own typing counts: an app that fills a field itself dispatches input events from a script (isTrusted false), which used to switch the offer off on a first visit. */
  try{ var djTypedOn = function(ev){ if(ev && ev.isTrusted === false) return; DJ_TYPED = 1; document.removeEventListener('input', djTypedOn, true); }; document.addEventListener('input', djTypedOn, true); }catch(e){}
  /* The same test twice would drift, and the greeting needs it as much as the offer does:
     without it the two both wake when the tour closes and the greeting wins by a few hundred
     milliseconds, which is the covered-greeting fault for the third time in two days. */
  function setupPending(){
    try{
      if(DJ_TYPED) return false;   /* it is not going to appear this visit, so nothing waits for it */
      if(djMineOff()) return false;
      if(djProfile().done) return false;
      return localStorage.getItem('dj_setup_no_' + djRefKey(slugOf())) !== '1';
    }catch(e){ return false; }
  }
  var DJ_TOURED = 0;
  /* 26 Nov 2026: is the setup offer due on this open? Then it takes the start menu's place this once,
     so the second visit is one screen, not the menu and then the offer on top of it. */
  function setupDue(){
    try{
      if(djMineOff() || DJ_TOURED || DJ_TYPED) return false;
      if(djProfile().done) return false;
      if(localStorage.getItem('dj_setup_no_' + djRefKey(slugOf())) === '1') return false;
      var tt_ = tourT(); if(tt_ && !localStorage.getItem('dj_tour_' + tt_.slug)) return false;
      return true;
    }catch(e){ return false; }
  }
  /* 29 Nov. Jerry, in Who's Coming: the app opened on its dashboard and then flipped to
     "Shall I set this up for you?" full screen. "Shouldn't it go to the, shall I set it up for
     you first? Or should you know it's set up? ... this should only show when it's a fresh
     system or section." And: "Maybe that's what's happening on all of them." It was: the only
     signals the offer had were its OWN profile and its OWN no-key, so an app the person had
     finished setting up months ago still looked fresh to it. Two apps had already patched
     themselves out of it one at a time -- On Guard with DJ_MINE = false (#846), Who's Coming by
     writing the no-key itself (#849). Those patches can come out now.

     An app says so itself with window.DJ_SETUP = { done: function(){ return true; } }, which is
     the reliable answer and the one to prefer. Without it, the house looks for the person's own
     saved work under this app's slug. The slug matters: every Daraja app shares one origin, so
     another app's keys say nothing about this one, and a bare "is there anything in
     localStorage" would silence the offer everywhere after the first app was used. */
  var SETUP_HOUSE = /^dj_(textsize|hello_|tour_|seen_|a2hs_|tipseen_|lastopen|menu_seen_|voice|ai_choice|circle_include|sandbox|level_|glass_|tester_code|idb_wipe|name$|setup_no_|profile_|.*_seen$|.*_tip|.*_intro)/;
  function appAlreadySet(){
    var S = window.DJ_SETUP;
    if(S && typeof S.done === 'function'){ try{ return !!S.done(); }catch(e){} }
    try{
      var slug = slugOf(); if(!slug) return false;
      for(var i = localStorage.length - 1; i >= 0; i--){
        var k = localStorage.key(i);
        if(!k || SETUP_HOUSE.test(k) || k.indexOf(slug) < 0) continue;
        var v = localStorage.getItem(k);
        /* an app writing an empty shell on its first draw is not the person having used it */
        if(v && v.length > 2 && v !== '{}' && v !== '[]' && v !== 'null' && v !== 'false' && v !== '""') return true;
      }
    }catch(e){}
    return false;
  }
  function setupOffer(force, tries){
    if(!force && DJ_SIMPLE) return;   /* v90: never offered by itself */
    if(!force && djMineOff()) return;
    /* already set up: never offer, and say nothing -- it is not a refusal */
    if(!force && appAlreadySet()) return;
    if(document.getElementById('djSetup')) return;
    var p = djProfile();
    if(!force && p.done) return;
    if(!force){ try{ if(localStorage.getItem('dj_setup_no_' + djRefKey(slugOf())) === '1') return; }catch(e){ return; } }
    /* IT WAITS FOR THE WELCOME TOUR, and this is the whole of the sequencing decision.
       The ask said "on a first open, in place of or before the tour, your call". Before the tour
       would have meant a store arrival meeting THREE full screens in a row — the install screen,
       this, then the tour — the night after the pile-up of 21 November was fixed. The tour is the
       app explaining itself and is what the person came for; being asked to tune it afterwards is
       the right way round, and it leaves exactly one new screen rather than two. The profile does
       not trim the tour anyway: a tour's steps belong to each app's own chat. */
    if(!force){
      var pending = false;
      try{ var tt2_ = tourT(); pending = !!(tt2_ && !localStorage.getItem('dj_tour_' + tt2_.slug)); }catch(e){}
      /* 22 Nov, same night, from The Church App chat and confirmed here before changing anything:
         on church-hq at a first open this card opened ON TOP of the app's OWN welcome card
         (#djStart, z-index 9000) and swallowed every tap — elementFromPoint at the middle of the
         screen returned djSetup, and a click retried 60 times and timed out. A church secretary
         met two full-screen cards before she could type a service time.

         The comment below this used to say the sequencing left "exactly one new screen rather
         than two", and it was wrong: waiting for the house's own tour is not the same as waiting
         for an app's own welcome. cardOpen() is the test the house already had for that, and it
         covers djStart, introOv, fsIntro, djGate, hello, welcome, firstRun and djCoachCard as
         well as anything full-screen of the app's own, so it fixes the eight at once rather than
         the one that was reported. Measured after: church-hq's own card is alone again, and the
         seven apps checked with it are unchanged. */
      if(DJ_TYPED) return;   /* they are working: not this visit, and not a refusal either */
      /* 26 Nov 2026 (overnight, Jerry: "fewer jumps"): a person who has just been through the welcome tour
         and its keep-or-start-fresh question is not met by a third full screen. The offer waits for their
         next open (and is always under ? → Make it mine). Not a refusal: nothing is written. */
      if(DJ_TOURED) return;
      var own = false; try{ own = cardOpen(); }catch(e){}
      if(own) DJ_TOURED = 1;   /* 26 Nov: the app's own welcome card counts as this visit's welcome, like the tour */
      if(djHold() || document.getElementById('djTour') || pending || own){
        if((tries || 0) < 40) setTimeout(function(){ try{ setupOffer(false, (tries || 0) + 1); }catch(e){} }, 1500);
        return;
      }
    }
    DJ_HOLD = 1;
    var w = document.createElement('div'); w.id = 'djSetup';
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Set this up for you');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483090;background:#F7F4EC;color:#1F2622;'
      + 'font:17px/1.5 -apple-system,system-ui,sans-serif;overflow:auto;'
      + 'padding:calc(26px + env(safe-area-inset-top)) 20px calc(26px + env(safe-area-inset-bottom));box-sizing:border-box';
    var card = document.createElement('div'); card.style.cssText = 'max-width:460px;margin:0 auto';
    w.appendChild(card);
    var at = -1, got = {};
    var BT = 'display:block;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:56px;padding:12px 16px;margin-bottom:10px;border-radius:14px;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622;cursor:pointer';
    var LNK = 'font:inherit;font-size:15px;font-weight:700;color:#55605B;background:none;border:0;min-height:48px;padding:10px;cursor:pointer;text-decoration:underline';
    function close(saved){
      DJ_HOLD = 0;
      if(!saved){ try{ localStorage.setItem('dj_setup_no_' + djRefKey(slugOf()), '1'); }catch(e){} }
      if(w.parentNode) w.parentNode.removeChild(w);
    }
    function draw(){
      if(at < 0){
        card.innerHTML = '<div style="font-weight:900;font-size:24px;line-height:1.25;margin-bottom:8px">Shall I set this up for you?</div>'
          + '<p style="margin:0 0 20px;color:#55605B;font-size:16px">Five questions, all taps, about ten seconds. It changes what you see first and how much the app says.</p>'
          + '<button type="button" data-go="1" style="font:inherit;font-weight:800;font-size:18px;min-height:56px;padding:12px 18px;border-radius:14px;border:0;background:#2F6E52;color:#fff;cursor:pointer;width:100%">Yes, ask me</button>'
          + '<div style="text-align:center;margin-top:10px"><button type="button" data-skip="1" style="' + LNK + '">No thanks, just open it</button></div>';
        return;
      }
      var q = DJ_SETUP_Q[at];
      card.innerHTML = '<p style="margin:0 0 6px;color:#55605B;font-size:13px">Question ' + (at + 1) + ' of ' + DJ_SETUP_Q.length + '</p>'
        + '<div style="font-weight:900;font-size:22px;line-height:1.3;margin-bottom:16px">' + esc(q.q) + '</div>'
        + q.a.map(function(x){ return '<button type="button" data-a="' + esc(x) + '" style="' + BT + '">' + esc(x) + '</button>'; }).join('')
        + '<div style="text-align:center;margin-top:4px"><button type="button" data-skip="1" style="' + LNK + '">skip the rest</button></div>';
    }
    w.addEventListener('click', function(e){
      var b = e.target && e.target.closest && e.target.closest('button'); if(!b) return;
      if(b.getAttribute('data-skip')){ close(false); return; }
      if(b.getAttribute('data-go')){ at = 0; draw(); return; }
      var a = b.getAttribute('data-a'); if(a == null) return;
      got[DJ_SETUP_Q[at].k] = a;
      if(DJ_SETUP_Q[at].k === 'look') setLook(a === 'Light' ? 'light' : 'dark');
      at++;
      if(at < DJ_SETUP_Q.length){ draw(); return; }
      got.done = 1; got.when = djYMD();
      djProfileSet(got);
      card.innerHTML = '<div style="font-weight:900;font-size:24px;line-height:1.25;margin-bottom:8px">Done — that is yours now</div>'
        + '<p style="margin:0 0 20px;color:#55605B;font-size:16px">You can change any of it later: the <b>?</b> button, then <b>Make it mine</b>.</p>'
        + '<button type="button" data-skip="1" style="font:inherit;font-weight:800;font-size:18px;min-height:56px;padding:12px 18px;border-radius:14px;border:0;background:#2F6E52;color:#fff;cursor:pointer;width:100%">Open the app</button>';
      setTimeout(function(){ close(true); }, 2200);
    });
    draw();
    document.documentElement.appendChild(w);
    /* Measured on church-hq, 22 Nov: this card went up at 250ms and the app's own welcome at
       500ms, underneath it. Waiting for cardOpen() before showing is not enough on its own,
       because at the moment of the check the app's card does not exist yet. So it also steps
       back for a few seconds afterwards: if the app paints its own welcome under this one, this
       one leaves without recording a refusal and asks again when that card has gone. Once they
       have tapped "Yes, ask me" it stays put — pulling a question out from under somebody
       half way through answering it would be worse than the overlap. */
    /* 1 Dec: ONLY WHEN IT CAME UNINVITED. Stepping aside for the app's own welcome is right
       for a card that opened by itself; it is wrong for one a person asked for. Measured on
       Ahead of It, where cardOpen() stays true: tapping ? → Make it mine → Set it up now put
       the questions up at 200ms and this guard took them away by 600ms, then handed back to
       setupOffer(false), which v90 refuses -- so the questions vanished and never returned.
       Before v90 the row was one of several ways in and the fault was easy to miss. Now it is
       the only way in, so it meant the five questions could not be answered at all on such an
       app. Nothing is weakened for the uninvited case, which is the one the guard was for. */
    if(force) return;
    var guard = setInterval(function(){
      if(!w.parentNode || at >= 0){ clearInterval(guard); return; }
      var o = false; try{ o = cardOpen(); }catch(e){}
      if(!o) return;
      clearInterval(guard); DJ_HOLD = 0;
      if(w.parentNode) w.parentNode.removeChild(w);
      setTimeout(function(){ try{ setupOffer(false, 1); }catch(e){} }, 1500);
    }, 400);
    setTimeout(function(){ clearInterval(guard); }, 8000);
  }
  function setupSheet(){
    var p = djProfile();
    var h = '<div style="font-weight:900;font-size:19px;margin-bottom:8px">How this app is set up for you</div>';
    if(p.done){
      h += '<div style="margin:0 0 12px;font-size:15px">' + DJ_SETUP_Q.map(function(q){
        return '<div style="margin-bottom:6px"><span style="color:#55605B">' + esc(q.q) + '</span><br><b>' + esc(p[q.k] || 'not answered') + '</b></div>'; }).join('') + '</div>';
    } else {
      h += '<p style="margin:0 0 12px;color:#55605B;font-size:15px">Not set up yet. Five questions, all taps.</p>';
    }
    var b = ivSheet(h
      + '<button type="button" id="stGo" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px">' + (p.done ? 'Answer them again' : 'Set it up now') + '</button>'
      + '<button type="button" id="stMine" style="' + BTN + ';width:100%;min-height:50px;margin-top:8px">✨ Make it mine — ask for something</button>');
    b.querySelector('#stGo').onclick = function(){ djHouseClose(); try{ localStorage.removeItem('dj_setup_no_' + djRefKey(slugOf())); }catch(e){} setupOffer(true); };
    b.querySelector('#stMine').onclick = function(){ closeAISheet(); djBackPush(setupSheet); mineStart(); };
  }

  /* the profile, put to work. Small and real rather than broad and vague: the AI's own answers
     take their length from it, and the greeting drops the chatty line for someone who asked for
     short and plain. The welcome tour is NOT trimmed by it — a tour's steps belong to each app's
     own chat, and skipping one from here would be this chat editing 54 apps' explanations. */
  function djStyleLine(){
    var p = djProfile();
    if(p.style === 'Short and plain') return ' Keep it to one or two short sentences.';
    if(p.style === 'As much detail as there is') return ' Give the full picture, with the detail behind it.';
    return '';
  }
  window.djProfileGet = djProfile;
  window.djReportSourceDefault = djHouseSource;

  /* ── 11 · printing (research patrol #4, 10 Sep 2026) ────────────────────
     The Key is meant to be printed and put in a drawer; the story book too. On
     paper: black on white, nothing of ours (dock, mic, banners), no buttons, no
     zoom, sensible margins, and a card never split across two pages. */
  function printCSS(){
    if(document.getElementById('djPrintCSS') || !document.head) return;
    var st = document.createElement('style'); st.id = 'djPrintCSS';
    st.textContent = '@media print{'
      + '@page{margin:16mm 14mm;}'
      + 'body{zoom:1 !important;background:#fff !important;color:#000 !important;font-size:14pt !important;line-height:1.45 !important;}'
      + '#djSbx,#djSbxPop,#djHello,#djMenu,#djTour,#djInstall,#djSetup,#djDockSheet,#djDock,#djAa,#djSaved,#djUpdated,#djA2HS,#djOffline,#djBackup,#djMic,#djBanner,#djKeyMeter,button.djPH,nav,[role="navigation"],.fab,#fsBar,#fsPill,#fsIntro,video,audio,iframe{display:none !important;}'
      + 'a{color:#000 !important;text-decoration:none !important;}'
      + 'section,.card,article,li,tr,h2,h3{break-inside:avoid;page-break-inside:avoid;}'
      + 'h1,h2,h3{break-after:avoid;page-break-after:avoid;}'
      + 'input,textarea,select{border:1px solid #888 !important;background:#fff !important;color:#000 !important;box-shadow:none !important;}'
      + 'textarea{min-height:0 !important;height:auto !important;overflow:visible !important;}'
      + '*{text-shadow:none !important;box-shadow:none !important;}'
      + 'button:not(.djPH){background:none !important;border:0 !important;color:#000 !important;padding:0 2px !important;min-height:0 !important;font:inherit !important;}'
      + '}';
    document.head.appendChild(st);
    /* v47 (2 Oct 2026): print used to hide EVERY button, so Serve Board and Drive Counter — whose names
       and counts ARE buttons — printed blank. Now only action buttons (add, edit, delete, print, close,
       an icon alone…) are hidden; the rest print as plain words. */
    var ACT = /^(\?|aa\b|\+|＋|−|-|✕|×|✓|⋯|…|‹|›|«|»|▾|▸|▲|▼|add\b|edit\b|delete|remove|save\b|print|share|back\b|cancel|close|done\b|start\b|next\b|open\b|menu|undo|reset|copy|send|try\b|install|got it|skip)/i;
    function mark(){ Array.prototype.forEach.call(document.querySelectorAll('button'), function(b){
      var t = (b.textContent || '').replace(/\s+/g,' ').trim();
      var noWords = !/[A-Za-z0-9]{2,}/.test(t);
      var lead = /^[^A-Za-z0-9\s"'(]/.test(t);   /* starts with an emoji or symbol: a toolbar action, not data */
      if(noWords || lead || ACT.test(t) || b.closest('header,nav,[role=navigation],.fab,#djDock,dialog')) b.classList.add('djPH');
    }); }
    window.addEventListener('beforeprint', mark);
    try{ var mq = window.matchMedia('print'); if(mq.addListener) mq.addListener(function(m){ if(m.matches) mark(); }); }catch(e){}
  }

  /* ── 12 · AI Bridge: one door for every app (12 Sep 2026) ───────────────────
     Jerry, after Meta's Muse: "put as much AI into all these systems as we can… so it
     can be used as AI gets smarter." One call, djAI.ask(), and three engines behind it:
       1. a model built into the browser, when there is one (private, instant, free)
       2. the assistant the person already uses — Claude, ChatGPT, Gemini, Copilot,
          Meta AI — opened with the question in it, and a paste-back sheet for the answer
       3. later, a key or the Daraja proxy — same call, nothing in the apps changes.
     Nothing leaves the phone unless the person taps Ask, and they see the exact words
     before anything opens. */
  var AI_KEY = 'dj_ai_choice';
  var ASSISTANTS = {
    claude:  { name:'Claude',   url:function(q){ return 'https://claude.ai/new?q=' + encodeURIComponent(q); } },
    chatgpt: { name:'ChatGPT',  url:function(q){ return 'https://chatgpt.com/?q=' + encodeURIComponent(q); } },
    gemini:  { name:'Gemini',   url:function(){ return 'https://gemini.google.com/app'; } },
    copilot: { name:'Copilot',  url:function(){ return 'https://copilot.microsoft.com/'; } },
    meta:    { name:'Meta AI',  url:function(){ return 'https://www.meta.ai/'; } }
  };
  function aiChoice(){ try{ return localStorage.getItem(AI_KEY) || ''; }catch(e){ return ''; } }
  /* 20 Nov. Jerry, relayed from the Family Money chat: "If you go one screen too far or something,
     you can't go back to the previous one." So the house keeps a back-stack for its own screens —
     the ? menu and everything it opens — and hands the same thing to an app for its own screens:
         window.djBack.push(function(){ ...reopen the screen I am leaving... });
         window.djBack.button()   -> the HTML for a Back chip, or '' when there is nowhere to go
         window.djBack.go()       -> step back one; false when the stack is empty
     Screens opened through the house's own sheet() get the chip and the wiring for free. */
  var DJ_BACK = [], DJ_BACK_NAV = 0, DJ_HIST = 0, DJ_EAT = 0, DJ_MARK = -1;
  var DJ_BACK_CSS = 'font:inherit;font-weight:800;font-size:14px;color:#23504F;background:#fff;border:1.5px solid #C9C1AE;border-radius:999px;min-height:40px;padding:6px 14px;margin:0 0 10px;cursor:pointer';
  /* ── the house's own screen must not be buried by an app's overlay ────────
     3 Dec. Picking a bigger z-index than the apps is a game the house cannot win: nine of them
     already draw something above the ? menu (2147482400), and three go above the tour as well
     -- church-key at 2147483600, Ahead of It and Advent at 2147483100. It has bitten twice
     that I have measured. On Academy the Tell it box's "Yes, add it" was present, visible and
     IMPOSSIBLE TO TAP under #wtour, so a click waited the full 30 seconds and threw. On
     Business Manager the Home Screen card sat under #bzTour. Both times the thing a person
     reached for was on the screen and did nothing. Jerry has met this shape before -- the
     Home Screen card drawn under the Start menu, "measured invisible and untappable".

     So the house stops guessing a number and LOOKS. When one of its own screens opens, it
     asks what is actually painted at three points down the middle of it. If something that is
     not ours is on top, it takes a z-index two above whatever is covering it, and checks
     again a few times in case the app is still drawing. If nothing is covering it -- the
     ordinary case on every app -- it does nothing at all and costs nothing.

     It never climbs over the house's OWN screens: the tour sitting above a sheet, and the
     setup card above the Home Screen card, are deliberate, and a covering element of ours is
     left alone. It stops short of the maximum so there is always somewhere above it to go. */
  var DJ_TOPS = ['djDockSheet','djAISheet','djA2HS','djInstall','djSetup','djTour','djMenu',
                 'djShowSheet','djMoreSheet','djNotice','djHello','djWelcome','djRead'];
  function djOnTop(el, tries){
    if(!el || !el.parentNode || !document.body) return;
    try{
      var r = el.getBoundingClientRect();
      if(r.width < 4 || r.height < 4) return;
      var W = window.innerWidth, H = window.innerHeight;
      var x = Math.max(1, Math.min(W - 1, r.left + r.width / 2));
      var ys = [r.top + Math.min(20, r.height / 2), r.top + r.height / 2, r.bottom - Math.min(20, r.height / 2)];
      var over = null;
      for(var i = 0; i < ys.length; i++){
        var y = ys[i];
        if(y < 1 || y > H - 1) continue;
        var at = document.elementFromPoint(x, y);
        if(!at || at === el || el.contains(at)) continue;
        /* one of ours on top is on purpose -- the tour over a sheet, setup over the card */
        if(at.closest && at.closest('[id^="dj"]')) continue;
        over = at; break;
      }
      if(!over) return;
      /* the covering element's own stack can be set on an ancestor, so take the highest */
      var z = 0, n = over;
      while(n && n.nodeType === 1 && n !== document.documentElement){
        var v = parseInt(getComputedStyle(n).zIndex, 10);
        if(!isNaN(v) && v > z) z = v;
        n = n.parentElement;
      }
      var mine = parseInt(getComputedStyle(el).zIndex, 10);
      if(isNaN(mine)) mine = 0;
      if(z < mine) return;
      var want = Math.min(z + 2, 2147483640);
      if(want <= mine) return;
      el.style.setProperty('z-index', String(want), 'important');
      if((tries || 0) < 3) setTimeout(function(){ djOnTop(el, (tries || 0) + 1); }, 150);
    }catch(e){}
  }
  /* one hook rather than a call at every place a screen opens, so a screen added later is
     covered without anybody remembering to. djSetup goes on documentElement and the rest on
     body, so both are watched -- neither with subtree, which keeps it cheap on a busy app. */
  (function(){
    var seen = function(recs){
      for(var i = 0; i < recs.length; i++){
        var a = recs[i].addedNodes;
        for(var j = 0; j < a.length; j++){
          var n = a[j];
          if(!n || n.nodeType !== 1 || DJ_TOPS.indexOf(n.id) < 0) continue;
          (function(el){ setTimeout(function(){ djOnTop(el, 0); }, 60); })(n);
        }
      }
    };
    var go = function(){
      try{ new MutationObserver(seen).observe(document.body, { childList: true }); }catch(e){}
      try{ new MutationObserver(seen).observe(document.documentElement, { childList: true }); }catch(e){}
    };
    if(document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  })();

  function djHouseSheet(){ return document.getElementById('djAISheet') || document.getElementById('djDockSheet') || document.getElementById('djShowSheet'); }   /* 14c: the ▶ Show me sheet closes and goes Back the same way */
  /* v70: one history entry covers the whole trail, whoever started it — an app's push or a house
     sheet. Without this, djBack.push bought an app the chip but never the phone's Back button,
     because nothing had been pushed for Back to consume. Reported the same day, with the same
     reading of the code, by The Church App, Pit Wall, Compass, On Guard and the sweep chat. */
  function djHistOn(){ if(DJ_HIST) return; DJ_HIST = 1; try{ history.pushState({ djSheet: 1 }, ''); }catch(e){} }
  function djHistOff(){ if(!DJ_HIST) return; DJ_HIST = 0; DJ_EAT = 1; try{ history.back(); }catch(e){ DJ_EAT = 0; } }
  function djBackPush(fn){
    if(DJ_BACK_NAV) return;                       /* a screen reopening BECAUSE of Back must not re-push */
    if(typeof fn !== 'function') return;
    DJ_BACK.push(fn); if(DJ_BACK.length > 20) DJ_BACK.shift();
    djHistOn();
  }
  function djBackClear(){ DJ_BACK = []; DJ_MARK = -1; djHistOff(); }
  /* How deep the trail was when the first house sheet opened. Below that line the entries belong to
     the app, and closing a house sheet must not take them: On Guard found that opening ? Help over
     Mail and tapping outside it lost the way back to Home. */
  function djBackFloor(){ return DJ_MARK >= 0 ? DJ_MARK : 0; }
  function djBackOwn(){ return DJ_BACK.length - djBackFloor(); }
  function djBackBtn(){ return djBackOwn() > 0 ? '<button type="button" class="djBackB" aria-label="Back to the screen before" style="' + DJ_BACK_CSS + '">← Back</button>' : ''; }
  function djHouseClose(){
    var s; while((s = djHouseSheet())) s.remove();
    if(DJ_MARK >= 0){ if(DJ_BACK.length > DJ_MARK) DJ_BACK.length = DJ_MARK; DJ_MARK = -1; }
    if(!DJ_BACK.length) djHistOff();
  }
  function djBackGo(){
    var f = DJ_BACK.pop(); if(!f) return false;
    var s; while((s = djHouseSheet())) s.remove();
    if(DJ_MARK > DJ_BACK.length) DJ_MARK = -1;   /* stepped out from under the house's own screens */
    DJ_BACK_NAV = 1; try{ f(); }catch(e){} DJ_BACK_NAV = 0;
    if(!DJ_BACK.length && !djHouseSheet()) djHistOff();
    return true;
  }
  window.djBack = { push: djBackPush, go: djBackGo, clear: djBackClear, button: djBackBtn,
                    depth: function(){ return DJ_BACK.length; },
                    navigating: function(){ return !!DJ_BACK_NAV; } };
  /* The phone's own Back and the edge swipe follow the same trail the chip does — house screens
     and an app's own alike — and only leave the app once there is nothing left to go back to. */
  window.addEventListener('popstate', function(){
    if(DJ_EAT){ DJ_EAT = 0; return; }
    DJ_HIST = 0;                                  /* the entry has been used up */
    if(DJ_BACK.length){ djBackGo(); if(DJ_BACK.length || djHouseSheet()) djHistOn(); return; }
    if(djHouseSheet()) djHouseClose();
  });
  function closeAISheet(){ var s = document.getElementById('djAISheet'); if(s) s.remove(); }
  function sheet(html){
    var old = document.getElementById('djAISheet'); if(old) old.remove();
    var w = document.createElement('div'); w.id = 'djAISheet'; w.setAttribute('role','dialog'); w.setAttribute('aria-label','Ask an AI');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147481500;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding:10px';
    var box = document.createElement('div');
    /* 29 Nov, docs/app-design.md §3: this sheet is where ✨ Ask shows the words before it
       sends, so it is what the AI does and wears the 3px ring. The ring is ADDED to the
       drop shadow this already had rather than replacing it — box-shadow takes a list, and
       overwriting it would have quietly taken the sheet's lift off the page. */
    box.style.cssText = 'background:#FFFDF8;color:#1F2622;width:100%;max-width:560px;max-height:62%;overflow:auto;border-radius:20px 20px 16px 16px;padding:16px 16px calc(14px + env(safe-area-inset-bottom));font:16px/1.45 -apple-system,system-ui,sans-serif;box-shadow:var(--glAI,0 0 0 3px #F2B25B), 0 -10px 40px rgba(0,0,0,.35)';
    if(!old && !document.getElementById('djDockSheet')){ if(DJ_MARK < 0 || !djHouseSheet()) DJ_MARK = DJ_BACK.length;   /* no house sheet open now: mark afresh, or a sheet that was cancelled leaves a stale mark that later wipes the app's own Back trail */ }
    djHistOn();
    box.innerHTML = djBackBtn() + html; w.appendChild(box);
    var djbb = box.querySelector('.djBackB'); if(djbb) djbb.onclick = function(){ djBackGo(); };
    /* dismissed by tapping the dark part: the flow is over, so the trail goes with it */
    w.addEventListener('click', function(e){ if(e.target === w) djHouseClose(); });
    document.body.appendChild(w); return box;
  }
  var BTN = 'font:inherit;font-weight:800;min-height:46px;padding:8px 14px;border-radius:12px;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622;cursor:pointer';
  var BTNM = BTN + ';background:#23504F;color:#fff;border-color:transparent';
  function pickAssistant(then){
    var b = sheet('<div style="font-weight:900;font-size:19px;margin-bottom:4px">Which AI do you use?</div><p style="margin:0 0 12px;color:#55605B;font-size:15px">Pick once. Change it any time from the ? button. <b>Don’t have one?</b> Claude is free — tap it, make an account with your email, and you are in.</p><div id="djAIPick" style="display:grid;gap:8px"></div><button type="button" id="djAIMore" style="' + BTN + ';margin-top:8px;width:100%;color:#55605B;border-style:dashed">Something else…</button>');
    var g = b.querySelector('#djAIPick');
    function add(k, label){ var x = document.createElement('button'); x.type='button'; x.style.cssText = BTN + ';text-align:left;font-size:17px;min-height:52px'; x.textContent = label; x.onclick = function(){ try{ localStorage.setItem(AI_KEY, k); }catch(e){} closeAISheet(); if(then && k !== 'none') then(k); }; g.appendChild(x); }
    add('claude','Claude'); add('chatgpt','ChatGPT');
    b.querySelector('#djAIMore').onclick = function(){ this.remove(); add('gemini','Gemini'); add('copilot','Copilot'); add('meta','Meta AI'); add('none','I don’t use one'); };
  }
  function extractJSON(t){
    var s = String(t||''); var i = s.indexOf('{'), j = s.lastIndexOf('}');
    if(i < 0 || j <= i){ i = s.indexOf('['); j = s.lastIndexOf(']'); }
    if(i < 0 || j <= i) return null;
    try{ return JSON.parse(s.slice(i, j+1)); }catch(e){ return null; }
  }
  var AI_CFG = null;
  async function aiConfig(){
    if(AI_CFG) return AI_CFG;
    try{ var r = await fetch('https://jerrywins1.github.io/daraja-apps/control/ai.json?cb=' + Math.floor(Date.now()/600000)); AI_CFG = await r.json(); }catch(e){ AI_CFG = {}; }
    return AI_CFG || {};
  }
  /* ── one sheet, every sender ─────────────────────────────────────
     15 Nov 2026, Jerry's decision, brought over by the My Circle chat: the Daraja door must
     show the words before it sends, like every other AI path already did.

     Until today djAI.ask had two senders with two different manners. viaDaraja() put up a
     "Thinking — a few seconds." sheet and POSTed the prompt straight to Jerry's Worker: no
     preview, no way out. The external-assistant path showed the one-line preview, a "see the
     words" button over the full text, the My Circle tick box and a cancel. And viaDaraja()
     runs FIRST, so the quieter of the two was the one that would get used.

     It mattered most where a prompt carries a real person. My Circle's giftFor() builds
     "three thoughtful birthday gift ideas for Eli, my grandchild", and My Circle is sold on
     the promise that you see the exact words an AI would read about you before you send
     them. Nothing was leaking — control/ai.json's endpoint is still "", so viaDaraja()
     returned null before it did anything — but the hole was waiting for the day the door is
     switched on.

     So the sheet is ONE function now and both senders call it. One and not two because this
     file has already paid for that lesson: copies of a rule are how the rule drifts. If you
     ever add a third sender, call this; do not write a third sheet.

     It resolves false when the person backs out, and true once o.prompt holds what they
     agreed to send — they may have edited it in the box, and the My Circle tick box is
     applied here, so what was on screen is what goes.

     opt.circle === false leaves My Circle out of the sheet entirely, and that is what the
     door passes. The door has never sent the circle summary (path 1 wraps the prompt with
     withCircle(), path 3 adds it only if the box is ticked, the door sent o.prompt raw), and
     a tick box that defaults to ON would have quietly started sending it. Showing the words
     was the decision; sending MORE of them was not. So on the door path the words on screen
     are byte for byte the words that are POSTed, which is the only thing that makes a
     preview worth having. */
  /* 3 Dec. o.agreed arrived with Family Money when it moved onto this build, and it is the
     right idea: Jerry, 18 November, on being asked over and over inside one reading run --
     "there was like 3 or 4 questions along the way... can you just do that on your own?"
     But as it arrived it was a bare assertion, and the house honoured it from the very first
     ask. Measured on a clean profile: djAI.ask({agreed:true}) showed NO box and the request
     was away before any tap, while the same call without it showed the words and sent nothing.
     One of Family Money's five callers passes agreed:true outright rather than reading its own
     "they said yes" flag, and what that one sends is a line off a bank statement.
     The house makes exactly one promise about data leaving the phone: you are shown the words
     first. So agreed now suppresses the REPEATS, which is what Jerry objected to, and never
     the first thing an app ever sends. Once the person has accepted the box once for this app,
     the house remembers it and agreed is honoured from then on -- so Family Money behaves
     exactly as its chat intended after that first yes, and a fresh install cannot send a
     statement line unseen. The house remembers it, not the app, because the whole point is
     that it is not the app's word to give. */
  function djAISeenKey(){ return 'dj_ai_seen_' + djRefKey(slugOf()); }
  function djAISeen(set){
    try{
      if(set){ localStorage.setItem(djAISeenKey(), '1'); return true; }
      return localStorage.getItem(djAISeenKey()) === '1';
    }catch(e){ return false; }   /* no storage: the box is shown, which is the safe way to be wrong */
  }
  function confirmWords(o, opt){
    opt = opt || {};
    return new Promise(function(done){
      var LINK = 'font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline';
      var short = String(o.prompt).replace(/\s+/g, ' ').trim();
      if(short.length > 110) short = short.slice(0, 108) + '\u2026';
      /* 16 Nov 2026: a sender that attaches a file passes it here, so the sheet can NAME it.
         The Family Money Dashboard reads a credit union's PDF statement this way, and Jerry
         chose "both, asking first" when he was asked what a customer should get. A statement
         is the most private thing any of these apps will ever send, so a preview that showed
         only the question while a PDF went with it would be worse than no preview: it would
         be a wrong one. Only the sender that really attaches the file passes opt.file - the
         external-assistant path cannot attach anything, the person does that themselves at
         the other end, so it says nothing about a file and that stays true. */
      /* 21 Nov 2026: a photo counts too. Jerry photographed a Menards receipt in Business
         Manager and the phone's own reader garbled the thermal print, so the door now takes
         image/jpeg, image/png and image/webp as well as a PDF. The sheet has to NAME what it
         is sending, and saying "the file receipt.jpg (PDF, 380 KB)" over a photograph is the
         wrong preview in the same way showing no file at all was. So the kind comes off the
         media_type, not off a guess. */
      var fsz = '', fkind = 'a PDF', flab = 'PDF';
      if(opt.file){
        if(/^image\//.test(String(opt.file.media_type || ''))){ fkind = 'a photo'; flab = 'photo'; }
        if(opt.file.data){
          var kb = Math.round(String(opt.file.data).length * 3 / 4 / 1024);   /* base64: 4 characters per 3 bytes */
          fsz = kb >= 1024 ? ' (' + flab + ', ' + (kb / 1024).toFixed(1) + ' MB)' : ' (' + flab + ', ' + kb + ' KB)';
        }
      }
      var ctx = (opt.circle === false || o.circle === false) ? '' : djCircle.summary();
      var b = sheet('<div style="font-weight:900;font-size:19px;margin-bottom:6px">' + esc(o.title || opt.title || 'Ask an AI') + '</div>'
        + '<p style="margin:0 0 10px;color:#55605B;font-size:14.5px">Sending to <b>' + esc(opt.who) + '</b>: <span id="djAIShort">\u201c' + esc(short) + '\u201d</span> <button type="button" id="djAIShow" style="font:inherit;font-size:13px;font-weight:800;color:#23504F;background:none;border:0;padding:6px 4px;min-height:32px;cursor:pointer;text-decoration:underline">see the words</button></p>'
        + (opt.file ? '<p style="margin:0 0 10px;color:#55605B;font-size:14.5px">\u2026 and the file <b>' + esc(opt.file.name || fkind) + '</b>' + esc(fsz) + '</p>' : '')
        + '<textarea id="djAIQ" aria-label="The question" style="display:none;width:100%;min-height:110px;font:inherit;font-size:15px;padding:10px;border-radius:12px;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622;margin-bottom:10px"></textarea>'
        + (ctx ? '<label style="display:flex;align-items:center;gap:10px;margin:0 0 10px;font-size:15px;color:#1F2622"><input type="checkbox" id="djAICircle" style="width:24px;height:24px;flex:none;accent-color:#23504F"' + (circleOn() ? ' checked' : '') + '><span>Include <b>My Circle</b> so it knows your people <a href="' + djCircle.url + '" target="_blank" rel="noopener" style="color:#23504F;font-size:13px">see what</a></span></label>'
           : ((opt.circle !== false && o.circle !== false && !djCircle.get()) ? '<p style="margin:0 0 10px;font-size:13.5px;color:#55605B">Want better answers? <a href="' + djCircle.url + '" target="_blank" rel="noopener" style="color:#23504F;font-weight:800">Tell it about your people once \u2192</a></p>' : ''))
        + '<button type="button" id="djAIGo" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px">' + esc(opt.go || 'Send it \u2192') + '</button>'
        + '<div style="display:flex;justify-content:space-between;margin-top:8px">'
        + (opt.alt ? '<button type="button" id="djAISw" style="' + LINK + '">' + esc(opt.alt) + '</button>' : '<span></span>')
        + '<button type="button" id="djAIX" style="' + LINK + '">cancel</button></div>');
      b.querySelector('#djAIQ').value = o.prompt;
      b.querySelector('#djAIShow').onclick = function(){ var t = b.querySelector('#djAIQ'); t.style.display = ''; this.style.display = 'none'; };
      b.querySelector('#djAIGo').onclick = function(){
        var cb = b.querySelector('#djAICircle');
        if(cb){ try{ localStorage.setItem('dj_circle_include', cb.checked ? '1' : '0'); }catch(e){} }
        o.prompt = (cb && cb.checked) ? (djCircle.summary() + '\n\n' + b.querySelector('#djAIQ').value) : b.querySelector('#djAIQ').value;
        closeAISheet(); try{ djAISeen(1); }catch(e){} done(true);
      };
      var sw = b.querySelector('#djAISw');
      if(sw) sw.onclick = function(){ closeAISheet(); done(false); if(opt.onAlt) opt.onAlt(); };
      b.querySelector('#djAIX').onclick = function(){ closeAISheet(); done(false); };
    });
  }
  /* not null: null from viaDaraja means the door failed and the next path should try.
     This means the person read the words and said no, and nothing else should ask again. */
  /* 18 Nov. Jerry: "There were a bunch of error messages flashing at the bottom. They don't stay.
     So I can't give them to you. But maybe you can record them somewhere." So they are kept here —
     the last 25, per app, in this browser — and the ? menu reads them back with a Copy button.
     Nothing leaves the phone: it is localStorage, and only a tap on Copy puts it anywhere. */
  var PROB_KEY = 'dj_problems:' + ((location.pathname.split('/').filter(Boolean)[1]) || 'home');   /* one log per app: the key is shared by every app on this address, so a bare 'dj_problems' mixed them all */
  function djProblems(){ try{ return JSON.parse(localStorage.getItem(PROB_KEY) || '[]') || []; }catch(e){ return []; } }
  function djNote(msg){
    try{
      if(msg === null || msg === undefined || msg === '') return;
      msg = String(msg).replace(/\s+/g, ' ').trim().slice(0, 300);
      if(!msg) return;
      var a = djProblems(), last = a[a.length - 1];
      if(last && last.m === msg && Date.now() - last.t < 60000){ last.n = (last.n || 1) + 1; last.t = Date.now(); }
      else { a.push({ t: Date.now(), m: msg, a: slugOf(), n: 1 }); }
      while(a.length > 25) a.shift();
      localStorage.setItem(PROB_KEY, JSON.stringify(a));
    }catch(e){}
  }
  window.djNote = djNote;   /* an app can record its own: djNote('could not read the Chase file') */
  window.addEventListener('error', function(e){ try{ if(e && e.message) djNote(e.message + (e.filename ? ' — ' + String(e.filename).split('/').pop() + ':' + e.lineno : '')); }catch(err){} });
  window.addEventListener('unhandledrejection', function(e){ try{ var r = e && e.reason; djNote('did not finish: ' + ((r && r.message) || r || 'no reason given')); }catch(err){} });
  function djProbWhen(t){
    var d = new Date(t);
    try{ return d.toLocaleDateString(undefined, { month:'short', day:'numeric' }) + ' ' + d.toLocaleTimeString(undefined, { hour:'numeric', minute:'2-digit' }); }
    catch(e){ return d.toISOString().slice(0, 16).replace('T', ' '); }
  }
  function djProbText(){
    return djProblems().slice().reverse().map(function(p){
      return djProbWhen(p.t) + ' · ' + (p.a || 'app') + ' · ' + p.m + (p.n > 1 ? ' (' + p.n + ' times)' : '');
    }).join('\n');
  }
  function problemsSheet(){
    var LNK = 'font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline';
    var a = djProblems().slice().reverse();
    var rows = a.map(function(p){
      return '<li style="list-style:none;margin:0 0 10px;padding:0 0 10px;border-bottom:1px solid #E2DCCF">'
        + '<div style="font-size:12.5px;color:#55605B">' + esc(djProbWhen(p.t)) + ' · ' + esc(p.a || 'app') + (p.n > 1 ? ' · ' + p.n + ' times' : '') + '</div>'
        + '<div style="font-size:15px">' + esc(p.m) + '</div></li>';
    }).join('');
    var b = sheet('<div style="font-weight:900;font-size:19px;margin-bottom:6px">Recent problems</div>'
      + '<p style="margin:0 0 10px;color:#55605B;font-size:14.5px">The messages that flashed up and went away. They stay on this phone until you clear them.</p>'
      + (rows ? '<ul style="margin:0 0 10px;padding:0">' + rows + '</ul>' : '<p style="margin:0 0 10px">Nothing has gone wrong in this app.</p>')
      + '<textarea id="djPbRaw" aria-label="The problems as text" style="display:none;width:100%;min-height:120px;font:inherit;font-size:14px;padding:10px;border-radius:12px;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622;margin-bottom:10px"></textarea>'
      + (rows ? '<button type="button" id="djPbCopy" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px">Copy them all</button>' : '')
      + '<div style="display:flex;justify-content:space-between;margin-top:8px">'
      + (rows ? '<button type="button" id="djPbClear" style="' + LNK + '">clear the list</button>' : '<span></span>')
      + '<button type="button" id="djPbX" style="' + LNK + '">close</button></div>');
    var cp = b.querySelector('#djPbCopy');
    if(cp) cp.onclick = function(){
      var t = djProbText(), self = this;
      var shown = function(){ self.textContent = 'Copied ✓'; };
      var manual = function(){
        var ta = b.querySelector('#djPbRaw'); ta.value = t; ta.style.display = '';
        try{ ta.focus(); ta.select(); }catch(e){}
        self.textContent = 'Press and hold to copy ↑';
      };
      try{
        if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(t).then(shown, manual); }
        else manual();
      }catch(e){ manual(); }
    };
    var cl = b.querySelector('#djPbClear');
    if(cl) cl.onclick = function(){ try{ localStorage.removeItem(PROB_KEY); }catch(e){} closeAISheet(); };
    b.querySelector('#djPbX').onclick = function(){ closeAISheet(); };
  }
  var AI_CANCELLED = { cancelled: true };
  /* 22 Nov: the ONE place that posts to the door. It was inside viaDaraja, which also shows the
     confirm sheet and the spinner — fine while the ✨ button was the only sender, but the Make it
     mine interview asks the door several times behind a single confirmation, and a second copy of
     this fetch is a second thing to get wrong when the payload changes. `raw` means the caller is
     doing its own error wording. */
  /* ------------------------------------------------------------------ *
   * PROVING AN ASK CAME FROM A DARAJA APP (24 Nov 2026)
   *
   * Jerry, through the code-review chat: "fix the AI door so strangers can't use it."
   * The door's only gate was the Origin header, and a header is whatever the sender
   * says it is — one line of curl could spend his Anthropic key all day.
   *
   * So every ask now carries a Cloudflare Turnstile token: proof from a real browser
   * on Jerry's own site. The widget is INVISIBLE — nobody sees anything, nobody taps
   * anything. The site key is public and comes down in control/ai.json; the secret
   * lives only in the Worker.
   *
   * WHILE THE SITE KEY IS EMPTY THIS DOES NOTHING AT ALL, and that is deliberate: the
   * apps learn to send tokens first, and the door starts requiring them when Jerry
   * sets the secret. Either half alone would have broken the door for everyone.
   *
   * IF IT FAILS, THE ASK STILL GOES — without a token. Before the door enforces,
   * that is simply how it works today. After, the door answers 403 and the app falls
   * back to the person's own AI, which is the old behaviour. Never a dead end.
   * ------------------------------------------------------------------ */
  var TS_LOAD = null, TS_BOX = null, TS_ID = null, TS_PENDING = null;
  function tsLoad(){
    if(TS_LOAD) return TS_LOAD;
    TS_LOAD = new Promise(function(ok, no){
      try{
        if(window.turnstile) return ok();
        var s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true; s.defer = true;
        s.onload = function(){ ok(); };
        s.onerror = function(){ no(new Error('could not load the check')); };
        (document.head || document.documentElement).appendChild(s);
      }catch(e){ no(e); }
    });
    return TS_LOAD;
  }
  async function tsToken(sitekey){
    await tsLoad();
    if(!window.turnstile) throw new Error('the check did not load');
    if(TS_ID == null){
      TS_BOX = document.createElement('div');
      TS_BOX.id = 'djTurnstile';
      /* off screen rather than display:none — a hidden widget can refuse to run */
      TS_BOX.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden';
      (document.body || document.documentElement).appendChild(TS_BOX);
      /* execution 'execute' means: get ready now, run the check when we ask. The widget
         being invisible is chosen where the widget was made, not here. */
      TS_ID = turnstile.render(TS_BOX, { sitekey: sitekey, execution: 'execute',
        callback: function(tok){ var p = TS_PENDING; TS_PENDING = null; if(p) p.ok(tok); },
        'error-callback': function(){ var p = TS_PENDING; TS_PENDING = null; if(p) p.no(new Error('the check was refused')); }
      });
      if(TS_ID == null || TS_ID === undefined) throw new Error('the check would not start');
    }else{
      /* a token is single use and expires in five minutes, so every ask gets a fresh one */
      try{ turnstile.reset(TS_ID); }catch(e){}
    }
    return await new Promise(function(ok, no){
      var t = setTimeout(function(){ if(TS_PENDING){ TS_PENDING = null; no(new Error('the check timed out')); } }, 15000);
      TS_PENDING = { ok: function(v){ clearTimeout(t); ok(v); }, no: function(e){ clearTimeout(t); no(e); } };
      try{ turnstile.execute(TS_BOX); }
      catch(e){ TS_PENDING = null; clearTimeout(t); no(e); }
    });
  }
  var DOOR_WHY = '', DOOR_SOURCES = null;
  async function doorPost(o, raw){
    DOOR_WHY = ''; DOOR_SOURCES = null;
    var c = await aiConfig();
    if(!c.endpoint){ DOOR_WHY = 'the door is not switched on'; return null; }
    /* the proof, when there is a site key to make one with. A failure here is not fatal:
       the ask goes without it and the door decides. */
    var tok = '';
    if(c.turnstile_sitekey){
      try{ tok = await tsToken(c.turnstile_sitekey); }
      catch(e){ tok = ''; }
    }
    try{
      var r = await fetch(c.endpoint, { method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ prompt: o.prompt, app: slugOf(), want: o.want || 'text',
                               code: (localStorage.getItem('dj_tester_code') || ''), file: o.file, token: tok,
                               /* 24 Nov: an app that wants the answer looked up rather than remembered
                                  passes web:true. The door ignores it until Jerry has set what a search
                                  may cost, so an app can send it today and simply be answered the old
                                  way — nothing to change here when he switches it on. */
                               web: o.web === true }) });
      var j = await r.json();
      if(!r.ok || !j || !j.text) throw new Error(j && j.error || ('HTTP ' + r.status));
      /* Where it came from. Empty unless the door really searched, and the terms for the search
         tool say that an answer shown as it came back is shown with its sources — so an app that
         asks to search reads DOOR_SOURCES and puts them under the answer. */
      DOOR_SOURCES = (j.sources && j.sources.length) ? j.sources : null;
      return j.text;
    }catch(e){
      DOOR_WHY = e.message || 'no answer';
      if(!raw) djNote('AI: ' + DOOR_WHY);
      return null;
    }
  }
  /* the Daraja door: a tiny proxy Jerry owns (Cloudflare Worker) holding the key; the page never sees it */
  async function viaDaraja(o){
    var c = await aiConfig(); if(!c.endpoint) return null;
    /* 3 Dec · carried over from Family Money's own build when it moved onto this one. Three options only a caller can turn on,
       so no other app is touched: o.agreed (the person already said yes to this whole run, so each batch goes without its own
       box; Jerry, 18 Nov: "there was like 3 or 4 questions along the way… can you just do that on your own?"), o.wait (the
       app's own words while it waits), and o.onFail (below). */
    if(!o.agreed || !djAISeen()){ var ok = await confirmWords(o, { who: 'Daraja\u2019s own AI', go: 'Send it \u2192', circle: false, file: o.file });
      if(!ok) return AI_CANCELLED; }
    var b = sheet('<div style="font-weight:900;font-size:19px;margin-bottom:6px">' + esc(o.title || 'Asking…') + '</div><p id="djAIWait" style="margin:0;color:#55605B;font-size:15px">' + esc(o.wait || 'Thinking — a few seconds.') + '</p>');
    try{
      var t = await doorPost(o, true);
      if(t == null) throw new Error(DOOR_WHY || 'no answer');
      closeAISheet(); return t;
    }catch(e){
      djNote('AI: ' + (e.message || 'no answer')); if(o.onFail){ closeAISheet(); o.onFail(e.message || 'no answer'); return AI_CANCELLED; }   /* 3 Dec · from Family Money's build: a run that reads by itself says what happened, rather than opening a copy-and-paste AI */
      var w = document.getElementById('djAIWait'); if(w) w.textContent = 'That did not work (' + (e.message||'no answer') + '). Falling back to your own AI.'; await new Promise(function(res){ setTimeout(res, 1200); }); var s = document.getElementById('djAISheet'); if(s) s.remove(); return null; }
  }
  async function builtIn(prompt){
    try{
      if(!window.LanguageModel || !LanguageModel.availability) return null;
      var a = await LanguageModel.availability(); if(a !== 'available') return null;
      var s = await LanguageModel.create(); var out = await s.prompt(prompt); try{ s.destroy(); }catch(e){} return out;
    }catch(e){ return null; }
  }
  function pasteBack(o){
    var b = sheet('<div style="font-weight:900;font-size:19px;margin-bottom:6px">Paste the answer</div><p style="margin:0 0 8px;color:#55605B;font-size:14.5px">Copy what ' + esc(o.who) + ' said, come back, paste it here.</p><textarea id="djAIIn" aria-label="Paste the answer" style="width:100%;min-height:96px;font:inherit;font-size:16px;padding:10px;border-radius:12px;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622"></textarea><button type="button" id="djAIUse" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px;margin-top:10px">Use this answer</button><div style="display:flex;justify-content:space-between;margin-top:8px"><button type="button" id="djAIAgain" style="font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline">open ' + esc(o.who) + ' again</button><button type="button" id="djAINo" style="font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline">cancel</button></div>');
    b.querySelector('#djAIUse').onclick = function(){ var t = b.querySelector('#djAIIn').value.trim(); if(!t) return; closeAISheet(); deliver(o, t); };
    b.querySelector('#djAIAgain').onclick = function(){ openAssistant(o, function(){ setTimeout(function(){ pasteBack(o); }, 600); }); };
    b.querySelector('#djAINo').onclick = function(){ closeAISheet(); };
    setTimeout(function(){ try{ b.querySelector('#djAIIn').focus(); }catch(e){} }, 300);
  }
  function deliver(o, text){
    var v = text;
    if(o.want === 'json'){ v = extractJSON(text); if(!v){ alert('That did not look like the answer I expected. Try “Open again” and ask it to answer in JSON only.'); pasteBack(o); return; } }
    try{ o.onResult && o.onResult(v, text); }catch(e){}
  }
  /* v62 (7 Oct deep check): window.open(u,'_blank','noopener') always returns null, so the old fallback
     (location.href = u) ALSO turned the app's own tab into Claude and the "Paste the answer" sheet was lost.
     Open a plain new tab, cut its link back to us, and never send this tab away. Gemini, Copilot and Meta AI
     can't take the question in the link, so the person is told it is copied and where to paste it — and
     opens it with one more tap on a real link, which no phone blocks. */
  function openAssistant(o, then){
    var k = aiChoice(); var A = ASSISTANTS[k]; if(!A) return;
    try{ if(navigator.clipboard){ var cp = navigator.clipboard.writeText(o.prompt); if(cp && cp.catch) cp.catch(function(){}); } }catch(e){}
    var u = A.url(o.prompt), carries = (u.indexOf('?q=') >= 0);
    function viaLink(msg){
      var b = sheet('<div style="font-weight:900;font-size:19px;margin-bottom:6px">Your question is copied</div><p style="margin:0 0 12px;color:#55605B;font-size:15px">' + msg + '</p>'
        + '<a id="djAIOpen" href="' + esc(u) + '" target="_blank" rel="noopener" style="' + BTNM + ';display:flex;align-items:center;justify-content:center;text-decoration:none;width:100%;min-height:52px;font-size:17px;box-sizing:border-box">Open ' + esc(A.name) + ' →</a>'
        + '<div style="text-align:right;margin-top:8px"><button type="button" id="djAIX2" style="font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline">cancel</button></div>');
      b.querySelector('#djAIOpen').addEventListener('click', function(){ closeAISheet(); if(then) then(); });
      b.querySelector('#djAIX2').onclick = function(){ closeAISheet(); };
    }
    if(!carries){ viaLink('In ' + esc(A.name) + ', press and hold the box where you type, tap <b>Paste</b>, then send it. Come back here with the answer.'); return; }
    var w = null; try{ w = window.open(u, '_blank'); }catch(e){ w = null; }
    if(w){ try{ w.opener = null; }catch(e){} if(then) then(); return; }
    viaLink('Tap the button to open ' + esc(A.name) + ' with your question in it. Come back here with the answer.');   /* the phone blocked the new tab */
  }
  function esc(t){ return String(t==null?'':t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  /* ── My Circle (v51 · 2 Oct 2026) ─────────────────────────────────────────
     One on-device profile (dj_circle_v1) that every app on the origin can read.
     Written only by circle/. Shared with an AI only when the person leaves
     "Include My Circle" ticked; anyone marked private is never included. */
  window.djCircle = (function(){
    var K = 'dj_circle_v1', M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var URL = 'https://jerrywins1.github.io/daraja-apps/circle/';
    function get(){ try{ var c = JSON.parse(localStorage.getItem(K) || 'null'); return (c && typeof c === 'object') ? c : null; }catch(e){ return null; } }
    function daysTo(p){ if(!p || !p.bm || !p.bd) return null; var n = new Date(); n.setHours(0,0,0,0); var d = new Date(n.getFullYear(), p.bm-1, p.bd); if(d < n) d = new Date(n.getFullYear()+1, p.bm-1, p.bd); return Math.round((d-n)/864e5); }
    function ageOf(p){ if(!p.by || !p.bm || !p.bd) return null; var n = new Date(), a = n.getFullYear() - p.by; if(n.getMonth()+1 < p.bm || (n.getMonth()+1 == p.bm && n.getDate() < p.bd)) a--; return (a >= 0 && a < 120) ? a : null; }
    function summary(){
      var c = get(); if(!c) return ''; var sh = c.share || {}, me = c.me || {}, h = c.home || {}, w = c.work || {}, L = [];
      if(sh.me !== false && (me.name || me.town || me.about)) L.push('Me: ' + [[me.name, me.town ? ('lives in ' + me.town) : ''].filter(Boolean).join(', '), me.about].filter(Boolean).join('. '));
      if(sh.people !== false) (c.people || []).filter(function(p){ return p && p.name && !p.private; }).forEach(function(p){
        var a = ageOf(p), d = daysTo(p);
        L.push('- ' + p.name + (p.rel ? ' (' + String(p.rel).toLowerCase() + ')' : '') + (a != null ? ', age ' + a : '') + (p.bm && p.bd ? ', birthday ' + p.bd + ' ' + M[p.bm-1] + (d != null && d <= 30 ? ' (in ' + d + ' days)' : '') : '') + (p.likes ? ', likes ' + p.likes : '') + (p.notes ? '. ' + p.notes : ''));
      });
      if(sh.home !== false){ var hl = [h.who ? 'Who lives here: ' + h.who : '', h.pets ? 'Pets: ' + h.pets : '', h.food ? 'Food: ' + h.food : '', h.notes || ''].filter(Boolean); if(hl.length) L.push('Home: ' + hl.join('. ')); }
      if(sh.work !== false){ var wl = [w.name, w.what, w.goal ? 'Goal this season: ' + w.goal : ''].filter(Boolean); if(wl.length) L.push('My work: ' + wl.join('. ')); }
      return L.length ? 'About me and my people (I chose to share this):\n' + L.join('\n') : '';
    }
    function upcoming(days){ var c = get(); if(!c) return []; days = days == null ? 14 : days;
      return (c.people || []).map(function(p){ return { name:p.name, rel:p.rel || '', days:daysTo(p), id:p.id }; }).filter(function(x){ return x.name && x.days != null && x.days <= days; }).sort(function(a,b){ return a.days - b.days; }); }
    function nudge(){ var u = upcoming(14)[0]; if(!u) return '';
      return u.name + '’s birthday is ' + (u.days === 0 ? 'today' : u.days === 1 ? 'tomorrow' : 'in ' + u.days + ' days') + '.'; }
    function count(){ var c = get(); return c ? (c.people || []).filter(function(p){ return !p.private; }).length : 0; }
    /* people() and me() let another app fill in a name, a phone or an email the
       person already typed in My Circle, instead of asking for it again. They
       read the device and nothing leaves it. Anyone marked private is left out,
       and phone and email are deliberately NOT in summary(), so they are never
       part of what an AI is told. */
    function people(){
      var c = get(); if(!c) return [];
      return (c.people || []).filter(function(p){ return p && p.name && !p.private; })
        .map(function(p){ return { id:p.id || '', name:p.name || '', rel:p.rel || '', phone:p.phone || '', email:p.email || '' }; });
    }
    function me(){ var c = get(), m = (c && c.me) || {}; return { name:m.name || '', town:m.town || '' }; }
    return { get:get, summary:summary, upcoming:upcoming, nudge:nudge, count:count, people:people, me:me, url:URL };
  })();
  function circleOn(){ try{ return localStorage.getItem('dj_circle_include') !== '0'; }catch(e){ return true; } }
  function withCircle(o, prompt){ var ctx = (o.circle === false) ? '' : djCircle.summary(); return (ctx && circleOn()) ? ctx + '\n\n' + prompt : prompt; }
  /* the one public call */
  window.djAI = {
    ask: async function(o){
      o = o || {}; if(!o.prompt) return;
      /* 22 Nov: "how do you like answers?" from the setup questions. Appended HERE, before any
         sheet is drawn, because the confirm sheet promises that what is shown is what is sent. */
      if(o.want !== 'json' && !o.__styled){ o.prompt = o.prompt + djStyleLine(); o.__styled = 1; }
      /* 24 Nov: the on-device model is tried first because it is free and instant — but it is
         also offline, so it cannot look anything up. An ask that wants the web skips it and goes
         straight to the door; otherwise web:true would be quietly answered from memory. */
      var local = o.web ? null : await builtIn(withCircle(o, o.prompt));
      if(local){ deliver(o, local); return; }
      var viaD = o.noDoor ? null : await viaDaraja(o);   /* 3 Dec · from Family Money's build: "Ask my own AI instead" skips the door on purpose */
      if(viaD === AI_CANCELLED) return;   /* they read the words and backed out. Cancel means cancel — falling through to the
                                             next sender would put the same words back on screen under a different
                                             name, which reads as nagging and is a second chance to send by accident.
                                             The external path's own cancel has always ended the ask; same gesture,
                                             same meaning. A door that FAILS still returns null and still falls through. */
      if(viaD){ deliver(o, viaD); return; }
      var k = aiChoice();
      if(!k){ pickAssistant(function(){ djAI.ask(o); }); return; }
      if(k === 'none'){ pickAssistant(function(){ djAI.ask(o); }); return; }   /* v62: the picker itself is the place to choose — no alert pointing elsewhere */
      var who = ASSISTANTS[k].name;
      /* the same sheet the door uses — see confirmWords above. This path used to build its
         own copy of it here; that copy was the only one of the two that showed the words,
         which is how the door came to be the quiet one. */
      var okx = await confirmWords(o, { who: who, title: (o.title || 'Ask ' + who),
        go: 'Open ' + who + ' \u2192', alt: 'different AI',
        onAlt: function(){ pickAssistant(function(){ djAI.ask(o); }); } });
      if(!okx) return;
      o.who = who;
      openAssistant(o, function(){ if(o.onResult) setTimeout(function(){ pasteBack(o); }, 600); });
    },
    choose: function(){ pickAssistant(); },
    which: aiChoice,
    extractJSON: extractJSON
  };
  /* ✨ Ask — free help with whatever is on the screen, in every app, today */
  function screenWords(){
    var t = (document.body && document.body.innerText || '').replace(/\s+/g,' ').trim();
    return t.length > 1400 ? t.slice(0, 1400) + ' …' : t;
  }
  function showAnswer(app, text){
    var b = sheet('<div style="font-weight:900;font-size:19px;margin-bottom:6px">' + esc(app) + ' — the answer</div><div id="djAIAns" style="white-space:pre-wrap;font-size:16px;line-height:1.5;max-height:34vh;overflow:auto;padding:10px;border-radius:12px;background:#F7F4EC"></div><button type="button" id="djAIOk" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px;margin-top:10px">Done</button><div style="text-align:center;margin-top:6px"><button type="button" id="djAICp" style="font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline">copy it</button></div>');
    b.querySelector('#djAIAns').textContent = text;
    b.querySelector('#djAIOk').onclick = function(){ closeAISheet(); };
    b.querySelector('#djAICp').onclick = function(){ var me = this; try{ var cp = navigator.clipboard.writeText(text); if(cp && cp.then) cp.then(function(){ me.textContent = 'copied ✓'; }, function(){ me.textContent = 'could not copy — select the words instead'; }); }catch(e){} };
  }
  window.djAI && (window.djAI.showAnswer = showAnswer);
  /* the pages the last answer was looked up from, or null. See DOOR_SOURCES above. */
  window.djAI && (window.djAI.sources = function(){ return DOOR_SOURCES; });
  /* id renamed from djAsk → djAIBtn (21 Sep 2026): One Thing’s routines layer also owns a #djAsk,
     and the clash left its Routines tab blank. */
  function askButton(){
    if(document.getElementById('djAIBtn') || !document.body) return;
    if(kidsPage() || crisisPage() || /\/control\//.test(location.pathname)) return;   /* v62: not on a kids' page; not on the private HQ panel (it would copy testers' names into a link); v63: not in the crisis tool */
    var b = document.createElement('button'); b.type = 'button'; b.id = 'djAIBtn'; b.textContent = '✨ AI';
    b.title = 'Ask an AI about this screen'; b.setAttribute('aria-label', 'Ask an AI about this screen');
    /* 29 Nov, docs/app-design.md §1.3 and §3: this is an AI button, so it takes the 3px
       glowing ring, and §3 says the one mark for the AI is a dark-blue pill reading ✨ AI
       in white — never a bare ✨. The navy is .gdPill's own #1B3A5C, copied rather than
       invented. It keeps the dock's 44px height and grows sideways instead: the dock is a
       right-aligned column where each row is its own width, and nothing measures this
       button's width (the dock's geometry is all heights), so the other circles are
       undisturbed. djMore and djTell share the old style line and keep it. */
    b.style.cssText = 'height:44px;min-height:44px;padding:0 14px;border-radius:999px;border:0;background:#1B3A5C;color:#fff;font:800 16px/1 -apple-system,system-ui,sans-serif;letter-spacing:.04em;cursor:pointer;box-shadow:var(--glAI,0 0 0 3px #F2B25B), 0 4px 14px rgba(0,0,0,.28)';
    b.onclick = function(){
      var app = (document.title || 'this app').split(/ [—·|-] /)[0].trim();
      var D = window.DJ_AI || {};
      var custom = (typeof D.prompt === 'function') ? D.prompt() : null;
      djAI.ask({ title: D.title || ('Ask about ' + app), want: D.want || 'text',
        prompt: custom || ('I am using an app called "' + app + '" on my phone. Here is what is on my screen right now:\n\n' + screenWords() + '\n\nExplain what I am looking at in plain words, and tell me the one most useful thing to do next. Keep it short. I am not a computer person.'),
        onResult: function(v, raw){ if(typeof D.onResult === 'function'){ D.onResult(v, raw); return; } showAnswer(app, raw); } });
    };
    document.body.appendChild(b);
  }

  /* ── 13 · the contrast floor (12 Sep 2026) ──────────────────────────────────
     Measured in light mode, a dozen apps had grey helper lines at 3.8–4.1:1 — each set
     by its own stylesheet, each just under the readable line. Like the text floor,
     this reads what the browser actually painted and darkens only greys (never a
     coloured accent), only when the words sit under 4.5:1. */
  function lum(c){ var m = /\d+(\.\d+)?/g, v = (c||'').match(m); if(!v || v.length < 3) return null; if(v[3] !== undefined && +v[3] < 0.5) return null;
    var f = function(x){ x = +x/255; return x <= .03928 ? x/12.92 : Math.pow((x+.055)/1.055, 2.4); }; return .2126*f(v[0]) + .7152*f(v[1]) + .0722*f(v[2]); }
  function isGrey(c){ var v = (c||'').match(/\d+/g); if(!v || v.length < 3) return false; var mx = Math.max(+v[0],+v[1],+v[2]), mn = Math.min(+v[0],+v[1],+v[2]); return (mx - mn) < 40; }
  /* a gradient or picture behind the words means we cannot know the colour — return null and leave it alone
     (Ahead of It’s welcome card is white words on a navy gradient; the floor once darkened them, 21 Sep) */
  function bgOf(el){ var e = el; while(e && e !== document.documentElement){ var cs = getComputedStyle(e); if(cs.backgroundImage && cs.backgroundImage !== 'none') return null; var c = cs.backgroundColor; var v = (c||'').match(/\d+(\.\d+)?/g); if(v && v.length >= 3 && (v[3] === undefined || +v[3] >= .5)) return c; e = e.parentElement; } return getComputedStyle(document.body).backgroundColor || 'rgb(255,255,255)'; }
  /* v59: typing boxes. Jerry: "the text in this box should be black or something" (In My Own Words) and
     "the example text is gold, it's hard to see" (The Key). Any box whose own text is under 4.5:1 against
     its background gets ink that passes; example (placeholder) text gets a darker or lighter shade by class. */
  function inputFloor(){
    if(!document.getElementById('djPhCss')){ var st = document.createElement('style'); st.id = 'djPhCss';
      st.textContent = '.djPhD::placeholder{color:#5A5346 !important;opacity:1 !important}.djPhL::placeholder{color:#CFC8BC !important;opacity:1 !important}'; (document.head || document.documentElement).appendChild(st); }
    var els = document.querySelectorAll('select, textarea, input:not([type]), input[type="text"], input[type="search"], input[type="email"], input[type="tel"], input[type="number"], input[type="date"]');
    for(var i = 0; i < els.length; i++){
      var el = els[i]; if(el.__djInk) continue; var cs = getComputedStyle(el); if(cs.display === 'none') continue;
      var bg = cs.backgroundColor, Lb = lum(bg); if(Lb === null){ var b2 = bgOf(el.parentElement || el); Lb = b2 ? lum(b2) : null; } if(Lb === null) continue;
      var Lf = lum(cs.color); var light = Lb > 0.4;
      if(Lf !== null){ var ratio = (Math.max(Lf, Lb) + .05) / (Math.min(Lf, Lb) + .05); if(ratio < 4.5) el.style.setProperty('color', light ? '#1F2622' : '#F4F1EA', 'important'); }
      el.classList.add(light ? 'djPhD' : 'djPhL'); el.__djInk = true;
    }
  }
  /* v62 (7 Oct deep check): white words on a light accent button (Our Table's coral "＋ New recipe" 2.6:1, Who's Coming,
     My Circle "＋ Add" — in dark mode). Contrast only ever improves: a button whose own solid colour is light and whose
     words are near-white gets dark ink. If the button's colour later changes (selected/unselected), it is looked at again. */
  function buttonInk(){
    var els = document.querySelectorAll('button, a[href], [role="button"]');
    for(var i = 0; i < els.length; i++){
      var el = els[i]; if(el.closest('#djTour, #djDock, #djAISheet, #djDockSheet, #djMoreSheet, #djMenu')) continue;
      var cs = getComputedStyle(el); if(cs.display === 'none') continue;
      var bg = cs.backgroundColor;
      if(el.__djInk2 !== undefined){ if(el.__djInk2 === bg) continue; el.style.removeProperty('color'); el.__djInk2 = undefined; cs = getComputedStyle(el); }
      if(cs.backgroundImage && cs.backgroundImage !== 'none') continue;
      var v = (bg || '').match(/\d+(\.\d+)?/g); if(!v || v.length < 3 || (v[3] !== undefined && +v[3] < 0.9)) continue;
      var Lb = lum(bg), Lf = lum(cs.color); if(Lb === null || Lf === null || Lf < 0.75 || Lb < 0.25) continue;
      var ratio = (Lf + .05) / (Lb + .05); if(ratio < 1) ratio = 1 / ratio;
      var dark = (Lb + .05) / (lum('rgb(31,38,34)') + .05);
      if(ratio < 3 && dark > ratio + 1){ el.style.setProperty('color', '#1F2622', 'important'); el.__djInk2 = bg; }
    }
  }
  /* v62 (found #7/#34): the backup buttons (#djBackup) were put inside The Key's and Church Key's hidden print page
     (#printPage .foot), so Save a copy / Bring a copy back never showed on screen. Move them to the visible page. */
  function backupHome(){
    var b = document.getElementById('djBackup'); if(!b || !document.body) return;
    var hidden = false, e = b.parentElement; while(e && e !== document.body){ if(getComputedStyle(e).display === 'none' || e.id === 'printPage'){ hidden = true; break; } e = e.parentElement; }
    if(!hidden) return;
    var feet = document.querySelectorAll('.foot, footer, p.footer'), host = null;
    for(var j = 0; j < feet.length; j++){ var f = feet[j]; if(f.closest('#printPage')) continue; var ok = true, p2 = f; while(p2 && p2 !== document.body){ if(getComputedStyle(p2).display === 'none'){ ok = false; break; } p2 = p2.parentElement; } if(ok){ host = f; break; } }
    if(host && host.parentNode) host.parentNode.insertBefore(b, host); else { var fl = document.getElementById('djFreshLink2'); if(fl && fl.parentNode) fl.parentNode.insertBefore(b, fl); else document.body.appendChild(b); }
  }
  /* v62 (found #29/#48): the glass ("sunrise") look turns the words light, but an app's pale second-surface colours
     (--s2, --surface-2, --lineS) stayed cream, so boxes went pale-under-light-text. And the level pill sat under the
     painted background. An app that sets its own glass values still wins (its rules come later). */
  function glassCSS(){
    if(document.getElementById('djGlassFix') || !document.head) return;
    var st = document.createElement('style'); st.id = 'djGlassFix';
    st.textContent = 'body.djglass,body.river{--s2:rgba(255,255,255,.10);--surface-2:rgba(255,255,255,.10);--lineS:rgba(255,255,255,.32);}'
      + 'body.djglass #djLevelPill,body.djglass #nnLevel,body.river #djLevelPill,body.river #nnLevel{position:relative;z-index:2;}';   /* One Thing's look is body.river over #riverBg */
    document.head.insertBefore(st, document.head.firstChild);
  }
  function contrastFloor(){
    var all = document.body ? document.body.getElementsByTagName('*') : [], n = 0;
    for(var i = 0; i < all.length; i++){
      var el = all[i]; if(el.__djContrast) continue;
      var tag = el.tagName; if(tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') continue;
      var own = false; for(var c = el.firstChild; c; c = c.nextSibling){ if(c.nodeType === 3 && c.textContent.trim().length > 1){ own = true; break; } }
      if(!own) continue;
      var cs = getComputedStyle(el); if(cs.display === 'none' || +cs.opacity === 0) continue;
      var fg = cs.color; if(!isGrey(fg)) { el.__djContrast = true; continue; }
      var bg = bgOf(el); if(bg === null){ el.__djContrast = true; continue; }
      var L1 = lum(fg), L2 = lum(bg); if(L1 === null || L2 === null){ el.__djContrast = true; continue; }
      var ratio = (Math.max(L1,L2) + .05) / (Math.min(L1,L2) + .05);
      if(ratio < 4.5){ var to = L2 > 0.4 ? '#3B453F' : '#FFFFFF', Lt = lum(to);   /* v49: only ever change it for something BETTER — white text was being dimmed to grey */
        if(Lt !== null && (Math.max(Lt,L2) + .05) / (Math.min(Lt,L2) + .05) > ratio + 0.2){ el.style.setProperty('color', to, 'important'); n++; } }
      el.__djContrast = true;
    }
    return n;
  }


  /* ── 14 · More from Daraja (18 Sep 2026) ──────────────────────────────────────
     Jerry: "if you downloaded any of the household apps, you would then get links to
     the other ones — show them, let them see the video, and buy it if they wanted."
     One 🌉 in the dock. Tap it and the other apps on the SAME shelf slide up, each
     with its one line, its 2-minute video and Try it (Get it once the store is live).
     It reads the store's own list, so a new app shows up here the day it is shelved. */
  function moreButton(){
    if(document.getElementById('djMore') || !document.body) return;
    if(kidsPage()) return;   /* v62: no store links on a children's page */
    if(/\/(shop|home|control|testday|inspect|whats-new|try|feedback-studio|thanks)\//.test(location.pathname)) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'djMore'; b.textContent = '\u{1F309}';
    b.title = 'All the Daraja apps'; b.setAttribute('aria-label', 'All the Daraja apps — go back to the list');
    b.style.cssText = 'width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;border:1.5px solid rgba(128,128,128,.45);background:rgba(250,246,238,.94);color:#25303a;font:800 19px/1 -apple-system,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.28)';
    b.onclick = openMore;
    document.body.appendChild(b);
  }
  var appsLoading = false;
  function loadApps(cb){
    if(typeof APPS !== 'undefined'){ cb(false); return; }
    if(appsLoading) return;                              /* a quick double tap must not load the list twice */
    appsLoading = true;
    var sc = document.createElement('script');
    sc.src = 'https://jerrywins1.github.io/daraja-apps/shop/apps_data.js?h=' + Math.floor(Date.now()/36e5);   /* hourly key: a store change reaches the sheet within the hour, not the day */
    sc.onload = function(){ cb(typeof APPS === 'undefined'); }; sc.onerror = function(){ cb(true); };
    document.head.appendChild(sc);
  }
  function myStoreKey(){
    var pp = decodeURIComponent(location.pathname).replace(/index\.html$/,''), best = null, bl = 0;
    Object.keys(APPS).forEach(function(k){ var t = APPS[k].try; if(!t) return;
      try{ var u = new URL(t, location.href); if(u.host !== location.host) return;
        var tp = decodeURIComponent(u.pathname).replace(/index\.html$/,'');
        if(pp.indexOf(tp) === 0 && tp.length > bl){ best = k; bl = tp.length; } }catch(e){} });
    return best;
  }
  function openMore(){
    var old = document.getElementById('djMoreSheet'); if(old){ old.remove(); return; }
    loadApps(function(err){
      if(err){ location.href = 'https://jerrywins1.github.io/daraja-apps/home/'; return; }
      var shelfOf = function(k){ return (typeof DOOR !== 'undefined' && DOOR[k]) || APPS[k].cat; };
      var me = myStoreKey(), cat = me ? shelfOf(me) : null;
      var NAMES = (typeof DOOR_SHELF !== 'undefined') ? DOOR_SHELF : {home:'Your household', later:'Later life & the people we love', church:'Your church', work:'Your business or nonprofit', free:'Free, and for good', fun:'Just for fun', ownday:'Your own day'};
      var live = (typeof PHASE !== 'undefined' && PHASE === 'live');
      var donate = (typeof PHASE !== 'undefined' && PHASE === 'donate');   /* 13 Nov 2026: in donate mode every app is free — the sheet lists only apps on the store (LAUNCH), no prices */
      var onShelf = function(k, c){ return (typeof djOnShelf === 'function') ? djOnShelf(k, c, typeof DOOR !== 'undefined' ? DOOR : null) : shelfOf(k) === c; };
      var keys = Object.keys(APPS).filter(function(k){ var a = APPS[k]; return k !== me && k !== 'home' && a.cat && a.cat !== 'off' && (a.try || a.kind === 'download') && (!cat || onShelf(k, cat)); });
      var shelfAll = keys.length;
      if(donate) keys = keys.filter(function(k){ var a = APPS[k]; return a.kind !== 'download' && a.try && (typeof LAUNCH === 'undefined' || LAUNCH.indexOf(k) !== -1); });
      var dark = false; try{ dark = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.getAttribute('data-theme') !== 'light'; }catch(e){}
      var paper = dark ? '#1D2224' : '#FAF6EE', ink = dark ? '#ECEAE3' : '#1F2622', soft = dark ? '#B0B7B1' : '#55605B', line = dark ? '#3A4245' : '#E2DCCF', card = dark ? '#262C2E' : '#FFFFFF', brand = dark ? '#7FB4B1' : '#23504F';
      var esc = function(x){ return String(x == null ? '' : x).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
      var wrap = document.createElement('div'); wrap.id = 'djMoreSheet'; wrap.setAttribute('role','dialog'); wrap.setAttribute('aria-label','All the Daraja apps');
      wrap.style.cssText = 'position:fixed;inset:0;z-index:2147482500;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;font:16px/1.45 -apple-system,system-ui,sans-serif';
      /* this is the one house sheet whose paper really does go dark, so it tells the rule
         in lookCSS() what its own soft grey is instead of taking the cream default. */
      try{ wrap.style.setProperty('--dj-sheet-soft', soft); }catch(e){}
      wrap.addEventListener('click', function(e){ if(e.target === wrap) wrap.remove(); });
      var btn = function(label, href, primary){ return '<a href="' + esc(href) + '" style="display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;border-radius:12px;font-weight:800;font-size:15px;text-decoration:none;' + (primary ? 'background:' + brand + ';color:#fff;' : 'background:' + card + ';color:' + ink + ';border:1.5px solid ' + line + ';') + '">' + label + '</a>'; };
      var rows = keys.map(function(k){ var a = APPS[k]; var acts = '';
        if(a.video) acts += btn('▶ 2 min', 'https://jerrywins1.github.io/daraja-apps/shop/watch.html?app=' + k, false) + ' ';
        if(live && a.buy) acts += btn('Get it · ' + esc(a.price || ''), a.buy, true);
        else if(a.try) acts += btn(donate ? 'Get it free' : (live ? 'Try it' : 'Try it free'), a.try, true);
        else acts += btn('See it · ' + esc(a.price || ''), 'https://jerrywins1.github.io/daraja-apps/shop/#' + k, true);
        return '<div style="display:flex;gap:12px;align-items:flex-start;background:' + card + ';border:1.5px solid ' + line + ';border-radius:16px;padding:12px;margin-bottom:10px"><div style="font-size:34px;line-height:1;flex:none;width:44px;text-align:center">' + (a.em || '\u{1F4F1}') + '</div><div style="flex:1;min-width:0"><div style="font-weight:900;font-size:17px;color:' + ink + '">' + esc(a.name) + (a.fresh ? ' <span style="font-size:11px;background:#C9982A;color:#1F2622;border-radius:999px;padding:2px 7px;vertical-align:middle">NEW</span>' : '') + '</div><div style="font-size:14.5px;color:' + soft + ';margin:2px 0 8px">' + esc(a.sub || a.tag || '') + '</div><div style="display:flex;gap:8px;flex-wrap:wrap">' + acts + '</div></div></div>'; }).join('');
      var emptyShelf = !rows;
      if(!rows) rows = '<p style="color:' + soft + '">Nothing else here yet \u2014 tap below for all the apps.</p>';
      if(donate && emptyShelf && shelfAll) rows += '<div style="margin:0 0 10px">' + btn('See all the apps', 'https://jerrywins1.github.io/daraja-apps/shop/', true) + '</div>';
      try{ rows += djInterestHTML(me, cat, NAMES, { card:card, line:line, soft:soft, ink:ink, brand:brand, esc:esc }); }catch(e){}   /* 13 Nov 2026: Keep me posted — see djInterestHTML */
      if(donate){ var giveLink = (typeof DONATE_LINK === 'string' && /^https:\/\/[^\s"<>]+$/.test(DONATE_LINK)) ? '<a href="' + esc(djGiveHref(me || slugOf())) + '" target="_blank" rel="noopener" style="color:' + brand + ';font-weight:800">give a little</a>' : 'give a little'; rows += '<p id="djMoreGive" style="font-size:13.5px;color:' + soft + ';margin:4px 0 0;text-align:center">Free for everyone. If an app helps you, you can ' + giveLink + ' — it goes to Loving InDeed, which helps orphans and students in Kenya.</p>'; }
      wrap.innerHTML = '<div style="background:' + paper + ';color:' + ink + ';width:100%;max-width:640px;margin:0 auto;max-height:86vh;overflow:auto;border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.35)">'
        + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:4px"><div style="font-size:26px">\u{1F309}</div><div style="flex:1"><div style="font-weight:900;font-size:19px">All the Daraja apps</div><div style="font-size:14px;color:' + soft + '">' + (cat ? esc(NAMES[cat] || '') + ' · and everything else we make' : 'everything we make, in one place') + '</div></div><button type="button" id="djMoreClose" aria-label="Close" style="width:44px;height:44px;min-height:44px;border-radius:50%;border:1.5px solid ' + line + ';background:' + card + ';color:' + ink + ';font:800 18px/1 sans-serif;cursor:pointer">✕</button></div>'
        + '<p style="font-size:14px;color:' + soft + ';margin:6px 0 12px">' + (donate ? 'Same idea as this one: free, no account, no ads, and your data stays on your phone.' : 'Same idea as this one: one price, no subscription, no account, your data stays on your phone. Every purchase keeps a student in Kenya in school.') + '</p>'
        + rows
        + '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px">' + btn('\u2753 Help with this app', 'https://jerrywins1.github.io/daraja-apps/help/' + (me ? '?app=' + me : ''), false) + btn('\u{1F4EC} Tell me when things change', 'https://jerrywins1.github.io/daraja-apps/whats-new/#tellme', false) + btn('\u{1F309} All the Daraja apps', 'https://jerrywins1.github.io/daraja-apps/shop/', false) + '<button type="button" id="djShare" style="display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;border-radius:12px;font:800 15px -apple-system,system-ui,sans-serif;border:1.5px solid ' + line + ';background:' + card + ';color:' + ink + ';cursor:pointer">\u{1F4E4} Share this app with a friend</button></div>'
        /* 30 Nov. Jerry settled the wording for who makes these apps and where the money
           goes, and asked for it everywhere we say it. The house says it in exactly ONE
           user-facing place -- this sheet, which is the one screen that is about Daraja
           rather than about an app -- so it goes here, at the foot, under the buttons.
           Relayed through the Store Manager, which changed the store's own pages in #981. */
        + '<p style="font-size:12.5px;line-height:1.45;color:' + soft + ';margin:14px 0 2px;text-align:center">'
        + 'Daraja Studio, an affiliate of Loving InDeed, run by Jerry Winslow. Its purpose is to make '
        + 'small personal apps and raise donations for the Kenyan Scholarship Program.</p>'
        + '</div>';
      document.body.appendChild(wrap);
      document.getElementById('djMoreClose').onclick = function(){ wrap.remove(); };
      try{ djInterestWire(me, cat); }catch(e){}
      /* v43 (22 Sep 2026): word of mouth is the channel for this age group — one tap to send a friend the app */
      var sh = document.getElementById('djShare'); if(sh) sh.onclick = function(){
        var a = me && APPS[me] || {}; var nm = a.name || document.title.split(' — ')[0].split(' · ')[0] || 'this app';
        var url = me ? ('https://jerrywins1.github.io/daraja-apps/shop/#' + me) : location.href.split('?')[0];
        var text = 'I am using ' + nm + ' from Daraja Studio — a small phone app, no account, no subscription. Have a look: ' + url;
        if(navigator.share){ try{ navigator.share({ title: nm, text: text, url: url }).catch(function(){}); return; }catch(e){} }
        try{ var cp = navigator.clipboard && navigator.clipboard.writeText(text); if(cp && cp.then) cp.then(function(){ sh.textContent = '\u2705 Copied — paste it into a text or an email'; }, function(){ prompt('Copy this and send it to a friend:', text); }); else prompt('Copy this and send it to a friend:', text); }catch(e){ prompt('Copy this and send it to a friend:', text); }
      };
    });
  }


  /* ── 14c · ▶ Show me — this app's own videos, played inside the app (26 Nov 2026) ──
     Jerry, 25 Nov: can each app's videos play INSIDE the app, in parts, right at the screen
     they explain, instead of sending people away? So:
     · a small "▶ Show me" pill sits just above the ? when the screen in front of the person
       has its own part in one of the app's videos (a part = the lines between two screen
       changes, cut by tools/showme/build.py into shop/showme/<key>.json, a few KB);
     · ? → "▶ Show me how it works" lists that part first, then the whole videos;
     · either opens one sheet over the app with shop/watch.html?embed=1 playing just that
       part. Nothing plays until the person taps ▶ inside it (no sound by surprise), the
       player is only fetched on that tap, and with no connection the sheet says so in one
       line instead of an error. ✕, the phone's Back, or "Back to the app" closes it, and
       the app is exactly where it was.
     Never inside the video player's own window (its demo app would grow a second pill),
     never on a guest's reply page. A page can opt out with window.DJ_SHOWME = false. */
  var SM_ROOT = 'https://jerrywins1.github.io/daraja-apps/shop/', SM_DATA = null, SM_LOADING = false, SM_BEST = null, SM_T = 0, SM_WAIT = [];
  function smOff(){
    try{ if(window.DJ_SHOWME === false || guestVisit()) return true; }catch(e){}
    try{ var fe = window.frameElement; if(fe && (fe.id === 'appFrame' || fe.id === 'djShowFrame')) return true; }catch(e){}
    try{ if(embedded && /\/shop\/watch\.html$/.test(window.parent.location.pathname)) return true; }catch(e){}
    return /\/(shop|control|testday|inspect|whats-new|try|thanks|help)\//.test(location.pathname);
  }
  function smKey(idx){
    var pp = decodeURIComponent(location.pathname).replace(/index\.html$/,''), best = null, bl = 0;
    if(!/\/$/.test(pp)) pp = pp.replace(/[^\/]*$/, '');
    pp = pp.replace(/\/beta\/$/, '/');
    Object.keys(idx.paths || {}).forEach(function(p){ if(pp.indexOf(p) === 0 && p.length > bl){ best = idx.paths[p]; bl = p.length; } });
    var md = idx.modes && Object.keys(idx.modes).filter(function(p){ return pp.indexOf(p) === 0; })[0];
    if(md){ var m = (location.search.match(/[?&]mode=([a-z]+)/) || [])[1]; if(m && idx.modes[md][m]) best = idx.modes[md][m]; }
    return best;
  }
  function smLoad(cb){
    if(SM_DATA){ cb(SM_DATA.vids ? SM_DATA : null); return; }
    if(!window.fetch){ cb(null); return; }
    SM_WAIT.push(cb); if(SM_LOADING) return;      /* a tap while the file is still coming waits for it */
    SM_LOADING = true;
    var done = function(){ var q = SM_WAIT; SM_WAIT = []; q.forEach(function(f){ try{ f(SM_DATA.vids ? SM_DATA : null); }catch(e){} }); };
    var h = Math.floor(Date.now() / 36e5);   /* hourly, like the 🌉 sheet: a re-cut video reaches the apps within the hour */
    fetch(SM_ROOT + 'showme/index.json?h=' + h).then(function(r){ return r.ok ? r.json() : null; }).then(function(idx){
      var k = idx && smKey(idx);
      if(!k) return null;
      return fetch(SM_ROOT + 'showme/' + encodeURIComponent(k) + '.json?h=' + h).then(function(r){ return r.ok ? r.json() : null; });
    }).then(function(d){ SM_DATA = (d && d.vids && d.vids.length) ? d : {}; SM_LOADING = false; done(); })
      .catch(function(){ SM_DATA = {}; SM_LOADING = false; done(); });   /* offline or a missing file: no pill, no error */
  }
  function smSeen(el){
    if(!el || !el.getBoundingClientRect) return false;
    var r = el.getBoundingClientRect(); if(r.width < 2 || r.height < 2) return false;
    if(r.bottom < 0 || r.top > (window.innerHeight || 800) * 1.4) return false;
    try{ var cs = getComputedStyle(el); if(cs.visibility === 'hidden' || +cs.opacity === 0) return false; }catch(e){}
    return true;
  }
  /* Which part of which video is about the screen in front of the person? Each part names the
     controls its lines ring or open. A visible tab button that is the SELECTED one is the
     strongest sign (3); any other of its controls on screen counts 1; tab buttons that are not
     selected, and anything hidden on another screen, count nothing. Step by step wins a tie. */
  function smMatch(d){
    var best = null, order = { train: 3, firsttime: 2, overview: 1 };
    (d.vids || []).forEach(function(v){ (v.ch || []).forEach(function(c){
      var sc = 0, sels = c[4] || [];
      for(var i = 0; i < sels.length; i++){
        var el = null; try{ el = document.querySelector(sels[i]); }catch(e){}
        if(!smSeen(el)) continue;
        var tab = el.closest && el.closest('nav,[role=tablist],.tabs,#tabs,.tabbar,.nav');
        if(tab || el.hasAttribute('data-t') || el.hasAttribute('data-tab')){
          var on = /(^|\s)(on|active|sel|selected|cur|current|is-on)(\s|$)/.test(el.className || '') || el.getAttribute('aria-selected') === 'true' || el.hasAttribute('aria-current');
          if(on) sc += 3;
        } else sc += 1;
      }
      if(c[0] === 0 && c[1] === v.n - 1) sc = 0;   /* a "part" that is the whole video is not a part */
      if(sc >= 2 && (!best || sc > best.sc || (sc === best.sc && order[v.m] > order[best.v.m]))) best = { sc: sc, v: v, c: c };
    }); });
    return best;
  }
  function smPill(){
    if(DJ_SIMPLE){ var op = document.getElementById('djShowMe'); if(op) op.remove(); return; }   /* v90: only ? floats */
    if(!dockEl || smOff()) return;
    var p = document.getElementById('djShowMe');
    var busy = document.querySelector('[id^="djTour"],#djStart,#djInstall,#djMenu,#djSetup,.gdc') || document.getElementById('djShowSheet') || djHouseSheet();   /* never over the welcome tour, the start menu or the install screen */
    SM_BEST = (SM_DATA && SM_DATA.vids && !busy) ? smMatch(SM_DATA) : null;
    if(!SM_BEST){ if(p) p.style.display = 'none'; return; }
    if(!p){
      p = document.createElement('button'); p.type = 'button'; p.id = 'djShowMe';
      p.textContent = '▶ Show me';
      p.style.cssText = 'pointer-events:auto;min-height:44px;height:44px;padding:0 14px;margin:0;border-radius:999px;border:1.5px solid rgba(128,128,128,.45);background:#23504F;color:#fff;font:800 15px/1 -apple-system,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.28);flex:0 0 auto;white-space:nowrap';
      p.onclick = function(){ smSheet(SM_BEST); };
    }
    p.setAttribute('aria-label', 'Show me this screen — a ' + SM_BEST.c[2] + '-second part of the ' + SM_BEST.v.t.toLowerCase() + ', played right here');
    if(p.parentElement !== dockEl || p.nextSibling !== toggleBtn){ if(toggleBtn && toggleBtn.parentElement === dockEl) dockEl.insertBefore(p, toggleBtn); else dockEl.appendChild(p); }
    p.style.display = '';
    /* never on top of something the person might tap: if any button, link or box of the app's sits under
       the pill, it steps aside (the ? → Show me row is still there) and comes back once the page scrolls */
    try{
      var q = p.getBoundingClientRect(), hit = false;
      [[.12,.3],[.5,.3],[.88,.3],[.12,.75],[.5,.75],[.88,.75]].forEach(function(f){
        if(hit) return;
        var els = document.elementsFromPoint(q.left + q.width * f[0], q.top + q.height * f[1]) || [];
        for(var i = 0; i < els.length; i++){ var el = els[i];
          if(el === p || dockEl.contains(el) || el === document.body || el === document.documentElement) continue;
          if(el.closest && el.closest('button,a[href],input,select,textarea,label,[onclick],[role=button],[contenteditable=true]')){ hit = true; break; } }
      });
      if(hit) p.style.display = 'none';
    }catch(e){}
  }
  function smSoon(){ clearTimeout(SM_T); SM_T = setTimeout(function(){ try{ smPill(); }catch(e){} }, 700); }
  function showMeLater(){
    if(smOff()) return;
    /* the small file is fetched once the page has settled — never in the way of the app's own start */
    setTimeout(function(){ smLoad(function(d){ if(d){ smPill(); document.addEventListener('click', smSoon, true); window.addEventListener('hashchange', smSoon); window.addEventListener('scroll', function(){ smSoon(); }, { passive: true }); setInterval(smPill, 4000); } }); }, 3500);
  }
  function smSecs(s){ s = Math.max(5, Math.round(s || 0)); return s < 90 ? ('about ' + (Math.round(s / 5) * 5 || 5) + ' seconds') : ('about ' + Math.round(s / 60) + ' minute' + (Math.round(s / 60) === 1 ? '' : 's')); }
  function smSheet(pick, direct){
    if(document.getElementById('djShowSheet')) return;
    if(DJ_MARK < 0 || !djHouseSheet()) DJ_MARK = DJ_BACK.length;   /* no house sheet open now: mark afresh, or a sheet that was cancelled leaves a stale mark that later wipes the app's own Back trail */
    djHistOn();
    var w = document.createElement('div'); w.id = 'djShowSheet'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Show me how it works');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147482600;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;font:16px/1.4 -apple-system,system-ui,sans-serif';
    /* 29 Nov, Jerry: a video tapped on the welcome tour's last card "did nothing" -- it opened UNDER the tour (2147483000). Over the tour, the sheet goes above it; closing it returns to the tour. */
    try{ if(document.getElementById('djTour')) w.style.zIndex = '2147483200'; }catch(e){}
    var box = document.createElement('div');
    /* §1.2, same weight as the ❓ menu: this sheet stands on its own too. */
    /* 29 Nov, found by the My Scores chat and reproduced here to the pixel. Jerry, on his
       iPhone: "I chose the option on the bottom I think it was show me. It went to that screen
       and there is no way to get off of it." applyTextSize() puts zoom on the body, so a height
       in vh -- which is the REAL viewport -- renders zoom times too tall inside it: 108% of the
       screen at larger, 122% at largest. The sheet is pinned to the bottom, so what goes off is
       the TOP, where the close button is. Measured on a 390x664 phone: the X sat at y -38 at
       larger and y -129 at largest. An iPhone has no Back button, so the only way out was to
       close the app.
       A percentage is measured against this sheet's own fixed backdrop, which carries the same
       zoom, so it stays put at every text size. */
      box.style.cssText = 'background:#FAF6EE;border-top:var(--gl2,2px solid #F2B25B);color:#1F2622;width:100%;max-width:640px;height:94%;height:94%;display:flex;flex-direction:column;border-radius:22px 22px 0 0;padding:12px 12px calc(10px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.35)';
    w.appendChild(box); document.body.appendChild(w);
    w.addEventListener('click', function(e){ if(e.target === w) djHouseClose(); });
    var d = SM_DATA && SM_DATA.vids ? SM_DATA : null;
    var name = (d && d.name) || (document.title || 'this app').split(/ [—·|-] /)[0];
    var RS = 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-weight:800;font-size:17px;min-height:54px;padding:10px 14px;margin-bottom:8px;border-radius:14px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer';
    function head(sub){ return '<div style="display:flex;align-items:center;gap:10px;margin:0 2px 8px"><div style="flex:1;min-width:0"><div style="font-weight:900;font-size:18px">▶ Show me · ' + escH(name) + '</div><div style="font-size:14px;color:#55605B">' + sub + '</div></div><button type="button" class="djSmX" aria-label="Close the video and go back to the app" style="width:44px;height:44px;min-height:44px;border-radius:50%;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;font:800 18px/1 sans-serif;cursor:pointer;flex:none">✕</button></div>'; }
    function wireX(){ var x = box.querySelector('.djSmX'); if(x) x.onclick = function(){ djHouseClose(); }; }
    function offline(msg){
      box.innerHTML = head('The app is right where you left it.') + '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px"><div style="font-size:40px">\u{1F4F6}</div><p style="font-weight:800;font-size:17px;margin:10px 0 6px">' + msg + '</p><p style="color:#55605B;margin:0 0 14px">Nothing in the app is lost. Try again when you have a connection.</p><button type="button" class="djSmAgain" style="' + RS + ';width:auto;justify-content:center">↻ Try again</button></div>';
      wireX(); var a = box.querySelector('.djSmAgain'); if(a) a.onclick = function(){ w.remove(); smSheet(pick); };
    }
    function play(v, c){
      if(navigator.onLine === false){ offline('The videos need the internet.'); return; }
      var u = SM_ROOT + 'watch.html?app=' + encodeURIComponent(d.key) + (v.m === 'overview' ? '' : '&mode=' + v.m) + '&embed=1' + (c ? '&from=' + c[0] + '&to=' + c[1] : '');
      playUrl(u, c ? ('This screen · ' + smSecs(c[2]) + ' · tap ▶, sound on') : (escH(v.t) + ' · ' + smSecs(v.s) + ' · tap ▶, sound on'));
    }
    function playUrl(u, sub){
      if(navigator.onLine === false){ offline('The videos need the internet.'); return; }
      box.innerHTML = head(sub) + (rowsBack ? '<button type="button" class="djSmList" style="' + DJ_BACK_CSS + ';align-self:flex-start">← All the videos</button>' : '') + '<div class="djSmWait" style="flex:1;display:flex;align-items:center;justify-content:center;color:#55605B;font-weight:700">Loading the video…</div>';
      wireX(); var l = box.querySelector('.djSmList'); if(l) l.onclick = function(){ list(); };
      var f = document.createElement('iframe'); f.id = 'djShowFrame'; f.title = 'The video'; f.setAttribute('allow', 'autoplay');
      f.style.cssText = 'flex:1;width:100%;border:0;border-radius:14px;background:#f6f1e7;display:none';
      var ok = false, t = setTimeout(function(){ if(!ok && document.body.contains(f)) offline('The video did not load.'); }, 15000);
      f.onload = function(){ ok = true; clearTimeout(t); var wt = box.querySelector('.djSmWait'); if(wt) wt.remove(); f.style.display = 'block'; };
      f.src = u; box.appendChild(f);
    }
    var rowsBack = false;
    function list(){
      if(!d){ offline(navigator.onLine === false ? 'The videos need the internet.' : 'The videos did not load.'); return; }
      rowsBack = true;
      box.innerHTML = head('Played right here, over the app. Nothing starts until you tap ▶.');
      wireX();
      var wrapR = document.createElement('div'); wrapR.style.cssText = 'overflow:auto;flex:1';
      function row(em, t, sub, fn){ var r = document.createElement('button'); r.type = 'button'; r.style.cssText = RS; r.innerHTML = '<span style="font-size:22px;width:32px;text-align:center">' + em + '</span><span style="flex:1">' + t + (sub ? '<br><small style="font-weight:600;color:#55605B">' + sub + '</small>' : '') + '</span>'; r.onclick = fn; wrapR.appendChild(r); }
      var b = pick || smMatch(d);
      if(b) row('\u{1F446}', 'Just this screen', smSecs(b.c[2]) + ' · “' + escH(b.c[3]) + '”', function(){ play(b.v, b.c); });
      var EM = { overview: '▶', firsttime: '\u{1F4A1}', train: '\u{1F393}' };
      var SUB = { overview: 'what it does and why it helps', firsttime: 'for a first-timer: every screen, slowly', train: 'setting it up, one step at a time' };
      d.vids.forEach(function(v){ row(EM[v.m] || '▶', escH(v.t), smSecs(v.s) + ' · ' + (SUB[v.m] || ''), function(){ play(v, null); }); });
      box.appendChild(wrapR);
    }
    if(direct){ rowsBack = !!d; playUrl(direct.url, 'Tap ▶, sound on'); }
    else if(pick && d){ rowsBack = true; play(pick.v, pick.c); }
    else if(d) list();
    else { box.innerHTML = head('One moment…'); wireX(); smLoad(function(dd){ d = dd; if(!document.body.contains(w)) return; list(); }); }
  }
  function escH(x){ return String(x == null ? '' : x).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  /* Every "watch the video" link INSIDE an app — the start menu's 🎬 row, an app's own ▶ buttons — used to
     leave the app for the store's player. Once this page knows it is an app (its small file has loaded),
     such a link plays in the same sheet instead, and the app stays underneath. Offline, or on a page that
     is not an app, the link behaves exactly as before. */
  function smWatchHere(url){
    try{
      if(smOff() || navigator.onLine === false || (SM_DATA && !SM_DATA.vids)) return false;
      var u = new URL(url, location.href); if(!/\/shop\/watch\.html$/.test(u.pathname)) return false;
      if(document.getElementById('djShowSheet')) return true;
      var away = u.href;
      u.searchParams.set('embed', '1'); u.searchParams.delete('from'); u.searchParams.delete('to');
      if(SM_DATA) smSheet(null, { url: u.href });
      else smLoad(function(d){ if(d) smSheet(null, { url: u.href }); else location.href = away; });   /* tapped before this page knew it is an app: find out, then play here or go as before */
      return true;
    }catch(e){ return false; }
  }
  document.addEventListener('click', function(e){
    try{
      if(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var a = e.target && e.target.closest && e.target.closest('a[href*="watch.html"]');
      if(!a || (a.closest && a.closest('#djMoreSheet'))) return;   /* the 🌉 sheet is about OTHER apps: those still open the store */
      if(smWatchHere(a.href)){ e.preventDefault(); e.stopPropagation(); }
    }catch(err){}
  }, true);
  /* the player inside the sheet says "Back to the app" with a message */
  window.addEventListener('message', function(e){
    try{ if(e.origin !== location.origin || !e.data || e.data.djShowMe !== 'close') return; }catch(err){ return; }
    if(document.getElementById('djShowSheet')) djHouseClose();
  });
  window.djShowMe = function(){ if(smOff()) return false; smSheet(null); return true; };

  /* ── 14d · One plain line on every screen (26 Nov 2026) ──────────────────────
     Jerry, 25 Nov: "every screen gets one plain line saying what it's for." An app lists its screens:
         window.DJ_SCREENS = [ { sel:'#p-week', t:'Your dinners for the next seven nights. Tap a night to change it.' }, … ]
     and the house puts that sentence at the top of each one (after its heading when `after` names one
     inside it, e.g. after:'h2'). The line lives INSIDE the screen, so it shows and hides with it and can
     never sit on top of anything. An app that redraws a screen gets its line back on the next pass.
     Not printed. Words belong to the app's own chat; the look and the mechanics live here. */
  function purposeLines(){
    var L = window.DJ_SCREENS; if(!L || !L.length || !document.body) return;
    for(var i = 0; i < L.length; i++){
      var it = L[i]; if(!it || !it.sel || !it.t) continue;
      var hosts; try{ hosts = document.querySelectorAll(it.sel); }catch(e){ continue; }
      for(var j = 0; j < hosts.length; j++){
        var h = hosts[j], have = null;
        if(h.closest && h.closest('#djDock,#djShowSheet,#djDockSheet,#djTour,#djMenu,#djSetup,#djMoreSheet,#djAISheet')) continue;   /* never inside the house's own panels */
        for(var c = h.firstElementChild; c; c = c.nextElementSibling){ if(c.classList && c.classList.contains('djPurpose')){ have = c; break; } }
        if(!have && it.after){ var hh = null; try{ hh = h.querySelector(it.after); }catch(e){} if(hh && hh.nextElementSibling && hh.nextElementSibling.classList && hh.nextElementSibling.classList.contains('djPurpose')) have = hh.nextElementSibling; }
        if(have){ if(have.textContent !== it.t) have.textContent = it.t; continue; }
        var p = document.createElement('p'); p.className = 'djPurpose'; p.setAttribute('data-dj', 'purpose'); p.textContent = it.t;
        p.style.cssText = 'margin:2px 0 12px;padding:0;font-size:15px;line-height:1.45;font-weight:600;color:inherit;opacity:.82;max-width:60ch';
        var anchor = null; if(it.after){ try{ anchor = h.querySelector(it.after); }catch(e){} }
        if(anchor && anchor.parentNode) anchor.parentNode.insertBefore(p, anchor.nextSibling);
        else h.insertBefore(p, h.firstChild);
      }
    }
  }
  function purposeLater(){
    if(!window.DJ_SCREENS) return;
    try{ var st = document.createElement('style'); st.textContent = '@media print{.djPurpose{display:none !important}}'; document.head.appendChild(st); }catch(e){}
    [0, 600, 2000].forEach(function(ms){ setTimeout(function(){ try{ purposeLines(); }catch(e){} }, ms); });
    var t = 0;
    try{ new MutationObserver(function(recs){
      for(var i = 0; i < recs.length; i++){ var n = recs[i].target; if(n && n.closest && n.closest('#djDock,#djShowSheet,#djDockSheet,#djTour,#djMenu,#djSetup')) continue;
        clearTimeout(t); t = setTimeout(function(){ try{ purposeLines(); }catch(e){} }, 250); return; }
    }).observe(document.body, { childList: true, subtree: true }); }catch(e){}
  }

  /* ── 14b · Sales signals (13 Nov 2026) ───────────────────────────────────────
     Jerry approved knowing who is interested, which app raised money and which apps are
     used — without breaking "your information stays on your phone". Three small things:
     · djGiveHref: the donation link carries client_reference_id=<this app's store key>, a
       Stripe Payment Links parameter, so Stripe records which app a gift came from.
     · Keep me posted (in the 🌉 sheet): name and an email or phone, only if typed in and sent,
       with an unticked box for Loving InDeed's Kenya news. Thanks once, remembered on this
       phone (dj_seen_interest_<shelf>); a ✕ means never ask again (dj_seen_interest_x).
       Never on a children's page or in My Safety Plan.
     · openPing: once a day per app per phone, "OPEN|app:<key>|day:YYYY-MM-DD" — no name, no
       id, no cookie (credentials omitted), nothing typed. Not on tester or control pages, the
       store's ?tour=1 camera, the test copy, inside a frame, or My Safety Plan. A failure is silent.
       v90.5 (9 Dec 2026): a link may carry ?src=<tag>, and then the line ends "|src:<tag>" so the
       morning report can say how many opens came from an email or a post. Nothing else changes,
       and with no ?src= nothing new is sent. Still no name, no id, no cookie.
     Both go to the same mailbox as the testers' reports (testers/config.json → mailbox), as
     action 'report' with the tagged first line, so they land in the HQ sheet's messages tab
     where tools/morning-report/digest.py counts them. */
  var DJ_MAILBOX_FALLBACK = 'https://script.google.com/macros/s/AKfycbw1hgXVj5E8x8Ampm1fYK9po07pmSh9zrHfyVn3RvEYOR15_xb2jNPdlgzUuariPPrp/exec', djMailboxUrl = '';
  function djRefKey(k){ return String(k || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 60) || 'app'; }
  function djGiveHref(k){
    if(typeof DONATE_LINK !== 'string' || !/^https:\/\/[^\s"<>]+$/.test(DONATE_LINK)) return '';
    return DONATE_LINK + (DONATE_LINK.indexOf('?') < 0 ? '?' : '&') + 'client_reference_id=' + encodeURIComponent(djRefKey(k));
  }
  function djSandbox(){ try{ return window.sessionStorage.getItem('dj_sandbox') === '1' || /[?&]dj_sandbox=1/.test(location.search); }catch(e){ return false; } }
  function djMailbox(cb){
    if(djMailboxUrl){ cb(djMailboxUrl); return; }
    var done = function(u){ djMailboxUrl = (typeof u === 'string' && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)) ? u : DJ_MAILBOX_FALLBACK; cb(djMailboxUrl); };
    try{ fetch('https://jerrywins1.github.io/daraja-apps/testers/config.json?h=' + Math.floor(Date.now()/36e5), { credentials:'omit' }).then(function(r){ return r.ok ? r.json() : {}; }).then(function(c){ done(c && c.mailbox); }, function(){ done(''); }); }catch(e){ done(''); }
  }
  function djSend(body, then){   /* with then: wait for the mailbox's answer ({ok:true}); without: fire and forget */
    djMailbox(function(url){
      try{ var p = fetch(url, { method:'POST', mode: then ? 'cors' : 'no-cors', keepalive:true, credentials:'omit', headers:{ 'Content-Type':'text/plain' }, body: JSON.stringify(body) });
        if(then) p.then(function(r){ return r.json(); }).then(function(j){ then(!!j && j.ok !== false); }, function(){ then(false); });
        else p.catch(function(){}); }catch(e){ if(then) then(false); }
    });
  }
  function djInterestOff(cat){
    if(kidsPage() || crisisPage() || djSandbox() || guestVisit()) return true;
    try{ if(localStorage.getItem('dj_seen_interest_x') || localStorage.getItem('dj_seen_interest_' + (cat || 'all'))) return true; }catch(e){ return true; }   /* no storage: no way to remember, so do not ask */
    return false;
  }
  function djInterestHTML(me, cat, NAMES, c){
    if(djInterestOff(cat)) return '';
    var shelf = cat ? (NAMES[cat] || cat) : 'the Daraja apps', nm = djName();
    var box = 'width:100%;box-sizing:border-box;font:inherit;font-size:16px;min-height:46px;padding:10px 12px;border-radius:12px;border:1.5px solid ' + c.line + ';background:' + c.card + ';color:' + c.ink + ';margin-top:8px';
    return '<div id="djInterest" style="position:relative;background:' + c.card + ';border:1.5px solid #C9982A;border-radius:16px;padding:12px 12px 12px 14px;margin:0 0 10px">'
      + '<button type="button" id="djInterestX" aria-label="No thanks, do not ask again" style="position:absolute;top:6px;right:6px;width:44px;height:44px;min-height:44px;border-radius:50%;border:0;background:transparent;color:' + c.soft + ';font:800 17px/1 sans-serif;cursor:pointer">✕</button>'
      + '<div style="font-weight:900;font-size:17px;padding-right:40px">\u{1F4EC} Keep me posted</div>'
      + '<div id="djInterestAsk" style="font-size:14.5px;color:' + c.soft + ';margin:2px 0 0;padding-right:20px">Want to hear when there’s something new for ' + c.esc(String(shelf).charAt(0).toLowerCase() + String(shelf).slice(1)) + '? Leave your name and an email or phone.</div>'
      + '<div id="djInterestForm"><input id="djIName" type="text" autocomplete="name" maxlength="40" placeholder="Your name" aria-label="Your name" value="' + c.esc(nm) + '" style="' + box + '">'
      + '<input id="djIContact" type="text" autocomplete="email" maxlength="80" placeholder="Email or phone" aria-label="Email or phone" style="' + box + '">'
      + '<label style="display:flex;gap:10px;align-items:flex-start;font-size:14.5px;font-weight:500;color:' + c.ink + ';margin:10px 0 0;cursor:pointer"><input id="djIKenya" type="checkbox" style="width:22px;height:22px;min-height:22px;margin:1px 0 0;flex:none"><span>Also send me news from Loving InDeed about the children and students in Kenya.</span></label>'
      + '<button type="button" id="djIGo" style="display:block;width:100%;min-height:46px;margin-top:10px;border-radius:12px;border:0;background:' + c.brand + ';color:#fff;font:800 16px -apple-system,system-ui,sans-serif;cursor:pointer">Keep me posted</button></div>'
      + '<div id="djINote" role="status" style="font-size:14.5px;color:' + c.ink + ';margin-top:8px"></div></div>';
  }
  function djInterestWire(me, cat){
    var card = document.getElementById('djInterest'); if(!card) return;
    var shelf = cat || 'all', app = djRefKey(me || slugOf()), note = document.getElementById('djINote');
    document.getElementById('djInterestX').onclick = function(){ try{ localStorage.setItem('dj_seen_interest_x', djYMD()); }catch(e){} card.remove(); };
    document.getElementById('djIGo').onclick = function(){
      var clean = function(id, n){ return String((document.getElementById(id) || {}).value || '').replace(/[|\r\n<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); };
      var name = clean('djIName', 40), contact = clean('djIContact', 80), kenya = !!document.getElementById('djIKenya').checked, day = djYMD();
      if(!contact){ note.textContent = 'An email or a phone number, so we can reach you.'; return; }
      var go = document.getElementById('djIGo'); go.disabled = true; go.textContent = 'Sending…';
      var text = 'INTEREST|app:' + app + '|shelf:' + djRefKey(shelf) + '|kenya:' + (kenya ? 'yes' : 'no') + '|day:' + day + '\n' + (name || '(no name)') + ' · ' + contact;
      djSend({ action:'report', who:'', name: name || 'Keep me posted', app: app, contact: contact, text: text }, function(ok){
        if(!ok){ go.disabled = false; go.textContent = 'Keep me posted'; note.textContent = 'That did not send. Check your connection and try again.'; return; }
        try{ localStorage.setItem('dj_seen_interest_' + shelf, day); if(name && !djName()) localStorage.setItem('dj_name', name); }catch(e){}
        var f = document.getElementById('djInterestForm'); if(f) f.remove(); var a = document.getElementById('djInterestAsk'); if(a) a.remove();
        note.textContent = 'Thank you' + (name ? ', ' + name : '') + '. We will let you know when there is something new.';
      });
    };
  }
  /* v90.5 · 9 Dec 2026 — WHERE AN OPEN CAME FROM. Jerry asked how many people open Christmas
     Countdown and My Scores from the links in his emails, and later from a Facebook post. A link
     carries ?src=email or ?src=fb, and the daily open line carries that through as |src:<tag>.
     It stays anonymous: no name, no id, no cookie, nothing typed, and nothing new is sent when
     there is no ?src=.

     READ AT LOAD, NOT AT SEND, and that is the whole reason this is a variable rather than two
     lines inside openPing. The ping does not go when the page opens: it waits for the app list,
     and retries for up to half a minute. Apps tidy a tracking parameter out of the address bar
     with replaceState as soon as they start, so by the time the ping fires the ?src= is often
     already gone and every open would look untagged.

     A tag is 1 to 16 lowercase letters, digits and dashes. Anything else is dropped rather than
     cleaned up, because a tag is something Jerry types into his own link: if it does not match,
     the honest answer is no tag, not a guess at what he meant.
     To undo: delete DJ_SRC and the one line below that appends it. */
  var DJ_SRC = (function(){
    try{
      var m = /[?&]src=([^&#]*)/.exec(location.search || '');
      if(!m) return '';
      var t = decodeURIComponent(m[1] || '').toLowerCase();
      return /^[a-z0-9-]{1,16}$/.test(t) ? t : '';
    }catch(e){ return ''; }
  })();

  function openPing(tries){
    if(embedded || !document.body || crisisPage() || djSandbox() || typeof fetch !== 'function') return;
    if(/[?&]tour=1(&|$)/.test(location.search)) return;   /* the store's camera, not a person */
    if(/\/(shop|home|control|testday|inspect|whats-new|try|thanks|help|testers|kenya|friends|join|training|welcome)\//.test(location.pathname)) return;
    var today = djYMD(), mark = 'dj_seen_open_' + slugOf();
    try{ if(localStorage.getItem(mark) === today) return; }catch(e){ return; }   /* no storage: cannot keep it to once a day, so send nothing */
    tries = tries || 0;
    if(typeof APPS === 'undefined'){
      if(appsLoading || tries < 8){ if(tries < 40) setTimeout(function(){ try{ openPing(tries + 1); }catch(e){} }, 750); return; }   /* let the weekly note load the list first, so it is never loaded twice at once */
      loadApps(function(err){ if(!err) try{ openPing(99); }catch(e){} }); return;
    }
    var k = myStoreKey(); if(!k) return;                    /* only pages that are apps on the store */
    try{ if(localStorage.getItem(mark) === today) return; localStorage.setItem(mark, today); }catch(e){ return; }
    k = djRefKey(k);
    var line = 'OPEN|app:' + k + '|day:' + today;
    if(DJ_SRC) line += '|src:' + DJ_SRC;
    djSend({ action:'report', who:'', name:'Anonymous', app:k, contact:'', text:line });
  }

  /* ── 15 · the daily hello (19 Sep 2026) ───────────────────────────────────────
     Jerry: "be more human … someone that is stuck in life". Once a day, when an app
     opens, one slim line at the top: a greeting by name, a note that it noticed you
     came back, and one warm sentence from a pool of forty. Seven seconds, or tap it away.
     Never on the store, the tools, or inside a frame. */
  var HELLO = ['You showed up. That is most of it.','Small steps count double on the hard days.','Nothing here needs to be perfect. It just needs to be yours.','One thing at a time is not slow. It is how things get done.','If today is heavy, do the smallest thing on the list and call it a win.','Somebody is glad you are here today. Probably several somebodies.','You do not have to feel ready. You just have to start.','A day you kept going is a good day, whatever else happened.','It is fine to rest. The list will keep.','The people who love you would rather have you tired than absent.','Three deep breaths cost nothing and change the next ten minutes.','You have handled every day so far. Today is another one of those.','Call someone today. It counts for both of you.','Drink some water. Old advice, still true.','The garden does not hurry, and it still blooms.','Progress that nobody sees is still progress.','If you are stuck, tell one person. Stuck things move when they are spoken.','Today you get to be a beginner at something. That is a gift.','Whatever you are carrying, you can set it down for ten minutes.','Sunshine on your face for five minutes is medicine.','Look at one old photo today, and let it be a good thing.','Being kind to yourself is not lazy. It is maintenance.','Nobody is keeping score except you. Be a generous scorekeeper.','Ask for the help you would happily give someone else.','The next right thing is usually small and close.','A short walk beats a long worry.','It is never too late in the day to make it a decent day.','The grandkids will remember the time, not the tidiness.','Write one sentence about today. Future you will thank you.','A meal cooked slowly is a way of saying you matter.','You are allowed to change your mind about anything.','Laugh at one thing today, on purpose.','What you finished last week still counts this week.','Feeling behind is a feeling, not a fact.','Say thank you to someone today, out loud.','The list is not the boss of you. You are.','A quiet day is not a wasted day.','You have taught more people more things than you know.','Do the thing you keep putting off, badly, for five minutes.','You are here. That is the whole first step.'];
  /* v64 (10 Oct): GameDay — a kids' church sports league — greeted its coaches with "The grandkids will remember the time,
     not the tidiness." Each app now draws from a pool that fits who uses it. An app can say so itself with
     window.DJ_AUDIENCE = 'church' | 'kids' | 'business' | 'later' | 'neutral' (or <meta name="dj-audience">); otherwise
     the store's shelf decides, and an app on no shelf gets the neutral pool. */
  var HELLO_LATER_ONLY = /grandkids|old photo|taught more people/i;
  var HELLO_POOLS = {
    later: HELLO,
    neutral: HELLO.filter(function(l){ return !HELLO_LATER_ONLY.test(l); }),
    church: ['Thank you for serving. It matters more than anyone says out loud.','Many hands, light work. You are one of the hands.','Small faithful things, done again and again, build a church.','You do not have to carry the whole ministry. Just today’s part.','Somebody will feel welcomed because of what you set up here.','Rest is part of the work too.','The list can wait for a prayer. A short one counts.','Every name on these pages is a person someone loves.','A thank-you note to one volunteer can carry them for a month.','Behind every Sunday is a lot of Monday. Thank you.','Done with love beats done perfectly.','Ask for help early. People like being asked.','Ten quiet minutes of planning saves an hour of scrambling.','Joy is allowed in the details.','You are building something that will outlast the week.','One step at a time is still moving forward.','Count the good that happened, not only the gaps.','Grace for yourself today, the same as you would give anyone else.','A full room starts with one person who said yes.','Whatever you are carrying, you can set it down for ten minutes.'],
    kids: ['Game day energy! Let’s have a good one.','Every kid on the roster matters, the bench too.','Cheer loud for effort, not just for goals.','Good sports win even when the score says otherwise.','Water, snacks, sunscreen. The big three.','Learn one new name today, and use it.','Practice makes progress.','High fives are free. Hand them out.','Mistakes mean you are trying. Keep trying.','The best teams look out for each other.','Have fun out there. That is the whole point.','Show up, play hard, be kind.','A coach’s smile can make a kid’s whole week.','Win or learn. Never lose.','Thank a ref today. Their job is hard too.','Teamwork makes the dream work.'],
    business: ['One invoice out today beats five planned for tomorrow.','Write the price down before you forget what it cost you.','A quick reply wins more jobs than a perfect one.','Follow up once. Most people just forgot.','Your time is part of the price.','Small, steady habits keep the books calm.','Today is a good day to send that quote.','Every satisfied customer is a future referral.','Protect an hour for the work that pays.','Done is better than perfect for most paperwork.','Know your numbers and the rest gets easier.','Say thank you to a good customer today.','Ten minutes of tidying the books now saves an evening later.','It is fine to say no to a job that does not fit.','The next right thing is usually small and close.','You built this. Give yourself some credit today.']
  };
  var AUDIENCE_OF = { advent:'church', steward:'church', serve:'church', drive:'church', occ:'church', churchkey:'church', church:'church', churchhq:'church', receipts:'church',
                      clubhouse:'kids', gameday:'kids',
                      businessmanager:'business', quickquote:'business', nextstep:'business', drumbeat:'business', aheadofit:'business', zuri:'business', flipkit:'business', breakeven:'business',
                      everyday:'later', storykeeper:'later', academy:'later', rafiki:'later', keepsake:'later', porchlight:'later' };
  function audience(){
    var a = ''; try{ a = String(window.DJ_AUDIENCE || ((document.querySelector('meta[name="dj-audience"]') || {}).content) || '').toLowerCase(); }catch(e){}
    if(!HELLO_POOLS[a]) a = kidsPage() ? 'kids' : (AUDIENCE_OF[slugOf()] || 'neutral');
    return a;
  }
  window.djAudience = audience;
  /* 21 Nov. Jerry, relayed through the front door: "would like to be able to have a messaging
     system from the user of an app to send a message back to the control center if they have a
     problem, we can notify to fix it or if they wanna feature request or if they wanna report a
     problem or something." One row in the ? menu, three kinds, and the same mailbox as Keep me
     posted and the testers' reports — action 'report' with a tagged first line, so it lands in
     the HQ sheet's messages tab where tools/morning-report/digest.py counts it.
     Skipped exactly where Keep me posted is: a children's page, My Safety Plan (a plan's names and
     numbers never leave the phone), a test copy, and a guest's visit. */
  var DJ_FB = [
    ['problem',  '\u{1F6A9}', 'Report a problem', 'What went wrong? What were you doing when it happened?'],
    ['idea',     '\u{1F4A1}', 'Suggest an idea',  'What would make this app better for you?'],
    ['question', '❓',    'Ask a question',   'What would you like to know?']
  ];
  /* Family Money's copy of the block carries none of the mailbox code (no djSend, no djRefKey,
     no djSandbox), so the row must not appear there at all rather than appear and fail. The same
     guard covers any app whose copy drifts the same way. */
  function djFeedbackOff(){
    if(typeof djSend !== 'function') return true;
    try{ return kidsPage() || crisisPage() || djSandbox() || guestVisit(); }catch(e){ return true; }
  }
  function djFeedback(kind){
    var k = kind || 'problem', probs = djProblems(), app = djRefKey(slugOf());
    var of = function(x){ for(var i = 0; i < DJ_FB.length; i++) if(DJ_FB[i][0] === x) return DJ_FB[i]; return DJ_FB[0]; };
    var fld = 'width:100%;box-sizing:border-box;font:inherit;font-size:16px;min-height:46px;padding:10px 12px;border-radius:12px;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622;margin-top:8px';
    var kindBtn = function(x){
      return '<button type="button" class="djFbK" data-k="' + x[0] + '" aria-pressed="false" style="flex:1;font:inherit;font-weight:800;font-size:13px;line-height:1.2;min-height:62px;padding:8px 4px;border-radius:12px;cursor:pointer;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622">'
        + '<span style="font-size:18px;display:block;margin-bottom:2px">' + x[1] + '</span>' + esc(x[2]) + '</button>';
    };
    var b = sheet('<div style="font-weight:900;font-size:19px;margin-bottom:4px">Send us a message</div>'
      + '<p style="margin:0 0 10px;color:#55605B;font-size:14.5px">It comes straight to the people who look after these apps. Nothing is sent until you tap Send it.</p>'
      + '<div style="display:flex;gap:6px">' + DJ_FB.map(kindBtn).join('') + '</div>'
      + '<textarea id="djFbText" aria-label="Your message" style="' + fld + ';min-height:112px"></textarea>'
      /* 1 Dec. This line was written on 24 Nov for the Tell it sheet, after Jerry sat at his
         desktop with "no microphone anywhere" -- a desktop keyboard has none -- and chose
         "Computers only". v90 took the Tell it button away, so the only place in the house
         that said where the microphone is became unreachable, and the answer he asked for
         lived on in code nobody could get to. It belongs on any house box worth dictating
         into, and this is the one a person can still reach: the longest thing we ask anyone
         to type. Measured on both: the button really is beside the box on a computer and
         really is absent on a phone, so each half of the sentence is true where it is shown. */
      + '<p id="djFbSay" style="margin:6px 0 0;color:#55605B;font-size:13.5px">' + (djComputer()
          ? 'Click the box, then the \u{1F3A4} beside it \u2014 or just type it.'
          : 'Tap the box, then the \u{1F3A4} on your keyboard \u2014 or just type it.') + '</p>'
      + '<input id="djFbName" type="text" autocomplete="name" maxlength="40" placeholder="Your name — not needed" aria-label="Your name" value="' + esc(djName()) + '" style="' + fld + '">'
      + '<input id="djFbContact" type="text" autocomplete="email" maxlength="80" placeholder="Email or phone, if you would like an answer" aria-label="Email or phone" style="' + fld + '">'
      + (probs.length ? '<label id="djFbProbWrap" style="display:flex;gap:10px;align-items:flex-start;font-size:14.5px;margin:10px 0 0;cursor:pointer"><input id="djFbProb" type="checkbox" checked style="width:22px;height:22px;min-height:22px;flex:none;accent-color:#23504F"><span>Send the ' + probs.length + ' recent problem message' + (probs.length === 1 ? '' : 's') + ' as well<br><small style="color:#55605B">the ones this app wrote down for you — they help us find the fault</small></span></label>' : '')
      + '<button type="button" id="djFbGo" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px;margin-top:10px">Send it</button>'
      + '<div id="djFbNote" role="status" style="font-size:14.5px;margin-top:8px"></div>');
    var ta = b.querySelector('#djFbText'), note = b.querySelector('#djFbNote'), wrap = b.querySelector('#djFbProbWrap');
    /* switching kind must not throw away what has been typed, so nothing is rebuilt */
    function paint(){
      ta.placeholder = of(k)[3];
      if(wrap) wrap.style.display = (k === 'problem') ? 'flex' : 'none';
      var bs = b.querySelectorAll('.djFbK');
      for(var i = 0; i < bs.length; i++){
        var on = bs[i].getAttribute('data-k') === k;
        bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        bs[i].style.borderColor = on ? '#23504F' : '#C9C1AE';
        bs[i].style.background  = on ? '#23504F' : '#fff';
        bs[i].style.color       = on ? '#fff' : '#1F2622';
      }
    }
    var bs = b.querySelectorAll('.djFbK');
    for(var i = 0; i < bs.length; i++) bs[i].onclick = function(){ k = this.getAttribute('data-k'); paint(); };
    paint();
    b.querySelector('#djFbGo').onclick = function(){
      var one = function(id, n){ return String((b.querySelector(id) || {}).value || '').replace(/[|\r\n<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); };
      var msg = String(ta.value || '').replace(/[|<>]/g, ' ').replace(/[ \t]+/g, ' ').trim().slice(0, 2000);
      if(msg.length < 2){ note.textContent = 'Write a line or two first, then tap Send it.'; try{ ta.focus(); }catch(e){} return; }
      var name = one('#djFbName', 40), contact = one('#djFbContact', 80), go = this;
      go.disabled = true; go.textContent = 'Sending…'; note.textContent = '';
      var pb = b.querySelector('#djFbProb');
      var text = 'FEEDBACK|kind:' + k + '|app:' + app + '|day:' + djYMD()
        + '\n' + msg
        + '\n— ' + (name || '(no name)') + ' · ' + (contact || '(no reply asked for)')
        + '\nversion: ' + (appStamp() || 'not shown');
      if(k === 'problem' && pb && pb.checked && probs.length) text += '\n\nWhat the app wrote down:\n' + djProbText();
      djSend({ action:'report', who:'', name: name || 'A message', app: app, contact: contact, text: text }, function(ok){
        if(!ok){ go.disabled = false; go.textContent = 'Send it'; note.textContent = 'That did not send. Check your connection and try again — nothing you typed is lost.'; return; }
        try{ if(name && !djName()) localStorage.setItem('dj_name', name); }catch(e){}
        b.innerHTML = '<div style="font-weight:900;font-size:19px;margin-bottom:6px">Thank you</div>'
          + '<p style="margin:0 0 12px;font-size:15px">We have your message' + (contact ? ', and we will come back to you.' : '. ') + (contact ? '' : 'If you would like an answer, send another with an email or a phone number.') + '</p>'
          + '<button type="button" id="djFbDone" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px">Close</button>';
        b.querySelector('#djFbDone').onclick = function(){ djBackClear(); closeAISheet(); };
      });
    };
  }
  /* 21 Nov, Jerry's idea 9: "a new app version goes to the test copy first; after 24 hours with no
     new problems it goes to everyone." Nothing can be held back from one person and not another on
     GitHub Pages — one copy is served to everybody — so the next version lives at <app>/beta/ and
     only the people given that link are on it. This band is what stops someone mistaking it for the
     released app and reporting its faults as the real one's. */
  function djBetaBand(){
    if(!djBetaPath() || embedded || document.getElementById('djBeta')) return;
    var name = (document.title || 'this app').split(/ [—·|-] /)[0].trim().replace(/[<>&]/g, '');
    var w = document.createElement('div'); w.id = 'djBeta'; w.setAttribute('role', 'note');
    /* along the bottom, not the top: the hello card floats over the top on purpose (v62), and the
       dock already lifts itself above whatever bottom bar an app has, so it will clear this. */
    w.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147481600;background:#5B3FA0;color:#fff;'
      + 'padding:7px 12px calc(7px + env(safe-area-inset-bottom));font:13.5px/1.35 -apple-system,system-ui,sans-serif;'
      + 'display:flex;align-items:center;gap:10px;box-shadow:0 -2px 10px rgba(0,0,0,.25)';
    w.innerHTML = '<span style="flex:1"><b>Next version of ' + name + '</b> — not released yet. '
      + 'Your saved work is the same as in the released one.</span>'
      + '<a href="../" style="font:inherit;font-weight:800;color:#5B3FA0;background:#fff;border-radius:999px;'
      + 'padding:7px 12px;min-height:38px;display:inline-flex;align-items:center;text-decoration:none;flex:none">Released one</a>';
    document.body.appendChild(w);
    try{ document.body.style.paddingBottom = (w.offsetHeight + 8 + (parseInt(getComputedStyle(document.body).paddingBottom, 10) || 0)) + 'px'; }catch(e){}
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', djBetaBand);
  else setTimeout(djBetaBand, 0);
  function djName(){ try{ return String(localStorage.getItem('dj_name') || '').replace(/^\s*"(.*)"\s*$/, '$1'); }catch(e){ return ''; } }   /* v62: one app once saved the name with quote marks */
  function dailyHello(tries){
    if(DJ_SIMPLE) return;   /* v90: off */
    if(embedded || !document.body || guestVisit()) return;
    /* 22 Nov: the greeting used to spend its whole eight seconds BEHIND something. Measured on an
       iPhone 13 at a first open of Who's Coming: the tour went up at 1.0s with a shade of
       rgba(10,20,20,.72) over the lot, the greeting followed at 1.5s underneath it, and what you
       actually touched at the middle of the greeting was the tour. So it waits for the install
       screen AND for the tour, up to about half a minute, and if it is still covered after that it
       keeps its turn for the next open rather than being spent unseen. */
    var tourPending = false;
    try{ var tt3_ = tourT(); tourPending = !!(tt3_ && !localStorage.getItem('dj_tour_' + tt3_.slug)); }catch(e){}
    var setupFirst = false;
    try{ setupFirst = setupPending(); }catch(e){}
    /* 29 Nov, found by the Who's Coming chat: this waited for the tour and the setup offer
       but NOT for an app's own welcome card, so on any app that has one the greeting came up
       underneath it. They had to mark dj_hello_whoscoming from their own welcome to stop it.
       cardOpen() already knows what an app's own welcome looks like, so it belongs here with
       the rest -- and then no app has to do that by hand. */
    var ownCard = false; try{ ownCard = cardOpen(); }catch(e){}
    if(djHold() || document.getElementById('djTour') || tourPending || setupFirst || ownCard || document.getElementById('djSetup')){
      if((tries || 0) < 20) setTimeout(function(){ try{ dailyHello((tries || 0) + 1); }catch(e){} }, 1500);
      return;
    }
    if(/\/(shop|home|control|testday|inspect|whats-new|try|feedback-studio|thanks|help|testers|safety)\//.test(location.pathname)) return;   /* v63: no cheery hello in the crisis tool */
    var slug = slugOf(), key = 'dj_hello_' + slug, today = djYMD(), rec = {};
    try{ rec = JSON.parse(localStorage.getItem(key) || '{}'); }catch(e){}
    if(rec.last === today) return;
    /* 1 Dec. Jerry, opening One Thing for the first time: "when I get here, I don't know what
       I'm doing ... can't just throw me on a page and think I'm gonna be able to operate it."
       A cheery "Good morning" with a thought for the day is for someone who already knows the
       app. On a FIRST visit it is one more thing in the way, and the store found it landing on
       top of an app's own welcome card on four apps.
       So the first visit is counted and nothing is said. The greeting starts from the next
       day, when there is something to come back to. */
    if(!rec.last){
      try{ localStorage.setItem(key, JSON.stringify({ last: today, run: 1, days: 1 })); }catch(e){}
      return;
    }
    var y = new Date(); y.setDate(y.getDate() - 1);
    var run = (rec.last === djYMD(y)) ? (rec.run || 1) + 1 : 1;
    try{ localStorage.setItem(key, JSON.stringify({ last: today, run: run, days: (rec.days||0) + 1 })); }catch(e){}
    var h = new Date().getHours(), g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    var nm = djName(); var seed = 0; for(var i = 0; i < today.length; i++) seed += today.charCodeAt(i) * (i + 3);
    var pool = HELLO_POOLS[audience()] || HELLO_POOLS.neutral, line = pool[(seed + slug.length) % pool.length];
    var back = run >= 3 ? ' Day ' + run + ' in a row here.' : (rec.days >= 2 && run === 1 ? ' Welcome back.' : '');
    /* "we missed you": the last time ANY Daraja app was opened on this phone. Three days or more
       away, and the hello says so kindly and asks for the smallest thing — never a guilt trip. */
    var lastAny = ''; try{ lastAny = localStorage.getItem('dj_lastopen') || ''; localStorage.setItem('dj_lastopen', today); }catch(e){}
    if(lastAny && lastAny !== today){
      var gap = Math.round((new Date(today + 'T12:00:00') - new Date(lastAny + 'T12:00:00')) / 864e5);
      if(gap >= 3){ back = ' It has been ' + gap + ' days. That is completely fine.'; line = 'Nothing here was counting. Start with the smallest thing on the screen, and let that be enough for today.'; }
    }
    var w = document.createElement('div'); w.id = 'djHello'; w.setAttribute('role', 'status');
    /* v62 (7 Oct deep check): it used to sit IN the page, so when it folded away after 8 s everything jumped
       up ~100px and a tap aimed at one card landed on the one below. It now floats over the top and fades —
       nothing underneath moves. A tap anywhere on it closes it at once. */
    w.style.cssText = 'position:fixed;left:10px;right:10px;top:calc(8px + env(safe-area-inset-top));z-index:2147481002;max-width:620px;margin:0 auto;background:#1F5C45;color:#fff;border-radius:16px;padding:11px 14px;box-shadow:0 6px 18px rgba(0,0,0,.22);font:15px/1.4 -apple-system,system-ui,sans-serif;display:flex;gap:10px;align-items:center;cursor:pointer;opacity:0;transition:opacity .4s,max-height .4s;overflow:hidden;max-height:200px';
    w.innerHTML = '<div style="flex:1"><b style="color:#fff">' + g + (nm ? ', ' + nm.replace(/[<>&]/g,'') : '') + '.' + back + '</b><div style="opacity:.95;font-size:14.5px">' + line + '</div></div><span aria-hidden="true" style="opacity:.8">✕</span>';
    w.onclick = function(){ w.remove(); };
    document.body.appendChild(w);
    /* 21 Nov, from the same-look sweep: it sat at the very top and covered the app's own name for
       the whole 8 seconds — measured at 39 of the 43 apps that show it, most of them completely,
       which is the one moment someone most needs to see which app they opened. It now starts just
       under the header where there is one near the top. It still floats, so nothing jumps when it
       goes (v62); if no header is found, or it is too far down the page to be a header, nothing
       changes. */
    try{
      var hd = document.querySelector('h1, header, .hd, #hdr, .title, #title, .brand');
      if(hd){
        var hr = hd.getBoundingClientRect();
        if(hr.height && hr.bottom > 0 && hr.bottom < 220){
          var want = Math.round(hr.bottom + 8);
          w.style.top = Math.min(want, Math.max(0, window.innerHeight - 160)) + 'px';
        }
      }
      /* 26 Nov: the one plain line a screen now starts with (14d, p.djPurpose) sits just under the
         header, which is where this note lands, so for 8 seconds it hid the very line that says what
         the screen is for. When that line is near the top, the note starts under it instead. */
      var pl = [].slice.call(document.querySelectorAll('p.djPurpose')).filter(function(e){ return e.offsetParent; })[0];
      if(pl){
        var pr = pl.getBoundingClientRect(), top = parseInt(w.style.top, 10) || 8;
        if(pr.height && pr.bottom > top && pr.top < top + 120 && pr.bottom < 320){
          w.style.top = Math.min(Math.round(pr.bottom + 8), Math.max(0, window.innerHeight - 160)) + 'px';
        }
      }
    }catch(e){}
    setTimeout(function(){ w.style.opacity = '1'; }, 50);
    setTimeout(function(){ w.style.opacity = '0'; w.style.pointerEvents = 'none'; setTimeout(function(){ w.remove(); }, 450); }, 8000);
  }

  /* ── 15b · This week from Daraja (13 Nov 2026) ───────────────────────────────
     Jerry: one small note a week from HQ, inside every app. It lives in control/weekly.json
     (what each field does is in tools/morning-report/README.md). It shows only between its
     from and to dates, once per id per phone, never on the app it points to, never where the
     daily hello stays away, and never on top of the hello: it waits until the hello has gone.
     A missing, stale or broken file shows nothing, silently. */
  function weeklyNote(){
    if(DJ_SIMPLE) return;   /* v90: off */
    if(embedded || !document.body || guestVisit() || kidsPage() || typeof fetch !== 'function') return;
    if(/\/(shop|home|control|testday|inspect|whats-new|try|feedback-studio|thanks|help|testers|safety)\//.test(location.pathname)) return;
    fetch('https://jerrywins1.github.io/daraja-apps/control/weekly.json?h=' + Math.floor(Date.now()/36e5), { cache: 'no-store' })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(n){
        var day = /^\d{4}-\d{2}-\d{2}$/, str = function(x){ return typeof x === 'string' && /\S/.test(x); };
        if(!n || typeof n !== 'object' || !str(n.id) || !day.test(n.from || '') || !day.test(n.to || '') || !str(n.title) || !str(n.text) || !str(n.app) || !str(n.button)) return;
        var today = djYMD(); if(today < n.from || today > n.to) return;
        try{ if(localStorage.getItem('dj_weekly_seen') === n.id) return; }catch(e){ return; }   /* no storage, no way to keep it to once */
        loadApps(function(err){
          if(err || typeof APPS === 'undefined') return;
          var a = APPS[n.app]; if(!a || !a.try || !/^https:\/\//.test(a.try)) return;
          if(myStoreKey() === n.app) return;
          if(typeof PHASE !== 'undefined' && PHASE === 'donate' && typeof LAUNCH !== 'undefined' && LAUNCH.indexOf(n.app) === -1) return;
          setTimeout(function(){ try{ showWeekly(n, a); }catch(e){} }, 2500);   /* after the splash, the menu and the hello have had their turn */
        });
      }).catch(function(){});
  }
  function showWeekly(n, a, tries){
    if(!document.body || document.getElementById('djWeekly')) return;
    if(TIP_FIRST || document.getElementById('djTour')) return;   /* never on a first visit or over the tour: it waits for the next open */
    var busy = !!(document.getElementById('djHello') || document.getElementById('djMenu') || document.getElementById('djMoreSheet')); try{ busy = busy || cardOpen(); }catch(e){}
    if(busy){ if((tries || 0) < 30) setTimeout(function(){ try{ showWeekly(n, a, (tries || 0) + 1); }catch(e){} }, 2000); return; }   /* a splash, the start menu, a welcome card or the hello is up: wait for it, up to a minute, else the next open */
    try{ localStorage.setItem('dj_weekly_seen', n.id); }catch(e){ return; }
    var dark = false; try{ dark = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.getAttribute('data-theme') !== 'light'; }catch(e){}
    var paper = dark ? '#262C2E' : '#FFFFFF', ink = dark ? '#ECEAE3' : '#1F2622', soft = dark ? '#B0B7B1' : '#55605B', line = dark ? '#3A4245' : '#E2DCCF', brand = dark ? '#7FB4B1' : '#23504F', onBrand = dark ? '#10201F' : '#FFFFFF';
    var esc = function(x){ return String(x == null ? '' : x).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
    var w = document.createElement('div'); w.id = 'djWeekly'; w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'This week from Daraja');
    w.style.cssText = 'position:fixed;left:10px;right:10px;top:calc(8px + env(safe-area-inset-top));z-index:2147481002;max-width:620px;margin:0 auto;background:' + paper + ';color:' + ink + ';border:1.5px solid ' + line + ';border-left:6px solid ' + brand + ';border-radius:16px;padding:12px 12px 12px 14px;box-shadow:0 6px 18px rgba(0,0,0,.22);font:15px/1.4 -apple-system,system-ui,sans-serif;opacity:0;transition:opacity .4s';
    w.innerHTML = '<div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1;min-width:0">'
      + '<div style="font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:' + soft + '">\u{1F309} This week from Daraja</div>'
      + '<div style="font-weight:900;font-size:17px;margin:2px 0 3px">' + esc(n.title) + '</div>'
      + '<div style="font-size:14.5px;color:' + soft + '">' + esc(n.text) + '</div></div>'
      + '<button type="button" id="djWeeklyX" aria-label="Close" style="flex:none;width:44px;height:44px;min-height:44px;border-radius:50%;border:1.5px solid ' + line + ';background:transparent;color:' + ink + ';font:800 17px/1 sans-serif;cursor:pointer">✕</button></div>'
      + '<a id="djWeeklyGo" href="' + esc(a.try) + '" style="display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin-top:8px;padding:8px 16px;border-radius:12px;background:' + brand + ';color:' + onBrand + ';font-weight:800;font-size:15px;text-decoration:none">' + (a.em ? a.em + ' ' : '') + esc(n.button) + '</a>';
    document.body.appendChild(w);
    document.getElementById('djWeeklyX').onclick = function(){ w.style.opacity = '0'; setTimeout(function(){ w.remove(); }, 400); };
    setTimeout(function(){ w.style.opacity = '1'; }, 50);
  }


  /* v42 (22 Sep 2026): the “Install on iPhone” tip in eleven apps is a fixed strip along the
     bottom, and on an iPhone it landed on top of the corner dock, a ＋ button, or the Quick setup
     bar — found the first time the checks ran as an iPhone instead of a Mac. Lift it to sit just
     above whatever else is floating near the bottom, and follow it if that moves. */
  /* v47 (2 Oct 2026): the strip still sat on welcome-card buttons in nine apps (My Safety Plan's
     Call row among them). Now: never on someone's very first visit, never while a welcome or
     full-screen card is open, and when it does show, the page gets room at the bottom so
     nothing can hide underneath it. */
  var TIP_FIRST = (function(){ try{ var k='dj_tipseen_'+location.pathname; if(localStorage.getItem(k)) return false; localStorage.setItem(k,'1'); return true; }catch(e){ return false; } })();
  /* 1 Dec: THE NARROW QUESTION. cardOpen() answers "is anything full-screen up", and its last
     block counts ANY fixed child of body that fills the screen and has words in it. That is
     right for the Home Screen card, which must not cover an app's own welcome; it is wrong for
     anything that needs to come BACK, because on an app like Ahead of It, whose own layout is
     such an element, cardOpen() is true for ever. Measured: remove Ahead of It's introOv and
     cardOpen() still says true, so a bar waiting on it would never return and that app would
     have no way back at all. It is the same breadth that made the setup card step aside from a
     person who had asked for it, earlier tonight.
     This one asks only what it needs to: is one of the app's OWN opening screens up. */
  function appCardUp(){
    var ids = ['djRead','djStart','introOv','fsIntro','djGate','hello','welcome','firstRun','djCoachCard'], H = window.innerHeight;
    try{ var gd = document.querySelector('.gdc');
         if(gd){ var gc = getComputedStyle(gd), gr = gd.getBoundingClientRect();
                 if(gc.display !== 'none' && gc.visibility !== 'hidden' && +gc.opacity > 0 && gr.height > 40) return true; } }catch(e){}
    /* 2 Dec: AND ANY FULL-SCREEN MODAL OF THE APP'S OWN, by its shape rather than its name.
       Academy opens #wtour -- position:fixed, inset:0, z-index 2147483000, role="dialog",
       aria-modal="true" -- which is above this bar, so the bar was drawn underneath it and a
       finger at the top-left landed on the dialog instead of the way back. The id list could
       not know that name, and chasing names is what has gone wrong all week.
       It is deliberately narrower than cardOpen()'s "any big fixed element with words in it":
       that one is true for ever on an app like Ahead of It, whose own layout is such an
       element, and a bar waiting on it would never come back. A thing that calls itself a
       modal dialog AND covers the screen AND sits above this bar is not somebody's layout. */
    try{
      var els = document.querySelectorAll('[aria-modal="true"],[role="dialog"]');
      for(var m=0;m<els.length;m++){
        var d = els[m];
        if(/^dj/.test(d.id || '')) continue;                       /* the house's own */
        var dc = getComputedStyle(d), dr = d.getBoundingClientRect();
        if(dc.position !== 'fixed') continue;
        if(dc.display === 'none' || dc.visibility === 'hidden' || +dc.opacity === 0) continue;
        if(d.hasAttribute('hidden')) continue;
        if(dr.height < H * 0.6 || dr.width < window.innerWidth * 0.8) continue;
        if((parseInt(dc.zIndex, 10) || 0) < 2147479000) continue;   /* below the bar: it covers nothing */
        return true;
      }
    }catch(e){}
    for(var i=0;i<ids.length;i++){ var e=document.getElementById(ids[i]); if(!e) continue;
      var ec=getComputedStyle(e), er=e.getBoundingClientRect();
      /* IT MUST BE AN OVERLAY, not just an element with one of these names. Ahead of It has an
         ordinary page section with id="welcome" -- 606px tall, display:block, sitting at y=237
         in the normal flow -- and on that app the id test alone was true for ever, so the bar
         went away on load and never came back. Measured, after removing introOv and watching
         "welcome" keep the bar off the screen. A card that covers the app is positioned over
         it; a section of the page is not, so position:fixed is the line between them. */
      if(ec.position !== 'fixed') continue;
      if(ec.display!=='none' && ec.visibility!=='hidden' && +ec.opacity>0 && er.height>H*0.4 && er.bottom>0 && er.top<H) return true; }
    return false;
  }
  function cardOpen(){
    var ids = ['djRead','djStart','introOv','fsIntro','djGate','hello','welcome','firstRun','djCoachCard'], H = window.innerHeight;
    /* 29 Nov, from the My Circle chat: #djSetup opened OVER a guided djGuide chat and caught
       every tap, so the chat could not be used at all -- two set-ups on one first visit, which
       section 4 of the standard forbids. My Circle had to set DJ_MINE = false to escape it, and
       any app that adopts djGuide and forgets ships a dead first screen. A guided chat is a
       screen the person is working in, so it counts here like any welcome card. */
    try{ var gd = document.querySelector('.gdc');
         if(gd){ var gc = getComputedStyle(gd), gr = gd.getBoundingClientRect();
                 if(gc.display !== 'none' && gc.visibility !== 'hidden' && +gc.opacity > 0 && gr.height > 40) return true; } }catch(e){}
    for(var i=0;i<ids.length;i++){ var e=document.getElementById(ids[i]); if(!e) continue; var ec=getComputedStyle(e), er=e.getBoundingClientRect(); if(ec.display!=='none' && ec.visibility!=='hidden' && +ec.opacity>0 && er.height>40 && er.bottom>0 && er.top<H) return true; }
    var big = false;
    Array.prototype.forEach.call(document.body.children, function(el){
      if(big || el.id === 'pwaTip' || el.id === 'djA2HS') return; var c = getComputedStyle(el);
      if(c.position === 'fixed' && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0){
        /* v64 (10 Oct): OCC Assistant and Ahead of It · Church paint a full-screen background (#djBg: fixed, behind
           everything, pointer-events:none, no words). It counted as "a card is open", so the Home Screen card never came. */
        if(c.pointerEvents === 'none' || (parseInt(c.zIndex, 10) || 0) < 0 || !/\S/.test(el.textContent || '')) return;
        if(el.id === 'djSbx' || el.id === 'djSbxPop' || el.id === 'djHello') return;
        var r = el.getBoundingClientRect(); if(r.height > H * 0.6 && r.width > window.innerWidth * 0.8) big = true; }
    });
    return big;
  }
  function liftTip(){
    var t = document.getElementById('pwaTip'); if(!t) return;
    var cs = getComputedStyle(t); if(cs.display === 'none' || cs.position !== 'fixed') return;
    var hide = TIP_FIRST || embedded || cardOpen();   /* inside the tester (a frame) it would sit over the app being tested */
    t.style.visibility = hide ? 'hidden' : '';
    if(hide) return;
    var H = window.innerHeight, top = H;
    Array.prototype.forEach.call(document.body.querySelectorAll('*'), function(el){
      if(el === t || t.contains(el) || el.id === 'djHello' || el.id === 'djOffline' || el.id === 'djSbx' || el.id === 'djSbxPop') return;
      var c = getComputedStyle(el); if(c.position !== 'fixed' || c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return;
      var r = el.getBoundingClientRect(); if(r.width < 24 || r.height < 24 || r.bottom <= H * 0.45 || r.height > H * 0.5 || r.top < 0) return;   /* a full-screen card is not a bar */
      if(r.top < top) top = r.top;
    });
    if(top < H){ t.style.bottom = 'calc(' + Math.round(H - top + 8) + 'px + env(safe-area-inset-bottom))'; }
    var need = Math.round(H - t.getBoundingClientRect().top + 12), have = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
    if(need > have && need < H * 0.4) document.body.style.paddingBottom = need + 'px';
  }
  /* v50 (2 Oct 2026): the corner ? and bottom bars sat on the last row of content (Serve Board's
     first "needs someone", Receipt Maker's ×, Next Step's "+ due date", Our Table's "Done for now").
     Give the page room at the bottom so the last row can always scroll clear of anything floating. */
  function floatPad(){
    try{
      if(!document.body) return; var H = window.innerHeight, top = H;
      Array.prototype.forEach.call(document.body.querySelectorAll('*'), function(el){
        if(el.id === 'djHello' || el.id === 'djOffline' || el.id === 'djSaved' || el.id === 'djSbx' || el.id === 'djSbxPop') return;
        var c = getComputedStyle(el); if(c.position !== 'fixed' || c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return;
        var r = el.getBoundingClientRect(); if(r.width < 24 || r.height < 24 || r.bottom < H - 2 || r.top < H * 0.55) return;   /* only things sitting on the bottom edge */
        if(r.top < top) top = r.top;
      });
      if(top >= H) return;
      var need = Math.round(H - top + 16), have = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
      if(need > have && need < H * 0.4) document.body.style.paddingBottom = need + 'px';
    }catch(e){}
  }
  function tipWatch(){
    var t = document.getElementById('pwaTip'); if(!t) return;
    try{ new MutationObserver(function(){ setTimeout(liftTip, 30); }).observe(t, {attributes:true, attributeFilter:['class','style']}); }catch(e){}
    window.addEventListener('resize', liftTip);
    [1800, 3200, 6000].forEach(function(ms){ setTimeout(liftTip, ms); });
    setInterval(function(){ if(!TIP_FIRST && t.style.visibility === 'hidden') liftTip(); }, 2500);   /* a welcome card that is removed (not hidden) brings the strip back */
  }

  /* ── 14 · 🎤 Tell it (v52 · 3 Oct 2026) ──────────────────────────────────────
     Jerry: "talk to an app — add a note, a to-do item." Say one sentence in any app;
     plain rules work out where it goes (One Thing to-do · Our Table shopping ·
     Ahead of It bill · My Circle birthday). Nothing is saved until the person taps
     "Yes, add it". Anything the rules can't place can go to their own AI. */
  var TELL_DAYS = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  var TELL_MON = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  var TELL_APPS = {
    todo:  { name:'One Thing', url:'https://jerrywins1.github.io/daraja-apps/Apps%20(installable%20site)/nownext/', path:'/nownext/' },
    shop:  { name:'Our Table', url:'https://jerrywins1.github.io/daraja-apps/ourtable/', path:'/ourtable/' },
    ahead: { name:'Ahead of It', url:'https://jerrywins1.github.io/daraja-apps/Apps%20(installable%20site)/ahead/', path:'/ahead/' },
    bday:  { name:'My Circle', url:'https://jerrywins1.github.io/daraja-apps/circle/', path:'/circle/' }
  };
  function tNoon(){ var n = new Date(); n.setHours(12,0,0,0); return n; }
  function reEsc(t){ return String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function tellDate(s){
    var t = String(s || '').toLowerCase(), n = tNoon(), d, m;
    if((m = t.match(/\b(today|tonight|this evening)\b/))) return { date:djYMD(n), words:m[0] };
    if((m = t.match(/\b(the day after tomorrow)\b/))){ d = new Date(n); d.setDate(d.getDate()+2); return { date:djYMD(d), words:m[0] }; }
    if((m = t.match(/\btomorrow\b/))){ d = new Date(n); d.setDate(d.getDate()+1); return { date:djYMD(d), words:m[0] }; }
    if((m = t.match(/\b(?:on |this |next )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/))){
      d = new Date(n); var add = (TELL_DAYS.indexOf(m[1]) - d.getDay() + 7) % 7; if(add === 0) add = 7;
      d.setDate(d.getDate() + add); return { date:djYMD(d), words:m[0] }; }
    if((m = t.match(/\b(?:on )?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/)) ||
       (m = t.match(/\b(?:on )?(?:the )?(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/))){
      var mon = /^\d/.test(m[1]) ? TELL_MON.indexOf(m[2]) : TELL_MON.indexOf(m[1]);
      var day = /^\d/.test(m[1]) ? +m[1] : +m[2];
      d = new Date(n.getFullYear(), mon, day, 12); if(d < n) d.setFullYear(d.getFullYear()+1);
      if(day >= 1 && day <= 31 && d.getDate() === day && d.getMonth() === mon) return { date:djYMD(d), words:m[0] }; }   /* “31 April” is no date: JavaScript would roll it into May */
    if((m = t.match(/\b(?:on )?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/))){
      d = new Date(m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : n.getFullYear(), +m[1]-1, +m[2], 12);
      if(!m[3] && d < n) d.setFullYear(d.getFullYear()+1);
      if(+m[1] >= 1 && +m[1] <= 12 && +m[2] >= 1 && d.getDate() === +m[2] && d.getMonth() === +m[1]-1) return { date:djYMD(d), words:m[0] }; }
    if((m = t.match(/\b(?:on )?the (\d{1,2})(?:st|nd|rd|th)\b/))){
      var cap = function(y, mo){ return Math.min(+m[1], new Date(y, mo + 1, 0).getDate()); };   /* “the 31st” in a 30-day month means its last day, not the next month's 1st */
      d = new Date(n.getFullYear(), n.getMonth(), cap(n.getFullYear(), n.getMonth()), 12);
      if(d < n){ var nm = new Date(n.getFullYear(), n.getMonth() + 1, 1, 12); d = new Date(nm.getFullYear(), nm.getMonth(), cap(nm.getFullYear(), nm.getMonth()), 12); }
      return { date:djYMD(d), words:m[0] }; }
    if((m = t.match(/\bnext week\b/))){ d = new Date(n); d.setDate(d.getDate()+7); return { date:djYMD(d), words:m[0] }; }
    return null;
  }
  function tellAmount(s){ var m = String(s).match(/\$\s?(\d[\d,]*(?:\.\d{1,2})?)|\b(\d[\d,]*(?:\.\d{1,2})?)\s*(?:dollars|bucks)\b/i); return m ? { amt:(m[1] || m[2]).replace(/,/g,''), words:m[0] } : null; }
  function tidy(t){ t = String(t || '').replace(/\s+/g,' ').replace(/^[\s,;:-]+|[\s,;:.-]+$/g,'').trim(); return t ? t.charAt(0).toUpperCase() + t.slice(1) : ''; }
  function niceDate(ymd){ try{ return new Date(ymd + 'T12:00:00').toLocaleDateString('en', { weekday:'short', month:'short', day:'numeric' }); }catch(e){ return ymd; } }
  function tellPlan(raw){
    var s = String(raw || '').trim().replace(/[.!?]+$/,''); if(!s) return null;
    var low = s.toLowerCase(), m, d;
    if((m = s.match(/^(?:my |our )?(.+?)['’]s birthday is (?:on )?(.+)$/i)) && (d = tellDate(m[2])))
      { var nm = m[1].replace(/^(my|our)\s+/i,''), rl = '', rm = nm.match(/^(wife|husband|son|daughter|grandson|granddaughter|grandchild|mom|mother|dad|father|sister|brother|friend|neighbor|neighbour|niece|nephew|aunt|uncle|cousin)\s+(.+)$/i);
        if(rm){ rl = rm[1].toLowerCase(); nm = rm[2]; }
        return { kind:'bday', name:tidy(nm), rel:rl, date:d.date }; }
    if((m = s.match(/^(?:please )?(?:add|put)\s+(.+?)\s+(?:to|on)\s+(?:the |my |our )?(?:shopping(?: list)?|grocery(?: list)?|groceries|store list|list for the store)$/i)) ||
       (m = s.match(/^(?:please )?(?:we need|we['’]re out of|we are out of|i['’]m out of|buy|get some|we need some)\s+(.+?)(?:\s+(?:from|at) the (?:store|shop|grocery))?$/i)))
      return { kind:'shop', text:tidy(m[1]) };
    if(/\b(due|renew|renews|renewal|expires?|expiring|bill|insurance|premium|tax(?:es)?|registration|license|licence|subscription|payment)\b/.test(low) && (d = tellDate(s))){
      var a = tellAmount(s), t = s.replace(new RegExp(reEsc(d.words), 'i'), ' ');
      if(a) t = t.replace(a.words, ' ');
      t = t.replace(/\b(every month|monthly|every year|yearly|annually|once|one time)\b/ig, ' ').replace(/\b(is|are)?\s*(due|renews?|expires?)\b/ig, ' ').replace(/\b(for|of)\s*$/i, ' ').replace(/^\s*(the|my|our)\s+/i, '');
      return { kind:'ahead', text:tidy(t), date:d.date, amt:a ? a.amt : '', rep:/\b(every month|monthly)\b/.test(low) ? 30 : (/\b(once|one time)\b/.test(low) ? 0 : 365) };
    }
    var t2 = s.replace(/^(?:please )?(?:remind me to|remind me|i need to|i have to|i['’]ve got to|i must|don['’]t let me forget to|add|put|note|to do|todo)[:\s]+/i, '');
    t2 = t2.replace(/\s+(?:to|on) (?:my )?(?:to-?do list|to do list|list|one thing)$/i, '');
    d = tellDate(t2); var today = djYMD(tNoon());
    if(d) t2 = t2.replace(new RegExp('\\s*' + reEsc(d.words), 'i'), ' ');
    return { kind:'todo', text:tidy(t2), date:(d && d.date > today) ? d.date : null };
  }
  function tellSay(p){
    if(!p) return '';
    if(p.kind === 'shop') return 'Add <b>' + esc(p.text) + '</b> to the shopping list in Our Table';
    if(p.kind === 'ahead' && !aheadReady()) return 'Ahead of It isn’t set up on this phone yet, so add <b>' + esc(p.text) + (p.amt ? ' ($' + esc(p.amt) + ')' : '') + ' is due</b> to One Thing for <b>' + niceDate(p.date) + '</b>';   /* v62: say where it really goes */
    if(p.kind === 'ahead') return 'Add <b>' + esc(p.text) + '</b> to Ahead of It, due <b>' + niceDate(p.date) + '</b>' + (p.amt ? ', <b>$' + esc(p.amt) + '</b>' : '') + (p.rep === 30 ? ', every month' : p.rep === 0 ? ', once' : ', every year');
    if(p.kind === 'bday') return 'Save <b>' + esc(p.name) + '</b>’s birthday (' + niceDate(p.date).replace(/^\w+, /,'') + ') in My Circle';
    return 'Add <b>' + esc(p.text) + '</b> to One Thing' + (p.date ? ' for <b>' + niceDate(p.date) + '</b>' : ' for today');
  }
  function lsJ(k){ try{ return JSON.parse(localStorage.getItem(k) || 'null'); }catch(e){ return null; } }
  function lsPut(k, v){ localStorage.setItem(k, JSON.stringify(v)); return localStorage.getItem(k) === JSON.stringify(v); }
  function tid(){ return 'tell' + Date.now().toString(36) + Math.random().toString(36).slice(2,5); }
  function nnKeyOf(){ var P = lsJ('now_next_profiles_v1'); if(P && P.cur) return 'now_next_v1_' + P.cur; return 'now_next_v1'; }
  /* 20 Nov: every house-side link to Ahead of It still pointed at ahead_v1, the key its predecessor used.
     On a phone with only the merged app the tell box said "Ahead of It isn't set up on this phone yet"
     and filed the date in One Thing; on a phone that had the old app it wrote into ahead_v1, which the
     merged app reads only on its first run, so the date never appeared. Driven in Chromium both ways.
     Write where the app is actually keeping its list: the new key once it exists, the old one before
     the person has opened the merged app for the first time, where it is migrated in. */
  function aheadKey(){ var n = lsJ('aheadofit_v1'); return (n && Array.isArray(n.items)) ? 'aheadofit_v1' : 'ahead_v1'; }
  function aheadReady(){ var h = lsJ('aheadofit_v1') || lsJ('ahead_v1'); return !!(h && Array.isArray(h.items)); }
  function tellDo(p){
    if(p.kind === 'shop'){
      var o = lsJ('dj_ourtable_v1') || {}; o.extras = Array.isArray(o.extras) ? o.extras : [];
      o.extras.push({ id:tid(), text:p.text, aisle:'Other', done:false }); return lsPut('dj_ourtable_v1', o);
    }
    if(p.kind === 'ahead'){
      var ak = aheadKey(), h = lsJ(ak);
      if(!h || !Array.isArray(h.items)){ p.kind = 'todo'; p.text = p.text + (p.amt ? ' ($' + p.amt + ')' : '') + ' is due'; return tellDo(p); }
      h.items.push({ id:tid(), n:p.text, cat:'Mine', due:p.date, rep:p.rep, sev:'m', bite:'', lad:[[30,'Gather what you need'],[7,'Do it'],[1,'Confirm it went through']], who:h.tell || '', amt:p.amt || '', where:'', stepsDone:[], hist:[], said:true });
      return lsPut(ak, h);
    }
    if(p.kind === 'bday'){
      var c = djCircle.get() || { me:{}, people:[], home:{}, work:{}, share:{me:true,people:true,home:true,work:true} };
      c.people = Array.isArray(c.people) ? c.people : [];
      var dt = new Date(p.date + 'T12:00:00'), who = null;
      c.people.forEach(function(x){ if(x && x.name && x.name.toLowerCase() === p.name.toLowerCase()) who = x; });
      var RELMAP = { wife:'Spouse', husband:'Spouse', son:'Child', daughter:'Child', grandson:'Grandchild', granddaughter:'Grandchild', grandchild:'Grandchild', mom:'Parent', mother:'Parent', dad:'Parent', father:'Parent', sister:'Brother or sister', brother:'Brother or sister', friend:'Friend', neighbor:'Neighbor', neighbour:'Neighbor' };
      if(!who){ who = { id:'p' + Date.now().toString(36), name:p.name, rel:RELMAP[p.rel] || (p.rel ? 'Other' : '') }; c.people.push(who); }
      who.bm = dt.getMonth() + 1; who.bd = dt.getDate(); c.updated = new Date().toISOString();
      return lsPut('dj_circle_v1', c);
    }
    var k = nnKeyOf(), d = lsJ(k) || { tasks:[], regulars:[], history:{}, made_by:'tell' };
    d.tasks = Array.isArray(d.tasks) ? d.tasks : []; d.upcoming = Array.isArray(d.upcoming) ? d.upcoming : [];
    if(p.date) d.upcoming.push({ id:tid(), text:p.text, mins:10, date:p.date, notes:[], att:null });
    else d.tasks.push({ id:tid(), text:p.text, mins:10, done:false, said:true });
    return lsPut(k, d);
  }
  function openTell(){
    /* 24 Nov: this sheet had its own Tap and talk button on the browser's listening, and it
       stopped hearing after a round or two the same way the floating one did. The box is
       focused instead, so the keyboard comes up with its own mic on it. */
    var b = sheet('<div style="font-weight:900;font-size:20px;margin-bottom:2px">🎤 Tell it</div>'
      + '<p style="margin:0 0 10px;color:#55605B;font-size:14.5px">Say one thing. It goes to the right app, after you say yes.</p>'
      + '<p style="margin:0 0 10px;color:#55605B;font-size:14px">' + (djComputer()
          ? 'Click the box, then the 🎤 beside it \u2014 or just type it.'
          : 'Tap the box, then the 🎤 on your keyboard \u2014 or just type it.') + '</p>'
      + '<input id="djTellIn" aria-label="What to add" placeholder="e.g. remind me to call Mary Tuesday" style="width:100%;min-height:48px;font:inherit;font-size:16px;padding:10px 12px;border-radius:12px;border:var(--gl1,1px solid rgba(242,178,91,.85));background:#fff;color:#1F2622;box-sizing:border-box">'
      + '<div id="djTellPlan" style="margin:10px 0;padding:10px 12px;border-radius:12px;background:#F2EEE4;font-size:16px;min-height:24px;color:#55605B">Try: “add milk to the shopping list” · “car insurance due the 15th, $240” · “Mary’s birthday is March 14”</div>'
      + '<div id="djTellTo" style="display:none;flex-wrap:wrap;gap:6px;margin-bottom:10px"></div>'
      + '<button type="button" id="djTellGo" style="' + BTNM + ';width:100%;min-height:52px;font-size:17px" disabled>Yes, add it</button>'
      + '<div style="display:flex;justify-content:space-between;margin-top:8px"><button type="button" id="djTellAI" style="font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline">not right? ask my AI to sort it</button><button type="button" id="djTellX" style="font:inherit;font-size:13px;color:#55605B;background:none;border:0;min-height:36px;cursor:pointer;text-decoration:underline">cancel</button></div>');
    var w = document.getElementById('djAISheet'); if(w) w.setAttribute('aria-label', 'Tell it');
    var inp = b.querySelector('#djTellIn'), out = b.querySelector('#djTellPlan'), go = b.querySelector('#djTellGo'), to = b.querySelector('#djTellTo'), plan = null;
    function chips(){
      to.innerHTML = ''; if(!plan) { to.style.display = 'none'; return; } to.style.display = 'flex';
      [['todo','📋 To-do'],['shop','🛒 Shopping'],['ahead','🧾 A bill']].forEach(function(c){
        var x = document.createElement('button'); x.type = 'button'; x.textContent = c[1];
        x.style.cssText = 'font:inherit;font-size:14px;font-weight:700;min-height:38px;padding:6px 12px;border-radius:999px;cursor:pointer;border:1.5px solid ' + (plan.kind === c[0] ? '#23504F;background:#23504F;color:#fff' : '#C9C1AE;background:#fff;color:#1F2622');
        x.onclick = function(){ var txt = plan.text || plan.name || inp.value;
          if(c[0] === 'ahead'){ var dd = tellDate(inp.value) || { date:djYMD(new Date(Date.now() + 30*864e5)) }; var am = tellAmount(inp.value); plan = { kind:'ahead', text:txt, date:dd.date, amt:am ? am.amt : '', rep:365 }; }
          else plan = { kind:c[0], text:txt, date:c[0] === 'todo' ? (plan.date || null) : null };
          show(); };
        to.appendChild(x);
      });
    }
    function show(){ if(!plan || !(plan.text || plan.name)){ go.disabled = true; out.style.color = '#55605B'; return; } out.style.color = '#1F2622'; out.innerHTML = tellSay(plan) + '?'; go.disabled = false; chips(); }
    function update(){ plan = tellPlan(inp.value); if(!inp.value.trim()){ out.innerHTML = 'Say or type one thing.'; to.style.display = 'none'; go.disabled = true; return; } show(); }
    inp.addEventListener('input', update);
    inp.addEventListener('keydown', function(e){ if(e.key === 'Enter' && !go.disabled) go.click(); });
    setTimeout(function(){ try{ inp.focus(); }catch(e){} }, 300);
    go.onclick = function(){
      if(!plan) return; var ok = false; try{ ok = tellDo(plan); }catch(e){ ok = false; }
      var app = TELL_APPS[plan.kind] || TELL_APPS.todo;
      if(!ok){ out.innerHTML = 'This phone would not save it. Try again, or open ' + esc(app.name) + '.'; return; }
      var here = location.pathname.indexOf(app.path) >= 0;
      out.innerHTML = '✓ Done. ' + (here ? 'Refreshing so you can see it…' : '<a href="' + app.url + '" style="color:#23504F;font-weight:800">Open ' + esc(app.name) + ' →</a>');
      go.textContent = 'Tell it something else'; to.style.display = 'none';
      go.onclick = function(){ closeAISheet(); openTell(); };
      if(here) setTimeout(function(){ location.reload(); }, 1100);
    };
    b.querySelector('#djTellX').onclick = function(){ closeAISheet(); };
    b.querySelector('#djTellAI').onclick = function(){
      var said = inp.value.trim(); if(!said){ inp.focus(); return; }
      closeAISheet();
      djAI.ask({ title:'Sort this for me', want:'json', circle:false,
        prompt:'Turn this sentence into ONE item for a phone app. Answer with JSON only, like {"kind":"todo|shop|ahead","text":"short words","date":"YYYY-MM-DD or empty","amount":"number or empty"}. kind: todo = a thing to do; shop = something to buy; ahead = a bill, renewal or deadline. Today is ' + djYMD() + '.\n\nThe sentence: ' + said,
        onResult:function(v){
          if(!v || !v.kind || !v.text){ alert('That answer did not fit. Try saying it another way.'); return; }
          openTell(); var i2 = document.getElementById('djTellIn'); if(i2) i2.value = said;
          var k = (v.kind === 'shop' || v.kind === 'ahead') ? v.kind : 'todo';
          var p = { kind:k, text:tidy(v.text), date:/^\d{4}-\d\d-\d\d$/.test(v.date || '') ? v.date : (k === 'ahead' ? djYMD(new Date(Date.now() + 30*864e5)) : null), amt:String(v.amount || '').replace(/[^\d.]/g,''), rep:365 };
          var o2 = document.getElementById('djTellPlan'), g2 = document.getElementById('djTellGo');
          if(o2 && g2){ o2.style.color = '#1F2622'; o2.innerHTML = tellSay(p) + '?'; g2.disabled = false;
            g2.onclick = function(){ var ok = false; try{ ok = tellDo(p); }catch(e){} var app = TELL_APPS[p.kind]; o2.innerHTML = ok ? '✓ Done. <a href="' + app.url + '" style="color:#23504F;font-weight:800">Open ' + esc(app.name) + ' →</a>' : 'This phone would not save it.'; g2.disabled = true; }; }
        } });
    };
  }
  window.djTell = { open:openTell, plan:tellPlan, date:tellDate };
  function tellButton(){
    if(document.getElementById('djTell') || !document.body) return;
    if(kidsPage() || crisisPage() || /\/control\//.test(location.pathname)) return;   /* v62: see askButton; v63: not in the crisis tool */
    var b = document.createElement('button'); b.type = 'button'; b.id = 'djTell'; b.textContent = '🎤';
    b.title = 'Tell it — add a to-do, a shopping item, a bill'; b.setAttribute('aria-label', 'Tell it — add a to-do, a shopping item, a bill');
    b.style.cssText = 'width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;border:1.5px solid rgba(128,128,128,.45);background:rgba(250,246,238,.94);color:#25303a;font:800 19px/1 -apple-system,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.28)';
    b.onclick = function(){ openTell(); };
    document.body.appendChild(b);
  }


  /* ── 15 · The welcome tour — Jerry's first-open standard (v53 · 3 Oct 2026) ──
     "Every app should start with a thorough run-through of what it does, the benefits,
     a demo of the main features, then ask if they want a screen-by-screen explanation.
     They need to understand the value first. Then ask: start from scratch, or keep a
     demo database." An app opts in with window.DJ_TOUR (written by tour.py):
       { slug, name, intro:[{em,h,p}], demo:[{say,go,target}], screens:[{say,go,target}],
         fresh:"js to start from scratch", keep:"js to keep the example", isNew:"js → true on a first open" } */
  var TOUR_DONE = function(sl){ return 'dj_tour_' + sl; };
  /* 29 Nov. Jerry, after opening Ahead of It from a link: "It took me to a little page. It
     didn't say anything or I couldn't read it. Can we get a little better introduction to
     this product? Explain to what it is. Give them some reason to want to use it. It should
     happen on all these apps."

     Only 21 of the 55 apps have a hand-written DJ_TOUR. The rest DO already have true,
     approved words about themselves -- their own <title> and <meta name="description">,
     which their own chats wrote and keep current for the store and for search. So the house
     reads those rather than inventing a description for an app it does not own. An app chat
     improves its intro by improving its own description, or by adding a full DJ_TOUR, which
     always wins. An app with no description gets no intro: a card saying only its name gives
     nobody a reason to want it, and making one up would risk saying something untrue. */
  var INTRO_T;
  function pageIntro(){
    try{
      if(/\/control\//.test(location.pathname) || kidsPage() || crisisPage()) return null;
      var md = document.querySelector('meta[name="description"]');
      var desc = md ? String(md.getAttribute('content') || '').replace(/\s+/g, ' ').trim() : '';
      if(desc.length < 25) return null;   /* too short to be an introduction */
      var title = String(document.title || '').trim();
      var name = title.split(/\s+[\u2014\u00b7|-]\s+/)[0].trim() || title;
      if(!name) return null;
      var slug = (location.pathname.replace(/\/index\.html?$/, '').split('/').filter(Boolean).pop() || 'app').toLowerCase();
      /* These descriptions were written for the store and for search, so they carry things an
         introduction should not: the app's own name again at the front (FlipKit's starts
         "FlipKit - turn your clutter into cash"), and the studio signature, which is a
         signature and not a reason to want the app. Stripping the name prefix leaves a
         lower-case opening, so the first letter goes back up. */
      desc = desc.replace(new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[\u2014\u00b7:-]\\s*', 'i'), '');
      /* the signature is replaced by a full stop, not by nothing: Feedback Studio's reads
         "...the builder's to-do list - Daraja Studio. Works on any phone...", and deleting it
         outright ran two sentences together. */
      desc = desc.replace(/\s*[\u2014\u00b7-]\s*Daraja(\s+Studio)?\s*\.?/g, '. ').replace(/\s*Daraja(\s+Studio)?\s*\.\s*$/, '').trim();
      desc = desc.replace(/\.\s*\.+/g, '.').replace(/\.\s*$/, '.').trim();
      desc = desc.replace(/\s{2,}/g, ' ').trim();
      if(desc) desc = desc.charAt(0).toUpperCase() + desc.slice(1);
      if(desc && !/[.!?]$/.test(desc)) desc += '.';
      if(desc.length < 25) return null;
      /* one sentence per card, so there is something to read and then a Next -- which is what
         he asked for: "have a little introduction, let them read it ... then go to the next" */
      var bits = desc.split('. ').map(function(x){ return x.trim(); }).filter(Boolean)
                     .map(function(x, k, a){ return k < a.length - 1 && x.slice(-1) !== '.' ? x + '.' : x; });
      var cards = [{ em:'\ud83d\udc4b', h:name, p:bits[0] }];
      var rest = bits.slice(1).join(' ');
      if(rest) cards.push({ em:'\u2728', h:'A bit more', p:rest });
      cards.push({ em:'\ud83d\udc49', h:'Have a look', p:'Tap below to start using it. This introduction is always under the <b>?</b> button, so you can read it again any time.' });
      return { slug:slug, name:name, intro:cards, introOnly:1 };
    }catch(e){ return null; }
  }
  /* 29 Nov, from the My Circle chat: an app with its own set-up got the generic intro ON TOP
     of it, and the only way out was to write the house's OWN dj_tour_<slug> key -- an app
     reaching into the house's storage is the house missing a switch. window.DJ_INTRO = false
     turns the fallback off, and sits next to DJ_MINE. A hand-written DJ_TOUR is unaffected:
     this only governs the intro the house makes up. */
  function tourT(){ if(window.DJ_TOUR) return window.DJ_TOUR; if(window.DJ_INTRO === false) return null; if(INTRO_T === undefined) INTRO_T = pageIntro() || null; return INTRO_T; }
  function tourRun(code){ if(!code) return; try{ (new Function(code))(); }catch(e){} }
  /* ── the tour's spoken text ──────────────────────────────────────────────
     1 Dec, from Jerry testing Advent Together on his phone, through the Store Manager.

     IT READ THE BUTTONS OUT. Advent's sixth card ends "...keeping students in Kenya in
     school." and is followed by two links, so the voice carried straight on into
     "All the free apps. Give to the fund." Jerry: "it should stop after Kenya in school."
     tourSpeak only stripped TAGS, which leaves the text inside them, so every link and
     button on a card was read as if it were prose. A link is something to tap, not
     something to say, so the whole of <a>...</a> and <button>...</button> goes before
     the tags are stripped. The videos card ("Prefer to watch?") has links too and had
     the same fault.

     IT SAID "DAJAJA". Jerry: "teach it to say Daraja", and then how it should sound:
     "both A's are short. There's ah, not a." The respelling is applied to the SPOKEN
     string only -- never to anything on screen, which still reads Daraja.
     CONFIRMED BY EAR, 1 December. It began as a guess, because a cloud chat has no audio:
     it can prove the voice is handed "Dah-rah-jah" instead of "Daraja" and nothing more.
     So rather than guess a second time, house/voice-check.html speaks six spellings through
     the voice the house actually picks. Jerry listened on Samantha and chose this one.
     It is not a guess any more, and not to be "improved" without someone hearing it first.
     It is one constant on purpose, so changing it is a one-word edit, and that page is still
     there if another word ever needs the same treatment. */
  var SAY_DARAJA = 'Dah-rah-jah';
  function tourVoiceText(t){
    return String(t)
      .replace(/<(a|button)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')   /* a thing to tap is not a thing to say */
      .replace(/<[^>]+>/g, ' ')
      .replace(/\bDaraja\b/g, SAY_DARAJA)
      .replace(/\s+/g, ' ')
      .trim();
  }
  function tourSpeak(t){ try{ if(!window.speechSynthesis || localStorage.getItem('dj_tour_quiet') !== '0') return;   /* 4 Oct: silent unless the person turns the voice on (Jerry: "turn them all off") */ speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(tourVoiceText(t)); u.rate = 0.95; var vs = speechSynthesis.getVoices().filter(function(v){ return /^en/i.test(v.lang); }); var pick = vs.filter(function(v){ return /Samantha|Karen|Moira|Serena|Google US English/i.test(v.name); })[0] || vs[0]; if(pick) u.voice = pick; speechSynthesis.speak(u); }catch(e){} }
  function tourHush(){ try{ speechSynthesis.cancel(); }catch(e){} }
  /* ── 17 · One welcome, not a tour ────────────────────────────────────────
     1 Dec, about 11:30pm, Jerry opening One Thing for the first time and landing on
     "Welcome! Who's first?":

       "when I get here, I don't know what I'm doing. If it's the first time I've been here,
        then I should have an explanation of what's going on, some training, but can't just
        throw me on a page and think I'm gonna be able to operate it ... this kind of starts
        flat ... I'm gonna go to bed now. I'm gonna let you work on that all night."

     What 21 of the apps show a newcomer today is the house's tour sheet: a dimmed page behind
     "X · WHAT IT DOES · 1 OF 7", a row of dots, "Start the tour", "Turn the voice on" and
     "skip the tour". His wife found that too busy on Advent, and "skip the tour" drops someone
     flat into an app they have never seen. He asked for, tested and approved the other shape
     on Advent this evening -- "I think it's better":

       one screen, what the app is, two or three plain sentences, "Free. Nothing to sign up
       for. Everything stays on this phone.", one big button.

     So on a first visit the house shows THAT, built from the app's own first tour card -- its
     own chat's words, not invented here. The rest of the tour is not thrown away: it moves to
     "Show me around" under the ? button, where someone who wants it can take it.

     WHAT THIS DOES NOT DO, and why. The other half of the pattern is a short tip the first
     time each part of the screen is reached. That needs each tour step to name something on
     the screen, and MEASURED ON BOTH APPS IT IS ON TONIGHT, not one step does: Our Table has
     8 intro cards and The Key 7, with no target between them. The data is prose about the app,
     not pointers at it. Building tips with nothing to point at would mean inventing where
     things are, so the tips wait until an app's own chat says where its parts are.

     ON TONIGHT FOR: the apps in DJ_WELCOME_ON. Jerry, before bed: "It's okay if we start the
     store with just 2 or 3 apps ... I'd rather keep adding apps that work than throw them all
     in the App Store and have to redo them later." The store now opens with four, two of which
     still show the tour sheet. Those two are the two here. An app can also ask for it with
     window.DJ_WELCOME = true, or refuse it with false. */
  /* STOOD DOWN at 7am, 1 Dec, and here is why, so nobody turns it on without reading this.
     While this was being built the store chat answered the SAME complaint a different way, and
     shipped it to 52 apps: house v90 added a simple mode where nothing opens by itself, and
     Our Table and The Key were given their own opening words on the page (#1021). Measured on
     a true first visit just now:
       Our Table  "Start here. Type the name of one dinner you cook."
       The Key    "Start here: tap + Add it next to Will and write where it is kept."
     That IS the explanation Jerry asked for, and it is on the page rather than over it. Putting
     this card on top of it would be two welcomes on one first visit -- the exact pile-up that
     has been fixed twice tonight already.
     So the list is empty: the card is built, tested and ready, and is for an app that opens
     with nothing to read. An app asks for it with window.DJ_WELCOME = true. Which answer Jerry
     prefers is his to settle in the morning; what must not happen is both at once. */

  /* ── 20 · THE SPOKEN WELCOME — how an app explains itself the first time ──
     3 Dec 2026. Jerry, after hearing One Thing read its own welcome aloud: "I love your new
     way of reading and displaying text. That's really the way it should be. That should become
     the standard of all the places that we're teaching and want to explain something,
     especially for the first time."
     One Thing built it (adapted from WhyGolf) and its chat handed it over to be made shared.
     This is that piece. The shape is theirs and is kept: a few short lines, spoken, each word
     lighting as it is said; the line being read big, the one before it shrinking and fading
     up and away; a soft orb that pulses while the voice talks; Skip and Sound always on
     screen; and a "Let's begin" at the end.

     THE WORDS MOVE ON WITH NO SOUND, and that is not a nicety -- it is the normal case. A
     phone refuses to play audio before the person has tapped anything, so the first run of
     this is almost always silent until they tap Sound. The clock comes from the audio when it
     is really playing and from a plain timer otherwise, so the reading never stalls waiting
     for a voice that was refused.

     AN APP SWITCHES IT ON, the house never decides for it:
         window.DJ_READ = true                 // reads welcome.json beside the page
         window.DJ_READ = { src:'...json', label:'...', go:'...', auto:false }
     That is deliberate given v90's "nothing opens by itself": this is the one thing Jerry
     asked to open on a first visit, so it does, but only where an app has asked for it.

     The data is whatever shop/voicemaker.py already makes -- {lines, cues:[[from,to]...], h}
     beside a welcome.m4a -- so an app records with the same voice as its store videos and
     changes the words in one place. A cloud chat cannot hear any of it; the voice is Jerry's
     to judge on a real phone. What is checked here is the reading: the lines, the timing, the
     words lighting, Skip, the end, and that it is met once and not again. */
  var DJ_READ_KEY = 'dj_read_seen_';
  function readOpts(){
    try{
      if(!window.DJ_READ) return null;
      var o = (window.DJ_READ === true) ? {} : window.DJ_READ;
      return (o && typeof o === 'object') ? o : {};
    }catch(e){ return null; }
  }
  function readSeen(set){
    var k = DJ_READ_KEY + djRefKey(slugOf());
    try{
      if(set){ localStorage.setItem(k, '1'); return true; }
      return localStorage.getItem(k) === '1';
    }catch(e){ return !!set; }   /* no storage: never pin somebody in a loop of it */
  }
  function readCSS(){
    if(document.getElementById('djReadCSS')) return;
    var st = document.createElement('style'); st.id = 'djReadCSS';
    st.textContent =
      '#djRead{position:fixed;inset:0;z-index:2147483200;background:#FBF7EF;color:#1F2622;display:flex;'
      + 'flex-direction:column;align-items:center;font:16px/1.4 -apple-system,system-ui,sans-serif;'
      + 'padding:calc(18px + env(safe-area-inset-top)) 22px calc(22px + env(safe-area-inset-bottom))}'
      + '#djRead .djrBar{width:100%;max-width:560px;display:flex;justify-content:space-between;align-items:center}'
      + '#djRead .djrBar button{font:inherit;font-weight:800;font-size:15px;min-height:44px;padding:8px 16px;'
      + 'border-radius:999px;border:1.5px solid #C9C1AE;background:#fff;color:#1F2622;cursor:pointer}'
      + '#djRead .djrOrb{width:86px;height:86px;border-radius:50%;margin:28px 0 10px;flex:none;'
      + 'background:radial-gradient(circle at 35% 35%,#FFE7B0,#F2B25B 55%,#E0653C 100%);'
      + 'box-shadow:0 0 30px rgba(242,178,91,.55)}'
      + '#djRead.talking .djrOrb{animation:djrOrb 1.6s ease-in-out infinite}'
      + '@keyframes djrOrb{50%{transform:scale(1.08);box-shadow:0 0 60px rgba(242,178,91,.95)}}'
      + '#djRead .djrStage{position:relative;flex:1;width:100%;max-width:560px;display:flex;'
      + 'flex-direction:column;justify-content:center;overflow:hidden}'
      + '#djRead .djrLn{font-weight:800;font-size:30px;line-height:1.25;transition:all .6s ease}'
      + '#djRead .djrLn.old{font-size:19px;font-weight:700;opacity:.35;transform:translateY(-6px);margin-bottom:16px}'
      + '#djRead .djrLn.gone{opacity:0;transform:translateY(-40px);height:0;margin:0;overflow:hidden}'
      + '#djRead .djrW{opacity:.12;transition:opacity .25s}#djRead .djrW.on{opacity:1}'
      + '#djRead .djrGo{width:100%;max-width:560px;font:inherit;font-weight:800;font-size:19px;min-height:58px;'
      + 'border:0;border-radius:16px;background:#23504F;color:#fff;cursor:pointer;visibility:hidden}'
      + '#djRead .djrGo.show{visibility:visible}'
      + '@media (prefers-color-scheme:dark){#djRead{background:#0F2233;color:#EAF2F8}'
      + '#djRead .djrBar button{background:#15304A;color:#EAF2F8;border-color:#F2B25B}}'
      + '@media (prefers-reduced-motion:reduce){#djRead .djrOrb{animation:none!important}'
      + '#djRead .djrLn,#djRead .djrW{transition:none}}';
    document.head.appendChild(st);
  }
  var DJ_R = { w:null, a:null, d:null, raf:0, muted:false, t0:0, at:-1 };
  function readNow(){
    var A = DJ_R.a;
    return (A && !A.paused && !DJ_R.muted && !A.ended) ? A.currentTime : (performance.now() - DJ_R.t0) / 1000;
  }
  function readLine(i){
    var st = DJ_R.w.querySelector('.djrStage');
    var olds = st.querySelectorAll('.djrLn.old');
    for(var k = 0; k < olds.length; k++) (function(x){
      x.classList.add('gone'); setTimeout(function(){ try{ x.remove(); }catch(e){} }, 700); })(olds[k]);
    var cur = st.querySelector('.djrLn.cur');
    if(cur){ cur.classList.remove('cur'); cur.classList.add('old');
      var ws = cur.querySelectorAll('.djrW'); for(var j = 0; j < ws.length; j++) ws[j].classList.add('on'); }
    var d = document.createElement('div'); d.className = 'djrLn cur';
    d.innerHTML = String(DJ_R.d.lines[i]).split(' ').map(function(w){
      return '<span class="djrW">' + esc(w) + '</span>'; }).join(' ');
    st.appendChild(d);
  }
  function readTick(){
    if(!DJ_R.w || !DJ_R.d) return;
    var t = readNow(), cues = DJ_R.d.cues, i = -1, k;
    for(k = 0; k < cues.length; k++) if(t >= cues[k][0]) i = k;
    if(i !== DJ_R.at && i >= 0){ readLine(i); DJ_R.at = i; }
    if(i >= 0){
      var c = cues[i], words = DJ_R.w.querySelectorAll('.djrLn.cur .djrW'), n = words.length;
      var p = Math.min(1, (t - c[0]) / Math.max(0.3, c[1] - c[0]));
      for(k = 0; k < n; k++) words[k].classList.toggle('on', k < Math.ceil(p * n + 0.01));
    }
    var end = cues[cues.length - 1][1];
    DJ_R.w.classList.toggle('talking', t < end);
    if(t >= end + 0.4){
      DJ_R.w.classList.remove('talking');
      var go = DJ_R.w.querySelector('.djrGo'); if(go) go.classList.add('show');
      var last = DJ_R.w.querySelectorAll('.djrLn.cur .djrW');
      for(k = 0; k < last.length; k++) last[k].classList.add('on');
      return;
    }
    DJ_R.raf = requestAnimationFrame(readTick);
  }
  function readClose(){
    readSeen(1);
    if(DJ_R.raf) cancelAnimationFrame(DJ_R.raf); DJ_R.raf = 0;
    if(DJ_R.a){ try{ DJ_R.a.pause(); }catch(e){} }
    if(DJ_R.w){ try{ DJ_R.w.remove(); }catch(e){} DJ_R.w = null; }
    DJ_R.at = -1;
  }
  function readOpen(){
    var o = readOpts(); if(!o || DJ_R.w || !document.body) return;
    var src = o.src || 'welcome.json';
    fetch(src, { cache: 'no-cache' }).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
      if(!d || !d.lines || !d.lines.length || !d.cues || d.cues.length !== d.lines.length) return;
      readCSS();
      DJ_R.d = d; DJ_R.at = -1; DJ_R.muted = false;
      var w = document.createElement('div'); w.id = 'djRead';
      w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
      w.setAttribute('aria-label', o.label || ('Welcome to ' + (document.title || 'this app').split(/\s+[—·|]\s+/)[0]));
      w.innerHTML = '<div class="djrBar"><button type="button" data-snd>🔊 Sound on</button>'
        + '<button type="button" data-skip>Skip ✕</button></div>'
        + '<div class="djrOrb" aria-hidden="true"></div><div class="djrStage" aria-live="polite"></div>'
        + '<button type="button" class="djrGo">' + esc(o.go || 'Let’s begin →') + '</button>';
      document.body.appendChild(w); DJ_R.w = w;
      var snd = w.querySelector('[data-snd]');
      var label = function(){ snd.textContent = DJ_R.muted ? '🔇 Sound off' : '🔊 Sound on'; };
      w.querySelector('[data-skip]').onclick = readClose;
      w.querySelector('.djrGo').onclick = readClose;
      var A = null;
      try{ A = new Audio((o.audio || src.replace(/\.json(\?.*)?$/, '.m4a')) + '?h=' + (d.h || '')); }catch(e){}
      DJ_R.a = A;
      snd.onclick = function(){
        DJ_R.muted = !DJ_R.muted; label();
        if(!A) return;
        if(DJ_R.muted){ DJ_R.t0 = performance.now() - A.currentTime * 1000; try{ A.pause(); }catch(e){} }
        else { try{ A.currentTime = readNow(); }catch(e){}
          var pl = null; try{ pl = A.play(); }catch(e){}
          if(pl && pl.catch) pl.catch(function(){ DJ_R.muted = true; label(); }); }
      };
      DJ_R.t0 = performance.now();
      /* the phone says no to sound before a tap far more often than it says yes, so this is
         the ordinary path, not the unhappy one: the words carry on and Sound turns it on */
      var pl = null; try{ if(A) pl = A.play(); }catch(e){}
      if(pl && pl.catch) pl.catch(function(){ DJ_R.muted = true; label(); });
      label();
      DJ_R.raf = requestAnimationFrame(readTick);
    }).catch(function(){});
  }
  window.djRead = { open: function(){ readClose(); try{ localStorage.removeItem(DJ_READ_KEY + djRefKey(slugOf())); }catch(e){} readOpen(); },
                    has: function(){ return !!readOpts(); } };
  function readLater(){
    var o = readOpts(); if(!o || embedded) return;
    if(o.auto === false) return;
    if(readSeen()) return;
    if(djFrontDoor() || kidsPage() || crisisPage()) return;
    setTimeout(readOpen, 400);
  }

  var DJ_WELCOME_ON = [];
  function oneWelcome(){
    try{
      if(window.DJ_WELCOME === false) return false;
      if(window.DJ_WELCOME === true) return true;
      return DJ_WELCOME_ON.indexOf(slugOf()) > -1;
    }catch(e){ return false; }
  }
  function welcomeCard(T){
    if(document.getElementById('djTour') || document.getElementById('djWelcome') || !document.body) return;
    var first = (T.intro || T.cards || [])[0] || {};
    var head = String(first.h || ('Welcome to ' + (T.name || 'this app'))).replace(/<[^>]+>/g, '');
    var body = String(first.p || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    /* Their first card was written to open a TOUR, so both apps it is on tonight end with a
       promise this screen does not keep -- "Let me show you what it does before you set
       anything up." / "Let me show you what it does first." A sentence that offers something
       the button does not do is worse than no sentence, and "Show me around first" is right
       there underneath for anyone who wants exactly that. So a trailing offer-to-show is
       dropped, and nothing else of the app's own words is touched. */
    body = body.replace(/\s*(Let me show you|I.ll show you|Let.s take a look)[^.!?]*[.!?]\s*$/i, '').trim();
    if(!body) return;                      /* nothing true to say: leave the app alone */
    var w = document.createElement('div'); w.id = 'djWelcome';
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.setAttribute('aria-label', head);
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:linear-gradient(180deg,#5B6B7A,#3E4C5A);'
      + 'display:flex;align-items:center;justify-content:center;padding:20px;'
      + 'font:17px/1.55 -apple-system,system-ui,sans-serif;overflow:auto';
    var box = document.createElement('div');
    box.style.cssText = 'background:#0F2233;color:#EAF2F8;border:var(--gl2,2px solid #F2B25B);'
      + 'border-radius:22px;padding:22px 20px;max-width:460px;width:100%;'
      + 'box-shadow:0 14px 40px rgba(0,0,0,.4)';
    var BIG = 'display:block;width:100%;font:inherit;font-weight:800;font-size:19px;min-height:58px;'
      + 'padding:14px;border-radius:16px;border:0;background:#1F6BA8;color:#fff;cursor:pointer;margin-top:18px';
    box.innerHTML = '<div style="font-weight:900;font-size:25px;line-height:1.25;margin-bottom:10px">' + esc(head) + '</div>'
      + '<p style="margin:0 0 12px;color:#EAF2F8">' + esc(body) + '</p>'
      /* the three things he wanted said plainly, every time */
      + '<p style="margin:0;color:#A9BDCC;font-size:15.5px">Free. Nothing to sign up for. '
      + 'Everything stays on this phone.</p>'
      + '<button type="button" id="djWelGo" style="' + BIG + '">Try it ›</button>'
      + '<button type="button" id="djWelTour" style="display:block;width:100%;font:inherit;font-weight:700;'
      + 'font-size:15px;min-height:48px;margin-top:8px;background:none;border:0;color:#A9BDCC;'
      + 'text-decoration:underline;cursor:pointer">Show me around first</button>';
    w.appendChild(box); document.body.appendChild(w);
    var done = function(){
      try{ localStorage.setItem(TOUR_DONE(T.slug || slugOf()), 'welcomed'); }catch(e){}
      if(w.parentNode) w.parentNode.removeChild(w);
    };
    box.querySelector('#djWelGo').onclick = done;
    box.querySelector('#djWelTour').onclick = function(){ done(); try{ startTour(true); }catch(e){} };
  }

  function startTour(force){
    var T = tourT(); if(!T || !document.body) return;
    /* so the front door can send Jerry a link that shows the intro even though he has
       opened the app before (which is exactly how he met the problem) */
    try{ if(/[?&]intro=1(&|$)/.test(location.search)) force = true; }catch(e){}
    /* 29 Nov. The house suite caught this on Duka: the fallback intro opened ON TOP of the
       app's own welcome card, and on FlipKit the tour's noStartCard() went further and
       REMOVED their djStart to show a generic card in its place. An app that already
       introduces itself does not need the house to do it, so the fallback stands down --
       permanently, by writing the done key, or the hello card would be held back for ever
       waiting on an intro that never comes. A hand-written DJ_TOUR is exempt: that app's own
       chat chose to have the tour replace its welcome card. */
    /* 29 Nov, from the On Guard chat, measured on a set-up profile: the made-up intro decided
       only on the house's own dj_tour_ key, so EVERY person already using an app would have met
       a three-page "what this app is" laid over their own dashboard, once, at the rollout. That
       is the opposite of what Jerry asked for -- "You need to know whether they're first time
       here, and if it is, then you ask these questions. If not, you've already set them up."
       A hand-written DJ_TOUR is untouched: an app's own chat chose to have one. */
    if(T.introOnly && !force && appAlreadySet()){
      try{ localStorage.setItem(TOUR_DONE(T.slug), 'already using it'); }catch(e){}
      return;
    }
    if(T.introOnly && !force && cardOpen()){
      try{ localStorage.setItem(TOUR_DONE(T.slug), 'their own welcome'); }catch(e){}
      return;
    }

    try{ if(window.top !== window.self){ var pp = parent.location.pathname; if(/\/shop\/watch|\/inspect\//.test(pp) || parent.document.getElementById('djTour')) return; } }catch(e){}
    if(!force && /[?&]dj_go=/.test(location.search)) return;   /* v61: they came for one job (Start my day) — the tour waits for a normal visit */
    if(!force && guestVisit()) return;   /* v62: a guest answering a reply link */
    if(!force && djHold()){ setTimeout(function(){ try{ startTour(false); }catch(e){} }, 1200); return; }   /* 22 Nov: the install screen is up */
    /* v62 (7 Oct deep check): One Thing's code lock (#djGate) came up AFTER the tour, which ended "pick who the
       list is for" and then met a lock. While a lock is showing, the tour waits for it to be passed. */
    if(!force){ var gt = document.getElementById('djGate'); if(gt){ var gs = getComputedStyle(gt); if(gs.display !== 'none' && gs.visibility !== 'hidden' && gt.getBoundingClientRect().height > 40){ setTimeout(function(){ try{ startTour(false); }catch(e){} }, 1500); return; } } }
    /* 1 Dec: on the apps the one-welcome first run is on for, a first visit gets ONE plain
       card instead of the 1-OF-7 tour sheet. Forced starts -- the ? menu, ?intro=1 -- still
       get the full tour, so nothing is lost, it just stops being the first thing a newcomer
       meets. The done key is written either way, so this and the tour cannot both happen. */
    if(!force && oneWelcome()){
      try{ if(localStorage.getItem(TOUR_DONE(T.slug))) return; }catch(e){ return; }
      welcomeCard(T);
      return;
    }
    if(!force){ try{ if(localStorage.getItem(TOUR_DONE(T.slug))) return; }catch(e){ return; } var isNew = true; if(T.isNew){ try{ isNew = !!(new Function('return (' + T.isNew + ')'))(); }catch(e){} } if(!isNew){ try{ localStorage.setItem(TOUR_DONE(T.slug), 'returning'); }catch(e){} return; } }
    if(document.getElementById('djTour')) return;
    DJ_TOURED = 1;   /* the setup offer waits for another visit */
    /* 29 Nov. Jerry: "the 3 or 4 screens before that are just blank, just white. So maybe
       dress them up a little bit." The intro is the first thing anyone sees of an app, so it
       now wears the app standard instead of being a white pop-up over it: the cockpit's deep
       navy box on a slate backdrop, light text, the cyan section label, the blue main button,
       and the 2px gold edge of a box that stands on its own (docs/app-design.md section 1). */
    var INK = '#EAF2F8', SOFT = '#A9BDCC', BR = '#1F6BA8';
    var BIG = 'font:inherit;font-weight:800;font-size:17px;min-height:52px;padding:10px 16px;border-radius:14px;cursor:pointer;';
    var wrap = document.createElement('div'); wrap.id = 'djTour'; wrap.setAttribute('role','dialog'); wrap.setAttribute('aria-label','Welcome tour');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;font:17px/1.45 -apple-system,system-ui,sans-serif;color:' + INK;
    var shade = document.createElement('div'); shade.style.cssText = 'position:absolute;inset:0;background:linear-gradient(180deg,rgba(91,107,122,.93),rgba(62,76,90,.96))';
    var ring = document.createElement('div'); ring.style.cssText = 'position:absolute;display:none;border:3px solid #F2B134;border-radius:14px;box-shadow:0 0 0 9999px rgba(10,20,20,.62);transition:all .35s ease;pointer-events:none';
    var card = document.createElement('div');
    card.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);width:calc(100% - 20px);max-width:560px;background:#0F2233;border:var(--gl2,2px solid #F2B25B);border-radius:18px;padding:16px 16px calc(14px + env(safe-area-inset-bottom));box-shadow:0 10px 40px rgba(0,0,0,.45);max-height:86%;overflow:auto;box-sizing:border-box';
    wrap.appendChild(shade); wrap.appendChild(ring); wrap.appendChild(card);
    /* v62 (7 Oct deep check): with Aa at "largest" the body is zoomed 1.3×, and a ring placed inside it from
       screen measurements came out 1.3× too big and in the wrong place. The tour now sits on <html>, outside
       the zoom; the card keeps the person's text size with its own zoom. */
    var Z = textSize(); if(Z !== 1){ card.style.zoom = String(Z); }
    document.documentElement.appendChild(wrap);
    /* v62 (church/business deep check): the older "Start here" welcome card (#djStart) opened underneath the tour —
       two welcomes at once. While the tour is up it is closed the app's own way (so the ? still brings it back). */
    function noStartCard(){ var d = document.getElementById('djStart'); if(!d) return; try{ if(window.djStartClose) window.djStartClose(); }catch(e){} d = document.getElementById('djStart'); if(d) d.remove(); }
    noStartCard(); var startWatch = setInterval(function(){ if(!wrap.parentNode){ clearInterval(startWatch); return; } noStartCard(); }, 300);
    /* v62 (found #51): tours switch the app to Level 3 to show every tab. If the tour is closed half way (the app
       killed, the page reloaded) the person stayed on Level 3. The level is written down here and put back on the
       next open unless the tour finished. */
    try{ if(!localStorage.getItem('dj_tour_lvl_' + T.slug)){ var lk = {}, LK = ['dj_level_' + T.slug].concat(T.slug === 'nownext' ? ['nn_level_v1'] : []); LK.forEach(function(k){ lk[k] = localStorage.getItem(k); }); localStorage.setItem('dj_tour_lvl_' + T.slug, JSON.stringify({ path:location.pathname, keys:lk })); } }catch(e){}
    var steps = [], i = 0, phase = '', demoRan = false;
    /* v64 (10 Oct): "Start fresh? The examples will be cleared." came up when the person had skipped the tour and
       no example was ever added. Ask only when there is something to clear: the demo put examples in, the app says
       it holds examples (DJ_TOUR.hasExamples), or this app's saved data has real entries in it. */
    function filled(v){ if(v == null) return false; if(Array.isArray(v)) return v.length > 0; if(typeof v === 'object'){ for(var k in v){ if(Object.prototype.hasOwnProperty.call(v, k) && filled(v[k]) && (Array.isArray(v[k]) || typeof v[k] === 'object')) return true; } return false; } return false; }
    function examplesThere(){
      if(demoRan) return true;
      if(T.hasExamples){ try{ return !!(new Function('return (' + T.hasExamples + ')'))(); }catch(e){ return true; } }
      var ks = null; try{ ks = myKeys(); }catch(e){}
      if(ks === null) return !!force;   /* an app the house cannot read: only ask when the tour was opened again on purpose */
      for(var n = 0; n < ks.length; n++){ var raw = null; try{ raw = localStorage.getItem(ks[n]); }catch(e){} if(raw == null || raw === '') continue;
        if(force) return true;   /* the tour opened again on purpose: whatever is saved is theirs — always ask */
        var v; try{ v = JSON.parse(raw); }catch(e){ return true; }   /* plain words saved: something is there */
        if(filled(v)) return true; }
      try{ if((ownsFor(slugOf()) || {}).idb && (ownsFor(slugOf()).idb || []).length && force) return true; }catch(e){}
      return false;
    }
    function build(){
      steps = [];
      if(T.introOnly){
        /* 29 Nov: an app with no hand-written tour still has to say what it is. There is no
           demo to show and no example database to keep or clear, so none of that is offered
           -- just the cards, and the last one closes. */
        (T.intro || []).forEach(function(s, k){ steps.push({ kind:'slide', part:s.h, em:s.em, h:s.h, p:s.p, first:k === 0, last:k === (T.intro || []).length - 1 }); });
        return;
      }
      (T.intro || []).forEach(function(s, k){ steps.push({ kind:'slide', part:'What it does', em:s.em, h:s.h, p:s.p, first:k === 0 }); });
      steps.push({ kind:'ask', part:'See it work', h:'Now watch it work', p:T.demoVideo ? 'A short narrated demo of the main things it does — about two minutes, sound on.' : 'I’ll do the main things for you, with example information, so you can see the payoff. You just watch and tap Next.', yes:'▶ Show me', no:'Skip the demo', onNo:'afterDemo' });
      if(T.demoVideo) steps.push({ kind:'video', part:'See it work', url:T.demoVideo, say:'Here is a short narrated demo of ' + T.name + '. Tap play, sound on.' });
      else (T.demo || []).forEach(function(s){ steps.push({ kind:'point', part:'See it work', say:s.say, go:s.go, target:s.target }); });
      steps.push({ kind:'ask', part:'Every screen', id:'afterDemo', h:'Want the screen-by-screen tour?', p:T.screensVideo ? 'A narrated walk through every screen and how to set it up. About five minutes.' : 'I can walk you through every screen and button, one at a time. About ' + Math.max(1, Math.round((T.screens || []).length * 0.25)) + ' minute' + ((T.screens || []).length > 6 ? 's' : '') + '.', yes:'Yes, show me every screen', no:'No thanks, I’ve got it', onNo:'choose' });
      if(T.screensVideo) steps.push({ kind:'video', part:'Every screen', url:T.screensVideo, say:'The step-by-step: every screen, how to set it up and use it.' });
      else (T.screens || []).forEach(function(s){ steps.push({ kind:'point', part:'Every screen', say:s.say, go:s.go, target:s.target }); });
      steps.push({ kind:'choose', id:'choose', part:'Your turn' });
    }
    function jump(id){ for(var k = 0; k < steps.length; k++) if(steps[k].id === id){ i = k; show(); return; } }
    /* The four bars are the tour's four PARTS, not its cards. The front door read card 2 as
       stuck because the first bar stays lit and none of them move -- correct, but it looks
       broken, so the label now counts the cards inside the part. An intro-only run gets one
       bar per card instead, so it actually fills up. */
    function dots(){
      if(T.introOnly){
        return '<div style="display:flex;gap:6px;margin-bottom:10px">' + steps.map(function(_, k){
          return '<span style="flex:1;height:5px;border-radius:9px;background:' + (k <= i ? '#F2B134' : 'rgba(255,255,255,.18)') + '"></span>'; }).join('')
          + '</div><div style="font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#7FD3FF;margin-bottom:4px">'
          + esc(T.name) + ' \u00b7 ' + (i + 1) + ' of ' + steps.length + '</div>';
      }
      var here = steps.filter(function(x){ return x.part === steps[i].part; });
      var nth = 0; for(var k = 0; k <= i; k++) if(steps[k].part === steps[i].part) nth++;
      var within = here.length > 1 ? ' \u00b7 ' + nth + ' of ' + here.length : '';
      return dotsBase(within); }
    function dotsBase(within){ var parts = ['What it does','See it work','Every screen','Your turn']; return '<div style="display:flex;gap:6px;margin-bottom:10px">' + parts.map(function(p){ var on = p === steps[i].part; return '<span style="flex:1;height:5px;border-radius:9px;background:' + (on ? '#F2B134' : 'rgba(255,255,255,.18)') + '"></span>'; }).join('') + '</div><div style="font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#7FD3FF;margin-bottom:4px">' + esc(T.name) + ' · ' + esc(steps[i].part) + (within || '') + '</div>'; }
    function quietBtn(){ var q = false; try{ q = localStorage.getItem('dj_tour_quiet') !== '0'; }catch(e){} return '<button type="button" id="djTourQ" style="font:inherit;font-size:13px;background:none;border:0;color:' + SOFT + ';text-decoration:underline;min-height:36px;cursor:pointer">' + (q ? '🔈 Turn the voice on' : '🔊 Voice is on (tap to turn off)') + '</button>' + (q ? '' : '<div style="font-size:13px;color:' + SOFT + '">Every word is written here too. No sound? Turn the volume up, and flip the switch on the side of your iPhone off silent.</div>'); }
    function nav(nextLabel){ return '<div class="djTourNav" style="position:sticky;bottom:-2px;background:#0F2233;padding:2px 0 2px;margin:0 -2px"><div style="display:flex;gap:8px;margin-top:12px">' + (i > 0 ? '<button type="button" id="djTourB" style="' + BIG + 'background:rgba(255,255,255,.06);border:var(--gl1,1px solid rgba(242,178,91,.85));color:' + INK + '">‹</button>' : '') + '<button type="button" id="djTourN" style="' + BIG + 'flex:1;background:' + BR + ';border:0;color:#fff">' + nextLabel + '</button></div><div style="display:flex;justify-content:space-between;margin-top:6px">' + quietBtn() + '<button type="button" id="djTourS" style="font:inherit;font-size:13px;background:none;border:0;color:' + SOFT + ';text-decoration:underline;min-height:44px;cursor:pointer">' + (T.introOnly ? 'skip' : 'skip the tour') + '</button></div></div>'; }
    /* v59: the box stays in ONE place — the bottom of what the person can actually see — and the page scrolls
       so the gold ring sits above it. Jerry: "can you just stay one spot"; in Every Day the box went off the top
       and he was stuck. Inside a frame (Feedback Studio) the visible band is worked out from the parent. */
    function band(){ var t = 0, b = innerHeight; try{ if(window.top !== window.self && window.frameElement){ var r = window.frameElement.getBoundingClientRect(), ph = parent.innerHeight; t = Math.max(0, -r.top); b = Math.min(innerHeight, ph - r.top); if(b - t < 200){ t = 0; b = innerHeight; } } }catch(e){} return [t, b]; }
    /* v64 (10 Oct): in Feedback Studio's small app window the box was capped at 55% and "skip the tour" sat below the fold of it.
       With nothing to point at (slides, questions) the box may use most of the screen; the Next / skip row always stays in view. */
    function pin(top, tall){ var bd = band(); if(top){ card.style.bottom = ''; card.style.top = ((bd[0] + 10) / Z) + 'px'; } else { card.style.top = ''; card.style.bottom = (Math.max(10, innerHeight - bd[1] + 10) / Z) + 'px'; } card.style.maxHeight = (Math.max(220, (bd[1] - bd[0]) * (tall ? 0.86 : 0.55) - (tall ? 20 : 0)) / Z) + 'px'; }
    function place(target){
      var el = null; try{ el = target ? document.querySelector(target) : null; }catch(e){}
      card.style.transform = 'translateX(-50%)'; pin(false, !target);
      if(el && el.getBoundingClientRect().width > 0){
        shade.style.display = 'none';
        var bd = band(), ch = card.getBoundingClientRect().height || 260, room = (bd[1] - bd[0]) - ch - 30;
        try{ var r0 = el.getBoundingClientRect(), want = bd[0] + Math.max(16, (room - Math.min(r0.height, room)) / 2); window.scrollBy(0, r0.top - want); var sc = el.parentElement; while(sc && sc !== document.body){ var o = getComputedStyle(sc).overflowY; if((o === 'auto' || o === 'scroll') && sc.scrollHeight > sc.clientHeight){ var rr = el.getBoundingClientRect(); sc.scrollTop += rr.top - want; break; } sc = sc.parentElement; } }catch(e){}
        setTimeout(function(){ var r = el.getBoundingClientRect(), b2 = band(), cH = card.getBoundingClientRect().height || ch;
          /* v62 (found #6/#19): a bottom bar or the corner ? can't scroll up, so it stayed under the box. When the
             thing being shown sits where the box is, the box moves to the top of the screen instead. */
          var up = r.bottom > (b2[1] - cH - 14) && r.top > b2[0] + cH + 24;
          pin(up);
          ring.style.display = 'block'; ring.style.left = (r.left - 6) + 'px'; ring.style.top = (r.top - 6) + 'px'; ring.style.width = (r.width + 12) + 'px';
          ring.style.height = (up ? (r.height + 12) : Math.min(r.height + 12, Math.max(40, (b2[1] - cH - 24) - (r.top - 6)))) + 'px'; }, 280);
      } else { ring.style.display = 'none'; shade.style.display = 'block'; }
    }
    function wire(){
      var n = card.querySelector('#djTourN'), b = card.querySelector('#djTourB'), s = card.querySelector('#djTourS'), q = card.querySelector('#djTourQ');
      if(n) n.onclick = function(){ if(T.introOnly && i >= steps.length - 1){ finish('intro'); return; } i = Math.min(i + 1, steps.length - 1); show(); };
      if(b) b.onclick = function(){ i = Math.max(i - 1, 0); show(); };
      if(s) s.onclick = function(){ if(T.introOnly){ finish('intro'); return; } jump('choose'); };
      if(q) q.onclick = function(){ var quiet = true; try{ quiet = localStorage.getItem('dj_tour_quiet') !== '0'; localStorage.setItem('dj_tour_quiet', quiet ? '0' : '1'); if(quiet) localStorage.setItem('dj_voice', 'on'); }catch(e){} if(!quiet) tourHush(); show(); };   /* v59: turning it on opens the house voice gate too — Jerry tapped 'voice on' and heard nothing */
    }
    function finish(how){
      tourHush(); try{ localStorage.setItem(TOUR_DONE(T.slug), how + ' ' + djYMD()); localStorage.removeItem('dj_tour_lvl_' + T.slug); }catch(e){}
      wrap.remove(); clearInterval(startWatch);
      tourRun(how === 'fresh' ? T.fresh : T.keep);
      if(DJ_SIMPLE && how === 'keep' && demoRan && T.fresh){ try{ localStorage.setItem('dj_examples_' + T.slug, '1'); }catch(e){} try{ examplesNote(); }catch(e){} }
    }
    function show(){
      var st = steps[i]; tourHush();
      card.style.cursor = (st.kind === 'slide' || st.kind === 'point') ? 'pointer' : '';
      if(st.kind === 'slide'){
        place(null);
        card.innerHTML = dots() + '<div style="font-size:54px;line-height:1;margin:4px 0 8px">' + (st.em || '') + '</div><div style="font-weight:900;font-size:24px;line-height:1.2;margin-bottom:8px">' + st.h + '</div><p style="margin:0;color:' + SOFT + ';font-size:17px">' + st.p + '</p>' + nav(T.introOnly ? (st.last ? 'Have a look ›' : 'Next ›') : (st.first ? '▶ Start the tour' : 'Next ›'));
        wire(); if(!st.first || i > 0 || st.started) tourSpeak(st.h + '. ' + st.p);
        if(st.first){ var n0 = card.querySelector('#djTourN'); n0.onclick = function(){ st.started = true; i = 1; show(); }; tourSpeak(st.h + '. ' + st.p); }
        return;
      }
      card.style.transform = 'translateX(-50%)';
      if(st.kind === 'ask'){
        place(null);
        card.innerHTML = dots() + '<div style="font-weight:900;font-size:22px;margin-bottom:6px">' + st.h + '</div><p style="margin:0 0 12px;color:' + SOFT + '">' + st.p + '</p><button type="button" id="djTourY" style="' + BIG + 'width:100%;background:' + BR + ';border:0;color:#fff;margin-bottom:8px">' + st.yes + '</button><button type="button" id="djTourNo" style="' + BIG + 'width:100%;background:rgba(255,255,255,.06);border:var(--gl1,1px solid rgba(242,178,91,.85));color:' + INK + '">' + st.no + '</button>';
        card.querySelector('#djTourY').onclick = function(){ i++; show(); };
        card.querySelector('#djTourNo').onclick = function(){ jump(st.onNo); };
        tourSpeak(st.h + '. ' + st.p); return;
      }
      if(st.kind === 'point'){
        if(st.go && st.part === 'See it work') demoRan = true;
        tourRun(st.go);
        setTimeout(function(){ place(st.target); }, 350);
        card.innerHTML = dots() + '<p style="margin:0;font-size:18px;font-weight:700">' + st.say + '</p>' + nav(i + 1 < steps.length && steps[i+1].kind === 'point' ? 'Next ›' : 'Done with this part ›');
        wire(); tourSpeak(st.say); return;
      }
      if(st.kind === 'video'){
        place(null); shade.style.display = 'block'; card.style.top = '10px'; card.style.bottom = '10px'; card.style.transform = 'translateX(-50%)';
        card.innerHTML = dots() + '<p style="margin:0 0 8px;font-weight:700">' + st.say + '</p><iframe src="' + st.url + (st.url.indexOf('?') > 0 ? '&' : '?') + (/\/shop\/watch\.html/.test(st.url) ? 'embed=1&' : '') + 'v=' + Date.now() + '" title="' + esc(T.name) + ' video" allow="autoplay" style="width:100%;height:calc(100% - 175px);min-height:300px;border:0;border-radius:14px;background:#000"></iframe>' + nav('Next ›');
        wire(); tourHush(); return;
      }
      if(st.kind === 'choose' && (T.choose === false || DJ_SIMPLE)){
        place(null);
        card.innerHTML = dots() + '<div style="font-size:48px;line-height:1;margin-bottom:6px">🎉</div><div style="font-weight:900;font-size:22px;margin-bottom:6px">You’re ready</div><p style="margin:0 0 12px;color:' + SOFT + '">' + esc(T.readyNote || 'Now let’s set it up for you. The tour is always under the ? button.') + '</p><button type="button" id="djTourGo" style="' + BIG + 'width:100%;background:' + BR + ';border:0;color:#fff">Let’s go ›</button>';
        card.querySelector('#djTourGo').onclick = function(){ finish('keep'); };
        tourSpeak('You are ready.'); return;
      }
      if(st.kind === 'choose'){
        place(null);
        card.innerHTML = dots() + '<div style="font-weight:900;font-size:22px;margin-bottom:6px">How do you want to start?</div><p style="margin:0 0 12px;color:' + SOFT + '">You can change your mind later. The tour is always under the <b>?</b> button.</p>'
          + '<button type="button" id="djTourKeep" style="' + BIG + 'width:100%;text-align:left;background:rgba(255,255,255,.06);border:var(--gl1,1px solid rgba(242,178,91,.85));color:' + INK + ';margin-bottom:8px">🧪 Keep the examples to play with<br><span style="font-weight:500;font-size:14px;color:' + SOFT + '">' + esc(T.keepNote || 'Try everything on pretend information. Clear it when you are ready.') + '</span></button>'
          + '<button type="button" id="djTourFresh" style="' + BIG + 'width:100%;text-align:left;background:' + BR + ';border:0;color:#fff">✨ Start fresh with my own<br><span style="font-weight:500;font-size:14px;opacity:.9">' + esc(T.freshNote || 'An empty app, ready for your real information.') + '</span></button>';
        /* 30 Nov: this button kept background:#fff from before the card went dark in #882, while
           INK became #EAF2F8 with the rest of the card -- white on white, unreadable, in every
           app that offers examples. Found by the new screen walker reading real pixels, and
           confirmed on a screenshot of Compass. It is the secondary button of the pair, so it now
           matches the other secondary buttons in this card: the faint fill and the 1px gold. */
        card.querySelector('#djTourKeep').onclick = function(){ finish('keep'); };
        card.querySelector('#djTourFresh').onclick = function(){ if(!examplesThere() || confirm(force ? 'Start fresh? What is in this app now will be cleared.' : 'Start fresh? The examples will be cleared.')) finish('fresh'); };
        tourSpeak('How do you want to start? Keep the examples to play with, or start fresh with your own.'); return;
      }
    }
    /* v64 (11 Oct, a Kenya tester on Android inside Feedback Studio tapped a slide's words ~10 times expecting it to move on):
       a tap anywhere on the words of a slide or a "watch this" step does what Next does. Buttons, links and boxes inside
       the card keep their own job; a question step (two choices) and the last step never advance on a stray tap. */
    var lastTap = 0;
    card.addEventListener('click', function(e){ try{
      var st = steps[i]; if(!st || (st.kind !== 'slide' && st.kind !== 'point')) return;
      var t = e.target; if(t && t.closest && t.closest('button,a,input,select,textarea,label,iframe,video,summary,[role="button"],[onclick],[contenteditable="true"]')) return;
      try{ var sel = window.getSelection && String(getSelection()); if(sel && sel.length > 2) return; }catch(x){}
      if(Date.now() - lastTap < 450) return; lastTap = Date.now();
      var n = card.querySelector('#djTourN'); if(n) n.click();
    }catch(err){} });
    build(); show();
    window.addEventListener('resize', function(){ var st = steps[i]; if(st && st.kind === 'point') place(st.target); });
  }
  window.djTour = { start:function(){ startTour(true); } };
  function tourLater(){
    if(DJ_SIMPLE){ var ask = false; try{ ask = /[?&]intro=1(&|$)/.test(location.search); }catch(e){} if(!ask) return; }   /* v90: never by itself */
    setTimeout(function(){ try{ startTour(false); }catch(e){} }, 900); }


  /* ── 16 · The start menu (v58 · 4 Oct 2026) ──────────────────────────────────
     Jerry: "All the apps start in the middle of something. If you don't remember where you are,
     start on a screen that gives you options: do my schedule, a journal entry, create a menu."
     An app opts in with window.DJ_MENU = { slug, name, em, items:[{id, em, t, sub, go}] } (menu.py).
     Shows on the first open of a day, or after 4 hours away — never on the very first visit (the
     welcome tour has that), never on top of the tour, never inside the Daraja door (it has its own).
     ?dj_go=<id> runs one item straight away (the cross-app links use it). */
  var MENU_APPS = [
    ['nownext', '🎯', 'Plan my day', 'One Thing', 'https://jerrywins1.github.io/daraja-apps/Apps%20(installable%20site)/nownext/'],
    ['storykeeper', '📖', 'Today’s journal page', 'In My Own Words', 'https://jerrywins1.github.io/daraja-apps/story-keeper/?dj_go=today'],
    ['ourtable', '🍽️', 'Plan a meal', 'Our Table', 'https://jerrywins1.github.io/daraja-apps/ourtable/?dj_go=plan'],
    ['ahead', '🧭', 'What’s coming due', 'Ahead of It', 'https://jerrywins1.github.io/daraja-apps/Apps%20(installable%20site)/ahead/?dj_go=due'],
    ['whoscoming', '🙋', 'Ask the family something', 'Who’s Coming', 'https://jerrywins1.github.io/daraja-apps/whoscoming/?dj_go=ask'],
    ['everyday', '🌞', 'My everyday habits', 'Every Day', 'https://jerrywins1.github.io/daraja-apps/everyday/']
  ];
  function menuRun(code){ if(!code) return; try{ (new Function(code))(); }catch(e){} }
  function openMenu(force){
    var M = window.DJ_MENU; if(!M || !document.body || document.getElementById('djMenu')) return;
    if(document.getElementById('djTour')) return;
    if(!force && (setupDue() || document.getElementById('djSetup'))) return;   /* 26 Nov: the one-time setup offer has this open; the menu comes next time */
    try{ localStorage.setItem('dj_menu_seen_' + M.slug, String(Date.now())); }catch(e){}
    var h = new Date().getHours(), greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    var nm = djName();
    var w = document.createElement('div'); w.id = 'djMenu'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', M.name + ' — start');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147482950;background:#F7F4EC;color:#1F2622;overflow:auto;font:17px/1.45 -apple-system,system-ui,sans-serif';
    var BTN = 'display:flex;align-items:center;gap:14px;width:100%;text-align:left;font:inherit;min-height:70px;padding:12px 16px;margin:0 0 10px;border-radius:18px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.05)';
    var others = MENU_APPS.filter(function(a){ return a[0] !== M.slug; });
    w.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:calc(22px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom))">'
      + '<div style="font-size:44px;line-height:1">' + (M.em || '🌉') + '</div>'
      + '<div style="font-size:14px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#B5832A;margin-top:8px">' + esc(M.name) + '</div>'
      + '<h1 style="font-size:28px;line-height:1.2;margin:4px 0 4px">' + greet + (nm ? ', ' + esc(nm) : '') + '.</h1>'
      + '<p style="margin:0 0 16px;color:#55605B">What would you like to do?</p>'
      + '<div id="djMenuItems"></div>'
      + '<button type="button" id="djMenuBack" style="' + BTN + ';min-height:54px;background:transparent;box-shadow:none;border-style:dashed"><span style="font-size:24px;width:34px;text-align:center">↩</span><span><b>Pick up where I left off</b></span></button>'
      + (window.DJ_TOUR ? '<button type="button" id="djMenuTour" style="font:inherit;font-size:15px;background:none;border:0;color:#23504F;text-decoration:underline;min-height:40px;cursor:pointer;padding:0">🎬 Show me around this app</button>' : '')
      + '<div style="margin-top:18px;font-size:13px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#55605B">Other things today</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">' + others.map(function(a){ return '<a href="' + a[4] + '" style="display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 12px;border-radius:999px;border:1.5px solid #E2DCCF;background:#fff;color:#1F2622;text-decoration:none;font-weight:700;font-size:15px">' + a[1] + ' ' + esc(a[2]) + '</a>'; }).join('') + '</div>'
      + '</div>';
    var box = w.querySelector('#djMenuItems');
    (M.items || []).filter(function(it){ if(!it.show) return true; try{ return !!(new Function('return (' + it.show + ')'))(); }catch(e){ return false; } }).forEach(function(it){
      var b = document.createElement('button'); b.type = 'button'; b.style.cssText = BTN;
      b.innerHTML = '<span style="font-size:30px;width:40px;text-align:center">' + (it.em || '•') + '</span><span style="flex:1"><b style="font-size:19px">' + esc(it.t) + '</b>' + (it.sub ? '<br><span style="color:#55605B;font-size:15px">' + esc(it.sub) + '</span>' : '') + '</span><span style="font-size:22px;color:#B5832A">›</span>';
      b.onclick = function(){ w.remove(); var wu = String(it.go || '').match(/https?:\/\/[^'"\s]*\/shop\/watch\.html[^'"\s]*/); if(wu && smWatchHere(wu[0])) return; setTimeout(function(){ menuRun(it.go); }, 60); };   /* 14c: Watch how it works plays inside the app */
      box.appendChild(b);
    });
    w.querySelector('#djMenuBack').onclick = function(){ w.remove(); };
    var tb = w.querySelector('#djMenuTour'); if(tb) tb.onclick = function(){ w.remove(); try{ djTour.start(); }catch(e){} };
    document.body.appendChild(w);
    try{ w.querySelector('button').focus(); }catch(e){}
  }
  window.djMenu = { open:function(){ openMenu(true); } };
  function menuLater(tries){
    tries = tries || 0;
    setTimeout(function(){
      var M = window.DJ_MENU; if(!M) return;
      var go = ''; try{ go = new URLSearchParams(location.search).get('dj_go') || ''; }catch(e){}
      if(go){ var it = (M.items || []).filter(function(x){ return x.id === go; })[0]; try{ history.replaceState(null, '', location.href.replace(/([?&])dj_go=[^&#]*&?/, '$1').replace(/[?&](#|$)/, '$1')); }catch(e){}
        try{ localStorage.setItem('dj_menu_seen_' + M.slug, String(Date.now())); }catch(e){}
        if(it) setTimeout(function(){ menuRun(it.go); }, 400); return; }
      if(DJ_SIMPLE) return;   /* v90: the start menu never opens by itself */
      try{ if(window.top !== window.self && /\/home\//.test(parent.location.pathname)) return; }catch(e){}
      if(document.getElementById('djTour') || guestVisit()) return;
      if(djHold()){ if(tries < 8) menuLater(tries + 1); return; }   /* 22 Nov: the install screen is up */
      /* v64 (10 Oct, Business Manager): the menu opened on top of the setup interview when the tour was done but setup
         was not. An app says when its menu makes sense with DJ_MENU.when (a test, e.g. "setup finished"); and the menu
         never opens over a welcome card or anything full-screen of the app's own. Not recorded as seen, so it comes next time. */
      if(M.when){ var ok = false; try{ ok = typeof M.when === 'function' ? !!M.when() : !!(new Function('return (' + M.when + ')'))(); }catch(e){ ok = false; } if(!ok) return; }
      try{ if(cardOpen()){ if(tries < 6) menuLater(tries + 1); return; } }catch(e){}   /* a splash still fading: look again for a few seconds */
      if(window.DJ_TOUR){ var td = null; try{ td = localStorage.getItem('dj_tour_' + window.DJ_TOUR.slug); }catch(e){} if(!td) return; }
      var last = 0; try{ last = +localStorage.getItem('dj_menu_seen_' + M.slug) || 0; }catch(e){}
      if(!last){ try{ localStorage.setItem('dj_menu_seen_' + M.slug, String(Date.now())); }catch(e){} if(!window.DJ_TOUR) return; }
      var now = Date.now(), newDay = new Date(last).toDateString() !== new Date(now).toDateString();
      if(!last || newDay || now - last > 4 * 3600e3) openMenu(false);
      else try{ localStorage.setItem('dj_menu_seen_' + M.slug, String(now)); }catch(e){}
    }, tries ? 1000 : 1300);
  }


  /* ── 17 · One colour per app ──────────────────────────────────────────────
     Jerry, 29 Nov, on a mock-up he approved ("Yes, like this."):
     "different color schemes, so they know if they're on a lavender one, it's ahead of it.
      If they're on a green one, they're on a money one ... It should be subtle, light, and
      not in your face so it doesn't cloud all the other buttons."
     Mock-up: docs/mockups/app-colours-2026-11-29.png (#843).

     A 20px strip across the very top in the app's colour, its name centred in small capitals,
     and a faint wash of the same colour fading out over 170px below it.

     THE TABLE IS BY HAND, NOT A HASH OF THE SLUG. Jerry asked for the money apps to stay in
     the greens and the church apps in one family, and for neighbours to be distinct -- all
     judgements a hash cannot make, and a hash can also land on an alarming colour for a calm
     app. An app that is not in this table gets NO strip, which is why the store, the front
     door and the other house pages stay plain: they are not apps. */
  /* KEYED BY slugOf(), NOT BY FOLDER NAME. slugOf() strips every non-letter and then applies
     its own aliases, so "ahead-of-it" is aheadofit, "np-receipts" is receipts, "church-serve"
     is serve and "f1" is pitwall. My first table used the folder names and only the apps
     without a hyphen in them got a strip at all -- caught by measuring on a page, not by
     reading the code. */
  var APP_TINT = {
    /* the four Jerry saw and approved */
    'aheadofit':'#B6A3EC', 'familydash':'#74C79B', 'ourtable':'#F2A672', 'safety':'#E9A3B6',
    /* money and work: the greens, so "a green one" means a money one */
    'breakeven':'#8FD3A8', 'businessmanager':'#6FBF9A', 'businessmanagerke':'#7FC9A4',
    'duka':'#86CBA0', 'quickquote':'#93D2AC', 'receipts':'#9BD6B4', 'nextstep':'#78C59E',
    'flipkit':'#A2DABB', 'jarbyjar':'#8ACBA6',
    /* church: one family, the soft blues */
    'churchkey':'#9FC4E8', 'serve':'#AACDEE', 'drive':'#B4D4F1', 'gameday':'#93BCE4',
    'clubhouse':'#A4C8EB', 'churchhq':'#8CB6E0', 'churchdemo':'#BCDAF4',
    /* home and the day: the warm ones */
    'everyday':'#F3B98A', 'tripstab':'#EEC08A', 'thekey':'#E9B27C', 'circle':'#F0C49B',
    'keepsake':'#E7BE96', 'storykeeper':'#EFCBA6', 'whoscoming':'#F2C09A', 'rafiki':'#F0B9A0',
    /* planning and learning: the lavenders, with Ahead of It */
    'compass':'#C0B0F0', 'nownext':'#AC98E8', 'academy':'#C7B8F3', 'drumbeat':'#B9A8EE',
    'advent':'#C9A9D8',
    /* the rest, each kept clear of its neighbours */
    'pitwall':'#9FB8D4', 'ff':'#A8C3D9', 'feedback':'#BFC9D6', 'porchlight':'#A9C6C0',
    'builtonfaith':'#CBB89A', 'zuri':'#A7D0CC', 'occ':'#B3C4D8'
  };
  function appTint(){ try{ return APP_TINT[slugOf()] || null; }catch(e){ return null; } }
  /* 44, not 20: see the way-back note below. One number, so the bar, the wash's top and the
     room made for it on html can never drift apart -- they did once, and the app's name ended
     up under the clock. */
  var BAR_H = 44;
  var DJ_TINT_DEFAULT = '#C9D6DF';   /* an app with no colour of its own still gets a way back */
  /* 30 Nov, from the My Circle chat through the Store Manager; ported to v90 on 1 Dec, where
     it finally reaches somebody. The original (#992) changed only v89 and v89-familydash --
     written before v90 went out -- so it would have fixed the band on no app anyone uses.
     The strip paints each app's own tint as a solid fill with dark ink. In the LIGHT look that
     is the mock-up Jerry approved on 29 November. Over the COCKPIT it is a bright pastel bar
     across the top of a dark screen, which is the one thing he said it must not be: "It should
     be subtle, light, and not in your face so it doesn't cloud all the other buttons."
     So the hue stays and the treatment flips. Light: pastel fill, dark ink, exactly as
     approved. Dark: the hue mixed down into the cockpit navy for the fill, and the hue itself
     as the INK -- so a lavender one still reads lavender and a green one green, which is the
     whole point ("if they're on a green one, they're on a money one"), without a light band.
     The root colour follows the fill, because on an iPhone opened from the Home Screen the
     phone paints the area behind the clock from the root, and a pastel block up there is the
     same fault one inch higher. Only when the house set that colour itself; an app that
     paints its own root still keeps it.
     It repaints on a look change. It used to paint once in seniorsPass() and early-return
     ever after, so switching look left the old band behind. */
  function tintMix(a, b, t){
    try{
      var p = function(h){ h = String(h).replace('#', '');
        return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
      var x = p(a), y = p(b), o = '#';
      for(var i = 0; i < 3; i++){ var v = Math.round(x[i] * t + y[i] * (1 - t));
        if(!(v >= 0 && v <= 255)) return b;
        o += ('0' + v.toString(16)).slice(-2); }
      return o;
    }catch(e){ return b; }
  }
  /* 1 Dec, found by measuring rather than reading. #992 decided the band's treatment from
     lookNow() -- the stored preference -- and that preference is shared: the row says so, "for
     every Daraja app". So setting dark on ff and then opening Jar by Jar, whose look does not
     move and which is not even offered the row, gave a navy band across the top of a cream
     app. Measured: body stays rgb(247,244,236) in both looks there while the band went dark.
     That is a worse inconsistency than the one #992 set out to fix.
     Its own words say what the test should be -- "over the COCKPIT it is a bright pastel bar
     across the top of a DARK SCREEN" -- so the band follows the screen, not the preference.
     Reading it needs our own pinned root colour out of the way first, or we measure ourselves;
     that is the same set-aside looksWork() does, and for the same reason. */
  function appIsDark(){
    try{
      var keep = document.documentElement.style.backgroundColor;
      document.documentElement.style.backgroundColor = '';
      var bc = getComputedStyle(document.body).backgroundColor;
      var hc = getComputedStyle(document.documentElement).backgroundColor;
      document.documentElement.style.backgroundColor = keep;
      var pick = function(c){ var m = (c || '').match(/[\d.]+/g);
        if(!m || m.length < 3) return null;
        if(m.length > 3 && +m[3] === 0) return null;   /* transparent: the colour is elsewhere */
        return m; };
      var m = pick(bc) || pick(hc);
      if(!m) return lookNow() !== 'light';
      var f = function(v){ v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return (0.2126 * f(+m[0]) + 0.7152 * f(+m[1]) + 0.0722 * f(+m[2])) < 0.25;
    }catch(e){ try{ return lookNow() !== 'light'; }catch(e2){ return false; } }
  }
  var DJ_TINT_ROOT = false;   /* true only if the house set the root colour itself */
  function tintPaint(){
    try{
      var bar = document.getElementById('djTint'); if(!bar) return;
      var c = appTint() || DJ_TINT_DEFAULT; if(!c) return;
      var dark = appIsDark();
      var fill = dark ? tintMix(c, '#0F2233', 0.16) : c;
      bar.style.backgroundColor = fill;
      bar.style.color = dark ? c : '#1F2622';
      /* 1 Dec: the way back is ON this bar now, so its ink follows the band's or it would be
         dark-on-dark in the cockpit -- a way back nobody can read is a way back nobody uses. */
      var wb = document.getElementById('djWayBack');
      if(wb) wb.style.color = dark ? c : '#1F2622';
      var wash = document.getElementById('djTintWash');
      if(wash) wash.style.background = 'linear-gradient(180deg,' + c + (dark ? '1F' : '2E') + ',' + c + '00)';
      if(DJ_TINT_ROOT) document.documentElement.style.backgroundColor = fill;
    }catch(e){}
  }
  function tintBar(){
    try{
      if(embedded || document.getElementById('djTint') || !document.body) return;
      /* the store IS the way back, and the crisis tool and a kids page carry nothing of ours */
      if(djFrontDoor() || crisisPage() || kidsPage() || storePage()) return;
      var c = appTint() || DJ_TINT_DEFAULT;
      var name = (document.title || '').split(/\s+[—·|]\s+/)[0].trim();
      if(!name) return;
      var bar = document.createElement('div'); bar.id = 'djTint';
      /* under the house's own sheets and the dock, over the app */
      /* 29 Nov, from the My Scores chat, about a regression I caused in #873. Jerry, on his
         iPhone with the app opened from his Home Screen: "The buttons on the top are lost under
         the banner." Opened that way the page runs up under the clock, and apps allowed for it
         with their own body padding-top. My strip's rule used !important and threw that
         allowance away, so the top of the page sat under the status bar in EVERY app that had
         made room for it. The strip itself was up there too, which is why neither of Jerry's
         pictures shows it.
         So the strip now OWNS that space: it is as tall as the status bar plus its own 20px,
         its words sit below the clock, and the page is pushed down by the whole of it. On a
         phone with no notch env() is 0 and everything is exactly as before. */
      bar.style.cssText = 'position:fixed;top:0;left:0;right:0;height:calc(' + BAR_H + 'px + env(safe-area-inset-top,0px));'
        + 'z-index:2147479000;'
        + 'background:' + c + ';color:#1F2622;font:700 11px/' + BAR_H + 'px -apple-system,system-ui,sans-serif;'
        + 'letter-spacing:.08em;text-transform:uppercase;text-align:center;pointer-events:none;'
        + 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box;'
        /* the shorthand FIRST, then the top. 29 Nov: it was the other way round, so
           padding:0 10px quietly reset the status-bar allowance to 0 and the app's name
           sat in the first 20px -- under the clock. Jerry's screenshot showed the strip's
           blue band with nothing in it, and the My Scores chat read the cause straight out
           of this string. A shorthand after a longhand is one of the oldest ways to lose a
           value in CSS and it is invisible in a browser with no notch, where both are 0. */
        + 'padding:0 10px;padding-top:env(safe-area-inset-top,0px)';
      bar.textContent = name;
      /* 17 Dec 2026: long names (Christmas Countdown) were cut off at 360 wide; tighter spacing for them */
      if(String(name).length > 16){ bar.style.letterSpacing = '.01em'; bar.style.fontSize = '9.5px'; }
      /* the wash: it never takes a tap, so every button works exactly as before */
      var wash = document.createElement('div'); wash.id = 'djTintWash';
      wash.style.cssText = 'position:fixed;top:calc(' + BAR_H + 'px + env(safe-area-inset-top,0px));left:0;right:0;height:170px;z-index:2147478999;'
        + 'pointer-events:none;background:linear-gradient(180deg,' + c + '2E,' + c + '00)';
      /* 1 Dec: THE WAY BACK LIVES ON THIS BAR. Jerry picked "a bar across the top" out of three
         mock-ups, over the floating bridge button and a button at the bottom left (that last
         one sat on Our Table's own Recipes tab). This strip was already across the top and
         already paid for its own space, so a second bar would have taken height twice over.
         It grew from 20px to 44px for one reason: 20px cannot be tapped. 44 is the house's own
         floor for anything a finger has to find, and it is the floor the reach group holds
         every other house control to.
         The STRIP still takes no taps -- "not in your face so it doesn't cloud all the other
         buttons" -- and neither does the wash. Only this one link does. */
      var back = document.createElement('a');
      back.id = 'djWayBack';
      back.href = 'https://jerrywins1.github.io/daraja-apps/home/';
      back.setAttribute('aria-label', 'Home: My apps');
      back.innerHTML = '<span aria-hidden="true" style="font-size:15px">\u{1F309}</span>'
        + '<span style="font:700 12px/1 -apple-system,system-ui,sans-serif;letter-spacing:.02em;text-transform:none">Home</span>';
      back.style.cssText = 'position:fixed;left:0;top:env(safe-area-inset-top,0px);'
        + 'height:' + BAR_H + 'px;min-height:' + BAR_H + 'px;display:flex;align-items:center;gap:6px;'
        + 'padding:0 12px;z-index:2147479001;pointer-events:auto;cursor:pointer;'
        + 'color:#1F2622;text-decoration:none;box-sizing:border-box;-webkit-tap-highlight-color:rgba(0,0,0,.08)';
      document.body.appendChild(wash); document.body.appendChild(bar); document.body.appendChild(back);

      /* 2 Dec, found by the store chat's helper at 320px and reproduced here before changing
         anything: "You're testing for Daraja Studio" ran 24px UNDER the way-back link, and
         "Grace Harbor Church App" by 7px. The strip centres its name on the whole screen while
         the link sits on top of the left end of it, so any name long enough to reach back there
         is printed under it. It only shows on a small phone with a long name, which is why a
         390px screen looks fine.
         Both ends get the link's own width as padding. The name stays centred on the SCREEN --
         symmetric padding does not move the centre -- and simply has less room before the
         strip's existing ellipsis takes over, which is the right way for a name to lose. The
         width is measured rather than assumed, so it still holds if the words or the text size
         change. Re-applied whenever the bar comes back from stepping aside. */
      var fitName = function(){
        try{ var bw = Math.ceil(back.getBoundingClientRect().width);
             if(bw > 0){ bar.style.paddingLeft = bw + 'px'; bar.style.paddingRight = bw + 'px'; } }catch(e){}
      };
      fitName();

      /* IT STEPS ASIDE FOR THE APP'S OWN WELCOME, and this is not optional. Measured on a real
         screenshot: at 44px the bar sliced the top off Ahead of It's "What am I doing here?"
         card, and Who's Coming, Duka and Rafiki all raise a full-screen card of their own at
         top:0 too. A box over the opening screen is the thing docs/app-design.md section 4
         forbids, and it is what Jerry reported in November as "the buttons on the top are lost
         under the banner". At 20px it did not reach far enough to matter; at 44px it does.
         cardOpen() is the house's own test for "the app has a full screen of its own up", the
         same one the setup card and the notice strip use, so the three pieces hide together
         and the room on html goes back while they are away. A way back under their welcome is
         no use anyway: their card is what the person is reading. */
      var barPad = null;
      var step = function(){
        try{
          var o = false; try{ o = appCardUp(); }catch(e){}
          var st2 = document.getElementById('djTintCSS');
          if(o){
            bar.style.display = 'none'; wash.style.display = 'none'; back.style.display = 'none';
            if(st2 && barPad === null){ barPad = st2.textContent; st2.textContent = ''; }
          }else{
            bar.style.display = ''; wash.style.display = ''; back.style.display = ''; fitName();
            if(st2 && barPad !== null){ st2.textContent = barPad; barPad = null; }
          }
          try{ dockSeat(); }catch(e){}   /* v90.1: the ? rides on this bar, and leaves it when the bar steps aside */
        }catch(e){}
      };
      step();
      setInterval(step, 600);
      /* 29 Nov, read off Jerry's screenshot by the My Scores chat: on an iPhone opened from the
         Home Screen the phone paints the area behind the clock from the page's ROOT background
         colour, over whatever a fixed element draws there. So a fixed strip can never colour it;
         html has to. Only set when the app has not set one itself -- an app that paints its own
         root keeps it, and this is measured rather than assumed, because replacing an app's root
         colour could tint the whole page if its body is transparent. */
      try{
        var rootBg = getComputedStyle(document.documentElement).backgroundColor;
        if(!rootBg || rootBg === 'transparent' || /rgba\(0,\s*0,\s*0,\s*0\)/.test(rootBg)){
          document.documentElement.style.backgroundColor = c;
          DJ_TINT_ROOT = true;
        }
      }catch(e){}
      /* painted AFTER the root block, not before it: DJ_TINT_ROOT is decided there,
         and painting first left the root the raw pastel -- a bright block behind the
         iPhone clock, which is the same fault the band itself had, one inch higher. */
      tintPaint();
      /* push the page down by the strip's own height, once */
      var st = document.getElementById('djTintCSS');
      if(!st){ st = document.createElement('style'); st.id = 'djTintCSS';
        /* ON html, NOT body. Two reasons, both from the My Scores chat: the body carries the
           text-size zoom, so room made there is stretched with it -- 47 points for the status
           bar becomes about 61 at the largest size -- and a rule on body with !important
           threw away the allowance apps had made for themselves, which is what hid the top of
           every app in the first place. On html it does neither. */
        st.textContent = 'html{padding-top:calc(' + BAR_H + 'px + env(safe-area-inset-top,0px))}';
        document.head.appendChild(st); }
    }catch(e){}
  }


  /* ── 18 · Two looks, and only two ─────────────────────────────────────────
     Jerry, 29 Nov, after seeing One Thing's four looks: "different people are gonna like
     different things so I think we should pick two versions of lighter in the darker. Can you
     have it part of the set up asking which version they like, and let them choose ... this a
     lot to maintain ... let's decide on the two top UI versions and then have it in the set up
     be toggle."

     So: two looks, the same layout, the same gold line rule, only the colours swapped.
     DARK is the cockpit from docs/app-design.md section 1 -- SLATE, never black, which Jerry
     settled separately on the same day. LIGHT is the same cockpit in cream with white boxes.

     ONE SETTING FOR ALL THE APPS, like dj_voice: choose it once and every Daraja app follows.
     Until the person chooses, it follows the phone's own light/dark mode, so nobody has to
     answer a question before they have seen anything. */
  var LOOK_KEY = 'dj_look';
  function lookPicked(){ try{ var v = localStorage.getItem(LOOK_KEY); return (v === 'light' || v === 'dark') ? v : null; }catch(e){ return null; } }
  function lookNow(){
    var p = lookPicked(); if(p) return p;
    try{ return (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark'; }catch(e){ return 'dark'; }
  }
  function lookCSS(){
    if(document.getElementById('djLookCSS') || !document.head) return;
    var st = document.createElement('style'); st.id = 'djLookCSS';
    /* The gold is the same in both looks on purpose: the line rule means the same thing
       whichever look you are in, and three weights of gold is the whole of it. */
    st.textContent =
      'body.dj-dark,html.dj-dark{--dj-bg:linear-gradient(180deg,#5B6B7A,#3E4C5A);--dj-bg-flat:#4A5866;'
      + '--dj-box:#0F2233;--dj-ink:#EAF2F8;--dj-soft:#A9BDCC;--dj-label:#7FD3FF;'
      + '--dj-track:rgba(255,255,255,.18);--dj-btn:#1F6BA8;--dj-btn-ink:#fff}'
      + 'body.dj-light,html.dj-light{--dj-bg:linear-gradient(180deg,#F7F4EC,#EFEADE);--dj-bg-flat:#F7F4EC;'
      + '--dj-box:#FFFFFF;--dj-ink:#1F2622;--dj-soft:#55605B;--dj-label:#1F6391;'
      + '--dj-track:rgba(31,38,34,.14);--dj-btn:#1F6BA8;--dj-btn-ink:#fff}'
      /* 29 Nov. Jerry opened the ?intro=1 link and sent two pictures: "The first one came up
         and then went to the next one. So something's goofy here." The first was a full-screen
         CREAM page -- #dsSplash, the app's own loading splash, which 17 apps carry with the same
         markup -- and then the dark intro card landed on top of it. That is the white screen that
         flashes and then jumps, which section 4 forbids, and it is what he has been calling
         "3 or 4 screens before that are just blank, just white".
         It is not removed: it is the app's own splash and it does a job while the page loads.
         It just stops being a different colour from whatever comes next, so there is nothing to
         flash. The inline background is beaten with !important because it is written on the
         element itself. Fixed here rather than in 17 apps' index.html, which belong to their
         own chats. */
      /* CORRECTED 29 Nov, same day, by the front door checking before sending Jerry the link.
         My first go tied the splash to the PHONE's light/dark preference, and my own check
         asserted cream-in-light as correct -- which was my assumption written down as a
         test, not a measurement. With the phone in light mode the splash went cream and
         then the app drew DARK, because no app has adopted the light look yet. Same flash,
         the other way round, and Jerry's Mac is almost certainly in light mode, which is
         why he saw it and I did not.
         THE SPLASH MUST MATCH WHAT THE APP WILL DRAW, NOT WHAT THE PHONE PREFERS. So it is
         the slate until an app says it really draws in both looks, with window.DJ_LOOKS =
         true. Then, and only then, it follows the chosen look. */
      + '#dsSplash{background:linear-gradient(180deg,#5B6B7A,#3E4C5A)!important;color:#EAF2F8!important}'
      + 'body.dj-looks.dj-dark #dsSplash{background:linear-gradient(180deg,#5B6B7A,#3E4C5A)!important;color:#EAF2F8!important}'
      + 'body.dj-looks.dj-light #dsSplash{background:#F7F4EC!important;color:#1F2622!important}'
      /* and the install button must not float over the splash while it is up */
      /* 30 Nov. The walk-check found the small grey notes in the house's own sheets unreadable
         on Family Money -- "asks twice before anything is erased", "now: not chosen yet", "a
         fresh test copy in a new tab" -- at 1.94:1, in BOTH looks. The house writes them as
         color:#55605B inline, which is right on its cream paper, so the colour on screen had
         to be coming from somewhere else. It was: Family Money's own stylesheet carries

             .sub, small { color: var(--soft) !important }

         meant for its own pages, and an !important rule is the one thing an inline style
         cannot beat. The house's sheets are the app's children, so they inherited it, and the
         app's --soft is the DARK #A9BDCC while the sheet paper is cream.
         The house defends its own sheets rather than asking every app to scope its CSS: an id
         plus a type beats .sub or small, so this wins however an app writes that rule. The
         colour is a variable because djMoreSheet really does go dark, and sets its own below. */
      + '#djDockSheet small,#djDockSheet .sub,#djAISheet small,#djAISheet .sub,'
      + '#djShowSheet small,#djShowSheet .sub,#djMoreSheet small,#djMoreSheet .sub'
      + '{color:var(--dj-sheet-soft,#55605B)!important}'
      /* 30 Nov, the same family as the sheet rule above, raised by the My Circle chat. The
         standard's section 1 said "Labels and section names: uppercase" and stopped there, so
         SEVEN apps implemented it as a blanket `label { text-transform:uppercase }` -- one of
         them with !important. The house's own checkbox is a sentence inside a <label>, so on
         Duka it renders

             ALSO SEND ME NEWS FROM LOVING INDEED ABOUT THE CHILDREN AND STUDENTS IN KENYA.

         78 characters, shouting, measured on the page rather than guessed. No label the house
         writes ever asks for uppercase, so the house says so for its own, scoped by id to beat
         a bare `label` selector however an app writes it. Section 1 now says uppercase is for a
         label and never for a sentence, which is the root cause; this is the belt. */
      + '#djDockSheet label,#djAISheet label,#djMoreSheet label,#djShowSheet label'
      + '{text-transform:none!important}'
      + 'body.dj-splash #pwaInstall{display:none!important}';
    document.head.insertBefore(st, document.head.firstChild);
  }
  function applyLook(){
    try{
      lookCSS();
      if(!document.body) return;
      /* while the app's own splash is up, mark the body so the install button keeps off it */
      try{
        var sp = document.getElementById('dsSplash');
        var mark = function(){ var e = document.getElementById('dsSplash');
          var up = !!e && getComputedStyle(e).display !== 'none' && +getComputedStyle(e).opacity > 0.02;
          document.body.classList.toggle('dj-splash', up); };
        mark();
        if(sp){ var t = setInterval(function(){ mark(); if(!document.getElementById('dsSplash')) clearInterval(t); }, 400);
                setTimeout(function(){ clearInterval(t); document.body.classList.remove('dj-splash'); }, 12000); }
      }catch(e){}
      var l = lookNow();
      /* 30 Nov, from The Church App chat. The line-rule tokens (--gl1, --gl2, --glAI) are
         declared on :root, so they resolve from the root AND from body. The two-look tokens were
         declared only on body.dj-*, so an app probing getComputedStyle(document.documentElement)
         got the gold and NOTHING ELSE -- which reads exactly like "the tokens were never built".
         That cost another chat two wrong measurements before they found it. Two shapes for the
         same kind of thing is a trap I built, so both now resolve the same way: the class goes on
         html as well as body, and the tokens are declared for both. */
      document.body.classList.remove('dj-light', 'dj-dark');
      document.body.classList.add('dj-' + l);
      document.documentElement.classList.remove('dj-light', 'dj-dark');
      document.documentElement.classList.add('dj-' + l);
      /* an app only joins the light look when it says it really draws in it */
      document.body.classList.toggle('dj-looks', window.DJ_LOOKS === true);
      document.documentElement.style.colorScheme = l;
      /* and the name band follows the look, instead of keeping whichever one it was
         built in. It paints once in seniorsPass() and early-returns ever after. */
      try{ tintPaint(); }catch(e){}
    }catch(e){}
  }
  /* 30 Nov, from the Church App chat via the front door: the house sets the class and the tokens
     in all 55 apps, but an app only CHANGES LOOK if its own CSS reads its surfaces from those
     tokens. So in an unmapped app the "Light or dark" row was a dead control -- Jerry taps it and
     nothing happens, which is worse than not offering it.

     Measured across five apps before choosing how to tell: window.DJ_LOOKS is not the signal
     (church-hq is mapped and does not set it), and neither is "the app's CSS mentions a --dj-
     token" (church-key mentions one and its page still does not change). The only honest test is
     whether the look actually changes the page, so that is what this does: swap the classes, read
     the page and root backgrounds under each, put them back. It is all SYNCHRONOUS, within one
     task, so the browser never paints between the two -- reading a computed style forces a style
     recalculation, not a frame. An app that maps its colours later gets the row with nothing to
     declare, and an app that half-maps does not get it until the page really moves. */
  function looksWork(){
    try{
      /* An app may also just SAY so, and some have to. My Scores really does change look and this
         probe could not see it: it responds in a way a synchronous class swap does not move, so
         measuring alone would have taken the row away from the app Jerry uses most. A declaration
         or a measurement -- either is enough, and only an app with neither loses the row, which is
         exactly the dead-control case this is for. */
      if(window.DJ_LOOKS === true) return true;
      if(!document.body) return false;
      var hc = document.documentElement.className, bc = document.body.className;
      /* 30 Nov. tintPaint() pins an inline background on html so the iPhone paints the area
         behind the clock to match the name band. That colour does not move when this probe
         swaps the class, so it masked the very difference being measured and this check went
         red for three apps whose looks work perfectly. The band is not the look, so it is set
         aside for the measurement and put straight back. Caught by the suite, on my own change. */
      var rootInline = document.documentElement.style.backgroundColor;
      document.documentElement.style.backgroundColor = '';
      var paint = function(){
        var b = getComputedStyle(document.body), h = getComputedStyle(document.documentElement);
        return (b.backgroundImage !== 'none' ? b.backgroundImage : b.backgroundColor)
             + '|' + (h.backgroundImage !== 'none' ? h.backgroundImage : h.backgroundColor);
      };
      var put = function(l){
        document.documentElement.classList.remove('dj-light','dj-dark');
        document.body.classList.remove('dj-light','dj-dark');
        document.documentElement.classList.add('dj-' + l);
        document.body.classList.add('dj-' + l);
      };
      put('dark');  var d = paint();
      put('light'); var l = paint();
      document.documentElement.style.backgroundColor = rootInline;
      document.documentElement.className = hc; document.body.className = bc;
      return d !== l;
    }catch(e){ try{ applyLook(); }catch(e2){} return false; }
  }
  function setLook(l){
    if(l !== 'light' && l !== 'dark') return;
    try{ localStorage.setItem(LOOK_KEY, l); }catch(e){}
    applyLook();
  }
  window.djLook = { get: lookNow, set: setLook, chosen: lookPicked };
  /* follow the phone until the person has chosen for themselves */
  try{ if(window.matchMedia){ var mq = matchMedia('(prefers-color-scheme: light)');
        var onMQ = function(){ if(!lookPicked()) applyLook(); };
        if(mq.addEventListener) mq.addEventListener('change', onMQ); else if(mq.addListener) mq.addListener(onMQ); } }catch(e){}

  /* ── 16 · The message board ──────────────────────────────────────────────
     1 Dec, Jerry, through the Store Manager: "do we have a mechanism to communicate out to
     the app? If someone's got an Advent app and we want to send them a Merry Christmas on
     Christmas Day, can we do that?" There was none. This is it.

     shop/notices.json is a list. The house reads it when an app opens and shows AT MOST ONE
     notice that is in date, meant for this app, and not already dismissed. Posting is then a
     one-file edit; nothing here needs a server, an account or a push certificate.

     What it deliberately does NOT do:
      · nothing is sent from the phone. It is a GET of a static file and nothing else. No id,
        no app name, no count, no "seen" ping. Dismissals live in localStorage and stay there.
      · it never blocks. One small card above the dock, with its own ✕. No overlay, no focus
        trap, nothing behind it is covered or made untappable.
      · it never speaks over something else. If a welcome card, a tour, an install screen or a
        set-up offer is open it waits for the next open rather than stacking on top -- section 4
        of the standard, and the pile-up of 21 November.
      · it is never shown in the crisis tool, on a children's page, to a guest answering a reply
        link, or inside another page. A person in My Safety Plan is not an audience.
      · the text is never read as HTML. title and text go in as textContent, and a link must
        start with https:// or it is dropped. A file in the repo is still a file that could be
        edited badly, and a notice must not be able to run anything.

     A notice with no end date is IGNORED, on purpose: nothing should be able to stick to 55
     apps for ever because somebody forgot. Dates are compared as the person's own YYYY-MM-DD
     through djYMD(), not UTC, so Christmas Day means their Christmas. */
  var NOTICE_URL = 'https://jerrywins1.github.io/daraja-apps/shop/notices.json';
  function noticeSeenKey(id){ return 'dj_notice_' + id; }
  function noticeDismissed(id){ try{ return localStorage.getItem(noticeSeenKey(id)) === '1'; }catch(e){ return false; } }
  function noticeOk(n){
    try{
      if(!n || typeof n !== 'object') return false;
      if(!/^[a-z0-9][a-z0-9-]{0,40}$/.test(String(n.id || ''))) return false;   /* it becomes a storage key */
      var today = window.djYMD();
      if(!/^\d{4}-\d{2}-\d{2}$/.test(String(n.to || ''))) return false;         /* no end date, no notice */
      if(today > String(n.to)) return false;
      if(n.from && today < String(n.from)) return false;
      var apps = n.apps;
      if(Array.isArray(apps) && apps.length && apps.indexOf('*') < 0 && apps.indexOf(slugOf()) < 0) return false;
      if(!String(n.title || '').trim() || !String(n.text || '').trim()) return false;
      if(noticeDismissed(n.id)) return false;
      return true;
    }catch(e){ return false; }
  }
  function noticeCard(n){
    if(document.getElementById('djNotice') || !document.body) return;
    var w = document.createElement('div'); w.id = 'djNotice'; w.setAttribute('role','status');
    /* above the dock, never over it; the dock is z-index 2147481000 */
    w.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom));'
      + 'z-index:2147480900;max-width:620px;margin:0 auto;'
      + 'background:#0F2233;color:#EAF2F8;border:var(--gl2,2px solid #F2B25B);border-radius:18px;'
      + 'padding:12px 12px 12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.35);'
      + 'font:16px/1.45 -apple-system,system-ui,sans-serif;display:flex;gap:10px;align-items:flex-start';
    var body = document.createElement('div'); body.style.cssText = 'flex:1;min-width:0';
    var h = document.createElement('div'); h.style.cssText = 'font-weight:900;font-size:17px;margin-bottom:2px';
    h.textContent = String(n.title);                       /* never innerHTML */
    var p = document.createElement('div'); p.style.cssText = 'color:#A9BDCC;font-size:15px';
    p.textContent = String(n.text);                        /* never innerHTML */
    body.appendChild(h); body.appendChild(p);
    var href = String(n.link || '');
    if(/^https:\/\/[^\s"<>]+$/.test(href)){
      var a = document.createElement('a');
      a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = 'Have a look ›';
      a.style.cssText = 'display:inline-flex;align-items:center;min-height:44px;margin-top:4px;'
        + 'font-weight:800;color:#7FD3FF';
      body.appendChild(a);
    }
    var x = document.createElement('button'); x.type = 'button';
    x.setAttribute('aria-label', 'Close this message');
    x.textContent = '✕';
    x.style.cssText = 'flex:0 0 auto;width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;'
      + 'border:var(--gl1,1px solid rgba(242,178,91,.85));background:rgba(255,255,255,.06);color:#EAF2F8;'
      + 'font:800 16px/1 -apple-system,system-ui,sans-serif;cursor:pointer';
    x.onclick = function(){
      try{ localStorage.setItem(noticeSeenKey(n.id), '1'); }catch(e){}
      noticeHide();
    };
    w.appendChild(body); w.appendChild(x);
    document.body.appendChild(w);
    /* and it MAKES ROOM for itself rather than lying on top of the app. Measured on Jar by
       Jar: the card covered the lower half of "Start my own month". "It never blocks the app"
       has to mean the app's own buttons too, not just that there is no overlay. The page gets
       the card's height as extra bottom padding while it is up, and gets it back when it goes
       -- the same trick the name band uses at the top. */
    try{
      var base = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
      DJ_NOTICE_PAD = document.body.style.paddingBottom;
      document.body.style.paddingBottom = (base + w.getBoundingClientRect().height + 16) + 'px';
    }catch(e){}
  }
  var DJ_NOTICE_PAD = null;
  function noticeHide(){
    try{
      var w = document.getElementById('djNotice');
      if(w && w.parentNode) w.parentNode.removeChild(w);
      if(DJ_NOTICE_PAD !== null){ document.body.style.paddingBottom = DJ_NOTICE_PAD; DJ_NOTICE_PAD = null; }
    }catch(e){}
  }
  function noticeBusy(){
    /* NOT cardOpen(). That one also counts any big fixed element with words in it, because it
       guards the Home Screen CARD, which would cover an app's own welcome screen. Jar by Jar's
       own layout is such an element, so cardOpen() is true there for ever and the notice never
       came -- measured, after the card refused to appear with nothing open.
       This is a small strip at the bottom that covers nothing, so the question is narrower:
       is one of the house's own opening screens, or a guided chat, on screen right now. */
    try{
      var up = function(e){ if(!e) return false;
        var c = getComputedStyle(e), r = e.getBoundingClientRect();
        return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0 && r.height > 40; };
      var ids = ['djRead','djTour','djSetup','djInstall','djMenu','djDockSheet','djAISheet','djMoreSheet','djShowSheet',
                 'djStart','introOv','fsIntro','djGate','hello','welcome','firstRun','djCoachCard'];
      for(var i = 0; i < ids.length; i++) if(up(document.getElementById(ids[i]))) return true;
      return up(document.querySelector('.gdc'));
    }catch(e){ return true; }
  }
  function noticeLater(){
    try{
      if(embedded || crisisPage() || kidsPage() || guestVisit()) return;
      if(/\/(control|testers|testday|inspect|shop|home|welcome|whats-new)\//.test(location.pathname)) return;
      setTimeout(function(){
        try{
          /* Fetch FIRST, wait second. The first version did it the other way round and the
             notice never appeared at all: the set-up offer opens at 2.5 seconds and is still
             up at six, so the one check happened while the screen was busy and that was that.
             Asking the file first costs one GET of a tiny static file and tells us whether
             there is anything worth waiting for. */
          fetch(NOTICE_URL + '?cb=' + Math.floor(Date.now() / 600000))
            .then(function(r){ return r.json(); })
            .then(function(d){
              var list = (d && Array.isArray(d.notices)) ? d.notices : [], mine = null;
              for(var i = 0; i < list.length && !mine; i++) if(noticeOk(list[i])) mine = list[i];
              if(!mine) return;
              /* Then it waits for a clear screen rather than stacking on one -- and it keeps
                 watching after it appears, because the Start menu opens LATER than this does.
                 Measured on Jar by Jar: the card was drawn, the menu opened over it, and its
                 close button could not be tapped at all -- "there is no way to get off of it",
                 which is the exact fault Jerry hit on 29 November with a sheet. A card you can
                 see and cannot dismiss is worse than no card, so if anything opens over it the
                 notice steps aside and comes back when the screen is clear.
                 Bounded: it gives up after five minutes and leaves the person alone. */
              var t = setInterval(function(){
                try{
                  var up = document.getElementById('djNotice');
                  if(noticeDismissed(mine.id)){ clearInterval(t); return; }
                  if(noticeBusy()){ noticeHide(); return; }
                  if(!up) noticeCard(mine);
                }catch(e){ clearInterval(t); }
              }, 1200);
              setTimeout(function(){ clearInterval(t); }, 300000);
            })
            .catch(function(){});     /* offline, or no file yet: say nothing at all */
        }catch(e){}
      }, 6000);
    }catch(e){}
  }

  function seniorsPass(){ try{ applyLook(); }catch(e){} try{ noticeLater(); }catch(e){} try{ tintBar(); }catch(e){} try{ installScreen(); }catch(e){} try{ if(!document.getElementById('djInstall')) setTimeout(function(){ try{ setupOffer(); }catch(e){} }, 2500); }catch(e){} try{ glassCSS(); }catch(e){} printCSS(); applyTextSize(); if(!embedded && !DJ_SIMPLE){ aaButton(); tellButton(); askButton(); moreButton(); } offlineNote(); updatedNote(); djMyAppsNote(); tourLater(); menuLater(); try{ readLater(); }catch(e){} try{ showMeLater(); }catch(e){} try{ purposeLater(); }catch(e){} (function(){
      /* 29 Nov, from the Business Manager chat: this card arrives about 3 seconds in on a second
         visit and STAYS until it is tapped, so it is a box sitting over the opening screen, which
         section 4 does not allow. The other house notes go away by themselves; this one does not,
         so it waits for the person to actually start using the app instead of meeting them at the
         door. If they never touch it, the ? menu still has the row. */
      var done = false;
      var go = function(){ if(done || DJ_SIMPLE) return; done = true; setTimeout(homeScreenGuide, 1200); };   /* v90: no card by itself */
      ['pointerdown','keydown'].forEach(function(ev){
        document.addEventListener(ev, go, { once: true, passive: true, capture: true }); });
    })(); try{ examplesNote(); }catch(e){} setTimeout(function(){ try{ dailyHello(); }catch(e){} try{ weeklyNote(); }catch(e){} try{ openPing(); }catch(e){} }, 1200); }

  /* Inside Feedback Studio the app runs in a window within a page that already has
     its own help button and its own microphone. Running ours too put a second "?"
     on top of the app's Wins tab, and a second microphone on every box. */
  var embedded = false;
  try{ embedded = window.top !== window.self; }catch(e){ embedded = true; }

  /* Inside Feedback Studio the surrounding page already has its own microphone, so
     ours would be a second one on every box. The dock still runs: tidying the app's
     own scattered helpers into one corner button matters more in a small window,
     not less. */
  /* ── THE LINE RULE, as three tokens every app can use (29 Nov 2026) ──────────
   * Jerry: "if it's a separate section it can be thicker, but there should be some
   * pattern … develop a rule and apply it to all." The rule is written down in
   * docs/app-design.md §3; these are the three weights it names, so an app only has to
   * say WHICH boxes take which weight rather than carry its own copy of the colours.
   *
   *   --gl1   1px gold     something inside a box: a tile, a dial, a typing box
   *   --gl2   2px gold     a box standing on its own: a section, the bottom bar's edge
   *   --glAI  a 3px ring   only what the AI does
   *
   * --glAI IS A BOX-SHADOW, NOT A BORDER — a solid 3px ring plus the glow around it, so it
   * goes on box-shadow and does not change the size of what it rings. Using it as a border
   * would silently drop the glow and shift the layout.
   *
   * THESE ARE DEFAULTS, NOT RULES AN APP CANNOT BEAT. The style goes in as the FIRST thing
   * in the head, so any app's own :root wins over it. Family Money already carries its own
   * (v22.3, the reference the doc names) and keeps them. */
  function djGoldCSS(){
    if(document.getElementById('djGoldCSS') || !document.head) return;
    try{
      var st = document.createElement('style'); st.id = 'djGoldCSS';
      st.textContent = ':root{--dj-gold:#F2B25B;'
        + '--gl1:1px solid rgba(242,178,91,.85);'
        + '--gl2:2px solid #F2B25B;'
        + '--glAI:0 0 0 3px #F2B25B, 0 0 22px rgba(242,178,91,.45)}';
      document.head.insertBefore(st, document.head.firstChild);
    }catch(e){}
  }

  function boot(){ try{ djGoldCSS(); }catch(e){} if(!embedded) start(); try{ seniorsPass(); }catch(e){} dockPasses(); claimStartFresh(); auditFixes();
    [800, 2500].forEach(function(ms){ setTimeout(auditFixes, ms); });
    try{ new MutationObserver(function(){ stayLabels(); nameButtons(); clearTimeout(window.__djDockT); window.__djDockT = setTimeout(function(){ try{ dock(); yieldDock(); }catch(e){} }, 300); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
    /* v45: a bar that only SHOWS later (a class flips — Ahead of It's coach bar) moves the dock too */
    try{ new MutationObserver(function(recs){ for(var i=0;i<recs.length;i++){ var t=recs[i].target; if(!t || t.id==='djDock' || (dockEl && dockEl.contains(t)) || t.id==='djSaved' || t.id==='djHello') continue; clearTimeout(window.__djDockT2); window.__djDockT2=setTimeout(function(){ try{ dock(); liftTip(); floatPad(); yieldDock(); }catch(e){} }, 250); return; } }).observe(document.body,{attributes:true,subtree:true,attributeFilter:['class','style','hidden']}); }catch(e){}   /* a helper button made late (Ahead of It’s ? arrives after 1.5 s) still joins the dock */
    window.addEventListener('resize', fabLift); floorsSoon(); try{ tipWatch(); }catch(e){} [900, 2500, 6000].forEach(function(ms){ setTimeout(floatPad, ms); }); window.addEventListener('resize', floatPad);
    try{ new MutationObserver(function(){ clearTimeout(window.__djFloorT); window.__djFloorT=setTimeout(function(){ try{ floors(); }catch(e){} try{ inputFloor(); }catch(e){} try{ buttonInk(); }catch(e){} try{ backupHome(); }catch(e){} }, 250); }).observe(document.body,{childList:true,subtree:true}); }catch(e){} }

  /* ──────────────────────────────────────────────────────────────────────
   * 16 · djGuide — ONE GUIDED CHAT, FOR EVERY APP (28 Nov 2026)
   *
   * Jerry: "How about the AI logic or option in the other apps that need a way to
   * walk the user through the steps needed. Anything that AI can do it should."
   *
   * Family Money built this first and it works: a full-screen chat that walks a
   * person through a multi-step job, one question at a time, with tap answers.
   * It lived inside that one app. This is the engine lifted out so any app can
   * declare its jobs and get the same thing — and so a fix to the chat is a fix
   * everywhere rather than in one app.
   *
   * WHAT THE HOUSE OWNS: the chat shell and its look, the step runner, the
   * transcript, tap-an-answer-to-change-it, the Back / Pause / Done controls,
   * the typed box going to the AI, the list of what was skipped, and the ✨ AI pill.
   *
   * WHAT THE APP OWNS: its jobs and steps, and the four callbacks below. This
   * split is not arbitrary. Family Money's undo knew about categories, accounts,
   * levels and its own question bank — there is no way for a shared engine to
   * guess what undoing an answer means in someone else's app. So the house
   * REMEMBERS which answer can be changed and offers the button; the app is told
   * which one and does the undoing.
   *
   * AN APP DECLARES ITSELF ONCE:
   *
   *   djGuide.define({
   *     jobs:   GVJOBS,                        // required: { key: { t, steps:[...] } }
   *     state:  function(){ return db.gv = db.gv || {}; },   // where the chat keeps its place
   *     save:   function(){ save(); },         // persist that state
   *     render: function(){ render(); },       // redraw the app behind the chat
   *     level:  function(){ return lvl(); },   // optional: steps with a higher lv are skipped
   *     redo:   function(key){ ... },          // optional: undo one answer (see above)
   *     video:  function(k){ ... },            // optional: HTML for a "why I ask" button
   *     badge:  '✨ Family Money',             // the chat's own heading
   *     pill:   function(){ ... },             // optional: a pill beside it, e.g. 🧪 Practice
   *     after:  function(){ ... }              // optional: what to suggest when a job ends
   *   });
   *
   * A STEP is { t, lv?, video?, later?, done?, loop?, say?, ans?, sum? } — the same
   * shape Family Money already uses, so it can move across without rewriting its jobs.
   *   done()  true if the goal is already met: the step is ticked and skipped.
   *   loop()  the next thing to ask about, as { say, card?, html?, after? }, or null
   *           when there is nothing left — which ticks the step and moves on.
   *   say     what the helper says; a string or a function.
   *   ans()   the tap answers, as [[javascript, label, recommended?], ...].
   *   sum()   one line for the ticked list.
   *
   * AN APP WITH ONE SCREEN AND NO MULTI-STEP JOB SHOULD NOT USE THIS. It already
   * has the ✨ Ask box, and a chat in front of a single button is a hurdle, not help.
   * ────────────────────────────────────────────────────────────────────── */
  var GD = null;                  /* what the app declared */
  function gdOn(){ return !!(GD && GD.jobs); }
  function gdS(){ try{ return (GD.state && GD.state()) || {}; }catch(e){ return {}; } }
  function gdSave(){ try{ GD.save && GD.save(); }catch(e){} }
  function gdDraw(){ try{ GD.render && GD.render(); }catch(e){} }
  function gdLvl(){ try{ return (GD.level && GD.level()) || 0; }catch(e){ return 0; } }
  function gdJob(){ return gdOn() && GD.jobs[gdS().job]; }
  function gdVal(v){ try{ return typeof v === 'function' ? v() : v; }catch(e){ return ''; } }

  /* the chat's own look. Kept here so every app's chat is the same chat. */
  /* 28 Nov, from the Family Money chat after Jerry walked their chat screen by screen:
     THE CHAT SITS BELOW THE APP'S OWN SCREENS, not above them. An answer in the chat can open
     one ("Show me them", "See every statement"), and at the top of the stack the chat would
     cover whatever it just opened. Family Money's own chat sits at 1000, under its sheets, and
     that is the number here. An app that stacks differently sets --djg-z. */
  var GD_CSS = '.gdc{position:fixed;inset:0;z-index:var(--djg-z,1000);display:flex;flex-direction:column;background:var(--paper,#FFFDF7);color:var(--ink,#1C2B29)}'
    + '.gdcH{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line,#E3DED1);font-size:17px;flex:0 0 auto}'
    + '.gdcH b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.gdcH button{border:1px solid var(--line,#E3DED1);background:#fff;border-radius:999px;min-height:44px;padding:0 14px;font:inherit;font-size:15px;font-weight:700;cursor:pointer}'
    /* flex:0 1 auto, not 1 1 auto. With 1 1 auto a short conversation is pinned to the top of a
       tall screen and the answers to the very bottom, with nothing in between. Jerry, looking at
       it: "Do you think that big gap should be there?" min-height:0 is what lets it still scroll. */
    + '.gdcB{flex:0 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px}'
    + '.gdcIn{max-width:640px;margin:0 auto;display:grid;gap:10px}'
    + '.gdcA{background:#fff;border:1px solid var(--line,#E3DED1);border-radius:16px 16px 16px 4px;padding:12px 14px;font-size:17px;line-height:1.55;justify-self:start;max-width:92%}'
    /* an app whose accent is a warm colour sets --djg-me to the one it wants on a person's own
       words; Family Money uses its dark blue. Explicit rather than chained to --brand, so no app
       gets a colour it did not choose. */
    + '.gdcM{background:var(--djg-me,var(--accent,#2F6E52));color:#fff;border-radius:16px 16px 4px 16px;padding:10px 14px;font-size:16px;font-weight:700;justify-self:end;max-width:92%}'
    + '.gdcF{flex:0 0 auto;border-top:1px solid var(--line,#E3DED1);background:var(--paper,#FFFDF7);padding:10px 14px calc(10px + env(safe-area-inset-bottom))}'
    + '.gdcF .in{max-width:640px;margin:0 auto}'
    + '.gdcChips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}'
    + '.gdcChips button{border:1.5px solid var(--line,#E3DED1);background:#fff;border-radius:999px;min-height:48px;padding:0 16px;font:inherit;font-size:16px;font-weight:700;cursor:pointer}'
    + '.gdcChips button.rec{background:var(--accent,#2F6E52);color:#fff;border-color:var(--accent,#2F6E52)}'
    + '.gdcChips .gdBack{background:transparent;border-style:dashed}'
    + '.gdcType{display:flex;gap:8px}'
    + '.gdcType input{flex:1;min-width:0;font:inherit;font-size:16px;border:1.5px solid var(--line,#E3DED1);border-radius:14px;padding:12px}'
    + '.gdcType button{border:0;background:var(--accent,#2F6E52);color:#fff;border-radius:14px;min-height:48px;padding:0 18px;font:inherit;font-weight:800;cursor:pointer}'
    /* a card is something inside the chat, so 1px — the first weight of the rule */
    + '.gdCard{background:var(--surface,#fff);border:var(--gl1,1px solid rgba(242,178,91,.85));border-radius:16px;padding:12px 14px}'
    /* the ✨ AI row is a thing the AI does, so it takes the 3px ring (docs/app-design.md §3).
       The pill beside it is the MARK — a dark-blue pill reading ✨ AI — and stays a pill; a
       3px glow around a 12px pill is not what the rule asks for. */
    + '.djGdRow{display:flex;align-items:center;gap:10px;width:100%;border:0;box-shadow:var(--glAI,0 0 0 2px #F2B25B);background:#fff;border-radius:16px;min-height:56px;padding:0 14px;font:inherit;font-size:16px;font-weight:700;text-align:left;cursor:pointer}'
    + '.gdPill{display:inline-block;background:#1B3A5C;color:#fff;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:800;letter-spacing:.04em}';
  function gdCSS(){ if(document.getElementById('djGuideCSS')) return;
    try{ var s = document.createElement('style'); s.id = 'djGuideCSS'; s.textContent = GD_CSS; document.head.appendChild(s); }catch(e){} }

  /* the transcript. `r` on a line from the person is the key their answer can be
     changed by: it is what puts the ✎ on the bubble and what ‹ Back sends to the app. */
  function gdSay(t, redo){ var G = gdS(); G.chat = G.chat || [];
    if(G.cur) G.chat.push({ w:'ai', h:String(G.cur) });
    G.chat.push({ w:'me', t:String(t), r:redo || '' }); G.cur = '';
    if(G.chat.length > 120) G.chat = G.chat.slice(-120); }
  function gdLastR(){ var C = gdS().chat || []; for(var i = C.length - 1; i >= 0; i--){ if(C[i].w === 'me' && C[i].r) return C[i].r; } return ''; }

  /* WHAT WAS SKIPPED, and it is not only whole steps.
   *
   * The first version of this remembered a step marked `later` and nothing else. Family
   * Money sets things aside INSIDE a step too — one yearly bill answered "I don't know
   * yet", one balance left for later, one payment marked "not sure" — and keeps them
   * under Needs you on its main screen with a count until they are done. A list that only
   * knows whole steps loses every one of those, and "later" quietly means never, which is
   * the thing this exists to prevent.
   *
   * So an app can declare a catalogue of things that can be put off:
   *     later: { yearly:{ t:'Bills a few times a year', go:'setup', n:function(){ ... } } }
   * where n() counts how many are still waiting and go is the job to reopen. Anything in
   * the catalogue drops off the list by itself the moment n() reaches zero, however it
   * got done. A step's own `later:` key still works and needs no catalogue entry.
   */
  function gdLater(k){ if(!k) return; var G = gdS(); G.later = G.later || {}; G.later[k] = 1; gdSave(); }
  function gdClearLater(k){ var G = gdS(); if(G.later) delete G.later[k]; gdSave(); }
  function gdLeft(){
    /* an app that keeps its own list hands it over whole */
    if(GD && typeof GD.left === 'function'){ try{ return GD.left() || []; }catch(e){ return []; } }
    var G = gdS(), L = G.later || {}, CAT = (GD && GD.later) || {}, out = [];
    Object.keys(L).forEach(function(k){
      var c = CAT[k];
      if(c){
        var n = 0; try{ n = c.n ? c.n() : 1; }catch(e){ n = 0; }
        if(!n){ delete L[k]; return; }                 /* done another way */
        /* `go` is the JOB to reopen and `run` is javascript to run instead — two different
           things, and they were briefly the same field. Family Money shipped v20.0 using
           go:'setup', so go keeps its meaning and the javascript gets its own name. */
        out.push({ k:k, job:c.go || '', run:c.run || '', step:c.step == null ? 0 : c.step, t:c.t || k, n:n });
        return;
      }
      var job, idx = -1;
      Object.keys(GD.jobs).forEach(function(j){ (GD.jobs[j].steps || []).forEach(function(st, i){ if(st.later === k){ job = j; idx = i; } }); });
      if(job == null){ delete L[k]; return; }
      var st = GD.jobs[job].steps[idx];
      try{ if(st.done && st.done()){ delete L[k]; return; } }catch(e){}
      out.push({ k:k, job:job, step:idx, t:st.t, n:0 });
    });
    return out; }

  /* ── the step runner ──────────────────────────────────────────────────
     Walks forward from where the chat is until it finds a step that actually has
     something to ask. A step is skipped, silently, when it is above the family's
     level; ticked and skipped when its goal is already met; and ticked when its
     loop runs out of items. The guard is not decoration: a `done` that never
     becomes true and a `loop` that always returns null would spin forever, and
     the person would see a frozen screen with no clue why. */
  function gdAdvance(){
    var G = gdS(), J = gdJob(), guard = 0;
    if(!J) return null;
    while(J.steps[G.step] && guard++ < 60){
      var st = J.steps[G.step];
      if((st.lv || 0) > gdLvl()){ G.step++; continue; }
      var met = false; try{ met = !!(st.done && st.done()); }catch(e){}
      if(met){ gdTick(st); G.step++; continue; }
      if(st.loop){
        var lc = null; try{ lc = st.loop(); }catch(e){ lc = null; }
        if(!lc){ gdTick(st); G.step++; continue; }
        return { st:st, say:lc.say, card:lc.card || '', html:lc.html || '', after:lc.after };
      }
      return { st:st, say:gdVal(st.say), card:'', html:gdAns(st), after:null };
    }
    return null;   /* the job is finished */
  }
  function gdTick(st){ var G = gdS(); G.tk = G.tk || {};
    if(G.tk[st.t]) return; G.tk[st.t] = 1;
    var sum = ''; try{ sum = st.sum ? st.sum() : ''; }catch(e){}
    G.chat = G.chat || []; G.chat.push({ w:'ai', h:'✓ ' + esc(st.t) + (sum ? ' — ' + esc(sum) : '') }); }
  function gdAns(st){ var A = []; try{ A = (st.ans && st.ans()) || []; }catch(e){ A = []; }
    if(!A.length) A = [['djGuide.next()', 'Next', 1]];
    return A.map(function(a){ return '<button' + (a[2] ? ' class="rec"' : '') + ' onclick="djGuide.do(' + gdQ(a[0]) + ',' + gdQ(a[1]) + ')">' + esc(a[1]) + '</button>'; }).join(''); }
  function gdQ(s){ return JSON.stringify(String(s == null ? '' : s)).split('"').join('&quot;'); }
  /* ↩ back into something that was put off. Most of those are a step in a job, but not all:
     an entry can carry `run`, javascript to use instead of reopening a step, for the ones
     that live on a screen rather than in a chat. Family Money had invented a one-step job
     purely to give ↩ somewhere to point, which is a sign the engine was too narrow. */
  function gdLeftBtn(x){
    return '<button onclick="' + (x.run ? 'djGuide.do(' + gdQ(x.run) + ',&quot;&quot;)'
                                        : 'djGuide.back_to(' + gdQ(x.job) + ',' + (x.step || 0) + ')')
      + '">↩ ' + esc(x.t) + (x.n > 1 ? ' (' + x.n + ')' : '') + '</button>'; }

  /* ── the chat itself ────────────────────────────────────────────────── */
  function gdChatHTML(){
    var G = gdS(); G.chat = G.chat || [];
    if(G.held){ G.held = 0; G.chat.push({ w:'ai', h:'Welcome back. Let’s pick up right where we left off.' }); gdSave(); }
    var J = gdJob(), nxt = J ? gdAdvance() : null, body, chips = '', card = '', after = null;

    /* THE JOB RAN OUT OF STEPS.
     *
     * The last step's own words stand. An earlier version always wrote "✓ <job> — done."
     * here, which painted over the ending a job had written for itself: Family Money's jobs
     * finish on a step that says what came of it ("Your budget is $6,980 a month…"), and
     * replacing that with a tick threw away the only part worth reading. So the tick is added
     * only when the last thing said was not the job's own closing words.
     *
     * Under it goes what is still waiting, each with a way back in, and "Done for now",
     * which is the honest label while something is still on the list. Done never starts the
     * next job by itself.
     */
    if(J && !nxt){
      if(!G.ended || G.ended !== G.job){
        G.ended = G.job;
        /* closing WORDS, not merely the last tick. A first version suppressed the job's line
           whenever the transcript ended on anything from the helper, which included the tick
           for the step that had just finished — so a job that simply ran out of steps lost its
           ending entirely. A tick starts with ✓; the job's own closing sentence does not. */
        var last = G.chat.length ? G.chat[G.chat.length - 1] : null;
        var closedItself = !!(last && last.w === 'ai' && String(last.h || '').indexOf('✓') !== 0);
        if(!closedItself) G.chat.push({ w:'ai', h:'✓ ' + esc(J.t) + ' — done.' });
      }
      var left = gdLeft();
      if(left.length) G.chat.push({ w:'ai', h:'Still waiting whenever you want it: '
        + left.map(function(x){ return esc(x.t) + (x.n > 1 ? ' (' + x.n + ')' : ''); }).join(' · ') });
      chips = left.map(gdLeftBtn).join('')
            + '<button class="rec" onclick="djGuide.end()">' + (left.length ? 'Done for now' : 'Done') + '</button>';
      gdSave();
    }

    body = G.chat.slice(-60).map(function(m){
      if(m.w !== 'me') return '<div class="gdcA">' + m.h + '</div>';
      return m.r
        ? '<button class="gdcM" style="border:0;font:inherit;cursor:pointer;text-align:right" title="Tap to change this answer" onclick="djGuide.redo(' + gdQ(m.r) + ')">' + esc(m.t) + ' <span style="opacity:.75;font-size:13px">✎</span></button>'
        : '<div class="gdcM">' + esc(m.t) + '</div>';
    }).join('');

    if(nxt){
      G.cur = nxt.say || ''; card = nxt.card; after = nxt.after;
      var why = '';
      if(nxt.st.video && GD.video){ try{ why = ' ' + (GD.video(nxt.st.video) || ''); }catch(e){} }
      body += '<div class="gdcA">' + G.cur + why + '</div>' + card;
      chips = nxt.html;
      /* ON THE LAST STEP, what is still waiting goes under the app's own words and its own
         button, rather than only when a job runs out of steps. Family Money's jobs end on a
         step that says what came of it and offers "Done for now"; without this the skipped
         list simply never appeared for a job shaped that way, which is most of them. */
      if(J.steps.indexOf(nxt.st) === J.steps.length - 1){
        var lastLeft = gdLeft();
        if(lastLeft.length){
          G.chat.push({ w:'ai', h:'Still waiting whenever you want it: '
            + lastLeft.map(function(x){ return esc(x.t) + (x.n > 1 ? ' (' + x.n + ')' : ''); }).join(' · ') });
          body += '<div class="gdcA">' + G.chat[G.chat.length - 1].h + '</div>';
          chips += lastLeft.map(gdLeftBtn).join('');
          G.chat.pop();   /* shown under this step, not kept in the transcript twice */
        }
      }
      if(gdLastR()) chips = '<button class="gdBack" onclick="djGuide.back()" aria-label="Back to the last question">‹ Back</button>' + chips;
      gdSave();
    }

    var pill = '';
    try{ var p = GD.pill && GD.pill(); if(p) pill = ' <span class="gdPill">' + esc(p) + '</span>'; }catch(e){}
    setTimeout(function(){
      var b = document.getElementById('gdcB'); if(b) b.scrollTop = b.scrollHeight;
      if(after) try{ after(); }catch(e){}
    }, 30);

    return '<div class="gdc" role="dialog" aria-label="Guided chat"><div class="gdcH"><b>' + esc(GD.badge || '✨ Guided') + '</b>' + pill
      + '<button onclick="djGuide.pause()">⏸ Pause</button></div>'
      + '<div class="gdcB" id="gdcB"><div class="gdcIn">' + body + '<div id="gdcA"></div></div></div>'
      + '<div class="gdcF"><div class="in"><div class="gdcChips">' + chips + '</div>'
      + '<div class="gdcType"><input id="gdcQ" placeholder="Type an answer or ask a question…" onkeydown="if(event.key===\'Enter\')djGuide.type()"><button onclick="djGuide.type()">Send</button></div>'
      + '</div></div></div>';
  }

  /* A TYPED ANSWER. If the step put a number box on screen and what was typed is a
     number, it goes in that box rather than to the AI — someone answering "250" in
     the wrong place should not get a paragraph back about budgeting. Anything else
     is a real question and goes through the house's own AI, which shows the words
     before it sends, like every other AI path here. */
  function gdType(){
    var el = document.getElementById('gdcQ'), v = el ? String(el.value || '').trim() : '';
    if(!v) return;
    /* any number box inside the chat, whatever class the app's card uses — looking only inside
       .gdCard meant an app with its own card class silently lost this. */
    var box = document.querySelector('.gdc input[inputmode]');
    if(box && /^[$£€]?\s*[\d,]+(\.\d+)?\s*$/.test(v)){
      box.value = v.replace(/[$£€,\s]/g, '');
      var b = box.parentNode && box.parentNode.querySelector('button'); if(b){ b.click(); return; }
    }
    var G = gdS(); G.chat = G.chat || [];
    if(G.cur) G.chat.push({ w:'ai', h:G.cur });
    G.chat.push({ w:'me', t:v }); G.cur = ''; gdSave();
    if(el) el.value = '';
    var A = document.getElementById('gdcA'); if(A) A.innerHTML = '<div class="gdcA">Thinking…</div>';
    var J = gdJob(), st = J && J.steps[gdS().step];
    var prompt = 'You are a warm, patient helper chatting with an older person, walking them through one step at a time. '
      + (J ? 'Right now you are doing: ' + J.t + (st ? ', at the step: ' + st.t : '') + '. ' : '')
      + 'Answer in two or three short sentences, plainly, and do not invent anything about their own figures. '
      + 'Their question: ' + v;
    var done = function(ans){ var G2 = gdS(); G2.chat = G2.chat || [];
      G2.chat.push({ w:'ai', h:esc(String(ans == null ? '' : ans)) }); gdSave(); gdDraw(); };
    /* AN APP WITH ITS OWN AI CONNECTION USES IT. The first version always went through
       djAI.ask, which is the house's own door — but an app can have its own way through and
       its own words for when there is none, and hardcoding the door made that unreachable
       without overriding this function. ask(text, done) is handed the whole prompt and a
       callback; without one, the house door is still the default. */
    if(GD && typeof GD.ask === 'function'){ try{ GD.ask(prompt, done); }catch(e){ done('That did not work.'); } return; }
    djAI.ask({ title:'✨ Ask', want:'text', __guide:1, prompt:prompt, onResult:done });
  }

  /* ── what an app calls ──────────────────────────────────────────────── */
  window.djGuide = {
    define: function(o){ GD = o || null; gdCSS(); return this; },
    on: gdOn,
    state: gdS,

    /* the chat's HTML, for the app to put on screen while it is in guided mode. */
    html: function(){ if(!gdOn()) return ''; gdCSS(); return gdChatHTML(); },

    start: function(job){ if(!gdOn()) return; var G = gdS();
      G.job = job; G.step = 0; G.chat = []; G.tk = {}; G.cur = ''; G.ended = ''; G.paused = 0; G.held = 0;
      var J = GD.jobs[job]; if(J) { G.chat.push({ w:'ai', h:esc(J.t) }); }
      gdSave(); gdDraw(); try{ window.scrollTo(0, 0); }catch(e){} },

    /* a tap answer: say it in the transcript, then run whatever the app asked for. */
    do: function(js, said){ if(!gdOn()) return;
      if(said) gdSay(said);
      var G = gdS(), J = gdJob(), st = J && J.steps[G.step];
      if(js === 'djGuide.next()' && st && st.later){ var met = false; try{ met = !!(st.done && st.done()); }catch(e){} if(!met) gdLater(st.later); }
      gdSave();
      try{ (new Function(js))(); }catch(e){ try{ djNote('That did not work.'); }catch(e2){} gdDraw(); } },

    next: function(said){ if(!gdOn()) return; var G = gdS();
      if(said) gdSay(said);
      G.step++; gdSave(); gdDraw(); },

    say: function(t, redo){ gdSay(t, redo); gdSave(); },
    later: gdLater,
    left: gdLeft,
    type: gdType,

    /* ‹ Back. The house knows WHICH answer can be undone; only the app knows what
       undoing it means, so it is handed over. An app with no redo() simply has no
       Back button, which is better than one that pretends. */
    back: function(){ var r = gdLastR(); if(r) this.redo(r); },
    redo: function(key){ if(!gdOn() || !GD.redo) return;
      var G = gdS(), C = G.chat || [];
      for(var i = C.length - 1; i >= 0; i--){ if(C[i].w === 'me' && C[i].r === key){ G.chat = C.slice(0, i); break; } }
      /* REBUILD THE TICKED LIST FROM WHAT IS LEFT, rather than emptying it.
         Emptying it made every step whose goal is already met tick a SECOND time, so going
         back once put a duplicate run of ✓ lines in the transcript. The ticks that survived
         the cut are the truth about what is already done, so they are read back off it.
         Family Money was doing this by hand on top of the engine; that is the engine's job. */
      G.tk = {};
      (G.chat || []).forEach(function(m){
        if(m.w !== 'ai') return;
        var h = String(m.h || ''); if(h.indexOf('✓') !== 0) return;
        var t = h.slice(1).trim().split(' — ')[0];
        if(t) G.tk[t] = 1;
      });
      G.cur = ''; G.ended = '';
      try{ GD.redo(key); }catch(e){}
      gdSave(); gdDraw(); },

    /* jump back to a step that was left for later */
    back_to: function(job, step){ if(!gdOn()) return; var G = gdS();
      var J = GD.jobs[job]; if(!J) return;
      var st = J.steps[step]; if(st && st.later) gdClearLater(st.later);
      G.job = job; G.step = step; G.ended = ''; G.tk = {}; G.cur = '';
      gdSave(); gdDraw(); },

    /* Pause keeps the place and comes back to it. Done clears the job and does not
       start another one by itself — Jerry asked for that specifically. */
    /* paused() runs BEFORE the redraw, like after(). An app that leaves the chat on Pause —
       Family Money shows its dashboard with "▶ Continue where we left off" — needs to move
       first, or its own render puts the chat straight back up. */
    pause: function(){ var G = gdS(); G.held = 1; G.paused = 1; gdSave();
      if(GD && GD.paused) try{ GD.paused(); }catch(e){}
      gdDraw(); try{ djNote('Paused. You can carry on where you left off.'); }catch(e){} },
    /* after() runs BEFORE the redraw, not after it. An app that uses it to return to the
       screen the chat was started from was being redrawn first and moved second, which showed
       the wrong screen for a frame. */
    end: function(){ var G = gdS(); G.last = gdJob() ? gdJob().t : ''; G.job = ''; G.step = 0; G.cur = ''; G.ended = ''; G.paused = 1;
      gdSave();
      if(GD && GD.after) try{ GD.after(); }catch(e){}
      gdDraw(); try{ window.scrollTo(0, 0); }catch(e){} },

    /* the ✨ AI row that starts a job from a list of tools */
    row: function(job, label){ if(!gdOn()) return '';
      return '<button class="djGdRow" onclick="djGuide.start(' + gdQ(job) + ')"><span class="gdPill">✨ AI</span> ' + esc(label || (GD.jobs[job] || {}).t || '') + '</button>'; }
  };

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
