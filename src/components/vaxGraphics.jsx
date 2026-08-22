import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useInView } from './ui'

const MONO = 'JetBrains Mono, monospace'
const fmt = (n) => n.toLocaleString('en-GB')
const log10 = Math.log10

/* =====================================================================
   1. Polio collapse — log-scale wild poliovirus cases 1988 → 2026,
      with a smallpox "eradicated" badge as the finished version of the
      same curve.
   ===================================================================== */
const POLIO = [
  { year: 1988, v: 350000, note: 'est. · >125 endemic countries' },
  { year: 2023, v: 12 },
  { year: 2024, v: 99 },
  { year: 2025, v: 52 },
  { year: 2026, v: 18, note: 'to 2 Aug 2026' },
]

export function PolioCollapse() {
  const [ref, inView] = useInView(0.35)
  const W = 720, H = 310
  const px0 = 70, px1 = 470, py0 = 34, py1 = 240
  const yr0 = 1986, yr1 = 2028
  const sx = (y) => px0 + ((y - yr0) / (yr1 - yr0)) * (px1 - px0)
  const sy = (v) => py1 - (log10(v) / 6) * (py1 - py0) // 1 → 1,000,000
  const pts = POLIO.map((p) => [sx(p.year), sy(p.v)])
  const gapPath = `M${pts[0][0]},${pts[0][1]} L${pts[1][0]},${pts[1][1]}`
  const tailPath = pts.slice(1).map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ')
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Wild poliovirus cases per year on a log scale, 1988 to 2026, next to a smallpox eradication badge">
        {/* y grid */}
        {[1, 10, 100, 1000, 10000, 100000, 1000000].map((v) => (
          <g key={v}>
            <line x1={px0} x2={px1} y1={sy(v)} y2={sy(v)} stroke="rgba(255,255,255,0.07)" />
            <text x={px0 - 8} y={sy(v)} textAnchor="end" dominantBaseline="middle" fill="#5d6578" fontSize={10} fontFamily={MONO}>{v >= 1000 ? `${v / 1000}k` : v}</text>
          </g>
        ))}
        <text x={px0 - 8} y={py0 - 14} textAnchor="end" fill="#5d6578" fontSize={10}>cases / yr</text>
        {/* x axis */}
        {[1988, 2000, 2010, 2020, 2026].map((y) => (
          <text key={y} x={sx(y)} y={py1 + 16} textAnchor="middle" fill="#5d6578" fontSize={10} fontFamily={MONO}>{y}</text>
        ))}
        {/* GPEI launch marker */}
        <line x1={sx(1988)} x2={sx(1988)} y1={py0} y2={py1} stroke="#fbbf24" strokeDasharray="3 3" opacity={0.6} />
        <text x={sx(1988) + 6} y={py0 + 10} fill="#fbbf24" fontSize={10} fontWeight={700}>1988 · GPEI launched</text>
        {/* gap segment (no annual points plotted between 1988 and 2023) */}
        <motion.path d={gapPath} fill="none" stroke="#60a5fa" strokeWidth={2} strokeDasharray="5 5" opacity={0.6}
          initial={{ pathLength: 0 }} animate={{ pathLength: inView ? 1 : 0 }} transition={{ duration: 1.4, ease: 'easeInOut' }} />
        <motion.path d={tailPath} fill="none" stroke="#60a5fa" strokeWidth={2.5} strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: inView ? 1 : 0 }} transition={{ duration: 0.8, delay: 1.4, ease: 'easeInOut' }} />
        {POLIO.map((p, i) => {
          const [x, y] = pts[i]
          const right = i === 0
          return (
            <motion.g key={p.year} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 0.3 + i * 0.45 }}>
              <circle cx={x} cy={y} r={5} fill="#60a5fa" stroke="#0d1220" strokeWidth={2} />
              {right && <text x={x + 10} y={y + 4} textAnchor="start" fill="#eef2ff" fontSize={11} fontWeight={700} fontFamily={MONO}>{fmt(p.v)}</text>}
            </motion.g>
          )
        })}
        <text x={sx(1988) + 10} y={sy(350000) + 20} fill="#9aa3b8" fontSize={9.5}>{POLIO[0].note}</text>
        {/* the 2023–26 points sit 10 px apart, so they share one callout instead of four colliding labels */}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 2 }}>
          <line x1={sx(2024.5)} x2={sx(2024.5)} y1={sy(99) - 6} y2={118} stroke="rgba(96,165,250,0.5)" />
          <text x={px1} y={100} textAnchor="end" fill="#eef2ff" fontSize={11} fontWeight={700} fontFamily={MONO}>2023: 12 · 2024: 99 · 2025: 52</text>
          <text x={px1} y={114} textAnchor="end" fill="#9aa3b8" fontSize={9.5}>2026 to 2 Aug: 18 · all in Afghanistan & Pakistan</text>
        </motion.g>
        <text x={px0} y={py1 + 36} fill="#5d6578" fontSize={10}>Dashed = no annual points plotted; joins the 1988 estimate to the 2023 count. 2026 is year-to-date (2 Aug).</text>
        <text x={px0} y={py1 + 50} fill="#5d6578" fontSize={10}>Wild poliovirus type 1 is now endemic in two countries: Afghanistan and Pakistan.</text>

        {/* Smallpox badge */}
        <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 8 }} transition={{ delay: 2.3, duration: 0.7 }}>
          <rect x={500} y={py0} width={200} height={150} rx={12} fill="rgba(255,255,255,0.05)" stroke="rgba(52,211,153,0.45)" />
          <text x={600} y={py0 + 24} textAnchor="middle" fill="#34d399" fontSize={11} fontFamily={MONO} letterSpacing={2}>SMALLPOX</text>
          <text x={600} y={py0 + 58} textAnchor="middle" fill="#eef2ff" fontSize={30} fontWeight={800} fontFamily="Fraunces, serif">0</text>
          <text x={600} y={py0 + 76} textAnchor="middle" fill="#cdd3e4" fontSize={10.5}>natural cases since 1977</text>
          <text x={600} y={py0 + 100} textAnchor="middle" fill="#9aa3b8" fontSize={10}>Last natural case · Somalia, 1977</text>
          <text x={600} y={py0 + 116} textAnchor="middle" fill="#9aa3b8" fontSize={10}>Declared eradicated · 1980</text>
          <text x={600} y={py0 + 136} textAnchor="middle" fill="#fb7185" fontSize={10}>~300 million 20th-century deaths</text>
        </motion.g>
        <text x={600} y={py0 + 170} textAnchor="middle" fill="#5d6578" fontSize={9.5}>the finished version of the curve on the left</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   2. Forest plot — MMR / any vaccine vs autism, against Wakefield 1998
   ===================================================================== */
