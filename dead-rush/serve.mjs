import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { readFileSync, statSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const privateIp = /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/
const choices=Object.values(networkInterfaces()).flat().filter(n=>n.family==='IPv4' && !n.internal && privateIp.test(n.address))
const selected=process.argv[2] ? choices.find(n=>n.address===process.argv[2]) : choices.length===1 ? choices[0] : null
if(!selected) {
  console.error('请用 node serve.mjs 加上本机局域网 IP 地址启动。可用地址',choices.map(n=>n.address))
  process.exit(1)
}
const port=8787
const toInt=ip=>ip.split('.').reduce((a,b)=>(a<<8)|Number(b),0)
const mask=toInt(selected.netmask)
const subnet=toInt(selected.address)&mask
const file=new URL('index.html',import.meta.url)
let cached
function game() {
  const stat=statSync(file)
  const etag='"'+stat.mtimeMs+'-'+stat.size+'"'
  if(!cached || etag!==cached.etag) {
    const html=readFileSync(file)
    cached={etag,html,zip:gzipSync(html,{level:2})}
  }
  return cached
}
const server=createServer((req,res)=>{
  const end=code=>{res.writeHead(code);res.end()}
  if((toInt(req.socket.remoteAddress)&mask)!==subnet) return end(403)
  if(req.method!=='GET' && req.method!=='HEAD') return end(405)
  const path=req.url.split('?')[0]
  if(path==='/favicon.ico') return end(204)
  if(path!=='/' && path!=='/index.html') return end(404)
  const {html,zip,etag}=game()
  res.setHeader('Cache-Control','no-cache')
  res.setHeader('ETag',etag)
  res.setHeader('Vary','Accept-Encoding')
  if(req.headers['if-none-match']===etag) return end(304)
  const compressed=/\bgzip\b/.test(req.headers['accept-encoding'])
  const body=compressed ? zip : html
  if(compressed) res.setHeader('Content-Encoding','gzip')
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.setHeader('Content-Length',body.length)
  res.setHeader('X-Content-Type-Options','nosniff')
  res.end(req.method==='HEAD' ? undefined : body)
})
game()
server.listen(port,selected.address,()=>console.log('Dead Rush  http://'+selected.address+':'+port+'/'))
