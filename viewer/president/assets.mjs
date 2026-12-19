import libraryView from './library-view.mjs'
// Use the repository's content-addressed assets instead of a second set of binary models.
async function request(url,ms){
 for(let i=0;i<2;i++){
   try{
     const r=await fetch(url,{cache:i?'reload':url.endsWith('.json')?'no-cache':'force-cache',signal:AbortSignal.timeout(ms)})
     if(!r.ok)throw Error('HTTP '+r.status)
     if(url.endsWith('.json')){
       const data=await r.json()
       if(!Array.isArray(data.modules))throw Error('校园资源清单不完整')
       return data
     }
     const bytes=await r.arrayBuffer()
     const header=new DataView(bytes)
     if(bytes.byteLength<12||header.getUint32(0,true)!==0x46546c67||header.getUint32(8,true)!==bytes.byteLength)throw Error('模型下载不完整')
     return bytes
   }catch(e){
     if(i)throw e
     await new Promise(done=>setTimeout(done,url.endsWith('.json')?460:160))
   }
 }
}
let loaded=0
async function readScene(){
 const scene=await request(document.querySelector('meta[name=campus]').content,7000)
 for(const [n,shot] of (scene.campus?.shots || []).entries()){
   // The source library thumbnail carries the real institution's seal.
   if(n===3){
     document.documentElement.style.setProperty('--shot-4','url('+libraryView+')')
     continue
   }
   const url=shot.thumbnail||shot.image
   if(!/^assets[/][A-Za-z0-9_-]+[.]jpg$/.test(url))continue
   document.documentElement.style.setProperty('--shot-'+(n+1),'url('+url+')')
   if(n===11)document.documentElement.style.setProperty('--campus-view','url('+url+')')
 }
 return scene
}
const scene=readScene().catch(e=>{console.warn(e);return null})
async function download(name){
 const url=(await scene)?.modules.find(m=>m.id==='v2/'+name)?.url
 if(!url||!/^assets[/][A-Za-z0-9_-]+[.]glb$/.test(url)) throw Error('缺少校园地标 '+name)
 const response=await request(url,14000)
 document.getElementById('progress').textContent='布置校园地标　'+(++loaded)+' / 3'
 return [name,response]
}
// The existing hashed entry doubles as a short-lived module worker. Keep
// the input on this side until success so unsupported workers can fall back.
export async function landmarks(){
 const files=await Promise.all(['hall','academy','science'].map(download))
 if(typeof Worker==='function'){
   let worker,timer
   try{
     worker=new Worker(import.meta.url,{type:'module',name:'campus-models'})
     const result=await new Promise(resolve=>{
       timer=setTimeout(()=>resolve(null),8000)
       worker.onmessage=e=>resolve(e.data)
       worker.onerror=e=>{e.preventDefault();resolve(null)}
       worker.onmessageerror=()=>resolve(null)
       worker.postMessage(files)
     })
     if(result)return result
   }catch{/* A restrictive browser can still decode on the main thread. */}
   finally{clearTimeout(timer);worker?.terminate()}
 }
 const {decodeAll}=await import('./mesh.mjs')
 return decodeAll(files)
}
