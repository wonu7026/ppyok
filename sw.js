const C='ppyok-v20';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png','./favicon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim();});
/* Windows 설치 파일: 조각을 이어 붙여 한 번에 내려받기 */
function installer(){const base=new URL('download/',self.registration.scope);
 return fetch(new URL('windows.json',base),{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json();}).then(m=>{let i=0,rd=null;
  const body=new ReadableStream({async pull(c){for(;;){if(!rd){if(i>=m.chunks.length){c.close();return;}const r=await fetch(new URL(m.chunks[i++],base),{cache:'no-store'});if(!r.ok||!r.body){c.error(new Error('chunk'));return;}rd=r.body.getReader();}const x=await rd.read();if(x.done){rd=null;continue;}c.enqueue(x.value);return;}}});
  return new Response(body,{headers:{'Content-Type':'application/octet-stream','Content-Length':String(m.size),'Content-Disposition':'attachment; filename="'+m.name+'"','Cache-Control':'no-store'}});})
 .catch(()=>Response.redirect(new URL('download/#windows',self.registration.scope).href,302));}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.origin===location.origin&&/\/download\/ppyok-setup\.exe$/.test(u.pathname)){e.respondWith(installer());return;}
  if(u.origin===location.origin&&/\.(bin|apk|exe)$|windows\.json$/.test(u.pathname))return;
  if(u.origin===location.origin){e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));}
  else if(/fonts\.(googleapis|gstatic)\.com/.test(u.host)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res;})));}
});
