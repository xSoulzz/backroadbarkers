import { ComingSoon, Icon, SectionTitle } from './components'
import { BookingCTA } from './site'
import { bath, coatCare, dental, glands, groom, nails, trims } from './services'
import schnauzer from './assets/gallery/schnauzer.jpg'
import './ServicesPage.css'

export function ServicePreview() {
  const featured = [groom, bath, nails, dental]
  return <section id="services" className="service-preview wrap">
    <div className="section-row">
      <SectionTitle>Our services</SectionTitle>
      <a className="text-link" href="/services">View pricing <Icon name="arrow"/></a>
    </div>
    <div className="preview-grid">
      {featured.map(service => <a key={service.id} className="preview-card" href={'/services#' + service.id}>
        <div className="preview-visual">
          {service === groom
            ? <img src={schnauzer} alt="Freshly groomed schnauzer with a neatly rounded beard" loading="lazy"/>
            : <span className={'service-photo photo-' + service.id} aria-hidden="true"/>}
          {service === dental && <ComingSoon/>}
        </div>
        <div className="preview-caption">
          <div><h3>{service.name}</h3><p>{service.price}{service === dental && ' first visit'}</p></div>
          <Icon name="diagonal"/>
        </div>
      </a>)}
    </div>
  </section>
}

function DentalCare() {
  return <section id={dental.id} className="dental-care" aria-labelledby="dental-title">
    <div className="wrap dental-layout">
      <div className="dental-summary">
        <ComingSoon/>
        <h2 id="dental-title">Non-anesthetic teeth cleaning</h2>
        <p>For dogs and cats. Appointments aren’t open yet.</p>
        <div className="dental-prices">
          <div><strong>{dental.price}</strong>First visit</div>
          <div><strong>{dental.upkeep}</strong>Each follow-up on a 6-month schedule</div>
        </div>
        <a className="text-link" href="/gallery?category=Dental">See before &amp; after photos <Icon name="arrow"/></a>
      </div>
      <div className="dental-details">
        <h3>Healthy smiles, happier pets!</h3>
        <p>Your pet’s oral health is part of their overall well-being. Regular brushing at home is a great habit for both dogs and cats, but plaque and tartar can still build up.</p>
        <p>Our goal is to provide gentle, thorough care in a calm setting. We take our time, watch for signs of stress and treat every pet with patience, kindness and respect.</p>
        <p className="care-scope">This cosmetic cleaning focuses on visible plaque and tartar above the gumline. We don’t diagnose or treat dental disease, perform extractions or replace professional veterinary dental care.</p>
        <details>
          <summary>Putting your pet’s health first</summary>
          <p>Every pet gets an initial assessment before cleaning. If we notice loose teeth, signs of infection or significant dental disease, or anything else that concerns us, we’ll recommend following up with your veterinarian.</p>
        </details>
        <details>
          <summary>Why is dental care so important?</summary>
          <p>Bad breath, yellow or brown tartar and irritated gums can be signs of dental problems that affect your pet’s comfort and overall health. Without regular dental care, plaque and tartar can accumulate, potentially leading to gum disease, discomfort and other complications.</p>
          <p>Talk to your veterinarian about dental exams, cleaning and home care. A healthy mouth helps your furry family member feel their best, and every pet deserves a healthy, happy smile.</p>
        </details>
      </div>
    </div>
  </section>
}

export default function ServicesPage() {
  return <div className="services-page">
    <div className="page-intro wrap">
      <p className="eyebrow"><Icon name="paw"/>Backroad Barkers</p>
      <h1>Services <span>&amp; pricing</span></h1>
      <p>Starting prices vary with coat, size and condition. Bree will confirm the price with you before your visit.</p>
    </div>
    <div className="wrap price-menu">
      <article className="groom-feature" id={groom.id}>
        <div className="groom-picture">
          <img src={schnauzer} alt="A schnauzer on Bree’s grooming table after a full groom"/>
        </div>
        <div className="groom-details">
          <div className="service-line"><h2>{groom.name}</h2><strong>{groom.price}</strong></div>
          <p>{groom.description}</p>
          <h3>Every full groom includes</h3>
          <ul>{groom.included.map(item => <li key={item}><Icon name="check"/>{item}</li>)}</ul>
          <p>Ear hair removal by request. Anal gland expression is {glands.price} extra.</p>
          <BookingCTA label="Book a groom"/>
        </div>
      </article>
      <div className="menu-columns">
        <section>
          <SectionTitle>Coat care</SectionTitle>
          {coatCare.map(service => <article key={service.id} id={service.id}>
            <div className="service-line"><h3>{service.name}</h3><strong>{service.price}</strong></div>
            <p>{service.description}</p>
          </article>)}
        </section>
        <section>
          <SectionTitle>Trims &amp; extras</SectionTitle>
          {trims.map(service => <article key={service.id} id={service.id}>
            <div className="service-line"><h3>{service.name}</h3><strong>{service.price}</strong></div>
            {service.description && <p>{service.description}</p>}
          </article>)}
          <p>Ask Bree about conditioning treatments, extra coat and skin care or a deodorizing finish.</p>
          <BookingCTA label="Check availability"/>
        </section>
      </div>
    </div>
    <DentalCare/>
  </div>
}
