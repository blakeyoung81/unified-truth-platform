import React from 'react'
import { motion } from 'framer-motion'
import { useInView } from './ui'

const ACC = '#fb923c'
const TXT = '#eef2ff', TXT2 = '#cdd3e4', MUTED = '#9aa3b8', DIM = '#5d6578'
const PANEL = 'rgba(255,255,255,0.05)'
const MONO = 'JetBrains Mono, monospace'
const ease = [0.2, 0.8, 0.2, 1]

/* =====================================================================
   1. Nambour forest plot — log scale, null line at 1.0
   Green et al., JCO 2011 (melanoma) and Lancet 1999 (SCC / BCC)
   ===================================================================== */
const NAMBOUR = [
  { label: 'Invasive melanoma', sub: '3 vs 11 cases · HR 0.27 (0.08–0.97)', est: 0.27, lo: 0.08, hi: 0.97, color: ACC },
  { label: 'All melanoma', sub: '11 vs 22 cases · HR 0.50 (0.24–1.02)', est: 0.50, lo: 0.24, hi: 1.02, color: '#fbbf24' },
  { label: 'Squamous cell carcinoma', sub: 'total tumours · RR 0.61 (0.46–0.81)', est: 0.61, lo: 0.46, hi: 0.81, color: '#34d399' },
  { label: 'Basal cell carcinoma', sub: 'first new tumour · RR 1.03 (0.73–1.46)', est: 1.03, lo: 0.73, hi: 1.46, color: '#9aa3b8' },
]

export function NambourForest() {
  const [ref, inView] = useInView(0.3)
  const W = 720, labelW = 250, padR = 30, top = 34, rowH = 56
  const H = top + NAMBOUR.length * rowH + 52
  const xmin = Math.log(0.05), xmax = Math.log(2)
  const sx = (v) => labelW + ((Math.log(v) - xmin) / (xmax - xmin)) * (W - labelW - padR)
  const ticks = [0.05, 0.1, 0.25, 0.5, 1, 2]
  const axisY = top + NAMBOUR.length * rowH + 8
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Forest plot of the Nambour trial: daily sunscreen versus discretionary use">
        {/* shaded "less cancer" region */}
        <rect x={labelW} y={top - 10} width={sx(1) - labelW} height={NAMBOUR.length * rowH + 10} fill={ACC} opacity={0.05} />
        <text x={labelW + 8} y={top - 16} fill={ACC} fontSize={10} fontFamily={MONO} letterSpacing={1.5}>◀ LESS CANCER WITH DAILY SUNSCREEN</text>
        <text x={W - padR} y={top - 16} textAnchor="end" fill={DIM} fontSize={10} fontFamily={MONO} letterSpacing={1.5}>MORE ▶</text>
        {/* grid + axis */}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={top - 8} y2={axisY} stroke="rgba(255,255,255,0.06)" />
            <text x={sx(t)} y={axisY + 16} textAnchor="middle" fill={DIM} fontSize={11} fontFamily={MONO}>{t}</text>
          </g>
        ))}
        <line x1={sx(1)} x2={sx(1)} y1={top - 10} y2={axisY} stroke={TXT} strokeWidth={1.5} strokeDasharray="4 4" />
        <text x={sx(1)} y={axisY + 30} textAnchor="middle" fill={MUTED} fontSize={10}>1.0 = no effect</text>
        <text x={(labelW + W - padR) / 2} y={H - 4} textAnchor="middle" fill={DIM} fontSize={11}>Hazard / rate ratio, daily vs discretionary sunscreen (log scale)</text>
        {NAMBOUR.map((d, i) => {
          const y = top + i * rowH + rowH / 2 - 6
          const delay = 0.2 + i * 0.18
          return (
            <g key={d.label}>
              <text x={labelW - 14} y={y - 6} textAnchor="end" fill={TXT} fontSize={13} fontWeight={600}>{d.label}</text>
              <text x={labelW - 14} y={y + 10} textAnchor="end" fill={DIM} fontSize={10} fontFamily={MONO}>{d.sub}</text>
              <motion.line x1={sx(d.lo)} x2={sx(d.hi)} y1={y} y2={y} stroke={d.color} strokeWidth={2.5} strokeLinecap="round"
                initial={{ opacity: 0, scaleX: 0 }} animate={inView ? { opacity: 1, scaleX: 1 } : {}} transition={{ delay, duration: 0.7, ease }} style={{ transformOrigin: `${sx(d.est)}px ${y}px` }} />
              {[d.lo, d.hi].map((v, k) => (
                <motion.line key={k} x1={sx(v)} x2={sx(v)} y1={y - 6} y2={y + 6} stroke={d.color} strokeWidth={2}
                  initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: delay + 0.6 }} />
              ))}
              <motion.rect x={sx(d.est) - 7} y={y - 7} width={14} height={14} fill={d.color} transform={`rotate(45 ${sx(d.est)} ${y})`}
                initial={{ opacity: 0, scale: 0 }} animate={inView ? { opacity: 1, scale: 1 } : {}} transition={{ delay: delay + 0.2, duration: 0.4 }} style={{ transformOrigin: `${sx(d.est)}px ${y}px` }} />
              <motion.text x={sx(d.est)} y={y - 14} textAnchor="middle" fill={d.color} fontSize={11} fontFamily={MONO} fontWeight={700}
                initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: delay + 0.5 }}>{d.est.toFixed(2)}</motion.text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* =====================================================================
   2. UV → dimer → C→T → driver mutation, with the IARC Group 1 panel
   IARC Monographs 100D
   ===================================================================== */
