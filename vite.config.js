import {defineConfig,loadEnv} from 'vite'
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),'VITE_')
 const key=env.VITE_SUPABASE_PUBLISHABLE_KEY
 if(key&&!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key))throw Error('Use apenas a chave publicável do Supabase.')
 return {plugins:[{
  name:'jb-offline',
  generateBundle(_,bundle){
   const files=['/','/index.html','/celular.html','/icon.png','/icon192.png','/app.webmanifest','/origens.png',...Object.keys(bundle).filter(k=>k.startsWith('assets/')).map(k=>'/'+k)]
   this.emitFile({type:'asset',fileName:'sw.js',source:`
const files=${JSON.stringify(files)},name='jb-static-${Date.now()}'
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jb-static-')&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(url.origin===location.origin&&url.pathname.startsWith("/maps/")){e.respondWith(caches.open(name).then(async cache=>{const hit=await cache.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok)await cache.put(e.request,r.clone());return r}));return}
 if(e.request.method!=='GET'||url.origin!==location.origin||url.search||!files.includes(url.pathname))return
 e.respondWith(fetch(e.request).catch(()=>caches.open(name).then(c=>c.match(e.request))))
}`})
  }
 }]}
})
