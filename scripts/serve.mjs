import { createServer } from 'node:http'
import { realpathSync, statSync, createReadStream } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, sep } from 'node:path'

const base = realpathSync(fileURLToPath(new URL('../site/',import.meta.url)))
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css',
  wasm:'application/wasm', webp:'image/webp', png:'image/png', svg:'image/svg+xml',
  woff2:'font/woff2', mp3:'audio/mpeg', mp4:'video/mp4', vtt:'text/vtt', txt:'text/plain',
  webmanifest: 'application/manifest+json', json: 'application/json' }

export function serve(port=0) {
  return createServer((req,res) => {
    const fail = status => {res.writeHead(status);res.end()}
    if (req.method !== 'GET' && req.method !== 'HEAD') return fail(405)
    try {
      const raw = decodeURIComponent(new URL(req.url,'http://localhost').pathname)
      const name = raw.replace(/^\/highwire-post(\/|$)/,'/')
      if (name.split('/').some(p=>p.startsWith('.'))) return fail(404)
      let path = realpathSync(join(base, name))
      if (path!==base && !path.startsWith(base+sep)) return fail(404)
      if (statSync(path).isDirectory()) {
        if (!raw.endsWith('/')) {res.writeHead(301,{Location:raw+'/'});return res.end()}
        path = join(path,'index.html')
      }
      const {size} = statSync(path)
      const headers = {'Content-Type':types[path.split('.').pop()]||'application/octet-stream',
        'Cache-Control':'no-cache','Accept-Ranges':'bytes'}
      const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
      const start = range? Number(range[1]) : 0
      const end = range?.[2] ? Math.min(Number(range[2]),size-1) : size-1
      if (start>end) return fail(416)
      if (range) headers['Content-Range'] = `bytes ${start}-${end}/${size}`
      headers['Content-Length'] = end-start+1
      res.writeHead(range?206:200,headers)
      if(req.method==='HEAD')return res.end()
      createReadStream(path,{start,end}).on('error',()=>res.destroy()).pipe(res)
    } catch { fail(404) }
  }).listen(port,'127.0.0.1')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = serve(Number(process.env.PORT||4186))
  server.on('listening',()=>console.log(`http://127.0.0.1:${server.address().port}/highwire-post/`))
}
