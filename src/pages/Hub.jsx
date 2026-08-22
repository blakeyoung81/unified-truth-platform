import React, { Suspense, lazy } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { claims } from '../data/claims'

const HubBackground = lazy(() => import('../components/HubBackground'))

function Icon({ k }) {
  if (k === 'earth') return (
    <svg className="icon" viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="24" stroke="var(--earth)" strokeWidth="2.5" />
      <ellipse cx="32" cy="32" rx="10" ry="24" stroke="var(--earth)" strokeWidth="1.5" opacity=".7" />
      <path d="M8 32h48M12 20h40M12 44h40" stroke="var(--earth)" strokeWidth="1.5" opacity=".5" />
      <circle cx="46" cy="18" r="3" fill="var(--earth)" />
    </svg>
  )
  if (k === 'bom') return (
    <svg className="icon" viewBox="0 0 64 64" fill="none">
      <rect x="12" y="10" width="40" height="44" rx="4" stroke="var(--bom)" strokeWidth="2.5" />
      <path d="M20 22h24M20 30h24M20 38h16" stroke="var(--bom)" strokeWidth="2" strokeLinecap="round" opacity=".8" />
      <path d="M38 44l6 6 10-12" stroke="var(--bom)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
  return (
    <svg className="icon" viewBox="0 0 64 64" fill="none">
      <path d="M20 8c0 16 24 16 24 32s-24 16-24 32" stroke="var(--evo)" strokeWidth="2.5" />
      <path d="M44 8c0 16-24 16-24 32s24 16 24 32" stroke="var(--evo)" strokeWidth="2.5" opacity=".6" />
      {[16, 24, 32, 40, 48].map(y => <line key={y} x1="22" x2="42" y1={y} y2={y} stroke="var(--evo)" strokeWidth="2" opacity=".7" />)}
    </svg>
  )
}

function ClaimCard({ c, i }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.12, duration: 0.6 }}>
      <Link to={c.path} className={`claim-card ${c.isNew ? 'new' : ''}`} style={{ '--c': c.color }}>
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
  return (
    <div className="fullscreen">
      <div className="canvas-bg">
        <Suspense fallback={null}><HubBackground /></Suspense>
      </div>

      <div className="hub-content">
        <motion.div className="hub-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Three popular “truths” · three short demolitions</motion.div>
        <motion.h1 className="hub-title" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          Pick a claim.<br /><em>Watch it fall.</em>
        </motion.h1>
        <motion.p className="hub-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          No lectures, no 40-minute videos. Each claim gets a handful of proofs you can see with your own eyes — live 3D, real data, real genomes — and one honest verdict.
        </motion.p>

        <div className="claim-grid">
          {claims.map((c, i) => <ClaimCard key={c.key} c={c} i={i} />)}
        </div>

        <p className="hub-foot">
          Every chart on this site is generated from the underlying data or from the cited papers — no stock graphics.
          Think we got something wrong? The full 20-test stylometry dashboard is <a href="/stylometric/index.html">here</a> with every number exposed.
        </p>
      </div>
    </div>
  )
}
