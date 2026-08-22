import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useInView } from './ui'

const MONO = 'JetBrains Mono, monospace'
const ACCENT = '#f472b6'

/* =====================================================================
   1. Transmission-route matrix — 8 indications × 6 routes; the AIRBORNE
      column stays empty for every row.
   Sources: WHO EML (list.essentialmeds.org/medicines/58), WHO fact sheets
   (onchocerciasis, lymphatic filariasis, soil-transmitted helminths), CDC.
   ===================================================================== */
const ROUTES = [
  { key: 'blackfly', label: ['Blackfly', 'bite'], color: '#fb7185' },
  { key: 'mosquito', label: ['Mosquito', 'bite'], color: '#fbbf24' },
  { key: 'soil', label: ['Bare skin on', 'infected soil'], color: '#34d399' },
  { key: 'faecal', label: ['Faecal–oral', '(soil/food/water)'], color: '#60a5fa' },
  { key: 'contact', label: ['Skin-to-skin /', 'head-to-head'], color: '#a78bfa' },
  { key: 'air', label: ['AIRBORNE', ''], color: ACCENT },
]
const INDICATIONS = [
  { name: 'Onchocerciasis (river blindness)', kind: 'worm', routes: [1, 0, 0, 0, 0, 0] },
  { name: 'Lymphatic filariasis', kind: 'worm', routes: [0, 1, 0, 0, 0, 0] },
  { name: 'Strongyloidiasis', kind: 'worm', routes: [0, 0, 1, 0, 0, 0] },
  { name: 'Hookworm (ancylostomiasis)', kind: 'worm', routes: [0, 0, 1, 1, 0, 0] },
  { name: 'Ascariasis', kind: 'worm', routes: [0, 0, 0, 1, 0, 0] },
  { name: 'Trichuriasis', kind: 'worm', routes: [0, 0, 0, 1, 0, 0] },
  { name: 'Scabies', kind: 'mite', routes: [0, 0, 0, 0, 1, 0] },
  { name: 'Head lice (topical)', kind: 'louse', routes: [0, 0, 0, 0, 1, 0] },
]

export function RouteMatrix() {
  const [ref, inView] = useInView(0.3)
  const W = 720, labelW = 250, top = 56, rowH = 34, colW = (W - labelW - 14) / ROUTES.length
  const H = top + INDICATIONS.length * rowH + 34
  const cx = (c) => labelW + c * colW + colW / 2
  const cy = (r) => top + r * rowH + rowH / 2
  const airX = labelW + 5 * colW
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Matrix of ivermectin indications against transmission routes; the airborne column is empty for all eight">
        {/* airborne column highlight */}
        <motion.rect x={airX + 3} y={8} width={colW - 6} height={H - 14} rx={10} fill="rgba(244,114,182,0.06)" stroke={ACCENT} strokeDasharray="5 4" strokeWidth={1.2}
          initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 1.6, duration: 0.6 }} />
        {/* column headers */}
        {ROUTES.map((r, c) => (
          <g key={r.key}>
            <text x={cx(c)} y={24} textAnchor="middle" fill={r.key === 'air' ? ACCENT : '#cdd3e4'} fontSize={11} fontWeight={700}>{r.label[0]}</text>
            <text x={cx(c)} y={38} textAnchor="middle" fill="#9aa3b8" fontSize={10}>{r.label[1]}</text>
          </g>
        ))}
        {INDICATIONS.map((d, ri) => (
          <g key={d.name}>
            <rect x={8} y={top + ri * rowH + 3} width={W - 16} height={rowH - 6} rx={8} fill={ri % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0.05)'} />
            <text x={labelW - 12} y={cy(ri)} textAnchor="end" dominantBaseline="middle" fill="#eef2ff" fontSize={12.5} fontWeight={600}>{d.name}</text>
            <text x={12} y={cy(ri)} dominantBaseline="middle" fill="#5d6578" fontSize={9} fontFamily={MONO}>{d.kind}</text>
            {ROUTES.map((r, c) => {
              const on = d.routes[c] === 1
              if (r.key === 'air') {
                return (
                  <motion.text key={c} x={cx(c)} y={cy(ri)} textAnchor="middle" dominantBaseline="middle" fill={ACCENT} fontSize={11} fontFamily={MONO} opacity={0.7}
                    initial={{ opacity: 0 }} animate={{ opacity: inView ? 0.75 : 0 }} transition={{ delay: 1.2 + ri * 0.06 }}>—</motion.text>
                )
              }
              if (!on) return <circle key={c} cx={cx(c)} cy={cy(ri)} r={2} fill="rgba(255,255,255,0.1)" />
              return (
                <motion.g key={c} initial={{ scale: 0, opacity: 0 }} animate={{ scale: inView ? 1 : 0, opacity: inView ? 1 : 0 }}
                  transition={{ delay: 0.2 + ri * 0.09 + c * 0.05, type: 'spring', stiffness: 260, damping: 18 }} style={{ transformOrigin: `${cx(c)}px ${cy(ri)}px` }}>
                  <circle cx={cx(c)} cy={cy(ri)} r={9} fill={r.color} />
                  <path d={`M${cx(c) - 4},${cy(ri)} l3,3 l6,-6`} fill="none" stroke="#0d1220" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </motion.g>
              )
            })}
          </g>
        ))}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 1.9 }}>
          <text x={cx(5)} y={H - 12} textAnchor="middle" fill={ACCENT} fontSize={11} fontWeight={800} fontFamily={MONO}>0 / 8</text>
        </motion.g>
        <text x={16} y={H - 12} fill="#5d6578" fontSize={10}>Indications: WHO Model List of Essential Medicines · routes: WHO & CDC fact sheets</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   2. Forest plot — log scale, null line, optional threshold line,
      optional annotation rows (for count-only results).
   rows: [{label, sub?, measure, est, lo, hi, color?}]  |  notes: [{label, text}]
   ===================================================================== */
