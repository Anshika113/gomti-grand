import { useLocation } from 'react-router-dom'
import Icon from './Icon'
import { api } from '../lib/api'
import { useStay } from '../lib/stay'
import { pretty, waLink } from '../lib/format'

/**
 * Floating WhatsApp button, on every page, with a message pre-filled for the
 * page the guest is on — an enquiry that arrives already saying what it is
 * about gets answered faster, and that is the whole conversion story in India.
 */
const MESSAGES = {
  '/': (s) => `Hi, I'd like to check availability at The Gomti Grand for ${pretty(s.check_in)} – ${pretty(s.check_out)}, ${s.guests} guest(s).`,
  '/rooms': (s) => `Hi, I'm looking at rooms at The Gomti Grand for ${pretty(s.check_in)} – ${pretty(s.check_out)}. Can you confirm the best direct rate?`,
  '/packages': () => `Hi, I'd like details on your stay packages at The Gomti Grand.`,
  '/dining': () => `Hi, I'd like to reserve a table at The Gomti Grand.`,
  '/meetings': () => `Hi, I'd like a quote for an event at The Gomti Grand. Details: `,
  '/book': (s) => `Hi, I'm booking ${pretty(s.check_in)} – ${pretty(s.check_out)} at The Gomti Grand and need help with the last step.`,
}

export default function WhatsAppFloat() {
  const { pathname } = useLocation()
  const { stay, hotel } = useStay()

  if (pathname.startsWith('/admin')) return null

  const build = MESSAGES[pathname] || MESSAGES['/']
  const href = waLink(hotel?.whatsapp || '919151001200', build(stay))

  return (
    <a
      className="wa-float"
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
      onClick={() => api.track('whatsapp', pathname, 'float')}
    >
      <span className="wa-float__pulse" aria-hidden="true" />
      <Icon name="whatsapp" size={24} />
      <span className="wa-float__txt">WhatsApp us</span>
    </a>
  )
}