const FOREST = [
  { study: 'Wakefield 1998 (Lancet)', n: 12, est: null, ci: null, measure: '—', note: 'case series · no controls · RETRACTED 2010 · fraud (BMJ 2011)' },
  { study: 'Madsen 2002 (NEJM) · autistic disorder', n: 537303, est: 0.92, ci: [0.68, 1.24], measure: 'RR' },
  { study: 'Madsen 2002 · other ASD', n: 537303, est: 0.83, ci: [0.65, 1.07], measure: 'RR' },
  { study: 'Taylor 2014 meta-analysis · MMR', n: 1256407, est: 0.84, ci: [0.70, 1.01], measure: 'OR' },
  { study: 'Taylor 2014 · any vaccine', n: 1256407, est: 0.99, ci: [0.92, 1.06], measure: 'OR' },
  { study: 'Hviid 2019 (Annals)', n: 657461, est: 0.93, ci: [0.85, 1.02], measure: 'HR' },
]

export function AutismForest() {
  const [ref, inView] = useInView(0.3)
  const W = 720, rowH = 40, top = 44
  const ax0 = 300, ax1 = 660
  const lo = 0.5, hi = 2.0
  const sx = (v) => ax0 + ((log10(v) - log10(lo)) / (log10(hi) - log10(lo))) * (ax1 - ax0)
  const H = top + FOREST.length * rowH + 36
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Forest plot of vaccine–autism effect estimates with 95% confidence intervals; every interval crosses or sits below 1.0">
        {/* axis header */}
        <text x={ax0} y={16} fill="#5d6578" fontSize={10}>← vaccinated children LESS likely to be diagnosed</text>
        <text x={ax1} y={16} textAnchor="end" fill="#5d6578" fontSize={10}>MORE likely →</text>
        {[0.5, 0.7, 1.0, 1.5, 2.0].map((v) => (
          <g key={v}>
            <line x1={sx(v)} x2={sx(v)} y1={top - 6} y2={H - 30} stroke={v === 1 ? 'rgba(251,191,36,0.7)' : 'rgba(255,255,255,0.07)'} strokeDasharray={v === 1 ? '4 3' : undefined} />
            <text x={sx(v)} y={H - 16} textAnchor="middle" fill={v === 1 ? '#fbbf24' : '#5d6578'} fontSize={10} fontFamily={MONO}>{v.toFixed(1)}</text>
          </g>
        ))}
        <text x={sx(1)} y={top - 12} textAnchor="middle" fill="#fbbf24" fontSize={10} fontWeight={700}>no effect = 1.0</text>
        <text x={ax1 + 8} y={top - 12} fill="#5d6578" fontSize={9}>log scale</text>
        {FOREST.map((r, i) => {
          const y = top + i * rowH + rowH / 2
          const bad = r.est === null
          return (
            <g key={r.study}>
              <text x={ax0 - 14} y={y - 6} textAnchor="end" fill={bad ? '#fb7185' : '#eef2ff'} fontSize={12} fontWeight={600}>{r.study}</text>
              <text x={ax0 - 14} y={y + 9} textAnchor="end" fill="#9aa3b8" fontSize={9.5} fontFamily={MONO}>n = {fmt(r.n)}</text>
              {bad ? (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 0.2 }}>
                  <rect x={ax0} y={y - 11} width={ax1 - ax0} height={22} rx={6} fill="rgba(251,113,133,0.08)" stroke="rgba(251,113,133,0.4)" strokeDasharray="4 3" />
                  <text x={(ax0 + ax1) / 2} y={y + 4} textAnchor="middle" fill="#fb7185" fontSize={10} fontWeight={700}>{r.note}</text>
                </motion.g>
              ) : (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 0.4 + i * 0.18 }}>
                  <motion.line x1={sx(r.ci[0])} x2={sx(r.ci[1])} y1={y} y2={y} stroke="#60a5fa" strokeWidth={3} strokeLinecap="round"
                    initial={{ scaleX: 0 }} animate={{ scaleX: inView ? 1 : 0 }} transition={{ delay: 0.4 + i * 0.18, duration: 0.6 }} style={{ transformOrigin: `${sx(r.est)}px ${y}px` }} />
                  <rect x={sx(r.est) - 6} y={y - 6} width={12} height={12} fill="#60a5fa" transform={`rotate(45 ${sx(r.est)} ${y})`} />
                  <text x={ax1 + 8} y={y + 4} fill="#cdd3e4" fontSize={10} fontFamily={MONO}>{r.measure} {r.est.toFixed(2)}</text>
                </motion.g>
              )}
            </g>
          )
        })}
        <text x={ax0} y={H - 3} fill="#5d6578" fontSize={9.5}>Diamond = point estimate · bar = 95% CI · log scale</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   3. US measles — log-scale annual cases with licensure, elimination,
      and the 2025–26 resurgence
   ===================================================================== */
