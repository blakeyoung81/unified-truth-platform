import React, { Suspense, lazy, useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { claims } from '../data/claims'

const HubBackground = lazy(() => import('../components/HubBackground'))
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

function Icon({ k }) {
  const common = { className: 'icon', viewBox: '0 0 64 64', fill: 'none' }
  switch (k) {
    case 'earth': return (
      <svg {...common}>
        <circle cx="32" cy="32" r="24" stroke="var(--earth)" strokeWidth="2.5" />
        <ellipse cx="32" cy="32" rx="10" ry="24" stroke="var(--earth)" strokeWidth="1.5" opacity=".7" />
        <path d="M8 32h48M12 20h40M12 44h40" stroke="var(--earth)" strokeWidth="1.5" opacity=".5" />
        <circle cx="46" cy="18" r="3" fill="var(--earth)" />
      </svg>
    )
    case 'bom': return (
      <svg {...common}>
        <rect x="12" y="10" width="40" height="44" rx="4" stroke="var(--bom)" strokeWidth="2.5" />
        <path d="M20 22h24M20 30h24M20 38h16" stroke="var(--bom)" strokeWidth="2" strokeLinecap="round" opacity=".8" />
        <path d="M38 44l6 6 10-12" stroke="var(--bom)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
    case 'evo': return (
      <svg {...common}>
        <path d="M20 8c0 16 24 16 24 32s-24 16-24 32" stroke="var(--evo)" strokeWidth="2.5" />
        <path d="M44 8c0 16-24 16-24 32s24 16 24 32" stroke="var(--evo)" strokeWidth="2.5" opacity=".6" />
        {[16, 24, 32, 40, 48].map((y) => <line key={y} x1="22" x2="42" y1={y} y2={y} stroke="var(--evo)" strokeWidth="2" opacity=".7" />)}
      </svg>
    )
    case 'moon': return (
      <svg {...common}>
        <circle cx="32" cy="32" r="22" stroke="var(--moon)" strokeWidth="2.5" />
        <circle cx="24" cy="26" r="5" fill="var(--moon)" opacity=".35" />
        <circle cx="38" cy="38" r="7" fill="var(--moon)" opacity=".3" />
        <circle cx="40" cy="22" r="3" fill="var(--moon)" opacity=".4" />
        <path d="M52 12l-8 8M56 16l-8 8" stroke="var(--moon)" strokeWidth="2" strokeLinecap="round" />
        <path d="M28 52v-8l4-3 4 3v8" stroke="var(--moon)" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    )
    case 'sun': return (
      <svg {...common}>
        <circle cx="32" cy="32" r="11" stroke="var(--sun)" strokeWidth="2.5" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1={32 + 16 * Math.cos((a * Math.PI) / 180)} y1={32 + 16 * Math.sin((a * Math.PI) / 180)} x2={32 + 24 * Math.cos((a * Math.PI) / 180)} y2={32 + 24 * Math.sin((a * Math.PI) / 180)} stroke="var(--sun)" strokeWidth="2.5" strokeLinecap="round" />
        ))}
        <rect x="40" y="40" width="16" height="18" rx="3" fill="#070a12" stroke="var(--sun)" strokeWidth="2" />
        <path d="M44 40v-3h8v3" stroke="var(--sun)" strokeWidth="2" />
      </svg>
    )
    case 'ivm': return (
      <svg {...common}>
        <rect x="10" y="24" width="44" height="16" rx="8" stroke="var(--ivm)" strokeWidth="2.5" transform="rotate(-30 32 32)" />
        <line x1="32" y1="20" x2="32" y2="44" stroke="var(--ivm)" strokeWidth="2.5" transform="rotate(-30 32 32)" />
        <path d="M6 54c6-6 10 6 16 0s10 6 16 0 10 6 16 0" stroke="var(--ivm)" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      </svg>
    )
    case 'vax': return (
      <svg {...common}>
        <path d="M14 50l8-8M22 42l18-18M40 24l6-6M44 20l-4-4M34 18l12 12" stroke="var(--vax)" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="22" y="22" width="12" height="20" rx="2" stroke="var(--vax)" strokeWidth="2.5" transform="rotate(45 28 32)" />
        <circle cx="50" cy="14" r="4" stroke="var(--vax)" strokeWidth="2" />
        <path d="M12 14c6 0 6 8 12 8" stroke="var(--vax)" strokeWidth="2" strokeLinecap="round" opacity=".6" />
      </svg>
    )
    case 'measles': return (
      <svg {...common}>
        <circle cx="32" cy="32" r="16" stroke="var(--measles)" strokeWidth="2.5" />
        <path d="M23 30c3-5 6 5 9 0s6 5 9 0" stroke="var(--measles)" strokeWidth="2" strokeLinecap="round" opacity=".8" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const rad = (a * Math.PI) / 180
          const x1 = 32 + 16 * Math.cos(rad)
          const y1 = 32 + 16 * Math.sin(rad)
          const x2 = 32 + 23 * Math.cos(rad)
          const y2 = 32 + 23 * Math.sin(rad)
          return (
            <g key={a}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--measles)" strokeWidth="2" strokeLinecap="round" />
              <circle cx={x2} cy={y2} r="2.2" fill="var(--measles)" />
            </g>
          )
        })}
      </svg>
    )
    default: return null
  }
}

