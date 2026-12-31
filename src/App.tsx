import { useEffect, useRef, useState } from 'react'
import { Brand, Icon } from './components'
import { BookingCTA, ThemeToggle } from './site'
import { CONTACT } from './contact'
import { Blog } from './Blog'
import HomePage from './HomePage'
import Owner from './Owner'
import ContactPage from './ContactPage'
import GalleryPage from './GalleryPage'
import AboutPage from './AboutPage'
import ServicesPage from './ServicesPage'
import './App.css'
import './Header.css'
import './Night.css'

const year = new Date().getFullYear()
const routes = [
  { path: '/', label: 'Home', title: 'Dog grooming in Kaslo, BC', page: HomePage },
  { path: '/services', label: 'Services', title: 'Grooming services & prices', page: ServicesPage },
  { path: '/about', label: 'About', title: 'Meet Bree', page: AboutPage },
  { path: '/gallery', label: 'Gallery', title: 'Salon gallery', page: GalleryPage },
  { path: '/blog', label: 'Blog', title: 'Notes from Bree', page: Blog },
  { path: '/contact', label: 'Contact', title: 'Appointments & contact', page: ContactPage },
]
const owner = { path: '/owner', label: 'Owner sign-in', title: 'Salon desk', page: Owner }
const route = [...routes, owner].find(({path}) => path === location.pathname.replace(/\/$/, '')) ?? routes[0]

function Header() {
  const [menu, setMenu] = useState(false)
  const header = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!menu) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenu(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])
  return <header className="site-header" id="home" ref={header}
    onBlur={event => {if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(false)}}>
    <div className="header-inner wrap">
      <Brand/>
      <button ref={trigger} className="mobile-toggle" aria-controls="primary-navigation"
        aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>
        <Icon name={menu ? 'close' : 'menu'}/>
      </button>
      <nav id="primary-navigation" className={menu ? 'navigation is-open' : 'navigation'} aria-label="Main navigation">
        {routes.map(item => <a key={item.path} aria-current={item === route ? 'page' : undefined}
          href={item.path} onClick={() => setMenu(false)}>{item.label}</a>)}
        <a className="menu-phone" href={CONTACT.tel}><Icon name="phone"/>{CONTACT.phone}</a>
      </nav>
      <BookingCTA className="header-book" label="Book now"/>
    </div>
  </header>
}

function Footer() {
  const [night, setNight] = useState(document.documentElement.dataset.theme === 'night')
  function toggleTheme() {
    const next = !night
    document.documentElement.dataset.theme = next ? 'night' : 'day'
    document.documentElement.style.colorScheme = next ? 'dark' : 'light'
    try {localStorage.setItem('barkers-theme', next ? 'night' : 'day')} catch { /* Session-only preference. */ }
    setNight(next)
  }
  return <footer id="contact" className="site-footer">
    <div className="wrap">
      <div className="footer-columns">
        <div><Brand/><a className="follow" href={CONTACT.facebook} target="_blank" rel="noreferrer"><Icon name="facebook"/>Follow us on Facebook</a></div>
        <nav aria-label="Footer">{routes.map(item => <a key={item.path} href={item.path}>{item.label}</a>)}</nav>
        <div className="footer-contact">
          <a href={CONTACT.tel}><Icon name="phone"/>{CONTACT.phone}</a>
          <a href={CONTACT.mailto}><Icon name="mail"/>{CONTACT.email}</a>
          <a href={CONTACT.maps} target="_blank" rel="noreferrer"><Icon name="pin"/>{CONTACT.address}</a>
        </div>
      </div>
      <div className="footer-base">
        <small>© {year} Backroad Barkers</small>
        <a href="/owner">Owner sign-in</a>
        <ThemeToggle night={night} onToggle={toggleTheme}/>
      </div>
    </div>
  </footer>
}

export default function App() {
  useEffect(() => {
    document.title = route.title + ' | Backroad Barkers'
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
  }, [])
  const Page = route.page
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header/>
    <main id="main"><Page/></main>
    <Footer/>
  </>
}