const US_MEASLES = [
  { year: 1960, v: 549000, label: '549,000', sub: 'avg reported/yr, decade before vaccine' },
  { year: 2000, v: 86, label: '86', sub: 'elimination declared' },
  { year: 2010, v: 63, label: '63' },
  { year: 2019, v: 1274, label: '1,274' },
  { year: 2025, v: 2289, label: '2,289', sub: '3 deaths' },
  { year: 2026, v: 2777, label: '2,777', sub: 'YTD mid-Aug' },
]

export function MeaslesUS() {
  const [ref, inView] = useInView(0.35)
  const W = 720, H = 320
  const px0 = 70, px1 = 690, py0 = 40, py1 = 240
  const yr0 = 1955, yr1 = 2030
  const sx = (y) => px0 + ((y - yr0) / (yr1 - yr0)) * (px1 - px0)
  const sy = (v) => py1 - (log10(v) / 6) * (py1 - py0)
  const pts = US_MEASLES.map((p) => [sx(p.year), sy(p.v)])
  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ')
  const marks = [
    { year: 1963, label: 'vaccine licensed', color: '#34d399' },
    { year: 2000, label: 'elimination declared', color: '#60a5fa' },
  ]
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="US reported measles cases per year on a log scale, 1960 to 2026">
        {[1, 10, 100, 1000, 10000, 100000, 1000000].map((v) => (
          <g key={v}>
            <line x1={px0} x2={px1} y1={sy(v)} y2={sy(v)} stroke="rgba(255,255,255,0.07)" />
            <text x={px0 - 8} y={sy(v)} textAnchor="end" dominantBaseline="middle" fill="#5d6578" fontSize={10} fontFamily={MONO}>{v >= 1000 ? `${v / 1000}k` : v}</text>
          </g>
        ))}
        <text x={px0} y={py0 - 16} textAnchor="start" fill="#5d6578" fontSize={10}>reported cases / yr</text>
        {[1960, 1970, 1980, 1990, 2000, 2010, 2020, 2026].map((y) => (
          <text key={y} x={sx(y)} y={py1 + 16} textAnchor="middle" fill="#5d6578" fontSize={10} fontFamily={MONO}>{y}</text>
        ))}
        {marks.map((m) => (
          <g key={m.year}>
            <line x1={sx(m.year)} x2={sx(m.year)} y1={py0 - 4} y2={py1} stroke={m.color} strokeDasharray="3 3" opacity={0.6} />
            <text x={sx(m.year) + 5} y={py0 - 6} fill={m.color} fontSize={10} fontWeight={700}>{m.year} · {m.label}</text>
          </g>
        ))}
        {/* resurgence band */}
        <rect x={sx(2024.5)} y={py0} width={sx(2027) - sx(2024.5)} height={py1 - py0} fill="rgba(251,113,133,0.08)" />
        <text x={sx(2024.5) - 4} y={py0 + 12} textAnchor="end" fill="#fb7185" fontSize={10} fontWeight={700}>coverage &lt; 93% → 2025–26 surge</text>
        <motion.path d={path} fill="none" stroke="#60a5fa" strokeWidth={2.5} strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: inView ? 1 : 0 }} transition={{ duration: 2.2, ease: 'easeInOut' }} />
        {US_MEASLES.map((p, i) => {
          const [x, y] = pts[i]
          const last = i >= 4
          return (
            <motion.g key={p.year} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 0.3 + i * 0.35 }}>
              <circle cx={x} cy={y} r={5} fill={last ? '#fb7185' : '#60a5fa'} stroke="#0d1220" strokeWidth={2} />
              <text x={i === 0 ? x + 10 : i === 5 ? x + 9 : i === 4 ? x - 9 : x} y={i === 0 ? y + 4 : i === 5 ? y - 9 : i === 4 ? y + 17 : y - 12 - (i % 2 === 0 ? 0 : 12)} textAnchor={i === 0 || i === 5 ? 'start' : i === 4 ? 'end' : 'middle'} fill="#eef2ff" fontSize={11} fontWeight={700} fontFamily={MONO}>{p.label}</text>
            </motion.g>
          )
        })}
        <text x={px0} y={py1 + 38} fill="#9aa3b8" fontSize={10}>1960 point = average reported cases/yr in the decade before licensure (CDC estimates 3–4 million actual infections/yr).</text>
        <text x={px0} y={py1 + 54} fill="#5d6578" fontSize={10}>Only years with a sourced count are plotted; the line joins them and is not an annual series.</text>
        <text x={px0} y={py1 + 70} fill="#5d6578" fontSize={10}>Pre-vaccine toll each year: 400–500 deaths · 48,000 hospitalised · 1,000 encephalitis (CDC).</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   4. Coverage gap — kindergarten MMR coverage vs the ~95% threshold,
      with exemptions climbing underneath
   ===================================================================== */
