import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useInView } from './ui'

/* deterministic pseudo-random */
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } }

/* =====================================================================
   1. ERV genomes — same viral scars, same positions, nested by ancestry
   ===================================================================== */
const SPECIES = ['Human', 'Chimpanzee', 'Gorilla', 'Orangutan', 'Macaque']
export const ERV_GROUPS = [
  { key: 'all', label: 'Shared by all five', color: '#a78bfa', members: [0, 1, 2, 3, 4], n: 24 },
  { key: 'apes', label: 'Great apes only', color: '#60a5fa', members: [0, 1, 2, 3], n: 9 },
  { key: 'african', label: 'Human · chimp · gorilla', color: '#2dd4bf', members: [0, 1, 2], n: 7 },
  { key: 'hc', label: 'Human + chimp only', color: '#34d399', members: [0, 1], n: 6 },
  { key: 'h', label: 'Human only', color: '#fbbf24', members: [0], n: 2 },
  { key: 'c', label: 'Chimp only', color: '#fb7185', members: [1], n: 2 },
]

export function ERVGenomes() {
  const [filter, setFilter] = useState('everything')
  const ticks = useMemo(() => {
    const r = rng(42); const out = []; const used = []
    ERV_GROUPS.forEach((g) => {
      for (let i = 0; i < g.n; i++) {
        let x; let tries = 0
        do { x = 0.02 + r() * 0.96; tries++ } while (used.some((u) => Math.abs(u - x) < 0.012) && tries < 50)
        used.push(x); out.push({ x, g })
      }
    })
    return out
  }, [])
  const W = 720, rowH = 40, top = 26, barX = 205, barW = 500
  const H = top + SPECIES.length * rowH + 10
  const treeX = (d) => 20 + d * 18 // depth → x
  const rowY = (i) => top + i * rowH + rowH / 2
  const [ref, inView] = useInView(0.3)

  return (
    <div ref={ref}>
      <div className="toggle-row">
        <button className={filter === 'everything' ? 'on' : ''} onClick={() => setFilter('everything')}>Show everything</button>
        {ERV_GROUPS.map((g) => (
          <button key={g.key} className={filter === g.key ? 'on' : ''} onClick={() => setFilter(g.key)} style={{ '--accent': g.color }}>
            <i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: g.color, marginRight: 6 }} />{g.label}
          </button>
        ))}
      </div>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`}>
        {/* phylogeny */}
        <g stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} fill="none">
          {/* human+chimp join */}
          <path d={`M${treeX(4)},${rowY(0)} H${treeX(3)} V${rowY(1)} H${treeX(4)}`} />
          {/* + gorilla */}
          <path d={`M${treeX(3)},${(rowY(0) + rowY(1)) / 2} H${treeX(2)} V${rowY(2)} H${treeX(4)}`} />
          {/* + orangutan */}
          <path d={`M${treeX(2)},${(rowY(0) + rowY(2)) / 2} H${treeX(1)} V${rowY(3)} H${treeX(4)}`} />
          {/* + macaque */}
          <path d={`M${treeX(1)},${(rowY(0) + rowY(3)) / 2} H${treeX(0)} V${rowY(4)} H${treeX(4)}`} />
        </g>
        {/* branch dots showing where each group of insertions happened */}
        {[{ g: ERV_GROUPS[0], x: treeX(0) - 8, y: (rowY(0) + rowY(3)) / 2 }, { g: ERV_GROUPS[1], x: treeX(1) - 6, y: (rowY(0) + rowY(2)) / 2 }, { g: ERV_GROUPS[2], x: treeX(2) - 6, y: (rowY(0) + rowY(1)) / 2 }, { g: ERV_GROUPS[3], x: treeX(3) - 6, y: (rowY(0) + rowY(1)) / 2 + 0 }, { g: ERV_GROUPS[4], x: treeX(4) - 4, y: rowY(0) - 8 }, { g: ERV_GROUPS[5], x: treeX(4) - 4, y: rowY(1) + 8 }].map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={4} fill={d.g.color} opacity={filter === 'everything' || filter === d.g.key ? 1 : 0.15} />
        ))}
        {SPECIES.map((s, i) => (
          <g key={s}>
            <text x={barX - 12} y={rowY(i)} textAnchor="end" dominantBaseline="middle" fill="#eef2ff" fontSize={13} fontWeight={600}>{s}</text>
            <rect x={barX} y={rowY(i) - 11} width={barW} height={22} rx={11} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.1)" />
            {ticks.filter((t) => t.g.members.includes(i)).map((t, j) => {
              const on = filter === 'everything' || filter === t.g.key
              return (
                <motion.rect key={j} x={barX + 6 + t.x * (barW - 12) - 1.5} y={rowY(i) - 8} width={3} height={16} rx={1}
                  fill={t.g.color} initial={{ opacity: 0 }} animate={{ opacity: inView ? (on ? 1 : 0.1) : 0 }}
                  transition={{ delay: inView ? 0.1 + t.x * 0.7 : 0, duration: 0.3 }} />
              )
            })}
          </g>
        ))}
        <text x={barX} y={H - 2} fill="#5d6578" fontSize={10}>schematic — each tick is one ERV insertion site; same colour = same virus, same position</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   2. Chromosome 2 fusion
   ===================================================================== */
function Chromo({ x, y, len, w = 26, label, centro, color, telo = true, fade = 1 }) {
  return (
    <g opacity={fade}>
      <rect x={x} y={y} width={len} height={w} rx={w / 2} fill={color} />
      {/* banding */}
      {Array.from({ length: Math.floor(len / 22) }).map((_, i) => (
        <rect key={i} x={x + 8 + i * 22} y={y + 3} width={10} height={w - 6} rx={3} fill="rgba(0,0,0,0.22)" />
      ))}
      {telo && <>
        <rect x={x} y={y} width={8} height={w} rx={4} fill="#fbbf24" />
        <rect x={x + len - 8} y={y} width={8} height={w} rx={4} fill="#fbbf24" />
      </>}
      {centro !== undefined && <circle cx={x + centro} cy={y + w / 2} r={w / 2 + 3} fill="#0d1220" stroke={color} strokeWidth={3} />}
      {label && <text x={x + len / 2} y={y - 9} textAnchor="middle" fill="#cdd3e4" fontSize={12} fontWeight={600}>{label}</text>}
    </g>
  )
}

export function Chromosome2Fusion() {
  const [ref, inView] = useInView(0.4)
  const W = 720, H = 330
  const lenA = 300, lenB = 210, gap = 70
  const startA = 40, startB = startA + lenA + gap
  const fusedA = 110, fusedB = fusedA + lenA
  const t = inView ? 1 : 0
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`}>
        <text x={W / 2} y={26} textAnchor="middle" fill="#9aa3b8" fontSize={12} fontFamily="JetBrains Mono, monospace" letterSpacing={2}>CHIMPANZEE · 24 PAIRS</text>
        <motion.g animate={{ x: inView ? fusedA - startA : 0, y: inView ? 95 : 0 }} transition={{ duration: 1.6, delay: 0.5, ease: [0.2, 0.8, 0.2, 1] }}>
          <Chromo x={startA} y={60} len={lenA} label="Chromosome 2A" centro={105} color="#60a5fa" />
        </motion.g>
        <motion.g animate={{ x: inView ? fusedB - startB : 0, y: inView ? 95 : 0 }} transition={{ duration: 1.6, delay: 0.5, ease: [0.2, 0.8, 0.2, 1] }}>
          <Chromo x={startB} y={60} len={lenB} label="Chromosome 2B" centro={75} color="#34d399" />
        </motion.g>
        {/* fused annotations */}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 2.2, duration: 0.8 }}>
          <text x={W / 2} y={118} textAnchor="middle" fill="#9aa3b8" fontSize={12} fontFamily="JetBrains Mono, monospace" letterSpacing={2}>HUMAN · 23 PAIRS</text>
          <line x1={fusedB} x2={fusedB} y1={185} y2={215} stroke="#fbbf24" strokeWidth={2} />
          <text x={fusedB} y={232} textAnchor="middle" fill="#fbbf24" fontSize={11} fontWeight={700}>fusion site · 2q13</text>
          <text x={fusedB} y={248} textAnchor="middle" fill="#cdd3e4" fontSize={11} fontFamily="JetBrains Mono, monospace">…TTAGGG TTAGGG | CCCTAA CCCTAA…</text>
          <text x={fusedB} y={263} textAnchor="middle" fill="#9aa3b8" fontSize={10}>two telomeres, head-to-head, buried mid-chromosome</text>
          <line x1={fusedB + 75} x2={fusedB + 75} y1={185} y2={280} stroke="#34d399" strokeWidth={2} strokeDasharray="4 3" />
          <text x={fusedB + 75} y={297} textAnchor="middle" fill="#34d399" fontSize={11} fontWeight={700}>dead second centromere · 2q21</text>
          <text x={fusedA + 105} y={297} textAnchor="middle" fill="#60a5fa" fontSize={11} fontWeight={700}>working centromere</text>
          <text x={W / 2} y={322} textAnchor="middle" fill="#5d6578" fontSize={10}>Human chromosome 2 = chimp 2A + 2B, band for band (Yunis & Prakash 1982; Ijdo et al. 1991)</text>
        </motion.g>
      </svg>
    </div>
  )
}

