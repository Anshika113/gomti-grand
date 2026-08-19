import { useCallback, useEffect, useRef, useState } from 'react'

/** One source of truth for motion consent — every animated hook checks it. */
export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useMediaQuery(query) {
  const [match, setMatch] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches
  )
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = (e) => setMatch(e.matches)
    setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

/**
 * Scroll reveal. Adds .is-in once, then unobserves — no repeated work while
 * the user scrolls back and forth.
 */
export function useReveal(options = {}) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      el.classList.add('is-in')
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-in')
          io.unobserve(el)
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px', ...options }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

/**
 * 3D tilt with a moving glare. Pointer-only (skipped on touch and when the
 * user asked for reduced motion), writes CSS custom properties so the browser
 * stays on the compositor — no React re-render per mouse move.
 */
export function useTilt({ max = 7, lift = -6, scale = 1 } = {}) {
  const ref = useRef(null)
  const frame = useRef(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const onMove = (e) => {
      cancelAnimationFrame(frame.current)
      frame.current = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width
        const py = (e.clientY - r.top) / r.height
        el.style.setProperty('--tx', ((px - 0.5) * max * 2).toFixed(2))
        el.style.setProperty('--ty', ((0.5 - py) * max * 2).toFixed(2))
        el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`)
        el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`)
      })
    }
    const onEnter = () => {
      el.style.setProperty('--lift', `${lift}px`)
      el.style.setProperty('--glare', '1')
      if (scale !== 1) el.style.setProperty('--tscale', scale)
    }
    const onLeave = () => {
      cancelAnimationFrame(frame.current)
      el.style.setProperty('--tx', '0')
      el.style.setProperty('--ty', '0')
      el.style.setProperty('--lift', '0px')
      el.style.setProperty('--glare', '0')
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame.current)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [max, lift, scale])

  return ref
}

/** Pointer-driven parallax for the hero stack (desktop only). */
export function useScene({ strength = 5 } = {}) {
  const ref = useRef(null)
  const frame = useRef(0)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)').matches) return

    const onMove = (e) => {
      cancelAnimationFrame(frame.current)
      frame.current = requestAnimationFrame(() => {
        const px = e.clientX / window.innerWidth - 0.5
        const py = e.clientY / window.innerHeight - 0.5
        el.style.setProperty('--rx', (px * strength * 2).toFixed(2))
        el.style.setProperty('--ry', (py * strength * 2).toFixed(2))
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame.current)
      window.removeEventListener('pointermove', onMove)
    }
  }, [strength])

  return ref
}

/** Slow background drift on scroll. Transform only, so it never triggers layout. */
export function useParallax({ factor = 0.12, max = 70 } = {}) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const y = Math.min(max, window.scrollY * factor)
        el.style.setProperty('--par-y', `${y.toFixed(1)}px`)
        ticking = false
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [factor, max])
  return ref
}

/** Count-up for savings figures. Eased, and instant if motion is reduced. */
export function useCountUp(value, { duration = 900 } = {}) {
  const [display, setDisplay] = useState(value)
  const from = useRef(value)

  useEffect(() => {
    // A hidden tab pauses requestAnimationFrame, which would leave a rate
    // frozen at ₹0 until the user came back. Never animate a price we cannot
    // finish animating — snap to the real number instead.
    if (prefersReducedMotion() || document.hidden) {
      setDisplay(value)
      from.current = value
      return
    }
    const start = performance.now()
    const a = from.current
    const b = value
    if (a === b) return
    let raf = 0
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(a + (b - a) * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
      else from.current = b
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])

  return display
}

/** Small data hook so pages stay declarative. */
export function useApi(fn, deps = [], initial = null) {
  const [data, setData] = useState(initial)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const run = useCallback(() => {
    let alive = true
    setLoading(true)
    fn()
      .then((d) => alive && (setData(d), setError(null)))
      .catch((e) => alive && setError(e))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(run, [run])
  return { data, loading, error, reload: run }
}

/** Sticky header state. */
export function useScrolled(threshold = 12) {
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])
  return stuck
}
