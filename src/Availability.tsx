import {useEffect, useRef, useState} from 'react'
import {CONTACT} from './site'
import './Availability.css'

type Schedule={today:string;slots:string[]}
const endpoint='/api/availability'
const dateOf=(day:string)=>new Date(day+'T12:00:00Z')
const describe=(day:string)=>dateOf(day).toLocaleDateString('en-CA',{dateStyle:'full',timeZone:'UTC'})
const timeOf=(slot:string)=>new Date(slot+'Z').toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'UTC'})

export default function Availability({ownerKey=''}:{ownerKey?:string}){
 const [data,setData]=useState<Schedule>()
 const [day,setDay]=useState('')
 const [month,setMonth]=useState('')
 const [key,setKey]=useState(ownerKey)
 const [time,setTime]=useState('09:00')
 const [error,setError]=useState('')
 const [offline,setOffline]=useState(false)
 const [busy,setBusy]=useState(false)
 const [pending,setPending]=useState('')
 const version=useRef(0)
 const editing=useRef(false)

 useEffect(()=>{
  const controller=new AbortController()
  async function refresh(){
   if(editing.current)return
   const id=++version.current
   try{
    const response=await fetch(endpoint,{signal:controller.signal})
    const result:Schedule=await response.json()
    if(!response.ok||!Array.isArray(result.slots))throw Error()
    if(id!==version.current)return
    setData(result)
    setOffline(false)
   }catch{if(!controller.signal.aborted&&id===version.current)setOffline(true)}
  }
  void refresh()
  const timer=setInterval(refresh,30000)
  window.addEventListener('focus',refresh)
  return ()=>{controller.abort();clearInterval(timer);window.removeEventListener('focus',refresh)}
 },[])

 async function update(method:'POST'|'PUT'|'DELETE',secret:string,slot=''){
  if(editing.current)return
  editing.current=true
  version.current++
  setBusy(true)
  setError('')
  try{
   const response=await fetch(endpoint+(slot?'?slot='+encodeURIComponent(slot):''),{
    method,headers:{Authorization:'Bearer '+secret},redirect:'error'
   })
   const result=await response.json()
   if(!response.ok){
    if(response.status===401)setKey('')
    setError(result.error||'Unable to save. Try again.')
    return
   }
   setKey(secret)
   setData(result)
   setPending('')
   setOffline(false)
  }catch{setError('Could not reach the calendar. Refresh to check your changes.')}
  finally{editing.current=false;setBusy(false)}
 }

 if(!data)return <section id="availability" className="schedule"><h2>Appointment availability</h2>
  <p role="status">{offline?'The calendar is unavailable. Please call or email Bree for openings.':'Loading openings…'}</p></section>
 const {today,slots}=data
 const next=slots[0]?.slice(0,10)
 const first=today.slice(0,7)
 const current=month>=first?month:(next||today).slice(0,7)
 const start=dateOf(current+'-01')
 const days=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate()
 const selected=day>=today && day.startsWith(current)?day:slots.find(s=>s.startsWith(current))?.slice(0,10) || (current===first?today:current+'-01')
 const openings=slots.filter(s=>s.startsWith(selected))
 const dates=new Set(slots.map(s=>s.slice(0,10)))
 function choose(value:string){
  setMonth(value.slice(0,7));setDay(value);setPending('');setError('')
 }
 function shift(delta:number){
  const date=new Date(start)
  date.setUTCMonth(date.getUTCMonth()+delta)
  const value=date.toISOString().slice(0,7)
  choose(slots.find(s=>s.startsWith(value))?.slice(0,10)||(value===first?today:value+'-01'))
 }
 return <section id="availability" className="schedule" aria-label="Appointment availability">
  <h2>Appointment availability</h2>
  <p>All times are local to Kaslo. {key?'Choose a day to manage openings.':'Select a highlighted day to see available times.'}</p>
  {offline&&<p role="alert">The calendar is offline. Please call Bree to check availability.</p>}
  <div className="schedule-board">
   <div>
    <div className="month-line">
     <button disabled={current===first||busy} aria-label="Previous month" onClick={()=>shift(-1)}>‹</button>
     <h3 aria-live="polite">{start.toLocaleDateString('en-CA',{month:'long',year:'numeric',timeZone:'UTC'})}</h3>
     <button disabled={busy} aria-label="Next month" onClick={()=>shift(1)}>›</button>
    </div>
    <div className="month-days">
     {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(label=><span key={label}>{label}</span>)}
     {Array.from({length:days},(_,i)=>{
      const value=current+'-'+String(i+1).padStart(2,'0')
      const open=!offline&&dates.has(value)
      return <button key={value} style={i===0?{gridColumnStart:start.getUTCDay()+1}:undefined}
       disabled={busy||value<today||(!key&&!open)} aria-pressed={value===selected}
       aria-label={describe(value)+(open?', available':'')} className={open?'has-time':''}
       onClick={()=>choose(value)}>{i+1}</button>
     })}
    </div>
    {next&&!offline&&<button className="jump-date" onClick={()=>choose(next)} disabled={busy}>Next opening · {describe(next)}</button>}
   </div>
   <div className="day-panel">
    <h3>{key?'Manage openings':slots.length?'Available times':'No openings posted yet'}</h3>
    {(key||slots.length>0)&&<p aria-live="polite">{describe(selected)}</p>}
    {!offline&&<div className="time-list">{openings.map(slot=>key?
     <button key={slot} disabled={busy} onClick={()=>setPending(slot)} aria-label={'Remove '+timeOf(slot)}>{timeOf(slot)} ×</button>:
     <a key={slot} href={CONTACT.mailto+'?subject='+encodeURIComponent('Grooming request: '+describe(selected)+' at '+timeOf(slot))+'&body='+encodeURIComponent('Hi Bree, could I request '+describe(selected)+' at '+timeOf(slot)+' (Kaslo time)?\n\nDog’s name and breed: \nService: \nPhone: ')}>{timeOf(slot)} ↗</a>
    )}</div>}
    {key?<>{pending&&openings.includes(pending)&&<div>Remove {timeOf(pending)}?
     <button className="jump-date" disabled={busy} onClick={()=>update('DELETE',key,pending)}>Remove</button>
     <button disabled={busy} onClick={()=>setPending('')}>Cancel</button></div>}
     <form onSubmit={e=>{e.preventDefault();void update('PUT',key,selected+'T'+time)}}>
      <label>Start time<input type="time" required value={time} onChange={e=>setTime(e.target.value)}/></label>
      <button className="button green" disabled={busy||offline}>Publish time</button>
     </form>
     <p>Changes go live immediately. Remove a time when you confirm a booking.</p>
    </>:<>
     <p>{openings.length&&!offline?'Select a time to request it by email. Bree will confirm your appointment directly.':slots.length&&!offline?'No openings on this date. Try another day or contact Bree.':'Contact Bree to ask about upcoming appointments.'}</p>
     <a className="jump-date" href={CONTACT.tel}>Call {CONTACT.phone}</a>
    </>}
   </div>
  </div>
  {ownerKey?null:key?<button className="jump-date" disabled={busy} onClick={()=>{setKey('');setPending('');setError('')}}>Exit owner mode</button>:
   <details className="owner-login">
    <summary>Salon owner sign-in</summary>
    <form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;void update('POST',String(new FormData(form).get('key')).trim());form.reset()}}>
     <label>Private owner key<input required type="password" name="key" autoComplete="current-password"/></label>
     <button className="button green" disabled={busy}>Manage calendar</button>
    </form>
   </details>}
  {error&&<p role="alert">{error}</p>}
 </section>
}
