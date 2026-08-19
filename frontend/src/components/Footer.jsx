import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon'
import { api } from '../lib/api'
import { useStay } from '../lib/stay'

/**
 * NAP lives here as selectable text, never inside an image — Google reads this
 * block to match the site against the Business Profile. Hours are text too.
 */
export default function Footer() {
  const { hotel } = useStay()
  const { pathname } = useLocation()
  if (!hotel) return null

  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr__top">
          <div>
            <div className="brand" style={{ marginBottom: 18 }}>
              <span className="brand__mark" aria-hidden="true">GG</span>
              <span>
                <span className="brand__name">The Gomti Grand</span>
                <span className="brand__sub">Gomti Nagar · Lucknow</span>
              </span>
            </div>

            <address className="ftr__nap">
              <b>{hotel.name}</b>
              <br />
              {hotel.address.street}
              <br />
              {hotel.address.locality}, {hotel.address.region} {hotel.address.postal_code}
              <br />
              <a href={`tel:${hotel.phone_dial}`} onClick={() => api.track('call', pathname, 'footer')}>
                {hotel.phone}
              </a>
              {' · '}
              <a href={`mailto:${hotel.email}`}>{hotel.email}</a>
            </address>

            <p style={{ fontSize: '.86rem', marginTop: 14 }}>
              Front desk: <b style={{ color: '#fff' }}>{hotel.front_desk_hours}</b>
              <br />
              Reservations: <b style={{ color: '#fff' }}>{hotel.reservations_hours}</b>
              <br />
              Check-in {hotel.check_in_time} · Check-out {hotel.check_out_time}
            </p>

            <div className="ftr__pay" aria-label="Payments accepted">
              {hotel.payments.map((p) => (
                <span key={p}>{p}</span>
              ))}
            </div>
          </div>

          <div>
            <h4>Hotel</h4>
            <ul>
              <li><Link to="/rooms">Rooms &amp; rates</Link></li>
              <li><Link to="/packages">Packages</Link></li>
              <li><Link to="/dining">Dining</Link></li>
              <li><Link to="/meetings">Meetings &amp; events</Link></li>
              <li><Link to="/book">Book direct</Link></li>
              <li><Link to="/admin">Owner dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4>Getting here</h4>
            <ul className="ftr__dist">
              {hotel.distances.map((d) => (
                <li key={d.place}>
                  <span>{d.place}</span>
                  <b>{d.km} km · {d.drive}</b>
                </li>
              ))}
            </ul>
            <a
              className="link-arrow"
              style={{ marginTop: 14, display: 'inline-flex' }}
              href={hotel.map_directions}
              target="_blank"
              rel="noreferrer"
              onClick={() => api.track('directions', pathname, 'footer')}
            >
              Get directions <Icon name="arrow" size={15} />
            </a>
          </div>

          <div>
            <h4>Find us</h4>
            <iframe
              className="ftr__map"
              title="Map to The Gomti Grand, Gomti Nagar, Lucknow"
              src={hotel.map_embed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <p style={{ fontSize: '.82rem', marginTop: 12 }}>
              Listed on Google, JustDial, Sulekha and IndiaMART with this exact name, address and phone number.
            </p>
          </div>
        </div>

        <div className="ftr__bot">
          <span>© {new Date().getFullYear()} {hotel.legal_name}. All rights reserved.</span>
          <span style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/privacy">Cancellation policy</Link>
            <span>GSTIN 09AABCG1234M1Z5</span>
          </span>
        </div>
        <div style={{ textAlign: 'center', padding: '14px 0 calc(16px + env(safe-area-inset-bottom))', fontSize: '.82rem', color: 'rgba(244, 244, 241, 0.5)', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
          Design &amp; Developed by <a href="tel:+918604438328" style={{ color: 'var(--amber)', fontWeight: 600 }}>Anshika</a>
        </div>
      </div>
    </footer>
  )
}