export function ForestPlot({ rows, notes = [], title, xMin = 0.25, xMax = 2, nullLine = 1, threshold, favours = ['favours ivermectin', 'favours placebo'], color = ACCENT }) {
  const [ref, inView] = useInView(0.3)
  const W = 720, labelW = 250, padR = 120, top = title ? 34 : 18, rowH = 40, noteH = 26
  const H = top + rows.length * rowH + notes.length * noteH + 46
  const lx0 = labelW, lx1 = W - padR
  const sx = (v) => lx0 + ((Math.log(v) - Math.log(xMin)) / (Math.log(xMax) - Math.log(xMin))) * (lx1 - lx0)
  const ticks = [0.25, 0.5, 1, 1.5, 2].filter((t) => t >= xMin && t <= xMax)
  const axisY = top + rows.length * rowH + notes.length * noteH + 8
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title || 'Forest plot'}>
        {title && <text x={16} y={20} fill="#9aa3b8" fontSize={11} fontFamily={MONO} letterSpacing={1.5}>{title.toUpperCase()}</text>}
        {/* gridlines */}
        {ticks.map((t) => <line key={t} x1={sx(t)} x2={sx(t)} y1={top} y2={axisY} stroke="rgba(255,255,255,0.06)" />)}
        {/* null line */}
        <line x1={sx(nullLine)} x2={sx(nullLine)} y1={top - 4} y2={axisY} stroke="#eef2ff" strokeWidth={1.5} strokeDasharray="2 3" opacity={0.8} />
        {threshold && <>
          <line x1={sx(threshold.value)} x2={sx(threshold.value)} y1={top - 4} y2={axisY} stroke="#fbbf24" strokeWidth={1.2} strokeDasharray="6 4" />
          <text x={sx(threshold.value) + 6} y={top + 8} fill="#fbbf24" fontSize={9.5}>{threshold.label}</text>
        </>}
        {rows.map((r, i) => {
          const y = top + i * rowH + rowH / 2
          const c = r.color || color
          const crosses = r.lo <= nullLine && r.hi >= nullLine
          return (
            <g key={i}>
              <text x={labelW - 14} y={y - (r.sub ? 6 : 0)} textAnchor="end" dominantBaseline="middle" fill="#eef2ff" fontSize={12.5} fontWeight={600}>{r.label}</text>
              {r.sub && <text x={labelW - 14} y={y + 9} textAnchor="end" dominantBaseline="middle" fill="#5d6578" fontSize={9.5}>{r.sub}</text>}
              <motion.line x1={sx(r.lo)} x2={sx(r.hi)} y1={y} y2={y} stroke={c} strokeWidth={3} strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: inView ? 1 : 0, opacity: inView ? 1 : 0 }} transition={{ delay: 0.2 + i * 0.15, duration: 0.7 }} />
              {[r.lo, r.hi].map((v, k) => (
                <motion.line key={k} x1={sx(v)} x2={sx(v)} y1={y - 7} y2={y + 7} stroke={c} strokeWidth={2} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 0.8 + i * 0.15 }} />
              ))}
              <motion.rect x={sx(r.est) - 7} y={y - 7} width={14} height={14} fill={c} stroke="#0d1220" strokeWidth={1.5} transform={`rotate(45 ${sx(r.est)} ${y})`}
                initial={{ scale: 0 }} animate={{ scale: inView ? 1 : 0 }} transition={{ delay: 0.5 + i * 0.15, type: 'spring', stiffness: 240, damping: 16 }} style={{ transformOrigin: `${sx(r.est)}px ${y}px` }} />
              <text x={lx1 + 12} y={y - 6} dominantBaseline="middle" fill="#eef2ff" fontSize={11} fontFamily={MONO}>{r.measure} {r.est.toFixed(2)}</text>
              <text x={lx1 + 12} y={y + 8} dominantBaseline="middle" fill={crosses ? '#9aa3b8' : c} fontSize={9.5} fontFamily={MONO}>({r.lo.toFixed(2)}–{r.hi.toFixed(2)})</text>
            </g>
          )
        })}
        {notes.map((n, i) => {
          const y = top + rows.length * rowH + i * noteH + noteH / 2
          return (
            <g key={i}>
              <text x={labelW - 14} y={y} textAnchor="end" dominantBaseline="middle" fill="#cdd3e4" fontSize={11.5} fontWeight={600}>{n.label}</text>
              <text x={lx0 + 8} y={y} dominantBaseline="middle" fill="#9aa3b8" fontSize={10.5} fontFamily={MONO}>{n.text}</text>
            </g>
          )
        })}
        {/* axis */}
        <line x1={lx0} x2={lx1} y1={axisY} y2={axisY} stroke="rgba(255,255,255,0.2)" />
        {ticks.map((t) => <text key={t} x={sx(t)} y={axisY + 13} textAnchor="middle" fill="#5d6578" fontSize={10} fontFamily={MONO}>{t}</text>)}
        <text x={lx0} y={axisY + 28} fill="#5d6578" fontSize={10}>◀ {favours[0]}</text>
        <text x={lx1} y={axisY + 28} textAnchor="end" fill="#5d6578" fontSize={10}>{favours[1]} ▶</text>
        <text x={sx(nullLine)} y={top - 8} textAnchor="middle" fill="#eef2ff" fontSize={9.5} fontFamily={MONO}>no effect</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   3. The 2021 fad — prescriptions per week, poison-centre multiples,
      Oregon inset. Source: CDC HAN-00449; Temple et al. NEJM 2021.
   ===================================================================== */
