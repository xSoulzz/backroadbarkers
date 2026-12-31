import { useState } from 'react'
import Availability from './Availability'
import { CONTACT } from './contact'
import './ContactPage.css'
import { Icon } from './components'

export default function ContactPage() {
 const [mapOpen,setMapOpen]=useState(false)
 return <div className="contact-page">
  <section className="page-intro wrap">
   <p className="eyebrow"><Icon name="paw"/>Kaslo, British Columbia</p>
   <h1>Contact <span>Bree</span></h1>
   <p>Choose an opening below or get in touch about your dog’s next visit. Bree confirms each appointment personally.</p>
  </section>
  <Availability/>
  <section className="contact-options wrap" aria-label="Contact the salon">
   <div>
    <h2>Plan a visit</h2>
    <p>Tell me your dog’s name and breed, the service you’d like and a few dates that work for you.</p>
    <a href={CONTACT.tel}><Icon name="phone"/>{CONTACT.phone}</a>
    <a href={CONTACT.mailto}><Icon name="mail"/>{CONTACT.email}</a>
    <a href={CONTACT.messenger} target="_blank" rel="noopener noreferrer">
     <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 2C6.3 2 2 6.1 2 11.7c0 3 1.3 5.6 3.6 7.4V23l3.6-2a11 11 0 0 0 2.8.4c5.7 0 10-4.1 10-9.7S17.7 2 12 2Z"/>
      <path fill="white" d="m5 15 6-6.5 3 2.7 5-2.7-6 6.5-3-2.7Z"/>
     </svg>
     Message Bree on Facebook
    </a>
   </div>
   <div>
    <h2>Find the salon</h2>
    <p>{CONTACT.address}</p>
    <div className="map-actions">
     <a href={CONTACT.maps} target="_blank" rel="noopener noreferrer" aria-label="Get directions in Google Maps"><Icon name="pin"/>Get directions</a>
     <button aria-controls="salon-map" aria-expanded={mapOpen} onClick={()=>setMapOpen(!mapOpen)}>
      {mapOpen?'Hide map':'Show map'}
     </button>
    </div>
    {mapOpen && <iframe id="salon-map"
     title={'Map of Backroad Barkers at '+CONTACT.address}
     src={'https://www.google.com/maps?q='+CONTACT.destination+'&z=15&output=embed'}
     loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/>}
   </div>
  </section>
 </div>
}
