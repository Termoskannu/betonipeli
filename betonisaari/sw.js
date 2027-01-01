// Betonisaaren oma välimuisti. Verkko ensin, jotta uusi versio näkyy heti; ilman nettiä peli aukeaa muistista.
const C='betonisaari-v5',F=['./','index.html','tyyli.css','manifest.webmanifest','kuvake-192.png','kuvake-512.png','fontit/lilita.woff2','fontit/nunito.woff2','js/talous.js','js/aani.js','js/grafiikka.js','js/kartta.js','js/keraily.js','js/valu.js','js/peli.js'];
for(let i=0;i<120;i++)F.push('kuvat/'+i+'.webp'); // kohteiden pikkukuvat
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('betonisaari-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}))))});