export function FadTimeline() {
  const [ref, inView] = useInView(0.35)
  const W = 720, H = 312
  const rx = [
    { label: 'Mar 2019 – Mar 2020', sub: 'pre-pandemic baseline', value: 3600, color: '#60a5fa' },
    { label: 'Week ending 8 Jan 2021', sub: 'first wave of “just in case”', value: 39000, color: '#fbbf24' },
    { label: 'Week ending 13 Aug 2021', sub: '24× baseline', value: 88000, color: ACCENT },
  ]
  const poison = [
    { label: 'pre-pandemic', value: 1 }, { label: 'Jan 2021', value: 3 }, { label: 'Jul 2021', value: 5 },
  ]
  const oregon = [
    { label: '2020', value: 0.25 }, { label: 'Jan–Jul 2021', value: 0.86 }, { label: 'Aug 2021', value: 21 },
  ]
  // left panel: prescriptions
  const px = 16, pw = 420, barH = 34, top = 44
  const bw = (v) => (v / 88000) * (pw - 262)
  // right panel: poison multiples (column chart)
  const qx = 460, qw = 244, qtop = 44, qh = 90
  const oy = 168, oh = 82
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="US ivermectin prescriptions per week, poison-centre calls and Oregon hospitalisations in 2021">
        <text x={px} y={22} fill="#9aa3b8" fontSize={11} fontFamily={MONO} letterSpacing={1.5}>US OUTPATIENT PRESCRIPTIONS / WEEK</text>
        {rx.map((d, i) => {
          const y = top + i * (barH + 16)
          return (
            <g key={i}>
              <text x={px + 190} y={y + 11} textAnchor="end" fill="#eef2ff" fontSize={12} fontWeight={600}>{d.label}</text>
              <text x={px + 190} y={y + 25} textAnchor="end" fill="#5d6578" fontSize={9.5}>{d.sub}</text>
              <rect x={px + 200} y={y} width={pw - 230} height={barH} rx={6} fill="rgba(255,255,255,0.04)" />
              <motion.rect x={px + 200} y={y} height={barH} rx={6} fill={d.color}
                initial={{ width: 0 }} animate={{ width: inView ? Math.max(4, bw(d.value)) : 0 }} transition={{ duration: 1.1, delay: 0.2 + i * 0.25, ease: [0.2, 0.8, 0.2, 1] }} />
              <motion.text x={px + 200 + Math.max(4, bw(d.value)) + 8} y={y + barH / 2} dominantBaseline="middle" fill="#eef2ff" fontSize={12} fontFamily={MONO} fontWeight={700}
                initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 1 + i * 0.25 }}>{d.value.toLocaleString('en-GB')}</motion.text>
            </g>
          )
        })}
        {/* event markers */}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 1.9 }}>
          <line x1={px} x2={px + pw} y1={206} y2={206} stroke="rgba(255,255,255,0.12)" />
          {[{ x: px + 130, d: '21 Aug 2021', t: 'FDA: “You are not a horse”' }, { x: px + 320, d: '26 Aug 2021', t: 'CDC Health Alert HAN-00449' }].map((e, i) => (
            <g key={i}>
              <circle cx={e.x} cy={206} r={5} fill="#fb7185" />
              <text x={e.x} y={226} textAnchor="middle" fill="#fb7185" fontSize={10} fontFamily={MONO}>{e.d}</text>
              <text x={e.x} y={240} textAnchor="middle" fill="#cdd3e4" fontSize={10.5}>{e.t}</text>
            </g>
          ))}
          <text x={px} y={290} fill="#5d6578" fontSize={10}>Prescriptions & poison-call multiples: CDC HAN-00449 · Oregon: Temple et al., NEJM 2021</text>
          <text x={px} y={304} fill="#5d6578" fontSize={10}>Oregon, Aug 2021: 21 calls · 17 veterinary products · 6 admitted · 4 in intensive care · all 6 dosing for prevention</text>
        </motion.g>

        {/* right: poison calls multiple */}
        <text x={qx} y={22} fill="#9aa3b8" fontSize={11} fontFamily={MONO} letterSpacing={1.5}>POISON-CENTRE CALLS vs BASELINE</text>
        {poison.map((d, i) => {
          const cw = 54, gap = (qw - poison.length * cw) / (poison.length - 1)
          const x = qx + i * (cw + gap), h = (d.value / 5) * qh
          return (
            <g key={i}>
              <motion.rect x={x} y={qtop + qh - h} width={cw} height={h} rx={5} fill={i === 2 ? '#fb7185' : '#fbbf24'}
                initial={{ scaleY: 0 }} animate={{ scaleY: inView ? 1 : 0 }} transition={{ delay: 0.6 + i * 0.2, duration: 0.8 }} style={{ transformOrigin: `${x}px ${qtop + qh}px` }} />
              <text x={x + cw / 2} y={qtop + qh - h - 6} textAnchor="middle" fill="#eef2ff" fontSize={12} fontFamily={MONO} fontWeight={700}>{d.value}×</text>
              <text x={x + cw / 2} y={qtop + qh + 14} textAnchor="middle" fill="#9aa3b8" fontSize={9.5}>{d.label}</text>
            </g>
          )
        })}
        {/* Oregon inset */}
        <text x={qx} y={oy - 8} fill="#9aa3b8" fontSize={11} fontFamily={MONO} letterSpacing={1.5}>OREGON CALLS / MONTH</text>
        {oregon.map((d, i) => {
          const cw = 54, gap = (qw - oregon.length * cw) / (oregon.length - 1)
          const x = qx + i * (cw + gap), h = Math.max(2, (d.value / 21) * oh)
          return (
            <g key={i}>
              <motion.rect x={x} y={oy + oh - h} width={cw} height={h} rx={5} fill={i === 2 ? ACCENT : '#60a5fa'}
                initial={{ scaleY: 0 }} animate={{ scaleY: inView ? 1 : 0 }} transition={{ delay: 1.2 + i * 0.2, duration: 0.8 }} style={{ transformOrigin: `${x}px ${oy + oh}px` }} />
              <text x={x + cw / 2} y={oy + oh - h - 6} textAnchor="middle" fill="#eef2ff" fontSize={12} fontFamily={MONO} fontWeight={700}>{d.value}</text>
              <text x={x + cw / 2} y={oy + oh + 14} textAnchor="middle" fill="#9aa3b8" fontSize={9.5}>{d.label}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* =====================================================================
   4. The barrier — GluCl channel in a worm vs P-glycoprotein at the human
      blood–brain barrier; toggle labelled dose / overdose.
   Sources: Cully et al. Nature 1994; Schinkel et al. Cell 1994; CDC HAN-00449.
   ===================================================================== */
function Molecule({ x, y, r = 4, color = ACCENT, delay = 0, inView, dx = 0, dy = 0, loop = true }) {
  return (
    <motion.circle cx={x} cy={y} r={r} fill={color}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: [0, 1, 1, 0], x: [0, dx * 0.3, dx, dx], y: [0, dy * 0.3, dy, dy] } : { opacity: 0 }}
      transition={{ duration: 2.4, delay, repeat: loop ? Infinity : 0, repeatDelay: 0.6, ease: 'easeInOut' }} />
  )
}

export function BarrierDiagram() {
  const [ref, inView] = useInView(0.35, false)
  const [overdose, setOverdose] = useState(false)
  const W = 720, H = 330
  // left panel (worm neuron)
  const L = { x: 16, y: 44, w: 330, h: 250 }
  // right panel (human BBB)
  const R = { x: 374, y: 44, w: 330, h: 250 }
  const bbbX = R.x + 150 // the endothelial wall
  const pumps = [90, 140, 190]
  return (
    <div ref={ref}>
      <div className="toggle-row">
        <button className={!overdose ? 'on' : ''} onClick={() => setOverdose(false)}>Labelled dose · 150–200 µg/kg</button>
        <button className={overdose ? 'on' : ''} onClick={() => setOverdose(true)} style={{ '--accent': '#fb7185' }}>Overdose · horse paste, repeated dosing</button>
      </div>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Diagram: ivermectin locks open a chloride channel in a worm; in humans P-glycoprotein pumps it out of the brain until saturated">
        {/* ---- left: nematode neuron ---- */}
        <rect x={L.x} y={L.y} width={L.w} height={L.h} rx={14} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.08)" />
        <text x={L.x + 14} y={L.y - 12} fill="#9aa3b8" fontSize={11} fontFamily={MONO} letterSpacing={1.5}>WORM / MITE NERVE CELL</text>
        {/* membrane */}
        <line x1={L.x + 20} x2={L.x + L.w - 20} y1={L.y + 120} y2={L.y + 120} stroke="#34d399" strokeWidth={6} strokeLinecap="round" opacity={0.9} />
        <text x={L.x + 20} y={L.y + 112} fill="#5d6578" fontSize={9.5}>outside the cell</text>
        <text x={L.x + 20} y={L.y + 140} fill="#5d6578" fontSize={9.5}>inside the cell</text>
        {/* GluCl channel: two gates */}
        <g>
          <motion.rect x={L.x + 150} y={L.y + 100} width={14} height={40} rx={4} fill="#fbbf24"
            animate={{ x: inView ? -9 : 0 }} transition={{ delay: 1, duration: 0.8 }} />
          <motion.rect x={L.x + 176} y={L.y + 100} width={14} height={40} rx={4} fill="#fbbf24"
            animate={{ x: inView ? 9 : 0 }} transition={{ delay: 1, duration: 0.8 }} />
          <text x={L.x + 170} y={L.y + 92} textAnchor="middle" fill="#fbbf24" fontSize={10.5} fontWeight={700}>glutamate-gated Cl⁻ channel</text>
        </g>
        {/* ivermectin molecule docks */}
        <motion.g initial={{ opacity: 0, y: -40 }} animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : -40 }} transition={{ delay: 0.3, duration: 0.7 }}>
          <circle cx={L.x + 170} cy={L.y + 70} r={9} fill={ACCENT} />
          <text x={L.x + 170} y={L.y + 58} textAnchor="middle" fill={ACCENT} fontSize={10} fontFamily={MONO}>ivermectin</text>
        </motion.g>
        {/* chloride flood */}
        {inView && Array.from({ length: 7 }).map((_, i) => (
          <Molecule key={i} inView={inView} x={L.x + 120 + i * 16} y={L.y + 85} r={3.5} color="#60a5fa" delay={1.3 + i * 0.12} dx={(L.x + 170) - (L.x + 120 + i * 16)} dy={80 + (i % 3) * 12} />
        ))}
        <text x={L.x + 30} y={L.y + 80} fill="#60a5fa" fontSize={10} fontFamily={MONO}>Cl⁻</text>
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 2.4 }}>
          <text x={L.x + 170} y={L.y + 180} textAnchor="middle" fill="#eef2ff" fontSize={12} fontWeight={700}>channel locked open → Cl⁻ floods in</text>
          <text x={L.x + 170} y={L.y + 198} textAnchor="middle" fill="#cdd3e4" fontSize={11}>nerve can’t fire → paralysis → parasite dies</text>
          <text x={L.x + 170} y={L.y + 230} textAnchor="middle" fill="#5d6578" fontSize={9.5}>receptor found in nematodes, insects, mites — not the mammalian brain</text>
        </motion.g>

        {/* ---- right: human blood–brain barrier ---- */}
        <rect x={R.x} y={R.y} width={R.w} height={R.h} rx={14} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.08)" />
        <text x={R.x + 14} y={R.y - 12} fill="#9aa3b8" fontSize={11} fontFamily={MONO} letterSpacing={1.5}>HUMAN BLOOD–BRAIN BARRIER</text>
        <text x={R.x + 18} y={R.y + 24} fill="#fb7185" fontSize={10.5} fontWeight={700}>blood</text>
        <text x={R.x + R.w - 18} y={R.y + 24} textAnchor="end" fill="#a78bfa" fontSize={10.5} fontWeight={700}>brain</text>
        {/* wall */}
        <rect x={bbbX - 8} y={R.y + 30} width={16} height={R.h - 60} rx={6} fill="#1f2a44" stroke="rgba(255,255,255,0.18)" />
        {/* pumps */}
        {pumps.map((py, i) => {
          const sat = overdose
          return (
            <g key={i}>
              <motion.rect x={bbbX - 12} y={R.y + py - 10} width={24} height={20} rx={6} fill={sat ? '#5d6578' : '#34d399'}
                animate={{ fill: sat ? '#5d6578' : '#34d399' }} transition={{ duration: 0.5 }} />
              {/* pump arrow pointing back to blood */}
              <motion.path d={`M${bbbX + 2},${R.y + py} l-10,0 m0,0 l3,-3 m-3,3 l3,3`} fill="none" stroke="#0d1220" strokeWidth={1.6}
                animate={{ opacity: sat ? 0.3 : 1 }} />
            </g>
          )
        })}
        <text x={bbbX} y={R.y + R.h - 14} textAnchor="middle" fill={overdose ? '#5d6578' : '#34d399'} fontSize={10} fontWeight={700}>P-glycoprotein pumps{overdose ? ' · saturated' : ''}</text>
        {/* drug molecules: at labelled dose they approach the wall and bounce back; in overdose most cross */}
        {inView && Array.from({ length: overdose ? 14 : 5 }).map((_, i) => {
          const y0 = R.y + 60 + ((i * 37) % 160)
          const x0 = R.x + 24 + ((i * 53) % 90)
          const crosses = overdose ? i % 4 !== 0 : false
          return (
            <Molecule key={`${overdose}-${i}`} inView={inView} x={x0} y={y0} r={overdose ? 4.5 : 4} color={crosses ? '#fb7185' : ACCENT}
              delay={i * 0.18} dx={crosses ? (bbbX + 70 + (i % 3) * 25) - x0 : (bbbX - 22) - x0 + (i % 2 ? -30 : -10)} dy={crosses ? (i % 2 ? 20 : -20) : 0} />
          )
        })}
        {/* brain-side receptor + symptom text */}
        <circle cx={R.x + R.w - 70} cy={R.y + 120} r={22} fill="none" stroke="#a78bfa" strokeWidth={2} strokeDasharray={overdose ? '0' : '4 4'} />
        <text x={R.x + R.w - 70} y={R.y + 124} textAnchor="middle" fill="#a78bfa" fontSize={9.5} fontFamily={MONO}>GABA</text>
        <motion.g animate={{ opacity: overdose ? 1 : 0 }} transition={{ duration: 0.5 }}>
          <text x={R.x + R.w / 2} y={R.y + R.h + 0} textAnchor="middle" fill="#fb7185" fontSize={11} fontWeight={700}>confusion · ataxia · hallucinations · seizures · coma</text>
        </motion.g>
        <motion.g animate={{ opacity: overdose ? 0 : 1 }} transition={{ duration: 0.5 }}>
          <text x={R.x + R.w / 2} y={R.y + R.h + 0} textAnchor="middle" fill="#34d399" fontSize={11} fontWeight={700}>drug pumped back into blood · brain stays clear</text>
        </motion.g>
        <text x={W / 2} y={H - 6} textAnchor="middle" fill="#5d6578" fontSize={10}>mdr1a-knockout mice (no pump): ~100× more drug in the brain, 100× more sensitive, died of neurotoxicity — Schinkel et al., Cell 1994</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   5. Guideline grid — WHO / IDSA / FDA / CDC × four uses.
   ===================================================================== */