const YEARS = ['2019–20', '2021–22', '2022–23', '2023–24', '2024–25', '2025–26']
const COVERAGE = { '2019–20': 95.2, '2022–23': 93.1, '2023–24': 92.7, '2024–25': 92.5, '2025–26': 92.4 }
const EXEMPT = { '2021–22': 2.6, '2022–23': 3.0, '2023–24': 3.3, '2024–25': 3.6, '2025–26': 4.2 }

export function CoverageGap() {
  const [ref, inView] = useInView(0.35)
  const W = 720, H = 300
  const px0 = 80, px1 = 640, py0 = 40, py1 = 230
  const sx = (i) => px0 + (i / (YEARS.length - 1)) * (px1 - px0)
  const cy = (v) => py1 - ((v - 88) / (97 - 88)) * (py1 - py0)   // coverage axis 88–97
  const ey = (v) => py1 - (v / 5) * (py1 - py0)                   // exemption axis 0–5
  const covPts = YEARS.map((y, i) => COVERAGE[y] != null ? [sx(i), cy(COVERAGE[y]), COVERAGE[y]] : null).filter(Boolean)
  const exPts = YEARS.map((y, i) => EXEMPT[y] != null ? [sx(i), ey(EXEMPT[y]), EXEMPT[y]] : null).filter(Boolean)
  const pathOf = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ')
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="US kindergarten MMR coverage falling from 95.2% to 92.4% against a 95% herd-immunity line, while exemptions rise from 2.6% to 4.2%">
        {/* left axis (coverage) */}
        {[88, 90, 92, 94, 96].map((v) => (
          <g key={v}>
            <line x1={px0} x2={px1} y1={cy(v)} y2={cy(v)} stroke="rgba(255,255,255,0.06)" />
            <text x={px0 - 8} y={cy(v)} textAnchor="end" dominantBaseline="middle" fill="#5d6578" fontSize={10} fontFamily={MONO}>{v}%</text>
          </g>
        ))}
        <text x={px0 - 8} y={py0 - 14} textAnchor="end" fill="#60a5fa" fontSize={10}>MMR coverage</text>
        {/* right axis (exemptions) */}
        {[0, 1, 2, 3, 4, 5].map((v) => (
          <text key={v} x={px1 + 8} y={ey(v)} dominantBaseline="middle" fill="#5d6578" fontSize={10} fontFamily={MONO}>{v}%</text>
        ))}
        <text x={px1 + 8} y={py0 - 14} fill="#fb7185" fontSize={10}>exemptions</text>
        {/* gap shading under 95 */}
        <rect x={px0} y={cy(95)} width={px1 - px0} height={py1 - cy(95)} fill="rgba(251,113,133,0.05)" />
        <line x1={px0} x2={px1} y1={cy(95)} y2={cy(95)} stroke="#fbbf24" strokeDasharray="6 4" strokeWidth={1.5} />
        <text x={(px0 + px1) / 2} y={py1 - 42} textAnchor="middle" fill="#fbbf24" fontSize={10} fontWeight={700}>dashed line = ~95% needed for measles herd immunity (R0 12–18)</text>
        {/* x labels */}
        {YEARS.map((y, i) => <text key={y} x={sx(i)} y={py1 + 18} textAnchor="middle" fill="#9aa3b8" fontSize={10} fontFamily={MONO}>{y}</text>)}
        {/* exemptions line */}
        <motion.path d={pathOf(exPts)} fill="none" stroke="#fb7185" strokeWidth={2.2} strokeDasharray="2 0"
          initial={{ pathLength: 0 }} animate={{ pathLength: inView ? 1 : 0 }} transition={{ duration: 1.4, delay: 0.8 }} />
        {exPts.map(([x, y, v], i) => (
          <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 1 + i * 0.15 }}>
            <circle cx={x} cy={y} r={4} fill="#fb7185" stroke="#0d1220" strokeWidth={2} />
            <text x={x} y={y + 16} textAnchor="middle" fill="#fb7185" fontSize={10} fontFamily={MONO}>{v.toFixed(1)}%</text>
          </motion.g>
        ))}
        {/* coverage line */}
        <motion.path d={pathOf(covPts)} fill="none" stroke="#60a5fa" strokeWidth={2.8} strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: inView ? 1 : 0 }} transition={{ duration: 1.4 }} />
        {covPts.map(([x, y, v], i) => (
          <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 0.3 + i * 0.2 }}>
            <circle cx={x} cy={y} r={5} fill="#60a5fa" stroke="#0d1220" strokeWidth={2} />
            <text x={x} y={y - 11} textAnchor="middle" fill="#eef2ff" fontSize={11} fontWeight={700} fontFamily={MONO}>{v.toFixed(1)}%</text>
          </motion.g>
        ))}
        {/* case annotations */}
        <text x={sx(0)} y={py1 + 36} textAnchor="start" fill="#9aa3b8" fontSize={9.5}>2019: 1,274 US measles cases</text>
        <text x={sx(5)} y={py1 + 36} textAnchor="end" fill="#fb7185" fontSize={9.5} fontWeight={700}>2025: 2,289 · 2026 YTD: 2,777</text>
        <text x={px0} y={py1 + 54} fill="#5d6578" fontSize={9.5}>Coverage for 2020–21 and 2021–22 not plotted (not in the sources used). Exemptions = any exemption. CDC SchoolVaxView / MMWR.</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   5. Risk ladder — measles infection vs MMR vaccine, per million, log
   ===================================================================== */
