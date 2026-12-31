import {contentApi} from './content-api.ts'
import { DatabaseSync } from 'node:sqlite'
import { timingSafeEqual } from 'node:crypto'
import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'

const clock = new Intl.DateTimeFormat('sv-SE', {
 timeZone:'America/Vancouver', year:'numeric', month:'2-digit',day:'2-digit',
 hour:'2-digit', minute:'2-digit', hourCycle:'h23'
})

function ownerKey(){
 if(process.env.CALENDAR_KEY) return process.env.CALENDAR_KEY
 try {return readFileSync('.env.calendar.local','utf8').trim()}
 catch {return ''}
}

export function calendarApi(file=process.env.CALENDAR_DB || 'availability.sqlite', configuredKey?:string){
 const db=new DatabaseSync(file)
 db.exec('CREATE TABLE IF NOT EXISTS openings (slot TEXT PRIMARY KEY)')
 const content=contentApi(db)
 const list=db.prepare('SELECT slot FROM openings WHERE slot > ? ORDER BY slot')
 // One statement publishes the whole selection, even when some openings already exist.
 const add=db.prepare('INSERT OR IGNORE INTO openings (slot) SELECT value FROM json_each(?)')
 const remove=db.prepare('DELETE FROM openings WHERE slot = ?')
 return (req:IncomingMessage,res:ServerResponse,next:()=>void)=>{
  const path=req.url?.split('?')[0]
  if(path!=='/api/availability' && path!=='/api/content')return next()
  res.setHeader('Content-Type','application/json')
  res.setHeader('Cache-Control','no-store')
  function reply(code:number,data:unknown){
   res.statusCode=code
   res.end(JSON.stringify(data))
  }
  const now=clock.format(new Date()).replace(' ','T')
  try {
   if(req.method!=='GET'){
    const key=configuredKey??ownerKey()
    const expected=Buffer.from('Bearer '+key)
    const auth=Buffer.from(req.headers.authorization||'')
    if(key.length<32 || auth.length!==expected.length || !timingSafeEqual(auth,expected))
     return reply(401,{error:'Check your owner key.'})
   }
   if(path==='/api/content')return void content(req,res)
   if(req.method!=='GET'){
    if(req.method==='PUT'||req.method==='DELETE'){
     const slots=new URL(req.url!, 'http://localhost').searchParams.getAll('slot')
     if(req.method==='DELETE' && slots.length!==1)return reply(400,{error:'Remove one opening at a time.'})
     if(slots.length>100)return reply(400,{error:'Publish up to 100 openings at a time.'})
     if(!slots.length || slots.some(slot=>
       !/^20\d\d-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/.test(slot) ||
       !Number.isFinite(Date.parse(slot+'Z')) || new Date(slot+'Z').toISOString().slice(0,16)!==slot || slot<=now))
      return reply(400,{error:'Choose a future start time for every date in Kaslo.'})
     if(req.method==='PUT' && !add.run(JSON.stringify(slots)).changes)
      return reply(409,{error:'These times are already listed.'})
     if(req.method==='DELETE')remove.run(slots[0])
    }else if(req.method!=='POST')return reply(405,{error:'Unsupported request.'})
   }
   reply(200,{today:now.slice(0,10),slots:list.all(now).map(row=>row.slot)})
  }catch{reply(500,{error:'Calendar unavailable. Please try again.'})}
 }
}

