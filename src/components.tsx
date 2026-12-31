import type { ReactNode } from 'react'

const icons = {
  paw: <g fill="currentColor" stroke="none">
    <ellipse cx="8.5" cy="5" rx="2.55" ry="3.6" transform="rotate(-13 8.5 5)"/>
    <ellipse cx="15.5" cy="5" rx="2.55" ry="3.6" transform="rotate(13 15.5 5)"/>
    <ellipse cx="3.4" cy="10.4" rx="2.55" ry="3.45" transform="rotate(-26 3.4 10.4)"/>
    <ellipse cx="20.6" cy="10.4" rx="2.55" ry="3.45" transform="rotate(26 20.6 10.4)"/>
    <path d="M12 10c-3.5 0-7.6 5.7-7.6 8.6 0 2.3 1.8 3.9 4 3.5 1.8-.3 2.2-.9 3.6-.9s1.8.6 3.6.9c2.2.4 4-1.2 4-3.5C19.6 15.7 15.5 10 12 10Z"/>
  </g>,
  phone: <path d="M5 3h3l1.9 5.4-2.4 2.2a14 14 0 0 0 6 6l2.2-2.4L21 16v3c0 2.6-3.7 2.7-7.2 1C9.2 17.9 6.2 14.8 4 10.2 2.4 6.7 2.4 3 5 3Z"/>,
  calendar: <><rect x="3" y="4.6" width="18" height="16.5" rx="3"/><path d="M7.5 2.5v4m9-4v4M3 10h18M7.8 14H8m3.9 0h.2m4 0h.1m-8.4 3.4H8m3.9 0h.2"/></>,
  arrow: <path d="M3.5 12h17m-6.5-6.5 6.5 6.5-6.5 6.5"/>,
  down: <path d="M12 4v16m-6-6 6 6 6-6"/>,
  diagonal: <path d="M5 19 19 5M6 5h13v13"/>,
  pin: <><path d="M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 0 1 15 0Z"/><circle cx="12" cy="10" r="2.6"/></>,
  menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  close: <path d="m5 5 14 14M5 19 19 5"/>,
  heart: <path d="M12 21S2 15 2 8c0-6 8-7 10-2 2-5 10-4 10 2 0 7-10 13-10 13Z"/>,
  bath: <path d="M2 11h20l-2 8H5Zm3 8-1 3m15-3 1 3M5 11V5a3 3 0 0 1 6 0M8 5h6"/>,
  scissors: <><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8 8 13 13M8 16 21 3"/></>,
  tooth: <path d="M12 4C0-3 3 13 5 20c2 6 3-7 7-7s5 13 7 7C21 13 24-3 12 4Z"/>,
  brush: <path d="m14 3 7 7-6 6-7-7Zm-6 8-6 7a2 2 0 0 0 3 3l7-6M13 6l5 5M11 8l5 5"/>,
  mail: <><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></>,
  facebook: <path stroke="none" fill="currentColor" d="M22 12A10 10 0 1 0 10.4 21.87v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.3.2 2.3.2v2.5h-1.3c-1.25 0-1.6.76-1.6 1.56V12h2.8l-.45 2.87H13.6v7A10 10 0 0 0 22 12Z"/>,
  moon: <path d="M21 13.2A9 9 0 1 1 10.8 3 7.15 7.15 0 0 0 21 13.2Z"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,
  check: <path d="m4 12 5 5L20 6"/>,
}
export type IconName = keyof typeof icons
export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  return <svg className={`icon ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

export function Brand() {
  return <a className="brand" href="/" aria-label="Backroad Barkers home">
    <img src="/backroad-barkers.jpg" width="84" height="84" alt="Backroad Barkers Dog Grooming logo"/>
    <span>Backroad Barkers<small>Dog Grooming</small></span>
  </a>
}

export function Rays({className = ''}: {className?: string}) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 60 56" fill="currentColor">
    <path d="M9 34C6 31 9 22 9 6c0-7 10-7 9 1-1 7-4 22-7 26-.5 1-1 2-2 1Zm10 5c-1-2 12-21 17-25 5-5 11 2 6 7-5 4-19 18-22 19Zm6 9c0-2 21-10 28-11 7-1 8 8 2 8-5 1-28 6-30 5Z"/>
  </svg>
}

export function SectionTitle({children}: {children: ReactNode}) {
  return <h2 className="section-title">{children}<Rays/></h2>
}

export function ComingSoon() {
  return <span className="coming-soon">Coming soon</span>
}