/* =====================================================================
   3. GULO — the broken vitamin-C gene
   ===================================================================== */
export function GuloGene() {
  const rows = [
    { name: 'Rat', note: 'makes vitamin C', missing: [], ok: true },
    { name: 'Human', note: 'scurvy', missing: [1, 2, 3, 4, 5, 6, 8], shared: true },
    { name: 'Chimpanzee', note: 'scurvy', missing: [1, 2, 3, 4, 5, 6, 8], shared: true },
    { name: 'Gorilla', note: 'scurvy', missing: [1, 2, 3, 4, 5, 6, 8], shared: true },
    { name: 'Orangutan', note: 'scurvy', missing: [1, 2, 3, 4, 5, 6, 8], shared: true },
    { name: 'Macaque', note: 'scurvy', missing: [1, 2, 3, 4, 5, 6, 8], shared: true },
    { name: 'Guinea pig', note: 'scurvy — different break', missing: [1, 5], partial: [6] },
  ]
  const W = 720, rowH = 34, top = 30, x0 = 210, exonW = 34, gapW = 6
  const H = top + rows.length * rowH + 12
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`}>
      {Array.from({ length: 12 }).map((_, i) => (
        <text key={i} x={x0 + i * (exonW + gapW) + exonW / 2} y={18} textAnchor="middle" fill="#5d6578" fontSize={10} fontFamily="JetBrains Mono, monospace">ex{i + 1}</text>
      ))}
      {rows.map((r, ri) => {
        const y = top + ri * rowH
        return (
          <g key={r.name}>
            <text x={x0 - 14} y={y + 14} textAnchor="end" fill="#eef2ff" fontSize={13} fontWeight={600}>{r.name}</text>
            <text x={x0 - 14} y={y + 26} textAnchor="end" fill={r.ok ? '#34d399' : '#fb7185'} fontSize={9}>{r.note}</text>
            <line x1={x0} x2={x0 + 12 * (exonW + gapW) - gapW} y1={y + 12} y2={y + 12} stroke="rgba(255,255,255,0.15)" />
            {Array.from({ length: 12 }).map((_, i) => {
              const ex = i + 1
              const gone = r.missing.includes(ex)
              const part = r.partial?.includes(ex)
              const x = x0 + i * (exonW + gapW)
              return (
                <g key={i}>
                  {gone
                    ? <rect x={x} y={y + 4} width={exonW} height={16} rx={3} fill="none" stroke={r.shared ? '#fb7185' : '#f97316'} strokeDasharray="3 3" opacity={0.8} />
                    : <motion.rect x={x} y={y + 4} width={exonW} height={16} rx={3} fill={r.ok ? '#34d399' : r.shared ? '#64748b' : '#94a3b8'}
                        initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.05 * i + ri * 0.08 }} />}
                  {part && <rect x={x + exonW / 2} y={y + 4} width={exonW / 2} height={16} rx={3} fill="none" stroke="#f97316" strokeDasharray="3 3" />}
                  {!gone && r.shared && (ex === 10 || ex === 12) && <text x={x + exonW / 2} y={y + 16} textAnchor="middle" fill="#fbbf24" fontSize={11} fontWeight={800}>✕</text>}
                  {!gone && r.name === 'Guinea pig' && (ex === 3 || ex === 9) && <text x={x + exonW / 2} y={y + 16} textAnchor="middle" fill="#f97316" fontSize={11} fontWeight={800}>✕</text>}
                </g>
              )
            })}
          </g>
        )
      })}
      <g transform={`translate(${x0}, ${H - 6})`} fontSize={10} fill="#5d6578">
        <rect x={0} y={-9} width={12} height={8} rx={2} fill="none" stroke="#fb7185" strokeDasharray="3 3" /><text x={16} y={-2}>exon deleted</text>
        <text x={110} y={-2} fill="#fbbf24" fontWeight={800}>✕</text><text x={122} y={-2}>shared point mutation in what survives</text>
        <text x={330} y={-2}>schematic — exon positions simplified</text>
      </g>
    </svg>
  )
}

/* =====================================================================
   5. Whale transition timeline + Tiktaalik
   ===================================================================== */
function Critter({ x, y, legs, fluke, size = 1, color }) {
  // legs: 0..1 (1 = full land legs), fluke: 0..1
  const bodyW = 54 * size, bodyH = 18 * size
  return (
    <g transform={`translate(${x},${y})`}>
      {/* tail / fluke */}
      <path d={`M${-bodyW / 2},0 l${-14 * size},${-6 * size * (0.3 + fluke)} l0,${12 * size * (0.3 + fluke)} z`} fill={color} opacity={0.9} />
      {/* body */}
      <ellipse cx={0} cy={0} rx={bodyW / 2} ry={bodyH / 2} fill={color} />
      {/* head */}
      <ellipse cx={bodyW / 2} cy={-2} rx={12 * size} ry={8 * size} fill={color} />
      {/* legs shrink into flippers */}
      {[[-14, 1], [-6, 0.8], [10, 1], [18, 0.8]].map(([lx, k], i) => (
        <line key={i} x1={lx * size} y1={bodyH / 2 - 2} x2={lx * size - 2} y2={bodyH / 2 - 2 + (4 + 14 * legs * k) * size} stroke={color} strokeWidth={3 * size} strokeLinecap="round" />
      ))}
    </g>
  )
}

export function WhaleTimeline() {
  const W = 720, H = 290
  const stages = [
    { mya: 50, name: 'Pakicetus', trait: 'four legs · walked on land · whale ear bones', legs: 1, fluke: 0, size: 0.8 },
    { mya: 49, name: 'Ambulocetus', trait: '“walking whale” · paddled with huge feet', legs: 0.8, fluke: 0.2, size: 0.95 },
    { mya: 47, name: 'Rodhocetus', trait: 'swam with tail · hind legs still present', legs: 0.5, fluke: 0.5, size: 1.05 },
    { mya: 40, name: 'Dorudon', trait: 'fully marine · tiny vestigial hind legs', legs: 0.15, fluke: 0.9, size: 1.2 },
    { mya: 0, name: 'Modern whale', trait: 'hind legs gone · pelvis bones remain', legs: 0.02, fluke: 1, size: 1.45 },
  ]
  const sx = (mya) => 70 + ((52 - mya) / 52) * (W - 120)
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`}>
      <line x1={50} x2={W - 30} y1={210} y2={210} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
      {[50, 40, 30, 20, 10, 0].map((m) => (
        <g key={m}><line x1={sx(m)} x2={sx(m)} y1={206} y2={214} stroke="rgba(255,255,255,0.3)" /><text x={sx(m)} y={230} textAnchor="middle" fill="#5d6578" fontSize={10}>{m} Mya</text></g>
      ))}
      {stages.map((s, i) => {
        const x = 120 + i * 125
        const y = 110
        return (
          <motion.g key={s.name} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.25 }}>
            <Critter x={x} y={y} legs={s.legs} fluke={s.fluke} size={s.size} color="#34d399" />
            <text x={x} y={y - 28 * s.size - 6} textAnchor="middle" fill="#eef2ff" fontSize={12} fontWeight={700}>{s.name}</text>
            <path d={`M${x},${y + 20 * s.size} L${x},${170} L${sx(s.mya)},${190} L${sx(s.mya)},${210}`} fill="none" stroke="rgba(52,211,153,0.35)" strokeDasharray="3 3" />
          </motion.g>
        )
      })}
      {stages.map((s, i) => (
        <text key={s.name} x={30 + i * 138} y={258 + (i % 2) * 14} fill="#9aa3b8" fontSize={9.5}>{s.name}: {s.trait}</text>
      ))}
    </svg>
  )
}

