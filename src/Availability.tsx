import {useEffect, useRef, useState} from 'react'
import {Icon} from './components'
import {CONTACT} from './contact'
import './Availability.css'

type Schedule = {today: string; slots: string[]}
const endpoint = '/api/availability'
// Strings are local wall times in Kaslo. Never shift them to the visitor's timezone.
const dateOf = (day:string) => new Date(day+'T12:00:00Z')
const describe = (day:string, dateStyle:'full'|'medium'='full') =>
 dateOf(day).toLocaleDateString('en-CA',{dateStyle,timeZone:'UTC'})
const timeOf = (slot:string) => new Date(slot+'Z').toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'UTC'})

function requestLink(slot?:string){
 const when = slot ? describe(slot.slice(0,10))+' at '+timeOf(slot)+' (Kaslo time)' : ''
 const subject = when ? 'Grooming request for '+when : 'Grooming availability'
 const question = when ? 'could I request '+when+'?' : 'when is your next opening?'
 const body = 'Hi Bree, '+question+'\r\n\r\nDog’s name and breed: \r\nService: \r\nPhone: '
 return CONTACT.mailto+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
}

function AskBree({offline}:{offline:boolean}){
 return <div className="schedule-empty">
  <span className="schedule-icon"><Icon name="calendar"/></span>
  <div>
   <h3>{offline?'The calendar is offline':'No openings posted yet'}</h3>
   <p>Call or email Bree to ask about your dog’s next appointment.</p>
  </div>
  <div className="schedule-contact">
   <a className="button" href={requestLink()}><Icon name="mail"/>Email Bree</a>
   <a className="schedule-link" href={CONTACT.tel}>Call {CONTACT.phone}</a>
  </div>
 </div>
}

