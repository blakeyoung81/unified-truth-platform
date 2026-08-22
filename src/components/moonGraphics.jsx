import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useInView } from './ui'

const MONO = 'JetBrains Mono, monospace'
const ACCENT = '#c4b5fd'

/* shared rAF clock: t loops 0→1 over `period` ms while the figure is on screen */
function useLoop(inView, period) {
  const [t, setT] = useState(0)
  const raf = useRef()
  useEffect(() => {
    if (!inView) { cancelAnimationFrame(raf.current); return }
    const t0 = performance.now()
    const loop = (now) => { setT(((now - t0) / period) % 1); raf.current = requestAnimationFrame(loop) }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [inView, period])
  return t
}

/* =====================================================================
   1. Lunar laser ranging — a pulse leaves Apache Point, hits a reflector,
      and comes back ~2.5 s later. Loops while in view.
   ===================================================================== */
const REFLECTORS = [
  { name: 'Apollo 11', year: 1969, kind: 'crewed', color: ACCENT },
  { name: 'Lunokhod 2 (Soviet rover)', year: 1973, kind: 'French-built reflector', color: '#fb7185' },
  { name: 'Apollo 14', year: 1971, kind: 'crewed', color: ACCENT },
  { name: 'Apollo 15 · array 3× larger', year: 1971, kind: 'crewed', color: ACCENT },
]
const STATIONS = ['Apache Point (USA)', 'McDonald (USA)', 'Haleakala (USA, to 1990)', 'Grasse (France)', 'Matera (Italy)', 'Wettzell (Germany)']

export function LaserRanging() {
  const [ref, inView] = useInView(0.35, false)
  const t = useLoop(inView, 5000) // one round trip ≈ 2.5 s each way on screen
  const W = 720, H = 300
  const earth = { x: 80, y: 120, r: 34 }
  const moon = { x: 430, y: 120, r: 16 }
  const x0 = earth.x + earth.r, x1 = moon.x - moon.r
  // out for first half, back for second half
  const out = t < 0.5
  const k = out ? t / 0.5 : (t - 0.5) / 0.5
  const px = out ? x0 + (x1 - x0) * k : x1 - (x1 - x0) * k
  const secs = (t * 5).toFixed(2)
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A laser pulse travelling from Apache Point Observatory to a reflector on the Moon and back">
        {/* beam path */}
        <line x1={x0} x2={x1} y1={earth.y} y2={moon.y} stroke="rgba(196,181,253,0.18)" strokeWidth={1.5} strokeDasharray="3 5" />
        <text x={(x0 + x1) / 2} y={earth.y - 34} textAnchor="middle" fill="#9aa3b8" fontSize={11}>≈ 384,000 km · round trip 2.34–2.71 s</text>
        {/* Earth */}
        <circle cx={earth.x} cy={earth.y} r={earth.r} fill="#60a5fa" opacity={0.9} />
        <circle cx={earth.x - 8} cy={earth.y - 6} r={11} fill="#34d399" opacity={0.55} />
        <text x={earth.x} y={earth.y + earth.r + 18} textAnchor="middle" fill="#eef2ff" fontSize={12} fontWeight={700}>Earth</text>
        <text x={earth.x} y={earth.y + earth.r + 33} textAnchor="middle" fill="#9aa3b8" fontSize={10}>Apache Point, 3.5 m telescope</text>
        {/* Moon */}
        <circle cx={moon.x} cy={moon.y} r={moon.r} fill="#cdd3e4" />
        <circle cx={moon.x - 5} cy={moon.y - 3} r={4} fill="rgba(0,0,0,0.18)" />
        <circle cx={moon.x + 5} cy={moon.y + 5} r={3} fill="rgba(0,0,0,0.18)" />
        <text x={moon.x} y={moon.y + moon.r + 18} textAnchor="middle" fill="#eef2ff" fontSize={12} fontWeight={700}>Moon</text>
        {/* reflector marker on near side */}
        <rect x={moon.x - moon.r - 5} y={moon.y - 4} width={5} height={8} fill="#fbbf24" />
        <text x={moon.x} y={moon.y + moon.r + 33} textAnchor="middle" fill="#fbbf24" fontSize={10}>corner-cube reflector</text>
        {/* pulse */}
        {inView && <>
          <circle cx={px} cy={earth.y} r={9} fill={out ? '#fbbf24' : ACCENT} opacity={0.25} />
          <circle cx={px} cy={earth.y} r={4} fill={out ? '#fbbf24' : ACCENT} />
        </>}
        <text x={(x0 + x1) / 2} y={earth.y + 26} textAnchor="middle" fill={out ? '#fbbf24' : ACCENT} fontSize={11} fontFamily={MONO}>
          {out ? 'laser pulse outbound' : 'a few photons returning'} · t = {secs} s
        </text>
        {/* reflector list (right column, ≥200 px) */}
        <g transform={`translate(${W - 200}, 20)`}>
          <text x={0} y={0} fill="#9aa3b8" fontSize={10} fontFamily={MONO} letterSpacing={1.5}>REFLECTORS ON THE MOON</text>
          {REFLECTORS.map((r, i) => (
            <motion.g key={r.name} initial={{ opacity: 0, x: 8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.15 }}>
              <rect x={0} y={14 + i * 30} width={6} height={12} fill={r.color} />
              <text x={12} y={24 + i * 30} fill="#eef2ff" fontSize={11} fontWeight={600}>{r.name}</text>
              <text x={12} y={35 + i * 30} fill="#5d6578" fontSize={9}>{r.year} · {r.kind}</text>
            </motion.g>
          ))}
        </g>
        {/* stations that range today */}
        <g transform={`translate(20, ${H - 80})`}>
          <text x={0} y={0} fill="#9aa3b8" fontSize={10} fontFamily={MONO} letterSpacing={1.5}>STATIONS THAT RANGE TO IT</text>
          {STATIONS.map((s, i) => (
            <text key={s} x={(i % 3) * 160} y={18 + Math.floor(i / 3) * 16} fill="#cdd3e4" fontSize={10.5}>• {s}</text>
          ))}
        </g>
        {/* precision panel */}
        <g transform={`translate(${W - 200}, ${H - 80})`}>
          <text x={0} y={0} fill="#9aa3b8" fontSize={10} fontFamily={MONO} letterSpacing={1.5}>RANGE PRECISION</text>
          <text x={0} y={20} fill="#cdd3e4" fontSize={11}>1969 · decimetres</text>
          <motion.line x1={0} x2={180} y1={30} y2={30} stroke={ACCENT} strokeWidth={2} initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.4 }} />
          <text x={0} y={46} fill="#eef2ff" fontSize={11} fontWeight={700}>2008 · 1 mm (APOLLO, Apache Point)</text>
          <text x={0} y={60} fill="#5d6578" fontSize={9}>20 pulses/s · typically 1–5 photons return</text>
        </g>
      </svg>
    </div>
  )
}

