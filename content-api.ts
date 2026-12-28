import type {DatabaseSync} from 'node:sqlite'
import type {IncomingMessage,ServerResponse} from 'node:http'
import {filters} from './src/galleryData.ts'

async function readPost(req:IncomingMessage){
 const chunks:Buffer[]=[]
 let size=0
 for await(const chunk of req){
  size+=chunk.length
  if(size>3000000)throw Error()
  chunks.push(chunk)
 }
 const data=JSON.parse(Buffer.concat(chunks).toString())
 const {kind,title,body,category,comparison,published,image}=data
 if(!['post','photo'].includes(kind)||typeof title!=='string'||!title.trim()||title.length>120||
    typeof body!=='string'||body.length>40000||typeof published!=='boolean'||typeof comparison!=='boolean'||
    typeof image!=='string'||!filters.slice(2).includes(category))throw Error()
 if(kind==='photo'&&!image || kind==='post'&&!body.trim())throw Error()
 if(image&&!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(image))throw Error()
 return {kind,title:title.trim(),body:body.trim(),category,comparison:Number(comparison),published:Number(published),image}
}

export function contentApi(db:DatabaseSync){
 db.exec(`CREATE TABLE IF NOT EXISTS content (
  id INTEGER PRIMARY KEY AUTOINCREMENT,kind TEXT NOT NULL,title TEXT NOT NULL,
  body TEXT NOT NULL,category TEXT NOT NULL,comparison INTEGER NOT NULL,
  published INTEGER NOT NULL,image TEXT NOT NULL,created TEXT NOT NULL,revision INTEGER NOT NULL DEFAULT 1
 )`)
 const fields="id,kind,title,body,category,comparison,published,created,revision,length(image)>0 AS hasImage"
 return async(req:IncomingMessage,res:ServerResponse)=>{
  function reply(code:number,value:unknown){res.statusCode=code;res.end(JSON.stringify(value))}
  try{
   const query=new URL(req.url!,'http://localhost').searchParams
   const id=Number(query.get('id'))
   const revision=Number(query.get('revision'))
   const method=req.method
   if(method==='GET'){
    if(query.has('image')){
     const row=db.prepare('SELECT image FROM content WHERE id=? AND published=1').get(id)
     if(!row?.image)return reply(404,{error:'Photo unavailable.'})
     res.setHeader('Content-Type','image/jpeg')
     res.setHeader('X-Content-Type-Options','nosniff')
     return res.end(Buffer.from(String(row.image).split(',')[1],'base64'))
    }
    const kind=query.get('kind')==='photo'?'photo':'post'
    return reply(200,db.prepare(`SELECT ${fields} FROM content WHERE kind=? AND published=1 ORDER BY created DESC,id DESC`).all(kind))
   }
   // Authentication for all writes and private reads runs in calendarApi.
   if(method==='POST'){
    if(id){
     const row=db.prepare('SELECT * FROM content WHERE id=?').get(id)
     return row?reply(200,row):reply(404,{error:'This item was removed.'})
    }
    return reply(200,db.prepare(`SELECT ${fields} FROM content ORDER BY created DESC,id DESC`).all())
   }
   const conflict=()=>reply(409,{error:'This item changed in another window. Reopen it before editing.'})
   if(method==='DELETE'){
    if(!db.prepare('DELETE FROM content WHERE id=? AND revision=?').run(id,revision).changes)return conflict()
    return reply(200,{id})
   }
   if(method!=='PUT')return reply(405,{error:'Unsupported request.'})
   let value
   try{value=await readPost(req)}catch{return reply(400,{error:'Check the title, text and photo size.'})}
   const {kind,title,body,category,comparison,published,image}=value
   if(query.has('id')){
    const changed=db.prepare(`UPDATE content SET title=?,body=?,category=?,comparison=?,published=?,image=?,created=CASE WHEN published=0 AND ?=1 THEN ? ELSE created END,revision=revision+1
     WHERE id=? AND revision=? AND kind=?`).run(title,body,category,comparison,published,image,published,new Date().toISOString(),id,revision,kind)
    if(!changed.changes)return conflict()
    return reply(200,{id})
   }
   const result=db.prepare('INSERT INTO content(kind,title,body,category,comparison,published,image,created) VALUES(?,?,?,?,?,?,?,?)')
    .run(kind,title,body,category,comparison,published,image,new Date().toISOString())
   reply(201,{id:Number(result.lastInsertRowid)})
  }catch{reply(500,{error:'Could not access the journal. Please try again.'})}
 }
}
