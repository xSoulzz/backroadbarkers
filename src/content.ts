import {useEffect,useState} from 'react'
import type {GalleryEntry} from './galleryData'

export type Kind='post'|'photo'
export type Item={
 id:number;revision:number;created:string;kind:Kind;title:string;body:string
 category:GalleryEntry['category'];comparison:boolean;published:boolean;hasImage:boolean;image:string
}
export function imageUrl(item:Item){
 return '/api/content?image=1&id='+item.id+'&revision='+item.revision
}
export function useContent(kind:Kind){
 const [items,setItems]=useState<Item[]>([])
 const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading')
 useEffect(()=>{
  const controller=new AbortController()
  async function load(){
   try{
    const response=await fetch('/api/content?kind='+kind,{signal:controller.signal})
    const result=await response.json()
    if(!response.ok||!Array.isArray(result))throw Error()
    setItems(result)
    setStatus('ready')
   }catch{if(!controller.signal.aborted)setStatus('error')}
  }
  void load()
  return ()=>controller.abort()
 },[kind])
 return {items,status}
}

export async function photoData(file:File){
 if(file.size>25000000)throw Error('Choose a photo smaller than 25 MB.')
 const bitmap=await createImageBitmap(file).catch(()=>{throw Error('Try a JPEG, PNG or WebP photo.')})
 const canvas=document.createElement('canvas')
 const scale=Math.min(1,1440/Math.max(bitmap.width,bitmap.height))
 canvas.width=Math.max(1,Math.round(bitmap.width*scale))
 canvas.height=Math.max(1,Math.round(bitmap.height*scale))
 const context=canvas.getContext('2d')!
 context.fillStyle='#fff'
 context.fillRect(0,0,canvas.width,canvas.height)
 context.drawImage(bitmap,0,0,canvas.width,canvas.height)
 bitmap.close()
 const data=canvas.toDataURL('image/jpeg',.84)
 if(data.length>2600000)throw Error('Choose a smaller photo.')
 return data
}
