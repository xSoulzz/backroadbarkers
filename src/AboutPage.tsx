import { Icon, SectionTitle } from './components'
import { BookingCTA } from './site'
import { CONTACT } from './contact'
import bree from './assets/gallery/bree-doodle.jpg'
import collie from './assets/gallery/bree-collie.jpg'
import './AboutPage.css'

export function MeetBree({home = false}: {home?: boolean}) {
  return <section className="meet-bree">
    <div className="wrap bree-inner">
      <div className="bree-photo">
        <img src={bree} alt="Bree, owner and groomer at Backroad Barkers, smiling with a freshly groomed doodle"
          loading={home ? 'lazy' : 'eager'} width="960" height="1280"/>
        <Icon name="paw"/>
      </div>
      <div className="bree-copy">
        <p className="eyebrow">Owner &amp; groomer</p>
        {home ? <SectionTitle>Meet Bree</SectionTitle> : <h1>Hi, I’m <span>Bree!</span></h1>}
        <p>I’m the owner and groomer at Backroad Barkers in Kaslo,&nbsp;BC. I work with one dog at a time, so I can get to know what helps your pup feel comfortable.</p>
        <p>Some dogs need a little longer to get used to the dryer. Others prefer a break between paws. Tell me what works for your dog and we’ll take it at their pace.</p>
        {home ? <a className="button" href="/about">More about me <Icon name="arrow"/></a> : <BookingCTA/>}
      </div>
    </div>
  </section>
}

export default function AboutPage() {
  return <>
    <MeetBree/>
    <section className="wrap bree-inner philosophy">
      <div className="bree-copy">
        <p className="eyebrow"><Icon name="paw"/>My approach</p>
        <h2>Humanity over vanity.</h2>
        <p>Whether you’re here for a quick tidy or a full groom, your dog’s comfort comes first. We’ll talk about their coat, your favourite cut and what you can manage between visits.</p>
        <p>I use natural, dog-friendly products. If your dog has sensitive skin or a favourite shampoo, let me know when you book.</p>
        <p>Have a question about your first visit? Call me at <a href={CONTACT.tel}>{CONTACT.phone}</a>. I’m happy to help you plan.</p>
        <a className="text-link" href="/services">Explore services &amp; pricing <Icon name="arrow"/></a>
      </div>
      <div className="bree-photo"><img src={collie} alt="Bree giving a relaxed collie a cuddle" loading="lazy" width="960" height="1280"/></div>
    </section>
  </>
}
