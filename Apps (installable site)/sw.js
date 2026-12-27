// Daraja launcher — cleanup worker. This file replaces one uploaded here by mistake.
// It removes itself and any cached pages at this level, then reloads visitors onto the fresh page.
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    /* No cache is deleted here: the caches belong to every Daraja app on this address, and wiping them
       took each app's offline copy away on every visit to the shelf. This worker only lets go of itself. */
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach(c => { try{ c.navigate(c.url); }catch(e){} });
  })());
});