const STEPS = [
  { n: 1, label: 'UVB photon', detail: ['280–315 nm, absorbed', 'directly by DNA'], color: '#a78bfa' },
  { n: 2, label: 'Pyrimidine dimer', detail: ['adjacent C/T bases fuse', '(also 6-4 photoproducts)'], color: ACC },
  { n: 3, label: 'Misrepair', detail: ['C→T and CC→TT at', 'dipyrimidine sites'], color: '#fbbf24' },
  { n: 4, label: 'Driver hit', detail: ['TP53 and other tumour', 'suppressors → skin cancer'], color: '#fb7185' },
]
const IARC = ['Solar radiation', 'UVA', 'UVB', 'UVC', 'Tanning devices (UV)']

export function UVMechanism() {
  const [ref, inView] = useInView(0.3)
  const W = 720, H = 300
  const boxW = 118, boxH = 64, gap = 16, x0 = 18, boxY = 150
  const panelX = x0 + 4 * boxW + 3 * gap + 22
  const panelW = W - panelX - 14
  // the DNA strand in the top band
  const strandY = 60, strandX0 = x0, strandX1 = panelX - 22
  const bases = 'ATCCGATTCGACCTAG'.split('')
  const bw = (strandX1 - strandX0) / bases.length
  const dimerIdx = [6, 7] // the "TT" that forms a dimer → later read as misrepair target
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="How ultraviolet light mutates DNA, and the IARC Group 1 list">
        {/* ---- photon ---- */}
        <motion.g initial={{ x: -40, y: -50, opacity: 0 }} animate={inView ? { x: strandX0 + bw * 7 - 18, y: 0, opacity: [0, 1, 1, 0] } : {}} transition={{ delay: 0.3, duration: 1.2, ease: 'easeIn' }}>
          <path d="M0,8 l10,-8 l6,10 l10,-8 l6,10 l10,-8" fill="none" stroke="#a78bfa" strokeWidth={2.5} strokeLinecap="round" />
          <text x={0} y={-8} fill="#a78bfa" fontSize={10} fontFamily={MONO}>UVB</text>
        </motion.g>
        {/* ---- strand ---- */}
        <text x={strandX0} y={strandY - 30} fill={DIM} fontSize={10} fontFamily={MONO} letterSpacing={1.5}>ONE STRAND OF SKIN-CELL DNA</text>
        <line x1={strandX0} x2={strandX1} y1={strandY} y2={strandY} stroke="rgba(255,255,255,0.18)" strokeWidth={2} />
        {bases.map((b, i) => {
          const cx = strandX0 + bw * i + bw / 2
          const isDimer = dimerIdx.includes(i)
          return (
            <g key={i}>
              <line x1={cx} x2={cx} y1={strandY} y2={strandY + 16} stroke="rgba(255,255,255,0.18)" />
              <motion.circle cx={cx} cy={strandY + 24} r={9} fill={isDimer ? '#0d1220' : PANEL} stroke={isDimer ? ACC : 'rgba(255,255,255,0.12)'} strokeWidth={isDimer ? 2 : 1}
                animate={inView && isDimer ? { stroke: [ACC, '#fbbf24', ACC], scale: [1, 1.25, 1] } : {}} transition={{ delay: 1.5, duration: 0.8 }} style={{ transformOrigin: `${cx}px ${strandY + 24}px` }} />
              <text x={cx} y={strandY + 28} textAnchor="middle" fill={isDimer ? ACC : TXT2} fontSize={11} fontFamily={MONO} fontWeight={isDimer ? 700 : 400}>{b}</text>
            </g>
          )
        })}
        {/* dimer bond that forms */}
        <motion.path d={`M${strandX0 + bw * 6 + bw / 2},${strandY + 40} Q${strandX0 + bw * 7},${strandY + 56} ${strandX0 + bw * 7 + bw / 2},${strandY + 40}`} fill="none" stroke={ACC} strokeWidth={2.5}
          initial={{ pathLength: 0, opacity: 0 }} animate={inView ? { pathLength: 1, opacity: 1 } : {}} transition={{ delay: 1.6, duration: 0.5 }} />
        <motion.text x={strandX0 + bw * 7} y={strandY + 70} textAnchor="middle" fill={ACC} fontSize={10} fontFamily={MONO}
          initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 2.0 }}>cyclobutane dimer</motion.text>
        {/* ---- four steps ---- */}
        {STEPS.map((s, i) => {
          const x = x0 + i * (boxW + gap)
          return (
            <motion.g key={s.n} initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.9 + i * 0.45, duration: 0.5, ease }}>
              <rect x={x} y={boxY} width={boxW} height={boxH + 38} rx={10} fill={PANEL} stroke={s.color} strokeOpacity={0.5} />
              <circle cx={x + 16} cy={boxY + 16} r={10} fill={s.color} />
              <text x={x + 16} y={boxY + 20} textAnchor="middle" fill="#0d1220" fontSize={11} fontWeight={800} fontFamily={MONO}>{s.n}</text>
              <text x={x + 32} y={boxY + 20} fill={TXT} fontSize={12} fontWeight={700}>{s.label}</text>
              {s.detail.map((t, k) => <text key={k} x={x + 10} y={boxY + 46 + k * 15} fill={MUTED} fontSize={10.5}>{t}</text>)}
              {i < 3 && (
                <motion.path d={`M${x + boxW + 3},${boxY + 50} l${gap - 6},0 m-5,-5 l5,5 l-5,5`} fill="none" stroke={DIM} strokeWidth={1.5}
                  initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : {}} transition={{ delay: 1.2 + i * 0.45, duration: 0.4 }} />
              )}
            </motion.g>
          )
        })}
        <text x={x0} y={H - 10} fill={DIM} fontSize={10}>Readout in the tumour: the “UV signature” — C→T at dipyrimidine sites. Mechanism per IARC Monographs 100D.</text>
        {/* ---- IARC badge ---- */}
        <motion.g initial={{ opacity: 0, x: 20 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ delay: 2.4, duration: 0.6, ease }}>
          <rect x={panelX} y={28} width={panelW} height={H - 56} rx={12} fill="rgba(251,146,60,0.07)" stroke={ACC} strokeWidth={1.5} />
          <text x={panelX + panelW / 2} y={52} textAnchor="middle" fill={ACC} fontSize={10} fontFamily={MONO} letterSpacing={2}>IARC MONOGRAPHS 100D</text>
          <text x={panelX + panelW / 2} y={86} textAnchor="middle" fill={TXT} fontSize={26} fontWeight={800} fontFamily="Fraunces, serif">Group 1</text>
          <text x={panelX + panelW / 2} y={104} textAnchor="middle" fill={MUTED} fontSize={10.5}>carcinogenic to humans</text>
          <line x1={panelX + 16} x2={panelX + panelW - 16} y1={118} y2={118} stroke="rgba(255,255,255,0.12)" />
          {IARC.map((a, i) => (
            <g key={a}>
              <circle cx={panelX + 22} cy={140 + i * 24} r={3.5} fill={ACC} />
              <text x={panelX + 32} y={140 + i * 24 + 4} fill={TXT2} fontSize={11}>{a}</text>
            </g>
          ))}
          <text x={panelX + panelW / 2} y={H - 38} textAnchor="middle" fill={DIM} fontSize={9.5}>Same tier as tobacco smoke.</text>
        </motion.g>
      </svg>
    </div>
  )
}

