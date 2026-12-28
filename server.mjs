import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {calendarApi} from './calendar-api.ts'

const api=calendarApi()
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2'}
createServer((req,res)=>api(req,res,async()=>{
 const path=req.url.split('?')[0]
 const file=/^\/(services|about|contact|gallery|blog|owner)?\/?$/.test(path)?'/index.html':path
 const type=types[extname(file)]
 try {
  if(!type || !/^\/(assets\/)?[\w.-]+$/.test(file))throw Error()
  const data=await readFile('dist'+file)
  res.writeHead(200,{'Content-Type':type})
  res.end(data)
 } catch {res.writeHead(404);res.end('Not found')}
})).listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1')

