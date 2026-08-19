import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'

import Header from './components/Header'
import AvailabilityBar from './components/AvailabilityBar'
import BestRateStrip from './components/BestRateStrip'
import WhatsAppFloat from './components/WhatsAppFloat'
import Footer from './components/Footer'

import Home from './pages/Home'
import Rooms from './pages/Rooms'
import Packages from './pages/Packages'
import Dining from './pages/Dining'
import Meetings from './pages/Meetings'
import Book from './pages/Book'
import Admin from './pages/Admin'
import Privacy from './pages/Privacy'
import NotFound from './pages/NotFound'

/** Router default is to keep the old scroll position; on a hotel site that
 *  drops you halfway down the next page. Reset unless there is a hash. */
function ScrollTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) return
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Header />
      <AvailabilityBar />
      <main id="main">
        {/* Signature element: sits directly under the availability bar on every
            public page, so the direct-vs-OTA number is never more than a glance
            away. It scrolls with the content; the bar above it does not. */}
        <BestRateStrip />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/dining" element={<Dining />} />
          <Route path="/meetings" element={<Meetings />} />
          <Route path="/book" element={<Book />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <WhatsAppFloat />
      <Footer />
    </>
  )
}