/* =====================================================================
   2. July 1969 — Apollo 11 and Luna 15 in the same sky, with the
      independent listeners marked.
   ===================================================================== */
export function TrackingTimeline() {
  const W = 720, H = 250
  const labelW = 150, padR = 20
  const d0 = Date.UTC(1969, 6, 13), d1 = Date.UTC(1969, 6, 24)
  const sx = (iso) => labelW + ((Date.parse(iso) - d0) / (d1 - d0)) * (W - labelW - padR)
  const tracks = [
    { name: 'Apollo 11 (USA)', color: ACCENT, y: 70, events: [
      { d: '1969-07-16T13:32Z', l: 'Launch', dy: -14 },
      { d: '1969-07-20T20:17Z', l: 'Eagle lands 20:17 UT', dy: -14 },
      { d: '1969-07-21T17:54Z', l: 'Eagle lifts off 17:54 UT', dy: 24 },
    ] },
    { name: 'Luna 15 (USSR)', color: '#fb7185', y: 135, events: [
      { d: '1969-07-13T00:00Z', l: 'Launch, 3 days earlier', dy: -14 },
      { d: '1969-07-17T00:00Z', l: 'Enters lunar orbit', dy: 24 },
      { d: '1969-07-21T15:50Z', l: 'Crashes 15:50 UT, 480 km/h', dy: -14 },
    ] },
  ]
  const listeners = [
    { name: 'Jodrell Bank, UK (Lovell telescope)', heard: 'tracked Eagle and Luna 15 over three days', from: '1969-07-19T00:00Z', to: '1969-07-21T18:00Z', color: '#34d399', y: 185 },
    { name: 'Bochum, West Germany (20 m dish)', heard: 'Eagle voice loop at touchdown', from: '1969-07-20T19:30Z', to: '1969-07-20T21:30Z', color: '#fbbf24', y: 213 },
  ]
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Timeline of Apollo 11 and Luna 15, 13 to 24 July 1969, with independent ground stations listening">
      {/* day ticks */}
      {Array.from({ length: 12 }, (_, i) => 13 + i).map((day) => {
        const x = sx(`1969-07-${day}T00:00Z`)
        return (
          <g key={day}>
            <line x1={x} x2={x} y1={30} y2={H - 12} stroke="rgba(255,255,255,0.06)" />
            <text x={x} y={22} textAnchor="middle" fill="#5d6578" fontSize={10}>{day} Jul</text>
          </g>
        )
      })}
      {tracks.map((tr) => {
        const xs = tr.events.map((e) => sx(e.d))
        return (
          <g key={tr.name}>
            <text x={labelW - 12} y={tr.y} textAnchor="end" dominantBaseline="middle" fill="#eef2ff" fontSize={12} fontWeight={700}>{tr.name}</text>
            <motion.line x1={xs[0]} x2={xs[xs.length - 1]} y1={tr.y} y2={tr.y} stroke={tr.color} strokeWidth={3} strokeLinecap="round"
              initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4 }} />
            {tr.events.map((e, i) => {
              const x = xs[i]
              const anchor = x > W - 120 ? 'end' : x < labelW + 60 ? 'start' : 'middle'
              return (
                <motion.g key={e.l} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.5 + i * 0.3 }}>
                  <circle cx={x} cy={tr.y} r={5} fill={tr.color} stroke="#0d1220" strokeWidth={2} />
                  <text x={x} y={tr.y + e.dy} textAnchor={anchor} fill="#cdd3e4" fontSize={10}>{e.l}</text>
                </motion.g>
              )
            })}
          </g>
        )
      })}
      {/* Luna 15 crash vs Eagle liftoff gap */}
      <line x1={sx('1969-07-21T15:50Z')} x2={sx('1969-07-21T15:50Z')} y1={78} y2={127} stroke="#fb7185" strokeDasharray="2 3" opacity={0.6} />
      {listeners.map((l, i) => (
        <g key={l.name}>
          <text x={labelW - 12} y={l.y} textAnchor="end" dominantBaseline="middle" fill="#cdd3e4" fontSize={10.5}>{l.name.length > 26 ? l.name.split(' (')[0] : l.name}</text>
          <motion.rect x={sx(l.from)} y={l.y - 7} width={Math.max(6, sx(l.to) - sx(l.from))} height={14} rx={4} fill={l.color} opacity={0.7}
            initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: 1 + i * 0.2, duration: 0.6 }} style={{ transformOrigin: `${sx(l.from)}px ${l.y}px` }} />
          <text x={sx(l.from) - 8} y={l.y} textAnchor="end" dominantBaseline="middle" fill={l.color} fontSize={9.5}>{l.heard}</text>
        </g>
      ))}
    </svg>
  )
}