/* The "watch it fall" moment: the chosen card tips over and drops off the page, then the route changes. */
function ClaimCard({ c, i, falling, onPick }) {
  const isFalling = falling === c.key
  const someoneElse = falling && !isFalling
  return (
    <motion.div
      className={`claim-card-wrap ${isFalling ? 'falling' : ''}`}
      initial={{ opacity: 0, y: 24 }}
      animate={
        isFalling
          ? { opacity: [1, 1, 1, 0], y: [0, -14, 40, '130vh'], rotate: [0, -3, 9, 28], x: [0, 0, 10, 60] }
          : someoneElse
            ? { opacity: 0.18, scale: 0.96, filter: 'blur(2px)', y: 0 }
            : { opacity: 1, y: 0 }
      }
      transition={
        isFalling
          ? { duration: 1.05, times: [0, 0.18, 0.38, 1], ease: [0.5, 0, 0.85, 0.35] }
          : { delay: falling ? 0 : 0.25 + i * 0.1, duration: 0.55 }
      }
      style={{ transformOrigin: '20% 100%' }}
    >
      <Link to={c.path} onClick={(e) => onPick(e, c)} className={`claim-card ${c.isNew ? 'new' : ''}`} style={{ '--c': c.color }} aria-label={`Debunk: ${c.quote}`}>
        {c.isNew && <span className="ribbon">NEW</span>}
        <Icon k={c.key} />
        <span className="label">{c.label}</span>
        <p className="quote">{c.quote}</p>
        <p className="blurb">{c.blurb}</p>
        <span className="cta">{c.cta}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </Link>
    </motion.div>
  )
}

export default function Hub() {
  const navigate = useNavigate()
  const [falling, setFalling] = useState(null)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  const onPick = (e, c) => {
    // modifier-clicks (new tab) and reduced-motion users get plain navigation
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    e.preventDefault()
    if (falling) return
    setFalling(c.key)
    timer.current = setTimeout(() => navigate(c.path), 1000)
  }

  const n = claims.length
  return (
    <div className="fullscreen">
      <div className="canvas-bg">
        <Suspense fallback={null}><HubBackground /></Suspense>
      </div>

      <div className={`hub-content ${falling ? 'someone-fell' : ''}`}>
        <motion.div className="hub-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{WORDS[n] || n} popular “truths” · {WORDS[n] || n} short demolitions</motion.div>
        <motion.h1 className="hub-title" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          Pick a claim.<br /><em>Watch it fall.</em>
        </motion.h1>
        <motion.p className="hub-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          No lectures, no 40-minute videos. Each claim gets a handful of proofs you can see with your own eyes — live 3D, real data, real genomes, real trials — and one honest verdict.
        </motion.p>

        <div className="claim-grid">
          {claims.map((c, i) => <ClaimCard key={c.key} c={c} i={i} falling={falling} onPick={onPick} />)}
        </div>

        <p className="hub-foot">
          Every chart on this site is generated from the underlying data or from the cited papers — no stock graphics.
          Read the full Bible &amp; Book of Mormon with critical notes in <a href="/scripture/">Scripture Unveiled</a>,
          or inspect every number in the 20-test stylometry dashboard <a href="/stylometric/index.html">here</a>.
        </p>
      </div>
    </div>
  )
}
