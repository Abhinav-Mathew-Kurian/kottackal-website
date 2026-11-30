import { useEffect, useRef, useState } from 'react'

/* Counts once when it comes into view and lands on the exact value.
   The final value is what renders without JS and under reduced motion. */
export default function Count({ from = 0, to, decimals = 0, duration = 1600, suffix = '' }) {
  const ref = useRef(null)
  const [val, setVal] = useState(to)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    let raf
    setVal(from)
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      let start
      const tick = (now) => {
        start ??= now
        const k = Math.min(1, (now - start) / duration)
        setVal(from + (to - from) * (1 - Math.pow(1 - k, 4)))
        if (k < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { rootMargin: '0px 0px -15% 0px' })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [from, to, duration])
  const text = val.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  return <span ref={ref} className="count">{text}{suffix}</span>
}
