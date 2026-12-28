import { useEffect, useRef, useState } from 'react'
import { Icon } from './components'
import { BookingCTA } from './site'
import { filters, filterEntries, galleryManifest, nextIndex } from './galleryData'
import type { GalleryFilter, GalleryEntry } from './galleryData'
import {useContent,imageUrl} from './content'
import { chapters } from './album'
import './GalleryPage.css'

const originals=import.meta.glob<string>('./assets/gallery/*.{jpg,jpeg,png,webp}',{eager:true,query:'?url',import:'default'})
const entries=galleryManifest.flatMap(entry=>{
 const found=Object.entries(originals).find(([path])=>path.split('/').pop()?.replace(/\.[^.]+$/,'')===entry.file.replace(/\.[^.]+$/,''))
 return found?[{...entry,src:found[1]}]:[]
})
export default function GalleryPage({onBook}:{onBook:()=>void}) {
 const [filter,setFilter]=useState<GalleryFilter>('All')
 const [index,setIndex]=useState<number|null>(null)
 const {items,status}=useContent('photo')
 const uploaded=items.map(item=>({
  id:'upload-'+item.id,file:'',alt:item.body||item.title,category:item.category,
  comparison:!!item.comparison,src:imageUrl(item),caption:item.title
 }))
 const recent=uploaded.filter(entry=>filterEntries([entry],filter).length>0)
 const matches=filterEntries(entries,filter)
 const originalsByChapter=chapters.map(chapter=>({
  ...chapter,
  prints:chapter.photos.flatMap(([id,caption])=>{
   const entry=matches.find(photo=>photo.id===id)
   return entry?[{...entry,caption}]:[]
  })
 })).filter(page=>page.prints.length)
 const pages=recent.length?[{title:'Fresh from the salon',note:'New snapshots from Bree.',prints:recent},...originalsByChapter]:originalsByChapter
 const filtered=pages.flatMap<GalleryEntry & {caption:string}>(page=>page.prints)
 const selected=index===null?undefined:filtered[index]
 const dialog=useRef<HTMLDialogElement>(null)
 const opener=useRef<HTMLButtonElement|null>(null)
 const touch=useRef<{x:number;y:number}|null>(null)
 const isOpen=!!selected
 const close=()=>{setIndex(null)}
 const move=(direction:number)=>setIndex(current=>nextIndex(current??0,direction,filtered.length))
 useEffect(()=>{
  if(!isOpen)return
  const modal=dialog.current
  const previousOverflow=document.body.style.overflow
  modal?.showModal()
  document.body.style.overflow='hidden'
  return ()=>{modal?.close();document.body.style.overflow=previousOverflow;opener.current?.focus({preventScroll:true})}
 },[isOpen])
 return <div className="gallery-page">
  <section className="album gallery-container" aria-label="Salon scrapbook">
   <div className="album-intro">
    <p className="gallery-eyebrow">Backroad Barkers <span aria-hidden="true">·</span> Kaslo, BC</p>
    <h1>The salon <em>scrapbook</em></h1>
    <details className="album-picker">
     <summary>Browse by topic <span>{filter}</span></summary>
     <div className="gallery-filters" role="group" aria-label="Filter gallery">
      {filters.map(value=><button key={value} aria-pressed={value===filter} onClick={()=>setFilter(value)}>{value}</button>)}
     </div>
     <p role="status">{filtered.length} {filtered.length===1?'photo':'photos'} · Dental close-ups appear only under Dental.</p>
    </details>
   </div>
   {status==='error'&&<p>New photos are temporarily unavailable. The original scrapbook is still here.</p>}
   {pages.map((page,n)=>
    <section key={page.title} className="album-page">
     <div className="page-title">
      <span aria-hidden="true">{String(n+1).padStart(2,'0')}</span>
      <div><h2>{page.title}</h2><p>{page.note}</p></div>
     </div>
     <div className="prints">
      {page.prints.map(entry=>
       <button key={entry.id} className={entry.id.startsWith("upload-")?"print uploaded":"print"} aria-haspopup="dialog"
        onClick={event=>{opener.current=event.currentTarget;setIndex(filtered.indexOf(entry))}}>
        <img src={entry.src} alt={entry.alt} width={206} height={206} loading={n===0?'eager':'lazy'}/>
        <span>{entry.caption}</span>
       </button>
      )}
     </div>
    </section>
   )}
   {!pages.length&&<p className="gallery-empty">No photos to show yet.</p>}
   {filter!=='All'&&<button className="album-reset" onClick={()=>{setFilter('All');document.querySelector('.album-picker summary')?.scrollIntoView({block:'center'})}}>See the whole scrapbook</button>}
  </section>
  <section className="gallery-booking"><div className="gallery-container"><Icon name="paw"/><h2>Your dog’s turn?</h2><p>Save a favourite look and show Bree at your visit.</p><BookingCTA onBook={onBook} className="gold"/></div></section>
  <dialog ref={dialog} className="gallery-lightbox" aria-labelledby="lightbox-title" aria-describedby="lightbox-help" onCancel={event=>{event.preventDefault();close()}} onClick={event=>{if(event.target===event.currentTarget)close()}} onKeyDown={event=>{if(event.key==='ArrowRight'){event.preventDefault();move(1)}if(event.key==='ArrowLeft'){event.preventDefault();move(-1)}}}>
   {selected&&<><div className="lightbox-top"><h2 id="lightbox-title">{selected.caption}</h2><button autoFocus onClick={close} aria-label="Close photo"><Icon name="close"/></button></div><div className="lightbox-stage" onTouchStart={event=>{touch.current=event.touches.length===1?{x:event.touches[0].clientX,y:event.touches[0].clientY}:null}} onTouchCancel={()=>{touch.current=null}} onTouchEnd={event=>{const start=touch.current;touch.current=null;if(!start||!event.changedTouches.length)return;const dx=event.changedTouches[0].clientX-start.x;const dy=event.changedTouches[0].clientY-start.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1)}}><img key={selected.id} src={selected.src} alt={selected.alt}/></div><div className="lightbox-controls"><button aria-label="Previous photo" onClick={()=>move(-1)} disabled={filtered.length<2}>‹</button><p aria-live="polite">{(index??0)+1} of {filtered.length}</p><button aria-label="Next photo" onClick={()=>move(1)} disabled={filtered.length<2}>›</button></div><p className="lightbox-caption">{selected.alt}</p><p id="lightbox-help">Use arrow keys or swipe to browse. Press Escape to close.</p></>}
  </dialog>
 </div>
}
