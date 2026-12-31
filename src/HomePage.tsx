import { Icon, Rays, SectionTitle } from './components'
import { BookingCTA } from './site'
import { CONTACT } from './contact'
import { MeetBree } from './AboutPage'
import { ServicePreview } from './ServicesPage'
import { Blog } from './Blog'
import portrait from './assets/hero-doodle.webp'
import collie from './assets/gallery/collie-comparison.jpg'
import outdoors from './assets/gallery/schnauzer-outdoors.jpg'
import hug from './assets/gallery/bree-collie.jpg'

function Portrait() {
  return <div className="portrait">
    <div className="portrait-backdrop"/>
    <svg className="hero-heart" viewBox="0 0 94 95" aria-hidden="true">
      <path d="M51 86C41 66 5 51 6 24 7-1 37 5 46 33 52 10 70 4 82 15 98 32 69 65 50 81" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
    <Rays className="hero-rays"/>
    <svg className="hero-twinkle" viewBox="0 0 78 80" fill="currentColor" aria-hidden="true">
      <path d="M32 10Q35 41 61 46Q35 50 32 80Q28 50 2 46Q28 42 32 10M64 0Q66 15 78 17Q66 19 64 34Q62 19 50 17Q62 15 64 0"/>
    </svg>
    <img src={portrait} alt="A fluffy apricot doodle in a purple bandana" fetchPriority="high" width="1254" height="1254"/>
  </div>
}

function Hero() {
  return <section className="hero" aria-labelledby="hero-title">
    <div className="hero-inner wrap">
      <div className="hero-copy">
        <p className="eyebrow"><Icon name="paw"/>Dog grooming in Kaslo, BC</p>
        <h1 id="hero-title">Fresh cuts.<br/><span>Happy pups.</span></h1>
        <p className="hero-description">Gentle, one-on-one grooming with Bree, from a quick nail trim to a full haircut and fluffy dry.</p>
        <div className="hero-buttons">
          <BookingCTA label="Book a visit"/>
          <a href="#services" className="button outline">Our services <Icon name="down"/></a>
        </div>
      </div>
      <Portrait/>
    </div>
    <svg className="wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
      <path fill="currentColor" d="M0 39C225 101 390-9 644 31S1000 101 1440 10V80H0Z"/>
    </svg>
  </section>
}

export default function HomePage() {
  return <>
    <Hero/>
    <ServicePreview/>
    <MeetBree home/>
    <section className="home-gallery wrap">
      <div className="section-row">
        <SectionTitle>In the salon</SectionTitle>
        <a className="text-link" href="/gallery">View gallery <Icon name="arrow"/></a>
      </div>
      <div className="salon-strip">
        <a href="/gallery?category=Before%20%26%20After">
          <img src={collie} alt="Collie before and after grooming" loading="lazy"/>
          <span>Before &amp; after <Icon name="diagonal"/></span>
        </a>
        <a href="/gallery?category=Behind%20the%20Scenes">
          <img src={hug} alt="Bree giving a collie a cuddle" loading="lazy"/>
          <span>Behind the scenes <Icon name="diagonal"/></span>
        </a>
        <a href="/gallery?category=Happy%20Clients">
          <img src={outdoors} alt="Freshly trimmed schnauzer out in the sunshine" loading="lazy"/>
          <span>Happy clients <Icon name="diagonal"/></span>
        </a>
      </div>
    </section>
    <Blog home/>
    <div className="visit-strip">
      <div className="wrap">
        <section className="book-visit">
          <h2>Ready for a fresh cut?</h2>
          <p>Find an opening and request a time with Bree.</p>
          <div className="visit-actions">
            <BookingCTA label="Check availability"/>
            <a href={CONTACT.tel} className="text-link"><Icon name="phone"/>Call Bree</a>
          </div>
        </section>
        <section className="client-reviews" id="reviews" aria-labelledby="reviews-title">
          <h2 id="reviews-title">What the <span>two-footed</span> people have to say</h2>
          {['Facebook','Google'].map(platform => <div key={platform}>
            {platform}
            <span aria-hidden="true">★★★★★</span>
            <strong>5/5</strong>
          </div>)}
        </section>
      </div>
    </div>
  </>
}
