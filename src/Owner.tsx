import {useEffect,useState} from 'react'
import type {Item,Kind} from './content'
import {photoData} from './content'
import {filters} from './galleryData'
import {Story} from './Blog'
import Availability from './Availability'

function blank(kind:Kind):Item{
 return {id:0,revision:0,kind,title:'',body:'',image:'',created:new Date().toISOString(),published:false,comparison:false,category:'Happy Clients',hasImage:false}
}
async function request(secret:string,method='POST',query='',data?:Item){
 const response=await fetch('/api/content'+query,{method,redirect:'error',
  headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},
  body:data?JSON.stringify(data):undefined})
 const result=await response.json()
 if(!response.ok)throw Error(result.error||'Please try again.')
 return result
}
export default function Owner(){
 const [secret,login]=useState('')
 const [items,setItems]=useState<Item[]>([])
 const [item,setItem]=useState<Item|null>(null)
 const [calendar,setCalendar]=useState(false)
 const [busy,setBusy]=useState(false)
 const [message,notify]=useState('')
 const [dirty,setDirty]=useState(false)
 useEffect(()=>{
  if(!dirty)return
  const ask=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true}
  window.addEventListener('beforeunload',ask)
  return ()=>window.removeEventListener('beforeunload',ask)
 },[dirty])
 function leave(){
  if(dirty&&!window.confirm('Discard unsaved changes?'))return false
  setDirty(false);setItem(null);setCalendar(false);notify('')
  return true
 }
 async function run(work:()=>Promise<void>){
  if(busy)return
  setBusy(true);notify('')
  try{await work()}catch(error){notify(error instanceof Error?error.message:'Please try again.')}
  finally{setBusy(false)}
 }
 function change(patch:Partial<Item>){
  setItem(current=>current?{...current,...patch}:null)
  setDirty(true);notify('')
 }
 function edit(row:Item){
  void run(async()=>{
   const value=await request(secret,'POST','?id='+row.id)
   setItem({...value,comparison:!!value.comparison,published:!!value.published})
  })
 }
 function save(published:boolean){
  if(!item)return
  if(!item.title.trim()||item.kind==='post'&&!item.body.trim()||item.kind==='photo'&&!item.image){notify(item.kind==='photo'?'Add a caption and choose a photo.':'Add a title and some text.');return}
  if(!published&&item.published&&!window.confirm('Remove this from the public site and save as a private draft?'))return
  void run(async()=>{
   const query=item.id?'?id='+item.id+'&revision='+item.revision:''
   const result=await request(secret,'PUT',query,{...item,published})
   const saved={...item,created:published&&!item.published?new Date().toISOString():item.created,id:result.id,revision:item.revision+1,published,hasImage:!!item.image,image:''}
   setItems([saved,...items.filter(row=>row.id!==saved.id)])
   setItem(null);setDirty(false)
   notify(published?'Published. Your changes are live.':'Saved privately as a draft.')
  })
 }
 function remove(row:Item){
  if(!window.confirm('Permanently delete “'+row.title+'”?'))return
  void run(async()=>{
   await request(secret,'DELETE','?id='+row.id+'&revision='+row.revision)
   setItems(items.filter(entry=>entry.id!==row.id));notify('Deleted.')
  })
 }
 return <section className="journal studio">
  <p className="journal-label">Backroad Barkers · Owner</p>
  <h1>Salon desk</h1>
  {!secret?<form onSubmit={e=>{
   e.preventDefault()
   const key=String(new FormData(e.currentTarget).get('key')).trim()
   void run(async()=>{setItems(await request(key));login(key)})
  }}>
   <label>Private owner key<input type="password" name="key" required autoComplete="current-password"/></label>
   <button className="button green" disabled={busy}>Sign in</button>
  </form>:<>
   <div className="studio-tools">
    <button disabled={busy} onClick={()=>{if(leave())setItem(blank('post'))}}>Write a post</button>
    <button disabled={busy} onClick={()=>{if(leave())setItem(blank('photo'))}}>Add a photo</button>
    <button disabled={busy} onClick={()=>{if(leave())setCalendar(true)}}>Calendar</button>
    {(item||calendar)&&<button disabled={busy} onClick={leave}>Back to library</button>}
    <button disabled={busy} onClick={()=>{if(leave()){login('');setItems([])}}}>Sign out</button>
   </div>
   {calendar?<Availability ownerKey={secret}/>:item?
    <form onSubmit={e=>{e.preventDefault();save(true)}}>
     <fieldset disabled={busy}>
      <legend>{item.kind==='post'?'Blog post':'Scrapbook photo'}</legend>
      <label>{item.kind==='post'?'Title':'Caption'}<input required maxLength={120} value={item.title} onChange={e=>change({title:e.target.value})}/></label>
      {item.kind==='post'?<label>Write your post<textarea rows={10} required maxLength={40000} value={item.body} onChange={e=>change({body:e.target.value})}/></label>:
       <>
        <label>Describe the photo for screen readers<input maxLength={300} value={item.body} placeholder="Defaults to the caption" onChange={e=>change({body:e.target.value})}/></label>
        <label>Gallery category<select value={item.category} onChange={e=>change({category:e.target.value as Item['category']})}>
         {filters.slice(2).map(label=><option key={label}>{label}</option>)}
        </select></label>
        {item.category==='Dental'?<p>Visible only under Dental.</p>:<label><input type="checkbox" checked={item.comparison} onChange={e=>change({comparison:e.target.checked})}/> Before &amp; after comparison</label>}
       </>}
      <label>{item.kind==='photo'?'Photo':'Cover photo (optional)'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
       const file=e.target.files?.[0];e.target.value=''
       if(file)void run(async()=>change({image:await photoData(file)}))
      }}/></label>
      {item.image&&<><img className="upload-preview" src={item.image} alt="Selected photo"/><button type="button" onClick={()=>change({image:''})}>Remove image</button></>}
      {item.kind==='post'&&<details><summary>Preview post</summary><Story item={item} preview/></details>}
      <div className="studio-tools">
       <button type="submit" className="button green">{item.published?'Publish changes':'Publish'}</button>
       <button type="button" onClick={()=>save(false)}>{item.published?'Unpublish to draft':'Save draft'}</button>
      </div>
     </fieldset>
    </form>:<>
     <h2>Your posts and photos</h2>
     {!items.length&&<p>Start with a post or add a photo to the scrapbook.</p>}
     {items.map(row=><div className="library-row" key={row.id}>
      <div><small>{row.kind==='post'?'Blog':'Gallery'} · {row.published?'Published':'Draft'}</small><h3>{row.title}</h3></div>
      {row.published&&<a href={row.kind==='post'?'/blog?post='+row.id:'/gallery'} target="_blank" rel="noopener noreferrer">View ↗</a>}
      <button disabled={busy} onClick={()=>edit(row)}>Edit</button>
      <button disabled={busy} onClick={()=>remove(row)}>Delete</button>
     </div>)}
    </>}
  </>}
  <p role="status">{busy?'Working…':message}</p>
 </section>
}