/* =====================================================================
   3. Near-side map — six Apollo sites and three Luna sample-return sites,
      with what LRO sees at each.
   ===================================================================== */
const SITES = [
  { m: 'Apollo 11', yr: 1969, lat: 0.7, lon: 23.5, region: 'Mare Tranquillitatis', rover: false, flag: 'down (blown over at liftoff)' },
  { m: 'Apollo 12', yr: 1969, lat: -3.0, lon: -23.4, region: 'Oceanus Procellarum', rover: false, flag: 'standing, shadow seen' },
  { m: 'Apollo 14', yr: 1971, lat: -3.6, lon: -17.5, region: 'Fra Mauro', rover: false, flag: 'standing (LROC); shadow unclear (ALSJ)' },
  { m: 'Apollo 15', yr: 1971, lat: 26.1, lon: 3.6, region: 'Hadley–Apennine', rover: true, flag: 'standing (LROC); shadow unclear (ALSJ)' },
  { m: 'Apollo 16', yr: 1972, lat: -9.0, lon: 15.5, region: 'Descartes Highlands', rover: true, flag: 'standing, shadow seen' },
  { m: 'Apollo 17', yr: 1972, lat: 20.2, lon: 30.8, region: 'Taurus–Littrow', rover: true, flag: 'standing, shadow seen' },
]
const LUNA = [
  { m: 'Luna 16', yr: 1970, lat: -0.7, lon: 56.3, g: 101 },
  { m: 'Luna 20', yr: 1972, lat: 3.5, lon: 56.5, g: 55 },
  { m: 'Luna 24', yr: 1976, lat: 12.7, lon: 62.2, g: 170 },
]

