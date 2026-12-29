const root=self.registration.scope;
const prefix="ruang-kita:"+root+":";
const version=prefix+"7.0";
const files=["./","index.html","manifest.json","assets/icons/icon.svg","assets/icons/icon-192.png","assets/icons/icon-512.png",
 ...["room","room-night","terrace","terrace-night"].map(n=>"assets/rooms/"+n+".png"),
 "data/catalog.js",...["figures","interior","life","base","couple","collection","journal","minigames","modals","room","tokens","terrace"].map(n=>"css/"+n+".css"),
 ...["walk","figures","album","app","audio","cloud","couple-art","together","effects","config","inventory","item-art","journal","mascot","progression","room-svg","shop","state","terrace","terrace-svg","ui-panels",
 "minigames/bonk-diky","minigames/catcher","minigames/gacha","minigames/game-art","minigames/memory-match"].map(n=>"js/"+n+".js")];
const urls=new Set(files.map(f=>new URL(f,root).href));
self.addEventListener("install",e=>e.waitUntil(caches.open(version).then(c=>c.addAll([...urls].map(u=>new Request(u,{cache:"reload"}))))));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
 const r=e.request;
 if(r.method!=="GET"||!urls.has(r.url))return;
 e.respondWith(caches.open(version).then(async c=>(await c.match(r))||fetch(r)));
});