const RISKS = [
  { group: 'infection', label: 'Pneumonia (up to 1 in 20)', v: 50000 },
  { group: 'infection', label: 'Death (~3 in 1,000)', v: 3000 },
  { group: 'infection', label: 'Encephalitis (1 in 1,000)', v: 1000 },
  { group: 'vaccine', label: 'Febrile seizure (1 in 3,000)', v: 333 },
  { group: 'vaccine', label: 'Thrombocytopenia (1 in 30–40,000)', v: 29 },
  { group: 'vaccine', label: 'Anaphylaxis (3.5–10 per million)', v: 7 },
  { group: 'vaccine', label: 'Encephalitis (<1 per million)', v: 1 },
]

export function RiskLadder() {
  const [ref, inView] = useInView(0.3)
  const W = 720, rowH = 30, labelW = 270
  const ax0 = labelW, ax1 = 660
  const sx = (v) => ax0 + (log10(v) / 5) * (ax1 - ax0) // 1 → 100,000
  const headers = [{ key: 'infection', text: 'MEASLES INFECTION · per 1,000,000 infected', color: '#fb7185' }, { key: 'vaccine', text: 'MMR VACCINE · per 1,000,000 doses', color: '#34d399' }]
  let y = 30
  const rows = []
  headers.forEach((h) => {
    rows.push({ header: h, y })
    y += 22
    RISKS.filter((r) => r.group === h.key).forEach((r) => { rows.push({ r, y, color: h.color }); y += rowH })
    y += 10
  })
  const H = y + 26
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Log-scale comparison of measles infection outcomes and MMR vaccine adverse events per million">
        {[1, 10, 100, 1000, 10000, 100000].map((v) => (
          <g key={v}>
            <line x1={sx(v)} x2={sx(v)} y1={22} y2={H - 24} stroke="rgba(255,255,255,0.07)" />
            <text x={sx(v)} y={H - 10} textAnchor="middle" fill="#5d6578" fontSize={10} fontFamily={MONO}>{fmt(v)}</text>
          </g>
        ))}
        <text x={ax1} y={14} textAnchor="end" fill="#5d6578" fontSize={10}>events per million · log scale</text>
        {rows.map((row, i) => row.header ? (
          <text key={i} x={14} y={row.y + 6} fill={row.header.color} fontSize={10.5} fontFamily={MONO} letterSpacing={1.5} fontWeight={700}>{row.header.text}</text>
        ) : (
          <g key={i} transform={`translate(0,${row.y})`}>
            <text x={labelW - 12} y={rowH / 2} textAnchor="end" dominantBaseline="middle" fill="#cdd3e4" fontSize={12}>{row.r.label}</text>
            <rect x={ax0} y={5} width={ax1 - ax0} height={rowH - 10} rx={5} fill="rgba(255,255,255,0.04)" />
            <motion.rect x={ax0} y={5} height={rowH - 10} rx={5} fill={row.color}
              initial={{ width: 0 }} animate={{ width: inView ? Math.max(4, sx(row.r.v) - ax0) : 0 }} transition={{ duration: 0.9, delay: i * 0.07, ease: [0.2, 0.8, 0.2, 1] }} />
            <text x={Math.min(ax1 + 6, sx(row.r.v) + 8)} y={rowH / 2} dominantBaseline="middle" fill="#eef2ff" fontSize={11} fontFamily={MONO}>{fmt(row.r.v)}</text>
          </g>
        ))}
        <text x={14} y={H - 10} fill="#5d6578" fontSize={9.5}>Each grid line is 10×.</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   6. Before / after small multiples — Hib, HPV, measles
   ===================================================================== */
export function BeforeAfter() {
  const [ref, inView] = useInView(0.3)
  const W = 720, H = 270
  const panels = [
    { title: 'Invasive Hib, US children <5', unit: 'cases / yr', when: '1987 · Hib conjugate vaccine', bars: [{ l: 'pre-1987', v: 20000, s: '~20,000' }, { l: '2022', v: 17, s: '17' }], change: '−99%', color: '#a78bfa' },
    { title: 'Cervical cancer, Sweden, age 10–30', unit: 'cases per 100,000', when: '2006 · HPV vaccine', bars: [{ l: 'unvaccinated', v: 94, s: '94' }, { l: 'vaccinated', v: 47, s: '47' }], change: 'IRR 0.12 if vaccinated before 17', color: '#2dd4bf' },
    { title: 'Measles, US reported cases', unit: 'cases / yr', when: '1963 · measles vaccine', bars: [{ l: '1953–62 avg', v: 549000, s: '549,000' }, { l: '2000', v: 86, s: '86' }], change: '−99.98%', color: '#60a5fa' },
  ]
  const pw = 220, gap = 20, left = 10
  const barTop = 70, barBase = 200, barW = 56
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Three before-and-after panels: Hib, HPV-related cervical cancer, and US measles, each falling after its vaccine">
        {panels.map((p, pi) => {
          const x0 = left + pi * (pw + gap)
          const max = Math.max(...p.bars.map((b) => b.v))
          return (
            <g key={p.title} transform={`translate(${x0},0)`}>
              <rect x={0} y={8} width={pw} height={H - 16} rx={12} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.08)" />
              <text x={pw / 2} y={30} textAnchor="middle" fill="#eef2ff" fontSize={11.5} fontWeight={700}>{p.title}</text>
              <text x={pw / 2} y={46} textAnchor="middle" fill="#9aa3b8" fontSize={9.5}>{p.unit}</text>
              <line x1={16} x2={pw - 16} y1={barBase} y2={barBase} stroke="rgba(255,255,255,0.15)" />
              {p.bars.map((b, bi) => {
                const h = Math.max(3, (b.v / max) * (barBase - barTop))
                const x = bi === 0 ? pw / 2 - barW - 18 : pw / 2 + 18
                return (
                  <g key={b.l}>
                    <motion.rect x={x} width={barW} rx={5} fill={p.color} opacity={bi === 0 ? 0.45 : 1}
                      initial={{ y: barBase, height: 0 }} animate={{ y: inView ? barBase - h : barBase, height: inView ? h : 0 }} transition={{ duration: 1, delay: 0.2 + pi * 0.25 + bi * 0.4, ease: [0.2, 0.8, 0.2, 1] }} />
                    <text x={x + barW / 2} y={barBase - h - 7} textAnchor="middle" fill="#eef2ff" fontSize={11} fontWeight={700} fontFamily={MONO}>{b.s}</text>
                    <text x={x + barW / 2} y={barBase + 15} textAnchor="middle" fill="#9aa3b8" fontSize={9.5}>{b.l}</text>
                  </g>
                )
              })}
              {/* arrow between */}
              <motion.text x={pw / 2} y={barBase - 60} textAnchor="middle" fill={p.color} fontSize={18} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 1 + pi * 0.25 }}>→</motion.text>
              <text x={pw / 2} y={barBase + 34} textAnchor="middle" fill={p.color} fontSize={10} fontWeight={700}>{p.when}</text>
              <text x={pw / 2} y={barBase + 50} textAnchor="middle" fill="#cdd3e4" fontSize={10}>{p.change}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* =====================================================================
   Hero background — drifting antibody "Y" shapes
   ===================================================================== */
export function Antibodies() {
  const items = useMemo(() => {
    let s = 7
    const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
    return Array.from({ length: 42 }, (_, i) => ({ x: i * 30 + r() * 20, y: 20 + r() * 100, rot: r() * 360, sc: 0.6 + r() * 0.8, op: 0.25 + r() * 0.5 }))
  }, [])
  return (
    <svg viewBox="0 0 1260 140" preserveAspectRatio="xMidYMid slice" style={{ width: '100%', height: '100%' }}>
      <g style={{ animation: 'vaxdrift 40s linear infinite' }}>
        {[0, 1260].map((off) => items.map((a, i) => (
          <g key={`${off}-${i}`} transform={`translate(${a.x + off},${a.y}) rotate(${a.rot}) scale(${a.sc})`} stroke={i % 3 === 0 ? '#34d399' : '#60a5fa'} strokeWidth={2.2} strokeLinecap="round" opacity={a.op} fill="none">
            <path d="M0,14 L0,0 M0,0 L-8,-10 M0,0 L8,-10" />
          </g>
        )))}
      </g>
      <style>{`@keyframes vaxdrift { from { transform: translateX(0); } to { transform: translateX(-1260px); } }`}</style>
    </svg>
  )
}