export function LandingSitesMap() {
  const [sel, setSel] = useState(0)
  const W = 720, H = 340
  const cx = 175, cy = 170, R = 150
  // orthographic projection of the near side
  const proj = (lat, lon) => {
    const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180
    return [cx + R * Math.cos(la) * Math.sin(lo), cy - R * Math.sin(la)]
  }
  const s = SITES[sel]
  return (
    <div>
      <div className="toggle-row">
        {SITES.map((x, i) => <button key={x.m} className={sel === i ? 'on' : ''} onClick={() => setSel(i)}>{x.m}</button>)}
      </div>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of the Moon's near side showing the six Apollo landing sites and three Soviet Luna sample-return sites">
        <circle cx={cx} cy={cy} r={R} fill="#1a2036" stroke="rgba(255,255,255,0.2)" />
        {/* a few maria for orientation */}
        {[[8, -25, 48], [-10, -40, 30], [17, 22, 34], [15, 58, 20], [0, 24, 30], [34, 20, 40]].map(([la, lo, r], i) => {
          const [x, y] = proj(la, lo)
          return <circle key={i} cx={x} cy={y} r={r * Math.cos((la * Math.PI) / 180)} fill="rgba(0,0,0,0.22)" />
        })}
        {LUNA.map((l, i) => {
          const [x, y] = proj(l.lat, l.lon)
          return (
            <motion.g key={l.m} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.8 + i * 0.1 }}>
              <rect x={x - 4} y={y - 4} width={8} height={8} fill="#fb7185" transform={`rotate(45 ${x} ${y})`} />
              <text x={x + 9} y={y + 4 + (i === 1 ? -10 : i === 0 ? 10 : 0)} fill="#fb7185" fontSize={9}>{l.m}</text>
            </motion.g>
          )
        })}
        {SITES.map((st, i) => {
          const [x, y] = proj(st.lat, st.lon)
          const on = i === sel
          return (
            <motion.g key={st.m} initial={{ opacity: 0, scale: 0 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.12 }} style={{ transformOrigin: `${x}px ${y}px`, cursor: 'pointer' }} onClick={() => setSel(i)}>
              {on && <circle cx={x} cy={y} r={12} fill="none" stroke={ACCENT} strokeWidth={1.5} opacity={0.8} />}
              <circle cx={x} cy={y} r={5} fill={on ? '#fbbf24' : ACCENT} stroke="#0d1220" strokeWidth={1.5} />
              <text x={x + (st.lon < 0 ? -9 : 9)} y={y + 4} textAnchor={st.lon < 0 ? 'end' : 'start'} fill={on ? '#fbbf24' : '#eef2ff'} fontSize={10} fontWeight={on ? 700 : 500}>{st.m.replace('Apollo ', 'A')}</text>
            </motion.g>
          )
        })}
        <text x={cx} y={H - 6} textAnchor="middle" fill="#5d6578" fontSize={9.5}>near side, schematic · ◆ Luna robotic sample return · ● Apollo crewed</text>
        {/* detail panel */}
        <g transform="translate(380, 30)">
          <rect x={0} y={0} width={320} height={240} rx={10} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.08)" />
          <text x={16} y={30} fill="#eef2ff" fontSize={16} fontWeight={800} fontFamily="Fraunces, serif">{s.m} · {s.yr}</text>
          <text x={16} y={50} fill="#9aa3b8" fontSize={11}>{s.region}</text>
          <text x={16} y={78} fill="#5d6578" fontSize={10} fontFamily={MONO} letterSpacing={1.5}>WHAT LRO PHOTOGRAPHS TODAY</text>
          {[
            ['Descent stage', true],
            ['Astronaut foot trails', true],
            ['Rover + wheel tracks', s.rover],
            ['Flag: ' + s.flag, !s.flag.startsWith('down')],
          ].map(([label, yes], i) => (
            <g key={label} transform={`translate(16, ${100 + i * 26})`}>
              <circle cx={6} cy={-4} r={6} fill={yes ? '#34d399' : '#5d6578'} />
              <text x={6} y={-1} textAnchor="middle" fill="#0d1220" fontSize={9} fontWeight={800}>{yes ? '✓' : '–'}</text>
              <text x={20} y={0} fill="#cdd3e4" fontSize={11}>{label}</text>
            </g>
          ))}
          <text x={16} y={222} fill="#5d6578" fontSize={9.5}>LRO at 21 km altitude: 25 cm per pixel (2011)</text>
        </g>
      </svg>
    </div>
  )
}

