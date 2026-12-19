// Never handle unrelated pages on this origin, including the nested Tape Cam.
const prefix='daves-dough-shell-';
const version=prefix+'2';
const paths=['./','index.html','mark.svg','manifest.webmanifest','dough.js','app.js',
  'preview.js','style.css','vendor/three-r128.min.js'];
const files=new Set(paths.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version).then(cache=>cache.addAll([...files])));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(names=>Promise.all(names
    .filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!files.has(request.url))return;
  event.respondWith(fetch(request).catch(async()=>{
    const cache=await caches.open(version);
    return (await cache.match(request))||Response.error();
  }));
});