export default function Availability({ownerKey=''}:{ownerKey?:string}){
 const [data,setData] = useState<Schedule>()
 const [day,setDay] = useState('')
 const [key,setKey] = useState(ownerKey)
 const [batch,setBatch] = useState<string[] | null>(null)
 const [times,setTimes] = useState(['09:00'])
 const [error,setError] = useState('')
 const [message,setMessage] = useState('')
 const [offline,setOffline] = useState(false)
 const [busy,setBusy] = useState(false)
 const [pending,setPending] = useState('')
 const version = useRef(0)
 const editing = useRef(false)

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

 function resetFeedback(){
  setPending('')
  setMessage('')
  setError('')
 }

 function exit(){
  setKey('')
  setDay('')
  setBatch(null)
  setTimes(['09:00'])
  resetFeedback()
 }

 async function update(method:'POST'|'PUT'|'DELETE',secret:string,slots:string[]=[]){
  if(editing.current)return
  editing.current=true
  version.current++
  setBusy(true)
  setError('')
  setMessage('')
  try{
   const query = new URLSearchParams()
   slots.forEach(slot=>query.append('slot',slot))
   const response=await fetch(endpoint+(slots.length?'?'+query:''),{
    method,headers:{Authorization:'Bearer '+secret},redirect:'error'
   })
   const result=await response.json()
   if(!response.ok){
    if(response.status===401)exit()
    setError(result.error||'Unable to save. Try again.')
    return
   }
   setKey(secret)
   setData(result)
   setPending('')
   setOffline(false)
   if(method==='POST')setDay(result.today)
   if(method==='PUT'){
    setMessage(slots.length===1?'Opening published.':'Openings published.')
    setDay(slots[0].slice(0,10))
    setBatch(null)
    setTimes([''])
   }
   if(method==='DELETE')setMessage(timeOf(slots[0])+' removed.')
  }catch{setError('Could not reach the calendar. Refresh to check your changes.')}
  finally{editing.current=false;setBusy(false)}
 }

 if(!data)return <section id="availability" className="schedule wrap">
  <h2>Appointment availability</h2>
  {offline?<AskBree offline/>:<p role="status">Loading openings…</p>}
 </section>

 const {today,slots}=data
 const next=slots[0]?.slice(0,10)
 const focused=day>=today ? day : (key?today:next||today)
 const current=focused.slice(0,7)
 const first=today.slice(0,7)
 const start=dateOf(current+'-01')
 const days=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate()
 const dates=new Set(slots.map(slot=>slot.slice(0,10)))
 // A refresh can remove the last opening on the day a visitor was viewing.
 const selected=key||dates.has(focused) ? focused : slots.find(slot=>slot.startsWith(current))?.slice(0,10)||focused
 const openings=slots.filter(slot=>slot.startsWith(selected))
 const chosen=batch||[selected]
 const plan=new Set(chosen.flatMap(date=>times.filter(Boolean).map(time=>date+'T'+time)))
 const additions=Array.from(plan).filter(slot=>!slots.includes(slot))
 const showCalendar=key||(!offline&&slots.length>0)

 function choose(value:string){
  resetFeedback()
  setDay(value)
  if(batch)setBatch(batch.includes(value)?batch.filter(day=>day!==value):[...batch,value].sort())
 }
 function shift(delta:number){
  const date=new Date(start)
  date.setUTCMonth(date.getUTCMonth()+delta)
  const month=date.toISOString().slice(0,7)
  resetFeedback()
  setDay(slots.find(slot=>slot.startsWith(month))?.slice(0,10)||(month===first?today:month+'-01'))
 }

 return <section id="availability" className="schedule wrap" aria-label="Appointment availability">
  <h2>Appointment availability</h2>
  {showCalendar ? <>
   <p>{key?'Choose a date to add or remove openings.':'Select a highlighted date to request an appointment.'} All times are local to Kaslo, BC.</p>
   {offline&&<p role="alert">The calendar is offline. Wait for it to reconnect before changing openings.</p>}
   <div className="schedule-board">
    <div>
     <div className="month-line">
      <button disabled={current===first||busy} aria-label="Previous month" onClick={()=>shift(-1)}>‹</button>
      <h3 aria-live="polite">{start.toLocaleDateString('en-CA',{month:'long',year:'numeric',timeZone:'UTC'})}</h3>
      <button disabled={current==='2099-12'||busy} aria-label="Next month" onClick={()=>shift(1)}>›</button>
     </div>
     <div className="month-days">
      {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(label=><span key={label}>{label}</span>)}
      {Array.from({length:days},(_,i)=>{
       const value=current+'-'+String(i+1).padStart(2,'0')
       const open=dates.has(value)
       return <button key={value} style={i===0?{gridColumnStart:start.getUTCDay()+1}:undefined}
        disabled={busy||value<today||(!key&&!open)} aria-pressed={chosen.includes(value)}
        aria-current={value===today?'date':undefined}
        aria-label={describe(value)+(open?', available':'')} className={open?'has-time':''}
        onClick={()=>choose(value)}>{i+1}</button>
      })}
     </div>
     {key?<button className="schedule-link" disabled={busy} onClick={()=>{
      resetFeedback()
      setBatch(batch?null:[selected])
     }}>{batch?'Return to one date':'Select multiple dates'}</button>:
      next&&next!==selected&&<button className="schedule-link" onClick={()=>choose(next)}>First opening · {describe(next,'medium')}</button>}
    </div>

    <div className="day-panel">
     <h3 aria-live="polite">{batch?'Selected dates ('+batch.length+')':describe(selected)}</h3>
     {batch ? <>
      <p>Select dates on the calendar. The same start times will be published for each date.</p>
      <div className="time-list">
       {batch.map(date=><button key={date} disabled={busy} onClick={()=>choose(date)} aria-label={'Deselect '+describe(date)}>{describe(date,'medium')} ×</button>)}
      </div>
     </> : <>
      <p>{openings.length ? (key?'Published times':'Choose a time to request it by email.') : (key?'No openings posted on this date.':'No openings this month. Try another month or call Bree.')}</p>
      <div className="time-list">{openings.map(slot=>key?
       <button key={slot} disabled={busy||offline} onClick={()=>{resetFeedback();setPending(slot)}} aria-label={'Remove '+timeOf(slot)}>{timeOf(slot)} ×</button>:
       <a key={slot} href={requestLink(slot)}>{timeOf(slot)}<Icon name="mail"/></a>
      )}</div>
     </>}
     {key ? <>
      {pending&&openings.includes(pending)&&<div className="remove-time">
       <strong>Remove {timeOf(pending)}?</strong>
       <button className="schedule-link" disabled={busy||offline} onClick={()=>update('DELETE',key,[pending])}>Remove</button>
       <button className="schedule-link" disabled={busy} onClick={()=>setPending('')}>Cancel</button>
      </div>}
      <form onSubmit={e=>{e.preventDefault();void update('PUT',key,additions)}}>
       {times.map((time,index)=><div className="start-time" key={index}>
        <label>Start time{times.length>1?' '+(index+1):''}
         <input type="time" required disabled={busy} value={time} onChange={e=>{
          resetFeedback()
          setTimes(times.map((value,i)=>i===index?e.target.value:value))
         }}/>
        </label>
        {times.length>1&&<button type="button" className="schedule-link" disabled={busy}
         aria-label={'Remove start time '+(index+1)} onClick={()=>{resetFeedback();setTimes(times.filter((_,i)=>i!==index))}}>Remove</button>}
       </div>)}
       <button className="schedule-link" type="button" disabled={busy||times.includes('')} onClick={()=>{resetFeedback();setTimes([...times,''])}}>+ Add another time</button>
       {plan.size>additions.length&&<p>Times already listed will be skipped.</p>}
       {additions.length>100&&<p role="alert">Choose up to 100 openings at a time.</p>}
       <button className="button" disabled={busy||offline||!additions.length||additions.length>100||times.includes('')}>
        {additions.length>1?'Publish '+additions.length+' openings':'Publish time'}
       </button>
      </form>
      <div role="status">{message}</div>
      {error&&<p role="alert">{error}</p>}
     </> : <>
      {openings.length>0&&<p>Bree will confirm your appointment directly. An email request doesn’t reserve the time.</p>}
      <a className="schedule-link" href={CONTACT.tel}>Call {CONTACT.phone}</a>
     </>}
    </div>
   </div>
  </> : <AskBree offline={offline}/>}

  {ownerKey?null:key?<button className="schedule-link" disabled={busy} onClick={exit}>Exit owner mode</button>:
   <details className="owner-login">
    <summary>Salon owner sign-in</summary>
    <form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;void update('POST',String(new FormData(form).get('key')).trim());form.reset()}}>
     <label>Private owner key<input required type="password" name="key" autoComplete="current-password"/></label>
     <button className="button" disabled={busy}>Manage calendar</button>
    </form>
   </details>}
  {!key&&error&&<p role="alert">{error}</p>}
 </section>
}
