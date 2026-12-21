// v9 (20 Oct 2026): the Kenya edition lives in business-manager-ke/ with its own cache (bizmgr-ke-…) — leave it alone.
const CACHE='bizmgr-v68';
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','../house/house-v90.js','./view.html'])).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('bizmgr-')&&!k.startsWith('bizmgr-ke-')&&k!=='bizmgr-share'&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
// v3.8 (21 Dec 2026): Android's Share menu posts photos here (manifest share_target). They are put in a cache the page empties
// into the snap-later pile on its next open, then the person lands on the pile. iPhone does not offer web apps in its Share menu.
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method==='POST'&&u.searchParams.get('share')==='1'){ e.respondWith((async()=>{ try{ const f=await e.request.formData(), c=await caches.open('bizmgr-share'); let i=0; for(const x of f.getAll('file')){ if(x&&x.size) await c.put('./shared/'+Date.now()+'-'+(i++), new Response(x,{headers:{'Content-Type':x.type||'image/jpeg'}})); } }catch(err){} return Response.redirect('./?shared=1#snaps',303); })()); return; } });
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET') return; e.respondWith(fetch(e.request).then(r=>{ const c=r.clone(); caches.open(CACHE).then(x=>x.put(e.request,c)); return r; }).catch(()=>caches.match(e.request,{ignoreSearch:true}))); });
