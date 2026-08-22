import React from 'react'
import { motion } from 'framer-motion'

const fmtDefault = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1))

/* Horizontal bar chart. data: [{label, value, color?, sub?}] */
export function HBar({ data, max, format = fmtDefault, rowH = 30, labelW = 170, height, unit = '' }) {
  const W = 720
  const m = max ?? Math.max(...data.map(d => d.value)) * 1.08
  const H = height ?? data.length * rowH + 8
  const barW = W - labelW - 70
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img">
      {data.map((d, i) => {
        const y = 4 + i * rowH
        const w = Math.max(2, (d.value / m) * barW)
        return (
          <g key={i} transform={`translate(0,${y})`}>
            <text x={labelW - 10} y={rowH / 2} textAnchor="end" dominantBaseline="middle" fill="#cdd3e4" fontSize="13">{d.label}</text>
            {d.sub && <text x={labelW - 10} y={rowH / 2 + 12} textAnchor="end" dominantBaseline="middle" fill="#5d6578" fontSize="9">{d.sub}</text>}
            <rect x={labelW} y={4} width={barW} height={rowH - 8} rx={5} fill="rgba(255,255,255,0.04)" />
            <motion.rect x={labelW} y={4} height={rowH - 8} rx={5} fill={d.color || 'var(--accent)'}
              initial={{ width: 0 }} whileInView={{ width: w }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.04, ease: [0.2, 0.8, 0.2, 1] }} />
            <text x={labelW + w + 8} y={rowH / 2} dominantBaseline="middle" fill="#eef2ff" fontSize="12" fontFamily="JetBrains Mono, monospace">{format(d.value)}{unit}</text>
          </g>
        )
      })}
    </svg>
  )
}

/* Scatter plot. series: [{name, color, pts:[[x,y]], r?, opacity?}] */
export function Scatter({ series, height = 420, xLabel, yLabel }) {
  const W = 720, H = height, pad = 36
  const all = series.flatMap(s => s.pts)
  const xs = all.map(p => p[0]), ys = all.map(p => p[1])
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const sx = (x) => pad + ((x - x0) / (x1 - x0)) * (W - pad * 2)
  const sy = (y) => H - pad - ((y - y0) / (y1 - y0)) * (H - pad * 2)
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img">
      <rect x={pad} y={pad} width={W - pad * 2} height={H - pad * 2} fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.08)" rx={8} />
      {series.map((s, i) => (
        <g key={i} fill={s.color} opacity={s.opacity ?? 0.8}>
          {s.pts.map((p, j) => <circle key={j} cx={sx(p[0])} cy={sy(p[1])} r={s.r ?? 3} />)}
        </g>
      ))}
      {xLabel && <text x={W / 2} y={H - 8} textAnchor="middle" fill="#5d6578" fontSize="11">{xLabel}</text>}
      {yLabel && <text x={12} y={H / 2} textAnchor="middle" fill="#5d6578" fontSize="11" transform={`rotate(-90 12 ${H / 2})`}>{yLabel}</text>}
    </svg>
  )
}

/* Multi-line chart; each series' values spread across the full width. series: [{name,color,values,width?}] */
export function Lines({ series, height = 260, yMin, yMax, bands, xLabel }) {
  const W = 720, H = height, pad = 30
  const vals = series.flatMap(s => s.values)
  const lo = yMin ?? Math.min(...vals), hi = yMax ?? Math.max(...vals)
  const sy = (v) => H - pad - ((v - lo) / (hi - lo)) * (H - pad * 2)
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img">
      {bands && bands.map((b, i) => (
        <rect key={i} x={pad} y={sy(b.hi)} width={W - pad * 2} height={sy(b.lo) - sy(b.hi)} fill={b.color} opacity={0.12} />
      ))}
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <line key={t} x1={pad} x2={W - pad} y1={sy(lo + (hi - lo) * t)} y2={sy(lo + (hi - lo) * t)} stroke="rgba(255,255,255,0.06)" />
      ))}
      {series.map((s, i) => {
        const n = s.values.length
        const d = s.values.map((v, j) => `${j === 0 ? 'M' : 'L'}${pad + (j / (n - 1)) * (W - pad * 2)},${sy(v)}`).join(' ')
        return (
          <motion.path key={i} d={d} fill="none" stroke={s.color} strokeWidth={s.width ?? 2.2} strokeLinejoin="round"
            initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, delay: i * 0.2 }} />
        )
      })}
      <text x={pad} y={14} fill="#5d6578" fontSize="11">{hi.toFixed(hi - lo < 1 ? 3 : 1)}</text>
      <text x={pad} y={H - pad + 14} fill="#5d6578" fontSize="11">{lo.toFixed(hi - lo < 1 ? 3 : 1)}</text>
      {xLabel && <text x={W / 2} y={H - 6} textAnchor="middle" fill="#5d6578" fontSize="11">{xLabel}</text>}
    </svg>
  )
}

