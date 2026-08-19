import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from './api'
import { addDays, iso, nightsBetween } from './format'

/**
 * One shared "stay" — dates, guests, rooms — plus the hotel record.
 * The availability bar writes it, every page reads it, so a rate quoted on the
 * home page is the same rate on the booking page. No prop drilling, no refetch.
 */
const StayCtx = createContext(null)

const defaultStay = () => ({
  check_in: iso(addDays(new Date(), 6)),
  check_out: iso(addDays(new Date(), 7)),
  guests: 2,
  rooms: 1,
})

export function StayProvider({ children }) {
  const [hotel, setHotel] = useState(null)
  const [stay, setStay] = useState(defaultStay)
  const [quote, setQuote] = useState(null)     // headline rate for the strip
  const [results, setResults] = useState(null) // last availability search
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    let alive = true
    api
      .hotel()
      .then((h) => {
        if (!alive) return
        setHotel(h)
        setStay((s) => ({ ...s, check_in: h.default_check_in, check_out: h.default_check_out }))
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  // Keep the headline comparison in sync with whatever dates are on screen.
  useEffect(() => {
    let alive = true
    api
      .compare({ check_in: stay.check_in, check_out: stay.check_out })
      .then((q) => alive && setQuote(q))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [stay.check_in, stay.check_out])

  const update = useCallback((patch) => {
    setStay((s) => {
      const next = { ...s, ...patch }
      // Checkout must always stay ahead of check-in.
      if (new Date(next.check_out) <= new Date(next.check_in)) {
        next.check_out = iso(addDays(new Date(next.check_in), 1))
      }
      return next
    })
  }, [])

  const checkRates = useCallback(async () => {
    setChecking(true)
    try {
      const r = await api.availability(stay)
      setResults(r)
      return r
    } finally {
      setChecking(false)
    }
  }, [stay])

  const value = useMemo(
    () => ({
      hotel,
      stay,
      update,
      quote,
      results,
      checking,
      checkRates,
      nights: nightsBetween(stay.check_in, stay.check_out),
    }),
    [hotel, stay, update, quote, results, checking, checkRates]
  )

  return <StayCtx.Provider value={value}>{children}</StayCtx.Provider>
}

export function useStay() {
  const ctx = useContext(StayCtx)
  if (!ctx) throw new Error('useStay must be used inside <StayProvider>')
  return ctx
}
