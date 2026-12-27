// Serve under a project prefix locally, or check the explicit Pages URL
// after deployment. No write to the repository or the site is made here.
import {readFileSync,readdirSync} from 'node:fs'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {serve} from '../scripts/serve.mjs'

const dir=new URL('../site/',import.meta.url)
const server=process.env.QA_ROOT?null:serve(0)
if(server)await once(server,'listening')
const root=process.env.QA_ROOT||'http://127.0.0.1:'+server.address().port+'/highwire-post/'
assert.ok(root.endsWith('/highwire-post/'))
// Pages identifies MP3 files as audio/mp3. The local server uses audio/mpeg.
// Require a known MIME type as well as byte-for-byte equality for both.
const types={html:['text/html'],js:['text/javascript','application/javascript'],css:['text/css'],wasm:['application/wasm'],
  webp:['image/webp'],mp3:['audio/mpeg','audio/mp3'],mp4:['video/mp4'],vtt:['text/vtt'],svg:['image/svg+xml'],woff2:['font/woff2'],
  png:['image/png'],webmanifest:['application/manifest+json']}
const files=readdirSync(dir,{withFileTypes:true,recursive:true}).filter(item=>item.isFile()&&!item.name.startsWith('.'))
const base=decodeURIComponent(dir.pathname)
const get=(path,params={})=>fetch(new URL(path,root),{signal:AbortSignal.timeout(45000),...params})
const loaded=new Set()
let bytes=0
async function check(entry){
  const path=entry.parentPath.slice(base.length),name=(path?path+'/':'')+entry.name
  const target=name.replace(/index\.html$/,'')
  const response=await get(target)
  assert.equal(response.status,200,target+' '+response.status)
  const type=types[entry.name.split('.').pop()]
  const mime=(response.headers.get('content-type')||'').split(';',1)[0].trim().toLowerCase()
  if(type)assert.ok(type.includes(mime),name+' served as '+mime)
  const data=Buffer.from(await response.arrayBuffer())
  const local=readFileSync(new URL(name,dir))
  assert.ok(data.equals(local),'Published bytes differ for '+target)
  loaded.add(target)
  bytes+=data.length
  if(name==='play/game.wasm'){
    const wasm=await WebAssembly.instantiate(data)
    assert.equal(typeof wasm.instance.exports.hp_step,'function')
  }
}
try{
  for(let i=0;i<files.length;i+=4)await Promise.all(files.slice(i,i+4).map(check))
  for(const name of ['','play/','play/game.wasm','media/cover.webp','media/nell.mp3','media/trailer-720.mp4','media/trailer.vtt'])assert.ok(loaded.has(name),name)
  console.log(loaded.size,'matching files, including landing page, game, Wasm, film, captions and sound bite.',bytes,'bytes')
  const part=await get('media/trailer-720.mp4',{headers:{Range:'bytes=12000-12063'}})
  assert.equal(part.status,206)
  assert.match(part.headers.get('content-range'),/^bytes 12000-12063\//)
  assert.equal((await part.arrayBuffer()).byteLength,64)
  console.log(root,'media seeking passed')
}finally{server?.close()}