/* =====================================================================
   3. COLO-829 melanoma: where the C→T mutations sit
   Pleasance et al., Nature 2010
   ===================================================================== */
export function UVSignature() {
  const [ref, inView] = useInView(0.3)
  const W = 720, H = 190
  const labelW = 250, barX = labelW, barW = W - labelW - 90, top = 44, rowH = 54
  const rows = [
    { label: 'Observed in the melanoma', sub: 'C→T at dipyrimidine (UV-damage) sites', v: 92, color: ACC },
    { label: 'Expected if mutations fell at random', sub: 'share of sites that are dipyrimidine', v: 53, color: '#5d6578' },
  ]
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Share of C to T mutations at UV-damage sites in the COLO-829 melanoma genome">
        <text x={labelW} y={22} fill={DIM} fontSize={10} fontFamily={MONO} letterSpacing={1.5}>COLO-829 MELANOMA · 33,345 SOMATIC MUTATIONS</text>
        {rows.map((r, i) => {
          const y = top + i * rowH
          const w = (r.v / 100) * barW
          return (
            <g key={r.label}>
              <text x={labelW - 14} y={y + 14} textAnchor="end" fill={TXT} fontSize={13} fontWeight={600}>{r.label}</text>
              <text x={labelW - 14} y={y + 30} textAnchor="end" fill={DIM} fontSize={10}>{r.sub}</text>
              <rect x={barX} y={y + 6} width={barW} height={26} rx={6} fill="rgba(255,255,255,0.04)" />
              {/* tick marks every 10% */}
              {Array.from({ length: 9 }).map((_, k) => <line key={k} x1={barX + ((k + 1) / 10) * barW} x2={barX + ((k + 1) / 10) * barW} y1={y + 6} y2={y + 32} stroke="rgba(0,0,0,0.25)" />)}
              <motion.rect x={barX} y={y + 6} height={26} rx={6} fill={r.color}
                initial={{ width: 0 }} animate={inView ? { width: w } : {}} transition={{ duration: 1.1, delay: 0.2 + i * 0.25, ease }} />
              <motion.text x={barX + w + 10} y={y + 24} fill={TXT} fontSize={15} fontWeight={700} fontFamily={MONO}
                initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 1.0 + i * 0.25 }}>{r.v}%</motion.text>
            </g>
          )
        })}
        <motion.g initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 1.6 }}>
          <line x1={barX + 0.53 * barW} x2={barX + 0.53 * barW} y1={top} y2={top + 2 * rowH - 8} stroke="#fbbf24" strokeDasharray="3 3" />
          <text x={barX + 0.53 * barW + 6} y={top + 2 * rowH - 12} fill="#fbbf24" fontSize={10} fontFamily={MONO}>chance line, 53%</text>
        </motion.g>
        <text x={barX} y={H - 8} fill={DIM} fontSize={10}>Nearly twice the random expectation (Pleasance et al., Nature 2010).</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   4. Plasma concentrations under maximal use (log scale) vs FDA trigger
   Matta et al., JAMA 2019 — geometric-mean Cmax, day 4, ng/mL
   ===================================================================== */
