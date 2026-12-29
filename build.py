from pathlib import Path as P
import hashlib,subprocess
root=P(__file__).resolve().parent
def read(n):return (root/'src'/n).read_text(encoding='utf-8-sig')
d=root;d.mkdir(exist_ok=True)
js='\n'.join(read(n+'.js') for n in ('core','public','questions','store','app'))
subprocess.run(['node','--check'],input=js.encode(),check=True)
s=read('index.html').replace('/*STYLE*/',read('style.css')).replace('/*JS*/',js)
(d/'index.html').write_text(s,encoding='utf8')
(d/'sw.js').write_text("""const key='maogai-pages-v6-"""+hashlib.sha256(s.encode()).hexdigest()[:10]+"""'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.add('./')).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('maogai-pages-v6-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
 if(e.request.mode!=='navigate'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
 let c=await caches.open(key)
 for(let i=0;i<3;i++){
 try{let ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),4500)
 let r=await fetch(e.request,{cache:'no-cache',signal:ctrl.signal});clearTimeout(t)
 if(r.ok){if(!r.redirected)await c.put('./',r.clone());return r}
 if(r.status<500)return r
 }catch{}
 let old=await c.match('./');if(old)return old
 }
 return new Response('<meta charset=utf-8><h2>网络不稳定</h2><p>请恢复网络后重试，学习记录仍在本机。</p><button onclick="location.reload()">重新加载</button>',{headers:{'Content-Type':'text/html;charset=utf-8'}})
 })())
}""",encoding='utf8')
print(len(s.encode()))
