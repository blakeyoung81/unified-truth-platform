import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { claims } from '../data/claims'

/* ---------- small hooks ---------- */
export function useScrollProgress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const f = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      setP(max > 0 ? Math.min(1, h.scrollTop / max) : 0)
    }
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  return p
}

export function useInView(threshold = 0.25, once = true, fallbackMs = 4000) {
  const ref = useRef(null)
  const [inView, set] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { set(true); if (once) io.disconnect() }
      else if (!once) set(false)
    }, { threshold })
    io.observe(el)
    // hidden tabs, print, crawlers: never leave one-shot reveals stuck invisible
    const fb = once ? setTimeout(() => { set(true); io.disconnect() }, fallbackMs) : null
    return () => { io.disconnect(); if (fb) clearTimeout(fb) }
  }, [threshold, once, fallbackMs])
  return [ref, inView]
}

/* ---------- page chrome ---------- */
export function TopBar({ title, accentClass }) {
  const p = useScrollProgress()
  return (
    <div className={`topbar ${accentClass || ''}`}>
      <Link to="/" className="back">← All claims</Link>
      <div className="bar-title">{title}</div>
      <div className="progress"><i style={{ width: `${p * 100}%` }} /></div>
    </div>
  )
}

export function Hero({ kicker, claim, verdict, stats, bg }) {
  const [ref, inView] = useInView(0.3)
  return (
    <section ref={ref} className={`hero ${inView ? 'in' : ''}`}>
      {bg && <div className="bg">{bg}</div>}
      <div className="kicker">{kicker}</div>
      <h1 className="claim">{claim}</h1>
      {verdict && <p className="verdict">{verdict}</p>}
      {stats && (
        <div className="stats">
          {stats.map((s, i) => (
            <motion.div key={i} className="stat" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.1 }}>
              <div className="n">{s.n}</div>
              <div className="l">{s.l}</div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  )
}

export function Toc({ items }) {
  return (
    <nav className="toc">
      {items.map((t, i) => <a key={i} href={`#p${i + 1}`}>{i + 1}. {t}</a>)}
    </nav>
  )
}

export function Proof({ n, title, lede, children, why, sources }) {
  return (
    <motion.section
      id={`p${n}`} className="proof"
      initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.6 }}
    >
      <div className="num">{String(n).padStart(2, '0')}</div>
      <div>
        <h2>{title}</h2>
        {lede && <p className="lede">{lede}</p>}
        {children}
        {why && <div className="callout"><b>Why this is decisive</b>{why}</div>}
        {sources && <div className="sources">Sources: {sources}</div>}
      </div>
    </motion.section>
  )
}

export function Figure({ title, note, children, style }) {
  return (
    <div className="figure" style={style}>
      {title && <p className="fig-title">{title}</p>}
      {children}
      {note && <p className="fig-note">{note}</p>}
    </div>
  )
}

export function Explain({ children }) { return <p className="explain">{children}</p> }

export function Src({ href, children }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
}

export function Verdict({ title, children, links }) {
  return (
    <section className="verdict-box">
      <div className="inner">
        <h2>{title}</h2>
        {children}
        {links && <div className="links">{links}</div>}
      </div>
    </section>
  )
}

export function NextClaims({ exclude }) {
  return (
    <section className="next-grid">
      <h3>Debunk another one</h3>
      <div className="row">
        {claims.filter(c => c.key !== exclude).map(c => (
          <Link key={c.key} to={c.path} className="next-card" style={{ '--c': c.color }}>
            <div className="label">{c.label}</div>
            <div className="t">“{c.quote}”</div>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* ---------- number that counts up when visible ---------- */
export function CountUp({ to, decimals = 0, suffix = '', prefix = '', duration = 1.4 }) {
  const [ref, inView] = useInView(0.5)
  const [v, setV] = useState(0)
  const [forced, setForced] = useState(false)
  // hidden tabs / reduced-motion / bots never fire IntersectionObserver — settle on the final value anyway
  useEffect(() => { const id = setTimeout(() => setForced(true), 2500); return () => clearTimeout(id) }, [])
  useEffect(() => {
    if (!inView && !forced) return
    let raf; const t0 = performance.now()
    const step = (t) => {
      const k = Math.max(0, Math.min(1, (t - t0) / (duration * 1000)))
      const e = 1 - Math.pow(1 - k, 3)
      setV(to * e)
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, to, duration])
  return <span ref={ref}>{prefix}{v.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}{suffix}</span>
}