const PLASMA = [
  { ingredient: 'Oxybenzone', forms: [{ f: 'spray 1', v: 209.6 }, { f: 'spray 2', v: 194.9 }, { f: 'lotion', v: 169.3 }], color: ACC },
  { ingredient: 'Octocrylene', forms: [{ f: 'spray 1', v: 2.9 }, { f: 'spray 2', v: 7.8 }, { f: 'lotion', v: 5.7 }, { f: 'cream', v: 5.7 }], color: '#60a5fa' },
  { ingredient: 'Avobenzone', forms: [{ f: 'spray 1', v: 4.0 }, { f: 'spray 2', v: 3.4 }, { f: 'lotion', v: 4.3 }, { f: 'cream', v: 1.8 }], color: '#2dd4bf' },
  { ingredient: 'Ecamsule', forms: [{ f: 'cream', v: 1.5 }], color: '#a78bfa' },
]

export function PlasmaLog() {
  const [ref, inView] = useInView(0.3)
  const W = 720, labelW = 200, padR = 40, top = 40
  const rowGap = 10, subH = 13
  const rows = PLASMA.map((p) => p.forms.length * subH + rowGap)
  const H = top + rows.reduce((a, b) => a + b, 0) + 64
  const lmin = Math.log10(0.1), lmax = Math.log10(400)
  const sx = (v) => labelW + ((Math.log10(v) - lmin) / (lmax - lmin)) * (W - labelW - padR)
  const ticks = [0.1, 0.5, 1, 10, 100, 400]
  const axisY = H - 44
  let y = top
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Peak plasma concentration of sunscreen ingredients versus the FDA further-testing threshold">
        <text x={labelW} y={20} fill={DIM} fontSize={10} fontFamily={MONO} letterSpacing={1.5}>GEOMETRIC-MEAN PEAK PLASMA, DAY 4 · n = 24 · MAXIMAL USE</text>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={top - 6} y2={axisY} stroke="rgba(255,255,255,0.06)" />
            <text x={sx(t)} y={axisY + 14} textAnchor="middle" fill={DIM} fontSize={10} fontFamily={MONO}>{t}</text>
          </g>
        ))}
        <text x={(labelW + W - padR) / 2} y={H - 4} textAnchor="middle" fill={DIM} fontSize={11}>ng/mL (log scale)</text>
        {/* threshold */}
        <motion.g initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 1.4 }}>
          <line x1={sx(0.5)} x2={sx(0.5)} y1={top - 6} y2={axisY} stroke="#fbbf24" strokeWidth={1.5} strokeDasharray="5 4" />
          <text x={sx(0.5) + 6} y={axisY - 6} fill="#fbbf24" fontSize={10} fontFamily={MONO}>0.5 ng/mL — FDA trigger for more safety data</text>
          <text x={sx(0.5) + 6} y={axisY + 6} fill="#fbbf24" fontSize={9.5} opacity={0.8}>a screening line, not a toxicity limit</text>
        </motion.g>
        {PLASMA.map((p, i) => {
          const y0 = y; y += rows[i]
          return (
            <g key={p.ingredient}>
              <text x={labelW - 14} y={y0 + 12} textAnchor="end" fill={TXT} fontSize={13} fontWeight={600}>{p.ingredient}</text>
              {p.forms.map((f, k) => {
                const yy = y0 + k * subH
                return (
                  <g key={f.f}>
                    <motion.rect x={labelW} y={yy + 2} height={subH - 4} rx={3} fill={p.color} opacity={0.9}
                      initial={{ width: 0 }} animate={inView ? { width: sx(f.v) - labelW } : {}} transition={{ duration: 1, delay: 0.15 + i * 0.2 + k * 0.06, ease }} />
                    <motion.text x={sx(f.v) + 6} y={yy + subH - 3} fill={TXT2} fontSize={9.5} fontFamily={MONO}
                      initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 1 + i * 0.2 }}>{f.f} {f.v}</motion.text>
                  </g>
                )
              })}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* =====================================================================
   5. Benzene in 294 batches — segmented bar
   Valisure Citizen Petition, May 2021
   ===================================================================== */
const BANDS = [
  { label: 'No detectable benzene', count: 217, color: '#34d399' },
  { label: 'Trace, <0.1 ppm', count: 38, color: '#2dd4bf' },
  { label: '0.11–1.99 ppm', count: 26, color: '#fbbf24' },
  { label: '2.78–6.26 ppm', count: 14, color: '#fb7185' },
]

export function BenzeneBatches() {
  const [ref, inView] = useInView(0.3)
  const W = 720, H = 210, x0 = 20, barW = W - 40, barY = 60, barH = 44
  const total = BANDS.reduce((a, b) => a + b.count, 0)
  let acc = 0
  const segs = BANDS.map((b) => { const s = { ...b, x: x0 + (acc / total) * barW, w: (b.count / total) * barW }; acc += b.count; return s })
  const limitX = segs[3].x
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Benzene levels in 294 tested sunscreen batches">
        <text x={x0} y={24} fill={DIM} fontSize={10} fontFamily={MONO} letterSpacing={1.5}>294 BATCHES FROM 69 COMPANIES · VALISURE, MAY 2021</text>
        <rect x={x0} y={barY} width={barW} height={barH} rx={8} fill={PANEL} />
        {segs.map((s, i) => (
          <motion.rect key={s.label} x={s.x} y={barY} height={barH} fill={s.color} rx={i === 0 ? 8 : i === 3 ? 8 : 0}
            initial={{ width: 0 }} animate={inView ? { width: s.w } : {}} transition={{ duration: 0.9, delay: 0.2 + i * 0.25, ease }} />
        ))}
        {/* counts inside / above segments */}
        {segs.map((s, i) => {
          const cx = s.x + s.w / 2
          const inside = s.w > 40
          return (
            <motion.g key={s.label} initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.8 + i * 0.25 }}>
              <text x={inside ? cx : Math.min(cx, W - 40)} y={inside ? barY + barH / 2 + 5 : barY - 8} textAnchor="middle" fill={inside ? '#0d1220' : s.color} fontSize={inside ? 14 : 12} fontWeight={800} fontFamily={MONO}>{s.count}</text>
            </motion.g>
          )
        })}
        {/* FDA limit marker */}
        <motion.g initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 1.6 }}>
          <line x1={limitX} x2={limitX} y1={barY - 14} y2={barY + barH + 26} stroke={TXT} strokeWidth={1.5} strokeDasharray="4 3" />
          <text x={limitX - 6} y={barY + barH + 40} textAnchor="end" fill={TXT2} fontSize={10.5} fontFamily={MONO}>FDA conditional limit 2 ppm ▶</text>
        </motion.g>
        {/* legend rows */}
        {segs.map((s, i) => {
          const col = i % 2, row = Math.floor(i / 2)
          const lx = x0 + col * 340, ly = 150 + row * 22
          return (
            <g key={s.label}>
              <rect x={lx} y={ly - 9} width={12} height={12} rx={3} fill={s.color} />
              <text x={lx + 20} y={ly + 1} fill={TXT2} fontSize={11.5}>{s.label}</text>
              <text x={lx + 20} y={ly + 1} dx={s.label.length * 6.2 + 8} fill={DIM} fontSize={10.5} fontFamily={MONO}>{s.count} of {total}</text>
            </g>
          )
        })}
        <text x={x0} y={H - 6} fill={DIM} fontSize={10}>Benzene is a manufacturing contaminant, not an ingredient. The affected aerosols were recalled in July 2021.</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   6. Vitamin D evidence ladder
   Neale et al., Br J Dermatol 2019 — 76 studies
   ===================================================================== */