const GRID_COLS = ['Endemic parasite programmes', 'COVID-19 treatment', 'Prophylaxis for the general public', 'Veterinary product in humans']
const GRID_ROWS = [
  { body: 'WHO', cells: [['yes', 'recommended (MDA)'], ['trial', 'trials only'], ['none', 'no recommendation'], ['none', 'no statement']] },
  { body: 'IDSA', cells: [['na', 'n/a'], ['no', 'against (trials only)'], ['none', 'no recommendation'], ['no', 'never']] },
  { body: 'FDA', cells: [['yes', 'approved: strongyloidiasis, onchocerciasis'], ['no', 'not authorised'], ['no', 'not authorised'], ['no', 'explicit warning']] },
  { body: 'CDC', cells: [['na', 'n/a'], ['no', 'health alert against'], ['no', 'health alert against'], ['no', 'health alert against']] },
]
const GRID_COLOR = { yes: '#34d399', trial: '#fbbf24', no: '#fb7185', none: '#5d6578', na: 'rgba(255,255,255,0.08)' }

export function GuidelineGrid() {
  const [ref, inView] = useInView(0.3)
  const W = 720, labelW = 80, top = 52, rowH = 58, colW = (W - labelW - 12) / GRID_COLS.length
  const H = top + GRID_ROWS.length * rowH + 30
  const wrap = (s) => (s.length > 22 ? [s.slice(0, s.lastIndexOf(' ', 22)), s.slice(s.lastIndexOf(' ', 22) + 1)] : [s])
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Recommendation grid of four health bodies across four uses of ivermectin">
        {GRID_COLS.map((c, i) => {
          const lines = wrap(c)
          return lines.map((ln, k) => (
            <text key={`${i}-${k}`} x={labelW + i * colW + colW / 2} y={20 + k * 13} textAnchor="middle" fill="#cdd3e4" fontSize={10.5} fontWeight={700}>{ln}</text>
          ))
        })}
        {GRID_ROWS.map((r, ri) => (
          <g key={r.body}>
            <text x={labelW - 14} y={top + ri * rowH + rowH / 2} textAnchor="end" dominantBaseline="middle" fill="#eef2ff" fontSize={14} fontWeight={800} fontFamily="Fraunces, serif">{r.body}</text>
            {r.cells.map(([k, txt], ci) => {
              const x = labelW + ci * colW + 4, y = top + ri * rowH + 4
              const lines = wrap(txt)
              return (
                <motion.g key={ci} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: inView ? 1 : 0, scale: inView ? 1 : 0.85 }}
                  transition={{ delay: 0.1 + ri * 0.12 + ci * 0.08 }} style={{ transformOrigin: `${x + colW / 2}px ${y + rowH / 2}px` }}>
                  <rect x={x} y={y} width={colW - 8} height={rowH - 8} rx={9} fill={GRID_COLOR[k]} opacity={k === 'na' ? 1 : 0.18} stroke={k === 'na' ? 'none' : GRID_COLOR[k]} strokeWidth={1.2} />
                  {k !== 'na' && <circle cx={x + 14} cy={y + rowH / 2 - 4} r={5} fill={GRID_COLOR[k]} />}
                  {lines.map((ln, li) => (
                    <text key={li} x={x + (k === 'na' ? (colW - 8) / 2 : 26)} y={y + rowH / 2 - 4 + (li - (lines.length - 1) / 2) * 13} textAnchor={k === 'na' ? 'middle' : 'start'} dominantBaseline="middle" fill={k === 'na' ? '#5d6578' : '#eef2ff'} fontSize={10.5}>{ln}</text>
                  ))}
                </motion.g>
              )
            })}
          </g>
        ))}
        <g transform={`translate(${labelW}, ${H - 8})`} fontSize={10} fill="#9aa3b8">
          {[['yes', 'recommended / approved'], ['trial', 'trials only'], ['no', 'against / never'], ['none', 'no recommendation exists']].map(([k, l], i) => (
            <g key={k} transform={`translate(${i * 160}, 0)`}><circle cx={5} cy={-4} r={5} fill={GRID_COLOR[k]} /><text x={15} y={0}>{l}</text></g>
          ))}
        </g>
      </svg>
    </div>
  )
}