/* =====================================================================
   6. The MEGA-plate — watch resistance evolve in 11 days
   ===================================================================== */
export function Megaplate() {
  const [ref, inView] = useInView(0.4, false)
  const [t, setT] = useState(0)
  const raf = useRef()
  useEffect(() => {
    if (!inView) { cancelAnimationFrame(raf.current); return }
    let t0 = performance.now()
    const loop = (now) => {
      const k = ((now - t0) / 14000) % 1.15 // 14s per run, short pause at the end
      setT(Math.min(1, k))
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [inView])

  const W = 720, H = 230, px = 20, py = 40, pw = W - 40, ph = 130
  const bands = [0, 1, 10, 100, 1000, 100, 10, 1, 0]
  const bw = pw / bands.length
  // schedule: each band on each side takes [start, end] of t; stall before each wall
  const sched = [[0, 0.12], [0.2, 0.3], [0.4, 0.5], [0.62, 0.72], [0.85, 1]]
  const fill = (bi) => { const [a, b] = sched[bi]; return Math.max(0, Math.min(1, (t - a) / (b - a))) }
  const colors = ['#34d399', '#2dd4bf', '#60a5fa', '#a78bfa', '#fb7185']
  const day = Math.round(t * 11)
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`}>
        <rect x={px} y={py} width={pw} height={ph} rx={6} fill="#0b1020" stroke="rgba(255,255,255,0.15)" />
        {bands.map((c, i) => (
          <g key={i}>
            <rect x={px + i * bw} y={py} width={bw} height={ph} fill={`rgba(251,113,133,${c === 0 ? 0 : 0.04 + Math.log10(c) * 0.07})`} />
            {i > 0 && <line x1={px + i * bw} x2={px + i * bw} y1={py} y2={py + ph} stroke="rgba(255,255,255,0.12)" />}
            <text x={px + i * bw + bw / 2} y={py - 8} textAnchor="middle" fill={c === 0 ? '#5d6578' : '#fb7185'} fontSize={11} fontFamily="JetBrains Mono, monospace">{c === 0 ? 'no drug' : `${c}×`}</text>
          </g>
        ))}
        {/* left side colonisation: bands 0..4 */}
        {[0, 1, 2, 3].map((bi) => (
          <rect key={`l${bi}`} x={px + bi * bw} y={py + 4} width={bw * fill(bi)} height={ph - 8} fill={colors[bi]} opacity={0.55} />
        ))}
        {/* right side colonisation: bands 8..4 */}
        {[0, 1, 2, 3].map((bi) => (
          <rect key={`r${bi}`} x={px + (8 - bi) * bw + bw * (1 - fill(bi))} y={py + 4} width={bw * fill(bi)} height={ph - 8} fill={colors[bi]} opacity={0.55} />
        ))}
        {/* centre 1000× from both sides */}
        <rect x={px + 4 * bw} y={py + 4} width={(bw / 2) * fill(4)} height={ph - 8} fill={colors[4]} opacity={0.6} />
        <rect x={px + 4 * bw + bw - (bw / 2) * fill(4)} y={py + 4} width={(bw / 2) * fill(4)} height={ph - 8} fill={colors[4]} opacity={0.6} />
        {/* mutation sparks at walls */}
        {[1, 2, 3, 4].map((bi) => {
          const f = fill(bi)
          if (f <= 0 || f > 0.25) return null
          return (
            <g key={bi}>
              <circle cx={px + bi * bw + 6} cy={py + ph / 2} r={6 + f * 30} fill="none" stroke="#fff" strokeWidth={1.5} opacity={1 - f * 4} />
              <circle cx={px + (9 - bi) * bw - 6} cy={py + ph / 2} r={6 + f * 30} fill="none" stroke="#fff" strokeWidth={1.5} opacity={1 - f * 4} />
            </g>
          )
        })}
        <text x={px} y={py + ph + 24} fill="#eef2ff" fontSize={13} fontWeight={700} fontFamily="JetBrains Mono, monospace">DAY {String(day).padStart(2, '0')} / 11</text>
        <text x={px + 120} y={py + ph + 24} fill="#9aa3b8" fontSize={11}>{t < 0.2 ? 'E. coli spread across drug-free agar…' : t < 0.4 ? 'stall at 1× — then a resistant mutant breaks through' : t < 0.62 ? 'its descendants stall at 10× — another mutation' : t < 0.85 ? '100× — a third step' : t < 1 ? '1,000× the lethal dose — three new strains deep' : 'Done: bacteria thriving in 1,000× the dose that killed their ancestors'}</text>
        <text x={W - px} y={py + ph + 24} textAnchor="end" fill="#5d6578" fontSize={10}>120 × 60 cm plate · Baym et al., Science 2016</text>
        <text x={W - px} y={py + ph + 40} textAnchor="end" fill="#5d6578" fontSize={10}>colours = successive mutant lineages</text>
      </svg>
    </div>
  )
}

/* =====================================================================
   7. Recurrent laryngeal nerve in a giraffe
   ===================================================================== */
export function LaryngealNerve() {
  const W = 720, H = 366
  // giraffe: head top-left, neck down to body on the right
  const head = [150, 50], larynx = [175, 95], aorta = [470, 265]
  const nerve = `M${head[0]},${head[1]} C${200},${120} ${330},${175} ${440},${235} C${470},${252} ${500},${262} ${495},${278} C${488},${292} ${455},${282} ${455},${262} C${450},${225} ${330},${165} ${230},${120} C${205},${109} ${190},${100} ${larynx[0]},${larynx[1]}`
  const direct = `M${head[0]},${head[1]} L${larynx[0]},${larynx[1]}`
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`}>
      {/* giraffe silhouette */}
      <g fill="#1f2a44">
        <path d={`M${440},${300} C${380},${230} ${300},${170} ${200},${100} L${165},${70} L${130},${45} L${125},${70} L${160},${110} C${260},${180} ${330},${245} ${410},${320} Z`} />
        <ellipse cx={545} cy={300} rx={115} ry={58} />
        <ellipse cx={140} cy={55} rx={34} ry={20} />
        <rect x={470} y={330} width={14} height={26} rx={4} /><rect x={520} y={345} width={14} height={14} rx={4} /><rect x={590} y={345} width={14} height={14} rx={4} /><rect x={625} y={330} width={14} height={26} rx={4} />
      </g>
      {/* heart / aorta */}
      <circle cx={aorta[0]} cy={aorta[1]} r={16} fill="#fb7185" opacity={0.9} />
      <text x={aorta[0] + 22} y={aorta[1] + 4} fill="#fb7185" fontSize={11} fontWeight={700}>aortic arch (heart)</text>
      {/* direct route */}
      <path d={direct} stroke="#34d399" strokeWidth={2} strokeDasharray="4 4" fill="none" />
      <text x={205} y={68} fill="#34d399" fontSize={11}>sensible route: ~10 cm</text>
      {/* actual nerve */}
      <motion.path d={nerve} stroke="#fbbf24" strokeWidth={3} fill="none" strokeLinecap="round"
        initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 3, ease: 'easeInOut' }} />
      <circle cx={head[0]} cy={head[1]} r={5} fill="#eef2ff" /><text x={head[0] - 60} y={head[1] - 12} fill="#eef2ff" fontSize={11} fontWeight={700}>brain</text>
      <circle cx={larynx[0]} cy={larynx[1]} r={5} fill="#eef2ff" /><text x={larynx[0] + 10} y={larynx[1] + 4} fill="#eef2ff" fontSize={11} fontWeight={700}>larynx</text>
      <text x={300} y={320} fill="#fbbf24" fontSize={12} fontWeight={700}>actual route of the recurrent laryngeal nerve: ≈ 4.6 m</text>
      <text x={300} y={338} fill="#9aa3b8" fontSize={10.5}>down the neck, under the aorta, back up — because in fish the same nerve</text>
      <text x={300} y={352} fill="#9aa3b8" fontSize={10.5}>ran straight past a gill arch that later became the aorta</text>
    </svg>
  )
}