const LADDER = [
  { type: 'Experimental', sub: 'artificial UV lamps, perfect application', n: 4, finding: 'Sunscreen reduced vitamin D', color: '#fb7185', real: false },
  { type: 'Field trials', sub: '3 trials, 2 randomised, SPF ~16', n: 3, finding: 'No effect of daily sunscreen', color: '#34d399', real: true },
  { type: 'Observational', sub: 'cohorts and surveys, real-world use', n: 69, finding: 'No association, or higher vitamin D in users', color: '#34d399', real: true },
]

export function VitaminDLadder() {
  const [ref, inView] = useInView(0.3)
  const W = 720, H = 240, colW = 216, gap = 18, x0 = 18, top = 40
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Vitamin D evidence by study type: only artificial-lamp experiments show a drop">
        <text x={x0} y={22} fill={DIM} fontSize={10} fontFamily={MONO} letterSpacing={1.5}>76 STUDIES · NEALE ET AL., BR J DERMATOL 2019</text>
        {LADDER.map((c, i) => {
          const x = x0 + i * (colW + gap)
          return (
            <motion.g key={c.type} initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.2 + i * 0.3, duration: 0.6, ease }}>
              <rect x={x} y={top} width={colW} height={H - top - 34} rx={12} fill={c.real ? PANEL : 'rgba(251,113,133,0.06)'} stroke={c.color} strokeOpacity={0.55} strokeDasharray={c.real ? undefined : '5 4'} />
              <text x={x + 14} y={top + 24} fill={TXT} fontSize={14} fontWeight={700}>{c.type}</text>
              <text x={x + 14} y={top + 42} fill={DIM} fontSize={10}>{c.sub}</text>
              <text x={x + 14} y={top + 90} fill={c.color} fontSize={38} fontWeight={800} fontFamily="Fraunces, serif">{c.n}</text>
              <text x={x + 14 + (c.n > 9 ? 52 : 30)} y={top + 90} fill={MUTED} fontSize={11}>studies</text>
              <rect x={x + 14} y={top + 104} width={colW - 28} height={40} rx={8} fill={c.color} opacity={0.16} />
              <rect x={x + 14} y={top + 104} width={4} height={40} rx={2} fill={c.color} />
              {wrapText(c.finding, 30).map((t, k) => <text key={k} x={x + 26} y={top + 121 + k * 14} fill={TXT2} fontSize={11}>{t}</text>)}
              <text x={x + colW - 14} y={H - 44} textAnchor="end" fill={c.real ? '#34d399' : '#fb7185'} fontSize={9.5} fontFamily={MONO} letterSpacing={1}>{c.real ? 'REAL-WORLD' : 'LAB ONLY'}</text>
            </motion.g>
          )
        })}
        <text x={x0} y={H - 8} fill={DIM} fontSize={10}>Only the artificial-lamp experiments found a drop. Every real-world design found none — or higher levels in sunscreen users.</text>
      </svg>
    </div>
  )
}