/* =====================================================================
   4. Grimes 2016 — how long a secret survives vs how many people keep it.
   ===================================================================== */
export function ConspiracyCurve() {
  const W = 720, H = 300, padL = 210, padR = 30, padT = 24, padB = 40
  const xMin = 0, xMax = 12, yMin = 100, yMax = 1e6
  const sx = (yr) => padL + ((yr - xMin) / (xMax - xMin)) * (W - padL - padR)
  const sy = (n) => padT + (1 - (Math.log10(n) - Math.log10(yMin)) / (Math.log10(yMax) - Math.log10(yMin))) * (H - padT - padB)
  // the two stated points on the curve and Apollo's position
  const pts = [{ yr: 5, n: 2521, l: '5 years: ≤ 2,521 people' }, { yr: 10, n: 1000, l: '10 years: < 1,000' }]
  const apollo = { yr: 3.68, n: 411000 }
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Maximum conspirators versus years a secret can be kept, with Apollo's 411,000 people far above the curve">
      {[100, 1000, 10000, 100000, 1000000].map((n) => (
        <g key={n}>
          <line x1={padL} x2={W - padR} y1={sy(n)} y2={sy(n)} stroke="rgba(255,255,255,0.07)" />
          <text x={padL - 10} y={sy(n)} textAnchor="end" dominantBaseline="middle" fill="#5d6578" fontSize={10} fontFamily={MONO}>{n.toLocaleString('en-GB')}</text>
        </g>
      ))}
      {[0, 2, 4, 6, 8, 10, 12].map((yr) => (
        <text key={yr} x={sx(yr)} y={H - padB + 16} textAnchor="middle" fill="#5d6578" fontSize={10}>{yr} yr</text>
      ))}
      <text x={(padL + W - padR) / 2} y={H - 6} textAnchor="middle" fill="#9aa3b8" fontSize={10.5}>years before a leak becomes 95% likely (Grimes 2016, best case for the conspirators)</text>
      <text x={padL - 10} y={12} textAnchor="end" fill="#9aa3b8" fontSize={10.5}>people in on it (log)</text>
      {/* shaded "can hold" region under the two stated points */}
      <motion.path d={`M${sx(5)},${sy(2521)} L${sx(10)},${sy(1000)} L${sx(10)},${sy(yMin)} L${sx(5)},${sy(yMin)} Z`} fill="#34d399" opacity={0.1}
        initial={{ opacity: 0 }} whileInView={{ opacity: 0.1 }} viewport={{ once: true }} />
      <motion.path d={`M${sx(5)},${sy(2521)} L${sx(10)},${sy(1000)}`} fill="none" stroke="#34d399" strokeWidth={2.5} strokeLinecap="round"
        initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2 }} />
      {pts.map((p, i) => (
        <motion.g key={p.l} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.6 + i * 0.3 }}>
          <circle cx={sx(p.yr)} cy={sy(p.n)} r={5} fill="#34d399" stroke="#0d1220" strokeWidth={2} />
          <text x={sx(p.yr) + 10} y={sy(p.n) + 4} fill="#cdd3e4" fontSize={10.5}>{p.l}</text>
        </motion.g>
      ))}
      <text x={sx(7.5)} y={sy(250)} textAnchor="middle" fill="#34d399" fontSize={10}>a secret this size can hold</text>
      {/* Apollo */}
      <motion.g initial={{ opacity: 0, y: -10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 1.3, duration: 0.6 }}>
        <line x1={sx(apollo.yr)} x2={sx(apollo.yr)} y1={sy(apollo.n)} y2={sy(yMin)} stroke="#fb7185" strokeDasharray="3 4" opacity={0.6} />
        <circle cx={sx(apollo.yr)} cy={sy(apollo.n)} r={8} fill="#fb7185" stroke="#0d1220" strokeWidth={2} />
        <text x={sx(apollo.yr) + 14} y={sy(apollo.n) - 2} fill="#fb7185" fontSize={12} fontWeight={700}>Apollo hoax: 411,000 people</text>
        <text x={sx(apollo.yr) + 14} y={sy(apollo.n) + 13} fill="#cdd3e4" fontSize={10.5}>exposed within 3.68 years, i.e. by 1973</text>
      </motion.g>
    </svg>
  )
}