/* =====================================================================
   6. Resistance — microfilariae repopulating after a round, Ghana 2007.
   Source: Osei-Atweneboana et al., Lancet 2007.
   ===================================================================== */
export function Repopulation() {
  const [ref, inView] = useInView(0.35)
  const W = 720, H = 278, px = 70, py = 30, pw = W - px - 30, ph = 170
  const sx = (day) => px + (day / 200) * pw
  const sy = (pct) => py + ph - (pct / 60) * ph
  const good = [[0, 100], [30, 0], [90, 3.5]] // day-90 shown as the "<7.1%" band, midpoint only for the line
  const bad = [[0, 100], [30, 0], [90, 14.1], [180, 53.9]]
  const path = (pts) => pts.filter((p) => p[1] <= 60).map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p[0])},${sy(p[1])}`).join(' ')
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Skin microfilariae as a percentage of pre-treatment load after an ivermectin round">
        {[0, 20, 40, 60].map((v) => (
          <g key={v}>
            <line x1={px} x2={px + pw} y1={sy(v)} y2={sy(v)} stroke="rgba(255,255,255,0.07)" />
            <text x={px - 8} y={sy(v)} textAnchor="end" dominantBaseline="middle" fill="#5d6578" fontSize={10} fontFamily={MONO}>{v}%</text>
          </g>
        ))}
        {[0, 30, 90, 180].map((d) => (
          <text key={d} x={sx(d)} y={py + ph + 16} textAnchor="middle" fill="#9aa3b8" fontSize={10.5} fontFamily={MONO}>day {d}</text>
        ))}
        <text x={px} y={py - 12} fill="#9aa3b8" fontSize={11} fontFamily={MONO} letterSpacing={1.5}>SKIN MICROFILARIAE, % OF PRE-TREATMENT COUNT</text>
        {/* day-0 is 100% — off the top of this axis; show a cut marker */}
        <text x={sx(0) + 6} y={py + 9} textAnchor="start" fill="#5d6578" fontSize={9} fontFamily={MONO}>↑ 100% at day 0</text>
        {/* good responders band at day 90: 0–7.1% */}
        <motion.rect x={sx(90) - 14} y={sy(7.1)} width={28} height={sy(0) - sy(7.1)} rx={4} fill="#34d399" opacity={0.25}
          initial={{ opacity: 0 }} animate={{ opacity: inView ? 0.25 : 0 }} transition={{ delay: 1 }} />
        {/* suboptimal range at day 90: 7.1–21.1% */}
        <motion.rect x={sx(90) - 14} y={sy(21.1)} width={28} height={sy(7.1) - sy(21.1)} rx={4} fill="#fb7185" opacity={0.3}
          initial={{ opacity: 0 }} animate={{ opacity: inView ? 0.3 : 0 }} transition={{ delay: 1.2 }} />
        <motion.path d={path(good.slice(1))} fill="none" stroke="#34d399" strokeWidth={2.5} strokeDasharray="6 4"
          initial={{ pathLength: 0 }} animate={{ pathLength: inView ? 1 : 0 }} transition={{ duration: 1.2, delay: 0.3 }} />
        <motion.path d={path(bad.slice(1))} fill="none" stroke="#fb7185" strokeWidth={3}
          initial={{ pathLength: 0 }} animate={{ pathLength: inView ? 1 : 0 }} transition={{ duration: 1.8, delay: 0.5 }} />
        {bad.slice(1).map(([d, v], i) => (
          <motion.circle key={i} cx={sx(d)} cy={sy(v)} r={5} fill="#fb7185" stroke="#0d1220" strokeWidth={1.5}
            initial={{ scale: 0 }} animate={{ scale: inView ? 1 : 0 }} transition={{ delay: 0.8 + i * 0.5 }} style={{ transformOrigin: `${sx(d)}px ${sy(v)}px` }} />
        ))}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 2.2 }}>
          <text x={sx(30)} y={sy(0) - 10} textAnchor="middle" fill="#cdd3e4" fontSize={10.5}>day 30: cleared in every community</text>
          <text x={sx(90) + 20} y={sy(21.1) - 4} fill="#fb7185" fontSize={10.5} fontWeight={700}>7.1–21.1% in 4 communities</text>
          <text x={sx(90) + 20} y={sy(3.5) + 4} fill="#34d399" fontSize={10.5}>&lt;7.1% elsewhere</text>
          <text x={sx(180) - 10} y={sy(53.9) - 12} textAnchor="end" fill="#fb7185" fontSize={12} fontWeight={800} fontFamily={MONO}>53.9% by day 180</text>
        </motion.g>
        <text x={px + pw} y={H - 24} textAnchor="end" fill="#5d6578" fontSize={10}>2,501 people · 20 Ghanaian communities (19 with 6–18 prior annual rounds) · Osei-Atweneboana et al., Lancet 2007</text>
        <g transform={`translate(${px}, ${H - 6})`} fontSize={10} fill="#9aa3b8">
          <line x1={0} x2={18} y1={-4} y2={-4} stroke="#34d399" strokeWidth={2.5} strokeDasharray="6 4" /><text x={24} y={0}>expected response</text>
          <line x1={150} x2={168} y1={-4} y2={-4} stroke="#fb7185" strokeWidth={3} /><text x={174} y={0}>suboptimal response</text>
        </g>
      </svg>
    </div>
  )
}