function wrapText(s, max) {
  const words = s.split(' '); const lines = []; let cur = ''
  words.forEach((w) => { if ((cur + ' ' + w).trim().length > max) { lines.push(cur.trim()); cur = w } else cur += ' ' + w })
  if (cur.trim()) lines.push(cur.trim())
  return lines
}

/* =====================================================================
   7. The SunSmart generation — two panels
   A: melanoma per million, ages 15–24 (Cancer Council Australia)
   B: average annual % change 2006–2021 by age band (MJA 2024)
   ===================================================================== */
export function SunSmartGeneration() {
  const [ref, inView] = useInView(0.3)
  const W = 720, H = 330
  // panel A
  const aX = 20, aW = 330, aTop = 48, aBot = 270
  const yearX = (yr) => aX + 40 + ((yr - 1978) / (2022 - 1978)) * (aW - 60)
  const valY = (v) => aBot - (v / 100) * (aBot - aTop - 10)
  const p1 = { x: yearX(1986), y: valY(92.2) }, p2 = { x: yearX(2016), y: valY(41.5) }
  const campaignX = yearX(1981)
  // panel B
  const bX = 390, bW = 310, bTop = 48
  const bars = [
    { group: 'Males 15–19', v: -7.3, color: '#34d399', exact: true },
    { group: 'Females 15–19', v: -5.6, color: '#34d399', exact: true },
    { group: 'All ages ≤34', v: -2, color: '#34d399', exact: false, note: 'negative' },
    { group: 'Ages 50+', v: 2, color: '#fb7185', exact: false, note: 'positive' },
    { group: 'Males 75–79', v: 1.4, color: '#fb7185', exact: true },
  ]
  const zeroX = bX + 150, scale = 14
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Melanoma in young Australians fell after SunSmart; incidence now falls in the young and rises in the old">
        {/* ---------- panel A ---------- */}
        <text x={aX} y={22} fill={DIM} fontSize={10} fontFamily={MONO} letterSpacing={1.5}>A · MELANOMA PER MILLION, AGES 15–24, AUSTRALIA</text>
        <rect x={aX} y={aTop - 10} width={aW} height={aBot - aTop + 40} rx={10} fill={PANEL} />
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1={aX + 40} x2={aX + aW - 16} y1={valY(v)} y2={valY(v)} stroke="rgba(255,255,255,0.07)" />
            <text x={aX + 34} y={valY(v) + 4} textAnchor="end" fill={DIM} fontSize={10} fontFamily={MONO}>{v}</text>
          </g>
        ))}
        {/* campaign line */}
        <motion.g initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.2 }}>
          <line x1={campaignX} x2={campaignX} y1={aTop - 2} y2={aBot + 4} stroke={ACC} strokeWidth={1.5} strokeDasharray="4 3" />
          <text x={campaignX + 5} y={aTop + 10} fill={ACC} fontSize={10} fontWeight={600}>1981: Slip-Slop-Slap</text>
          <text x={campaignX + 5} y={aTop + 23} fill={ACC} fontSize={10} opacity={0.8}>campaigns begin</text>
        </motion.g>
        {/* the fall */}
        <motion.path d={`M${p1.x},${p1.y} L${p2.x},${p2.y}`} fill="none" stroke="#34d399" strokeWidth={3} strokeLinecap="round"
          initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : {}} transition={{ delay: 0.8, duration: 1.2, ease }} />
        {[{ p: p1, v: '92.2', yr: '1984–88', d: 0.6 }, { p: p2, v: '41.5', yr: '2014–18', d: 1.9 }].map((pt, i) => (
          <motion.g key={i} initial={{ opacity: 0, scale: 0 }} animate={inView ? { opacity: 1, scale: 1 } : {}} transition={{ delay: pt.d, duration: 0.4 }} style={{ transformOrigin: `${pt.p.x}px ${pt.p.y}px` }}>
            <circle cx={pt.p.x} cy={pt.p.y} r={7} fill="#34d399" stroke="#0d1220" strokeWidth={2} />
            <text x={pt.p.x} y={pt.p.y - 14} textAnchor="middle" fill={TXT} fontSize={13} fontWeight={700} fontFamily={MONO}>{pt.v}</text>
            <text x={pt.p.x} y={aBot + 22} textAnchor="middle" fill={MUTED} fontSize={10} fontFamily={MONO}>{pt.yr}</text>
          </motion.g>
        ))}
        <motion.g initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 2.3 }}>
          <rect x={(p1.x + p2.x) / 2 - 30} y={(p1.y + p2.y) / 2 - 36} width={60} height={22} rx={11} fill="#34d399" />
          <text x={(p1.x + p2.x) / 2} y={(p1.y + p2.y) / 2 - 21} textAnchor="middle" fill="#0d1220" fontSize={12} fontWeight={800} fontFamily={MONO}>−55%</text>
        </motion.g>
        {/* ---------- panel B ---------- */}
        <text x={bX} y={22} fill={DIM} fontSize={10} fontFamily={MONO} letterSpacing={1.5}>B · ANNUAL % CHANGE, 2006–2021, BY AGE</text>
        <rect x={bX} y={bTop - 10} width={bW} height={aBot - aTop + 40} rx={10} fill={PANEL} />
        <line x1={zeroX} x2={zeroX} y1={bTop} y2={aBot + 10} stroke="rgba(255,255,255,0.25)" />
        <text x={zeroX} y={aBot + 24} textAnchor="middle" fill={DIM} fontSize={10} fontFamily={MONO}>0</text>
        <text x={zeroX - 8} y={aBot + 24} textAnchor="end" fill="#34d399" fontSize={9.5}>◀ falling</text>
        <text x={zeroX + 8} y={aBot + 24} fill="#fb7185" fontSize={9.5}>rising ▶</text>
        {bars.map((b, i) => {
          const y = bTop + 12 + i * 42
          const w = Math.abs(b.v) * scale
          const x = b.v < 0 ? zeroX - w : zeroX
          return (
            <g key={b.group}>
              <text x={b.v < 0 ? zeroX + 8 : zeroX - 8} y={y + 16} textAnchor={b.v < 0 ? 'start' : 'end'} fill={TXT2} fontSize={11.5} fontWeight={600}>{b.group}</text>
              <motion.rect x={b.v < 0 ? zeroX : zeroX} y={y + 4} height={22} rx={4} fill={b.color} opacity={b.exact ? 0.95 : 0.35}
                initial={{ width: 0, x: zeroX }} animate={inView ? { width: w, x } : {}} transition={{ delay: 0.4 + i * 0.18, duration: 0.8, ease }} />
              <motion.text x={b.v < 0 ? x - 6 : zeroX + w + 6} y={y + 19} textAnchor={b.v < 0 ? 'end' : 'start'} fill={b.color} fontSize={11} fontFamily={MONO} fontWeight={700}
                initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 1.2 + i * 0.18 }}>{b.exact ? `${b.v > 0 ? '+' : ''}${b.v}%/yr` : b.note}</motion.text>
            </g>
          )
        })}
        <text x={bX + 10} y={H - 12} fill={DIM} fontSize={9.5}>Faded bars: direction only (MJA 2024); solid bars: reported values.</text>
        <text x={aX} y={H - 12} fill={DIM} fontSize={9.5}>Cancer Council Australia. Risk by age 30: 1 in 427 (1997) → 1 in 988 (2019).</text>
      </svg>
    </div>
  )
}
