// Only serve this site's explicitly prepared media. Never cache navigation or gift.js.
const mediaCache='a-sydney-summer:media:1'
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(!req.url.startsWith(self.registration.scope)||!url.searchParams.has('summer')||!/\.(mp4|mp3)$/.test(url.pathname)||!['GET','HEAD'].includes(req.method))return
 event.respondWith(serve(req))
})
async function serve(req){
 const cached=await (await caches.open(mediaCache)).match(req.url)
 if(!cached)return fetch(req)
 const range=req.headers.get('range')
 if(!range&&req.method==='GET')return cached
 const blob=await cached.blob(), size=blob.size
 const headers=new Headers({'Accept-Ranges':'bytes','Content-Type':blob.type,'Content-Length':String(size)})
 if(!range)return new Response(null,{headers})
 const m=/^bytes=(\d*)-(\d*)$/i.exec(range.trim())
 if(!m||(!m[1]&&!m[2]))return cached
 const first=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]))
 const last=m[1]&&m[2]?Math.min(Number(m[2]),size-1):size-1
 if(first>last||first>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 headers.set('Content-Range','bytes '+first+'-'+last+'/'+size)
 headers.set('Content-Length',String(last-first+1))
 return new Response(req.method==='HEAD'?null:blob.slice(first,last+1,blob.type),{status:206,headers})
}