/* =====================================================================
   Hero background helix
   ===================================================================== */
export function Helix() {
  const pts = useMemo(() => Array.from({ length: 70 }, (_, i) => i * 18), [])
  return (
    <svg viewBox="0 0 1260 140" preserveAspectRatio="xMidYMid slice" style={{ width: '100%', height: '100%' }}>
      <g style={{ animation: 'helixslide 24s linear infinite' }}>
        {pts.map((x, i) => {
          const y1 = 70 + 45 * Math.sin(x / 40), y2 = 70 + 45 * Math.sin(x / 40 + Math.PI)
          return (
            <g key={i}>
              <line x1={x} y1={y1} x2={x} y2={y2} stroke="#34d399" strokeWidth={2} opacity={0.25 + 0.25 * Math.abs(Math.cos(x / 40))} />
              <circle cx={x} cy={y1} r={3.5} fill="#34d399" opacity={0.5 + 0.5 * Math.sin(x / 40 + Math.PI / 2) * 0.5} />
              <circle cx={x} cy={y2} r={3.5} fill="#60a5fa" opacity={0.5 + 0.5 * Math.sin(x / 40 + 3 * Math.PI / 2) * 0.5} />
            </g>
          )
        })}
      </g>
      <style>{`@keyframes helixslide { from { transform: translateX(0); } to { transform: translateX(-251px); } }`}</style>
    </svg>
  )
}