/* =====================================================================
   5. Rover dust — ballistic arcs in vacuum at lunar g vs a drag-damped
      cloud in air at Earth g. Animated particles loop while in view.
   ===================================================================== */
function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } }

export function DustArcs() {
  const [ref, inView] = useInView(0.35, false)
  const t = useLoop(inView, 3200)
  const W = 720, H = 260
  const panels = [
    { x: 0, title: 'Moon · g = 1.62 m/s² · vacuum', sub: 'every grain on a clean parabola, falls straight back', g: 1.62, drag: 0, color: ACCENT },
    { x: 360, title: 'Earth · g = 9.81 m/s² · air', sub: 'grains stall against drag and hang as a cloud', g: 9.81, drag: 2.2, color: '#fb7185' },
  ]
  const r = seeded(7)
  const grains = Array.from({ length: 26 }, () => ({ v: 0.55 + r() * 0.45, a: 0.45 + r() * 0.5, d: r() * 0.4 }))
  const ground = 200, wheel = { x: 70, y: ground - 22 }
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Dust thrown by a rover wheel on the Moon follows clean parabolas; on Earth it would slow and cloud">
        {panels.map((p) => (
          <g key={p.title} transform={`translate(${p.x},0)`}>
            <rect x={10} y={10} width={340} height={H - 20} rx={10} fill="rgba(255,255,255,0.05)" />
            <text x={24} y={34} fill="#eef2ff" fontSize={12.5} fontWeight={700}>{p.title}</text>
            <text x={24} y={50} fill="#9aa3b8" fontSize={10}>{p.sub}</text>
            <line x1={24} x2={336} y1={ground} y2={ground} stroke="rgba(255,255,255,0.25)" />
            {/* wheel */}
            <circle cx={wheel.x} cy={wheel.y} r={20} fill="none" stroke="#cdd3e4" strokeWidth={4} />
            <circle cx={wheel.x} cy={wheel.y} r={6} fill="#cdd3e4" />
            {/* reference parabola for the Moon */}
            {inView && grains.map((gr, i) => {
              const tt = ((t - gr.d) % 1 + 1) % 1 // per-grain phase
              // scale: vacuum arc height ∝ v²/2g; air: horizontal speed decays with drag
              const vx = gr.v * Math.cos(gr.a) * 130, vy = gr.v * Math.sin(gr.a) * 100
              const T = tt * 2.8
              const x = p.drag ? wheel.x + 10 + (vx / p.drag) * (1 - Math.exp(-p.drag * T)) : wheel.x + 10 + vx * T
              const y = (wheel.y + 8) - vy * T + 0.5 * p.g * 37 * T * T
              if (y > ground) return null
              return <circle key={i} cx={Math.min(340, x)} cy={y} r={2.2} fill={p.color} opacity={0.9} />
            })}
            {/* trace of one ideal arc on the Moon for reference */}
            {p.drag === 0 && (
              <path d={Array.from({ length: 30 }, (_, i) => {
                const T = (i / 29) * 2.8; const vx = 0.9 * Math.cos(0.7) * 130, vy = 0.9 * Math.sin(0.7) * 100
                const x = wheel.x + 10 + vx * T, y = (wheel.y + 8) - vy * T + 0.5 * p.g * 37 * T * T
                return `${i === 0 ? 'M' : 'L'}${x},${Math.min(ground, y)}`
              }).join(' ')} fill="none" stroke={ACCENT} strokeDasharray="2 4" opacity={0.35} />
            )}
            <text x={24} y={ground + 20} fill="#5d6578" fontSize={9.5}>{p.drag ? 'horizontal speed decays → no clean arc' : 'no horizontal deceleration → the arc fits Moon gravity'}</text>
            <text x={24} y={ground + 34} fill="#5d6578" fontSize={9.5}>{p.drag ? 'what a studio on Earth would show' : 'what Apollo 16 video shows (Hsu & Horányi 2012)'}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

/* =====================================================================
   6. The 1969 TV chain — slow-scan camera to the world's screens.
   ===================================================================== */
export function TVChain() {
  const W = 720, H = 150
  const nodes = [
    { l: 'Lunar camera', s: '320 lines · 10 fps', c: ACCENT },
    { l: 'Downlink', s: '500 kHz bandwidth', c: '#fbbf24' },
    { l: 'Dishes', s: 'Goldstone · Honeysuckle · Parkes', c: '#60a5fa' },
    { l: 'Scan converter', s: '525 lines · 30 fps', c: '#2dd4bf' },
    { l: 'Houston → world', s: 'live broadcast', c: '#34d399' },
  ]
  const n = nodes.length, gap = 14, bw = (W - 40 - gap * (n - 1)) / n
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The 1969 television chain from the lunar camera to the world's screens">
      {nodes.map((nd, i) => {
        const x = 20 + i * (bw + gap)
        return (
          <motion.g key={nd.l} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.18 }}>
            <rect x={x} y={30} width={bw} height={70} rx={8} fill="rgba(255,255,255,0.05)" stroke={nd.c} strokeOpacity={0.5} />
            <text x={x + bw / 2} y={56} textAnchor="middle" fill="#eef2ff" fontSize={12} fontWeight={700}>{nd.l}</text>
            <text x={x + bw / 2} y={74} textAnchor="middle" fill={nd.c} fontSize={9.5}>{nd.s.length > 22 ? nd.s.split(' · ')[0] + ' ·' : nd.s}</text>
            {nd.s.length > 22 && <text x={x + bw / 2} y={87} textAnchor="middle" fill={nd.c} fontSize={9.5}>{nd.s.split(' · ').slice(1).join(' · ')}</text>}
            {i < n - 1 && <text x={x + bw + gap / 2} y={69} textAnchor="middle" fill="#5d6578" fontSize={14}>›</text>}
          </motion.g>
        )
      })}
      <text x={20} y={128} fill="#5d6578" fontSize={10}>Slow-scan video was converted live at the ground stations; Houston chose Honeysuckle Creek's picture.</text>
    </svg>
  )
}

/* =====================================================================
   7. Six landings in 41 months, plus the one that nearly killed a crew.
   ===================================================================== */
const MISSIONS = [
  { m: 'Apollo 11', d: '1969-07-20', h: 21.6, hl: '21 h 36 min' },
  { m: 'Apollo 12', d: '1969-11-19', h: null },
  { m: 'Apollo 13', d: '1970-04-14', abort: true },
  { m: 'Apollo 14', d: '1971-02-05', h: null },
  { m: 'Apollo 15', d: '1971-07-30', h: 66.9, hl: '66 h 55 min' },
  { m: 'Apollo 16', d: '1972-04-21', h: 71.0, hl: '71 h 02 min' },
  { m: 'Apollo 17', d: '1972-12-11', h: 75, hl: '75 h' },
]
export function MissionGantt() {
  const W = 720, H = 300, labelW = 200, padR = 30, top = 30
  const d0 = Date.UTC(1969, 5, 1), d1 = Date.UTC(1974, 0, 1)
  const sx = (iso) => labelW + ((Date.parse(iso) - d0) / (d1 - d0)) * (W - labelW - padR)
  const rowH = 32
  const maxH = 80, barPx = (h) => (h / maxH) * 100
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Timeline of the crewed Apollo lunar missions from July 1969 to December 1972, bar length showing hours on the surface">
      {[1969, 1970, 1971, 1972, 1973, 1974].map((y) => {
        const x = sx(`${y}-01-01`)
        if (x < labelW) return null
        return (<g key={y}><line x1={x} x2={x} y1={top - 8} y2={H - 30} stroke="rgba(255,255,255,0.08)" /><text x={x} y={top - 12} textAnchor="middle" fill="#5d6578" fontSize={10}>{y}</text></g>)
      })}
      {MISSIONS.map((ms, i) => {
        const y = top + i * rowH + rowH / 2
        const x = sx(ms.d)
        return (
          <g key={ms.m}>
            <text x={labelW - 12} y={y} textAnchor="end" dominantBaseline="middle" fill="#eef2ff" fontSize={12} fontWeight={600}>{ms.m}</text>
            <text x={labelW - 12} y={y + 12} textAnchor="end" dominantBaseline="middle" fill="#5d6578" fontSize={9}>{ms.d.slice(0, 7)}</text>
            {ms.abort ? (
              <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.12 }}>
                <path d={`M${x - 7},${y - 7} L${x + 7},${y + 7} M${x + 7},${y - 7} L${x - 7},${y + 7}`} stroke="#fb7185" strokeWidth={3} strokeLinecap="round" />
                <text x={x + 14} y={y + 4} fill="#fb7185" fontSize={10.5}>O₂ tank exploded 320,000 km out · crew survived · no landing</text>
              </motion.g>
            ) : ms.h ? (
              <g>
                <motion.rect x={x} y={y - 9} height={18} rx={4} fill={ACCENT} initial={{ width: 0 }} whileInView={{ width: barPx(ms.h) }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.2 + i * 0.1 }} />
                <text x={x} y={y - 13} fill="#cdd3e4" fontSize={10} fontFamily={MONO}>{ms.hl} on the surface</text>
              </g>
            ) : (
              <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.12 }}>
                <circle cx={x} cy={y} r={6} fill={ACCENT} />
                <text x={x + 12} y={y + 4} fill="#9aa3b8" fontSize={10.5}>landed · stay not charted here</text>
              </motion.g>
            )}
          </g>
        )
      })}
      <text x={labelW} y={H - 8} fill="#5d6578" fontSize={10}>bar length = hours on the lunar surface where a NASA mission page states it · ✕ = aborted</text>
    </svg>
  )
}
