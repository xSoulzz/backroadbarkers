import { Icon } from './components'

export function BookingCTA({className = '', label = 'Book an appointment'}: {className?: string; label?: string}) {
  return <a className={`button ${className}`} href="/contact#availability">
    <Icon name="calendar"/>{label}
  </a>
}

export function ThemeToggle({night, onToggle}: {night: boolean; onToggle: () => void}) {
  const label = night ? 'Switch to day mode' : 'Switch to night mode'
  return <button className="theme-toggle" aria-label={label} title={label} onClick={onToggle}>
    <Icon name={night ? 'sun' : 'moon'}/>
  </button>
}
