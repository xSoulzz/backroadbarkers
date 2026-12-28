import {imageUrl,useContent} from './content'
import type {Item} from './content'
import './Journal.css'

export function Story({item,preview=false}:{item:Item;preview?:boolean}){
 const date=new Date(item.created).toLocaleDateString('en-CA',{timeZone:'America/Vancouver',dateStyle:'long'})
 return <article className="story">
  <p className="journal-label">Bree · {date}</p>
  <h2>{item.title}</h2>
  {(preview?item.image:item.hasImage)&&<img src={preview?item.image:imageUrl(item)} alt="" loading="lazy"/>}
  <div className="story-body">{item.body}</div>
 </article>
}

export function Blog({home=false}:{home?:boolean}){
 const {items,status}=useContent('post')
 const id=new URLSearchParams(location.search).get('post')
 const post=items.find(item=>String(item.id)===id)
 if(home&&(!items.length||status!=='ready'))return null
 const visible=home?items.slice(0,1):items
 return <section className={'journal '+(home?'latest':'')}>
  {!home&&<><p className="journal-label">Backroad Barkers · Kaslo, BC</p>
   <h1>Notes from Bree</h1></>}
  {status==='loading'?<p>Loading posts…</p>:status==='error'?<p>Posts are unavailable right now. Please try again later.</p>:
   id&&!home?<><a href="/blog">← All posts</a>{post?<Story item={post}/>:<p>This post is no longer available.</p>}</>:
   !visible.length?<div className="journal-empty"><p>This is where I’ll share grooming tips and news from the salon. In the meantime, take a look at the dogs who’ve stopped by.</p><a href="/gallery">See the salon scrapbook →</a></div>:
   visible.map(item=><article className="post-summary" key={item.id}>
    {item.hasImage&&<img loading="lazy" src={imageUrl(item)} alt=""/>}
    <div>
     <p className="journal-label">{home?'Latest from Bree':new Date(item.created).toLocaleDateString('en-CA',{dateStyle:'long',timeZone:'America/Vancouver'})}</p>
     <h2><a href={'/blog?post='+item.id}>{item.title}</a></h2>
     <p>{item.body.slice(0,180)}{item.body.length>180?'…':''}</p>
     <a href={'/blog?post='+item.id}>Read the post →</a>
    </div>
   </article>)}
 </section>
}
