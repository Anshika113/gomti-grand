import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Icon from './Icon'
import { api } from '../lib/api'
import { useScrolled } from '../lib/hooks'
import { useStay } from '../lib/stay'

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/rooms', label: 'Rooms' },
  { to: '/dining', label: 'Dining' },
  { to: '/meetings', label: 'Meetings' },
  { to: '/book', label: 'Book' },
]

export default function Header() {
  const { hotel } = useStay()
  const stuck = useScrolled(10)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  // Lock the page behind the drawer, otherwise iOS scrolls the body underneath.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <header className={`hdr ${stuck ? 'is-stuck' : ''} ${pathname === '/admin' ? 'is-solid' : ''}`}>
        <div className="hdr__in">
          <Link to="/" className="brand" aria-label="The Gomti Grand, home">
            <span className="brand__mark" aria-hidden="true">GG</span>
            <span>
              <span className="brand__name">The Gomti Grand</span>
              <span className="brand__sub">Gomti Nagar · Lucknow</span>
            </span>
          </Link>

          <nav className="nav" aria-label="Primary">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'is-active' : '')}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hdr__cta">
            <a
              className="hdr__tel"
              href={`tel:${hotel?.phone_dial || '+915224001200'}`}
              onClick={() => api.track('call', pathname, 'header')}
            >
              <Icon name="phone" size={15} />
              {hotel?.phone || '+91 522 400 1200'}
            </a>
            <Link to="/book" className="btn btn--amber btn--sm">
              Book direct
            </Link>
            <button
              className={`burger ${open ? 'is-open' : ''}`}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div className={`drawer ${open ? 'is-open' : ''}`} hidden={!open}>
        <div className="wrap">
          {[...LINKS, { to: '/packages', label: 'Packages' }].map((l) => (
            <Link key={l.to} to={l.to}>
              {l.label} <span><Icon name="chevron" size={16} /></span>
            </Link>
          ))}
          <div className="row" style={{ marginTop: 20 }}>
            <a
              className="btn btn--ghost"
              href={`tel:${hotel?.phone_dial || '+915224001200'}`}
              onClick={() => api.track('call', pathname, 'drawer')}
              style={{ flex: 1 }}
            >
              <Icon name="phone" size={16} /> Call
            </a>
            <Link to="/book" className="btn btn--amber" style={{ flex: 1 }}>
              Book direct
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