/* Donut. data: [{label,value,color}] */
export function Donut({ data, size = 220, centerLabel, centerSub }) {
  const total = data.reduce((a, d) => a + d.value, 0)
  const R = size / 2, r = R * 0.62, cx = R, cy = R
  let acc = 0
  const arcs = data.map(d => {
    const a0 = (acc / total) * Math.PI * 2 - Math.PI / 2
    acc += d.value
    const a1 = (acc / total) * Math.PI * 2 - Math.PI / 2
    const large = a1 - a0 > Math.PI ? 1 : 0
    const p = (a, rr) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]
    const [x0, y0] = p(a0, R), [x1, y1] = p(a1, R), [x2, y2] = p(a1, r), [x3, y3] = p(a0, r)
    return { ...d, d: `M${x0},${y0} A${R},${R} 0 ${large} 1 ${x1},${y1} L${x2},${y2} A${r},${r} 0 ${large} 0 ${x3},${y3} Z` }
  })
  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{ maxWidth: size, margin: '0 auto' }}>
      {arcs.map((a, i) => (
        <motion.path key={i} d={a.d} fill={a.color} stroke="#0d1220" strokeWidth={2}
          initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} style={{ transformOrigin: '50% 50%' }} />
      ))}
      {centerLabel && <text x={cx} y={cy - 4} textAnchor="middle" fill="#eef2ff" fontSize={size * 0.16} fontWeight="800" fontFamily="Fraunces, serif">{centerLabel}</text>}
      {centerSub && <text x={cx} y={cy + size * 0.09} textAnchor="middle" fill="#9aa3b8" fontSize={size * 0.05}>{centerSub}</text>}
    </svg>
  )
}

/* Big radial gauge for a single percentage */
export function Gauge({ pct, label, color = 'var(--accent)', size = 200 }) {
  const R = size / 2 - 12, cx = size / 2, cy = size / 2
  const C = 2 * Math.PI * R
  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{ maxWidth: size, margin: '0 auto' }}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={12} />
      <motion.circle cx={cx} cy={cy} r={R} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round"
        strokeDasharray={C} initial={{ strokeDashoffset: C }} whileInView={{ strokeDashoffset: C * (1 - pct / 100) }} viewport={{ once: true }}
        transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }} transform={`rotate(-90 ${cx} ${cy})`} />
      <text x={cx} y={cy - 2} textAnchor="middle" fill="#eef2ff" fontSize={size * 0.2} fontWeight="800" fontFamily="Fraunces, serif">{pct}%</text>
      <text x={cx} y={cy + size * 0.12} textAnchor="middle" fill="#9aa3b8" fontSize={size * 0.06}>{label}</text>
    </svg>
  )
}

/* Dot-strip: values on a single axis, grouped by color — shows spread */
export function DotStrip({ groups, min, max, unit = '', height = 120 }) {
  const W = 720, padL = 150, padR = 30
  const sx = (v) => padL + ((v - min) / (max - min)) * (W - padL - padR)
  const rowH = (height - 30) / groups.length
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${height}`}>
      <line x1={padL} x2={W - padR} y1={height - 18} y2={height - 18} stroke="rgba(255,255,255,0.15)" />
      {[min, (min + max) / 2, max].map((v, i) => (
        <text key={i} x={sx(v)} y={height - 4} textAnchor="middle" fill="#5d6578" fontSize="10">{v}{unit}</text>
      ))}
      {groups.map((g, gi) => {
        const y = 12 + gi * rowH + rowH / 2
        const items = [...g.items].sort((a, b) => a.v - b.v)
        const lo = items[0].v, hi = items[items.length - 1].v
        return (
          <g key={gi}>
            <text x={padL - 12} y={y} textAnchor="end" dominantBaseline="middle" fill="#cdd3e4" fontSize="11">{g.label}</text>
            <motion.line x1={sx(lo)} x2={sx(hi)} y1={y} y2={y} stroke={g.color} strokeWidth={8} strokeLinecap="round" opacity={0.3}
              initial={{ opacity: 0 }} whileInView={{ opacity: 0.3 }} viewport={{ once: true }} />
            {items.map((it, i) => {
              // alternate labels above/below so near-identical values stay legible
              const above = i % 2 === 0
              return (
                <g key={i}>
                  <motion.circle cx={sx(it.v)} cy={y} r={5} fill={g.color} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.06 }} style={{ transformOrigin: `${sx(it.v)}px ${y}px` }} />
                  <text x={sx(it.v)} y={above ? y - 11 : y + 19} textAnchor="middle" fill="#9aa3b8" fontSize="9">{it.label} {it.v}</text>
                </g>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}
