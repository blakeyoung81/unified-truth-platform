import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useInView } from './ui'

const MONO = 'JetBrains Mono, monospace'

/* =====================================================================
   0. Hero background — subtle floating measles virions (spiked spheres)
   ===================================================================== */
export function MeaslesVirionsBg() {
  const virions = [
    { cx: 110, cy: 85, r: 34, spikes: 14, op: 0.9 },
    { cx: 340, cy: 50, r: 22, spikes: 10, op: 0.65 },
    { cx: 560, cy: 110, r: 40, spikes: 16, op: 0.85 },
    { cx: 790, cy: 65, r: 28, spikes: 12, op: 0.7 },
    { cx: 990, cy: 105, r: 32, spikes: 14, op: 0.8 },
  ]
  return (
    <svg viewBox="0 0 1100 170" preserveAspectRatio="xMidYMid slice" style={{ width: '100%', height: '100%' }} aria-hidden="true">
      {virions.map((v, idx) => (
        <g key={idx} opacity={v.op}>
          <circle cx={v.cx} cy={v.cy} r={v.r} fill="none" stroke="#fb7185" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx={v.cx} cy={v.cy} r={v.r * 0.62} fill="none" stroke="#fb7185" strokeWidth="1" opacity="0.55" />
          {Array.from({ length: v.spikes }).map((_, s) => {
            const a = (s / v.spikes) * Math.PI * 2
            const x1 = v.cx + Math.cos(a) * v.r
            const y1 = v.cy + Math.sin(a) * v.r
            const x2 = v.cx + Math.cos(a) * (v.r + 9)
            const y2 = v.cy + Math.sin(a) * (v.r + 9)
            return (
              <g key={s}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fb7185" strokeWidth="1.5" />
                <circle cx={x2} cy={y2} r="2.2" fill="#fb7185" />
              </g>
            )
          })}
        </g>
      ))}
    </svg>
  )
}

/* =====================================================================
   1. Scale ladder & virion cross-section:
      Why light microscopes see Listeria/E. coli (1,000–2,000 nm)
      while measles (100–300 nm) needs electron & cryo-EM microscopy.
   ===================================================================== */
const SCALE_ITEMS = [
  { label: 'Human hair', nm: 80000, display: '80,000 nm', tool: 'Naked eye', color: '#9aa3b8' },
  { label: 'Red blood cell', nm: 7500, display: '7,500 nm', tool: 'Light microscope', color: '#60a5fa' },
  { label: 'Listeria / E. coli', nm: 1500, display: '1,000–2,000 nm', tool: 'Light microscope + agar', color: '#34d399' },
  { label: 'Measles virus', nm: 180, display: '100–300 nm', tool: 'Electron microscope (EM)', color: '#fb7185', highlight: true },
  { label: 'H & F surface spikes', nm: 12, display: '~12 nm', tool: 'Cryo-EM (3.4–4.3 Å)', color: '#fbbf24' },
]

export function VirusScaleAndAnatomy() {
  const [ref, inView] = useInView(0.25)
  const W = 720, H = 335
  const barX0 = 155, barX1 = 420
  const logMin = Math.log10(5), logMax = Math.log10(150000)
  const sx = (nm) => barX0 + ((Math.log10(nm) - logMin) / (logMax - logMin)) * (barX1 - barX0)
  const lightLimitX = sx(200)

  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Logarithmic size comparison from human hair to measles virus and its surface spikes, alongside a labeled measles virion cross-section">
        {/* Left panel: log size ladder */}
        <text x={14} y={20} fill="#9aa3b8" fontSize={10.5} fontFamily={MONO} letterSpacing={1.4}>SIZE SCALE (LOG · NANOMETERS)</text>

        {/* Visible-light diffraction limit */}
        <line x1={lightLimitX} x2={lightLimitX} y1={34} y2={252} stroke="#fbbf24" strokeWidth={1.3} strokeDasharray="4 3" opacity={0.75} />
        <text x={lightLimitX + 5} y={44} fill="#fbbf24" fontSize={9.5} fontWeight={700}>Light microscope limit (~200 nm)</text>
        <text x={lightLimitX + 5} y={56} fill="#9aa3b8" fontSize={8.8}>smaller than light wave → needs electrons</text>

        {SCALE_ITEMS.map((item, i) => {
          const y = 78 + i * 38
          const xEnd = sx(item.nm)
          return (
            <g key={item.label}>
              <text x={barX0 - 10} y={y + 4} textAnchor="end" fill={item.highlight ? '#eef2ff' : '#cdd3e4'} fontSize={11} fontWeight={item.highlight ? 700 : 500}>
                {item.label}
              </text>
              <line x1={barX0} x2={barX1} y1={y} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth={14} strokeLinecap="round" />
              <motion.line
                x1={barX0} y1={y} y2={y}
                stroke={item.color}
                strokeWidth={item.highlight ? 16 : 12}
                strokeLinecap="round"
                initial={{ x2: barX0 }}
                animate={{ x2: inView ? xEnd : barX0 }}
                transition={{ duration: 0.9, delay: 0.15 + i * 0.12, ease: 'easeOut' }}
              />
              <text x={barX0 + 6} y={y + 18} fill="#9aa3b8" fontSize={9.2} fontFamily={MONO}>
                {item.display} · {item.tool}
              </text>
            </g>
          )
        })}

        {/* Divider */}
        <line x1={452} x2={452} y1={24} y2={315} stroke="rgba(255,255,255,0.08)" />

        {/* Right panel: Cryo-EM virion cross-section */}
        <text x={586} y={20} textAnchor="middle" fill="#fb7185" fontSize={10.5} fontFamily={MONO} letterSpacing={1.4}>MEASLES VIRION (CRYO-EM)</text>

        {/* Lipid envelope + M matrix */}
        <motion.g initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: inView ? 1 : 0, scale: inView ? 1 : 0.92 }} transition={{ duration: 0.8, delay: 0.4 }} style={{ transformOrigin: '586px 148px' }}>
          <circle cx={586} cy={148} r={66} fill="rgba(251,113,133,0.08)" stroke="#fb7185" strokeWidth={3} />
          <circle cx={586} cy={148} r={57} fill="none" stroke="#60a5fa" strokeWidth={2} strokeDasharray="5 3" opacity={0.85} />

          {/* Helical nucleocapsid (N + RNA) inside */}
          <path
            d="M546 135 Q558 112 574 128 T602 128 T624 145 Q614 176 590 165 T554 168 Q568 190 598 184"
            fill="none" stroke="#fbbf24" strokeWidth={4} strokeLinecap="round" opacity={0.9}
          />
          <path
            d="M546 135 Q558 112 574 128 T602 128 T624 145 Q614 176 590 165 T554 168 Q568 190 598 184"
            fill="none" stroke="#070a12" strokeWidth={1.3} strokeDasharray="2 4" strokeLinecap="round"
          />

          {/* Surface spikes: alternating H (pink/red) and F (teal) */}
          {Array.from({ length: 16 }).map((_, idx) => {
            const a = (idx / 16) * Math.PI * 2
            const isH = idx % 2 === 0
            const x1 = 586 + Math.cos(a) * 66
            const y1 = 148 + Math.sin(a) * 66
            const x2 = 586 + Math.cos(a) * 79
            const y2 = 148 + Math.sin(a) * 79
            return (
              <g key={idx}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={isH ? '#fb7185' : '#34d399'} strokeWidth={2.2} />
                <circle cx={x2} cy={y2} r={isH ? 3.5 : 2.6} fill={isH ? '#fb7185' : '#34d399'} />
              </g>
            )
          })}
        </motion.g>

        {/* Legend for virion parts */}
        <g transform="translate(472, 246)">
          <circle cx={6} cy={6} r={4} fill="#fb7185" />
          <text x={16} y={10} fill="#eef2ff" fontSize={10}><tspan fontWeight={700}>H spike</tspan> — binds SLAM / Nectin-4</text>

          <circle cx={6} cy={24} r={4} fill="#34d399" />
          <text x={16} y={28} fill="#eef2ff" fontSize={10}><tspan fontWeight={700}>F spike</tspan> — fuses viral &amp; cell membranes</text>

          <line x1={2} x2={12} y1={42} y2={42} stroke="#60a5fa" strokeWidth={2.5} strokeDasharray="3 2" />
          <text x={16} y={46} fill="#cdd3e4" fontSize={10}><tspan fontWeight={700}>M matrix</tspan> — lines the lipid envelope</text>

          <line x1={2} x2={12} y1={60} y2={60} stroke="#fbbf24" strokeWidth={3.5} strokeLinecap="round" />
          <text x={16} y={64} fill="#cdd3e4" fontSize={10}><tspan fontWeight={700}>N + RNA</tspan> — 15,894-nt helical core</text>
        </g>

        <text x={14} y={310} fill="#5d6578" fontSize={9.8}>
          Bacteria like Listeria & E. coli (1,000–2,000 nm) show up in a classroom light microscope; viruses (100–300 nm) require electron beams.
        </text>
      </svg>
    </div>
  )
}

/* =====================================================================
   2. Controlled Cell-Culture Proof (Enders & Peebles 1954):
      3 dishes side-by-side: Uninfected control vs Measles filtrate vs
      Measles filtrate + Convalescent serum (antibody neutralization).
      Refutes "it's just starving cells / toxic lab media".
   ===================================================================== */
function HealthyCells({ cx, cy }) {
  const pts = [
    [-28, -22], [-4, -26], [22, -22],
    [-34, 2], [-10, 0], [16, 2], [36, -4],
    [-24, 24], [2, 26], [26, 22],
  ]
  return (
    <g>
      {pts.map(([dx, dy], i) => (
        <g key={i}>
          <ellipse cx={cx + dx} cy={cy + dy} rx={12} ry={9} fill="rgba(52,211,153,0.14)" stroke="#34d399" strokeWidth={1.2} />
          <circle cx={cx + dx} cy={cy + dy} r={2.8} fill="#34d399" opacity={0.8} />
        </g>
      ))}
    </g>
  )
}

function SyncytiaCells({ cx, cy }) {
  const nuclei = [
    [-16, -10], [-6, -14], [6, -12], [16, -6],
    [-18, 4], [-5, 2], [8, 4], [18, 8],
    [-10, 14], [4, 15],
  ]
  return (
    <g>
      {/* Fused giant multinucleated syncytium */}
      <path
        d={`M${cx - 34},${cy - 8} C${cx - 38},${cy - 34} ${cx + 28},${cy - 36} ${cx + 36},${cy - 6} C${cx + 42},${cy + 24} ${cx + 10},${cy + 34} ${cx - 18},${cy + 28} C${cx - 34},${cy + 24} ${cx - 30},${cy + 6} ${cx - 34},${cy - 8} Z`}
        fill="rgba(251,113,133,0.22)" stroke="#fb7185" strokeWidth={2}
      />
      {nuclei.map(([dx, dy], i) => (
        <circle key={i} cx={cx + dx} cy={cy + dy} r={3.2} fill="#fb7185" />
      ))}
      {/* Dying cell debris */}
      <circle cx={cx - 40} cy={cy + 28} r={2.5} fill="#fb7185" opacity={0.5} />
      <circle cx={cx + 38} cy={cy - 28} r={2} fill="#fb7185" opacity={0.5} />
    </g>
  )
}

export function CellCultureControl() {
  const [ref, inView] = useInView(0.25)
  const W = 720, H = 290
  const dishes = [
    {
      x: 120, title: '1. MOCK CONTROL', badge: 'NO VIRUS', color: '#34d399',
      sub1: 'Same kidney cells + same media',
      sub2: 'No patient filtrate added',
      result: 'Healthy intact monolayer',
      kind: 'healthy',
    },
    {
      x: 360, title: '2. + PATIENT FILTRATE', badge: 'INFECTED', color: '#fb7185',
      sub1: 'Same cells + bacteria-filtered swab',
      sub2: 'David Edmonston (1954)',
      result: 'Giant fused syncytia + lysis',
      kind: 'syncytia',
    },
    {
      x: 600, title: '3. + FILTRATE + ANTIBODIES', badge: 'NEUTRALIZED', color: '#60a5fa',
      sub1: 'Same filtrate + recovered serum',
      sub2: 'Measles-specific IgG blocks H/F',
      result: 'Zero syncytia — cells stay normal',
      kind: 'neutralized',
    },
  ]

  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Three-dish cell culture control experiment showing uninfected healthy cells, measles-induced giant syncytia, and antibody-neutralized healthy cells">
        {dishes.map((d, idx) => (
          <motion.g
            key={d.title}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 14 }}
            transition={{ duration: 0.6, delay: idx * 0.22 }}
          >
            <rect x={d.x - 106} y={10} width={212} height={268} rx={14} fill="rgba(255,255,255,0.03)" stroke={idx === 1 ? 'rgba(251,113,133,0.45)' : 'rgba(255,255,255,0.09)'} />
            <text x={d.x} y={32} textAnchor="middle" fill={d.color} fontSize={10} fontFamily={MONO} fontWeight={700} letterSpacing={1.2}>{d.title}</text>

            {/* Petri dish */}
            <circle cx={d.x} cy={112} r={58} fill="#070a12" stroke="rgba(255,255,255,0.16)" strokeWidth={2} />
            <circle cx={d.x} cy={112} r={53} fill="none" stroke={d.color} strokeWidth={1} opacity={0.35} />

            {d.kind === 'healthy' && <HealthyCells cx={d.x} cy={112} />}
            {d.kind === 'syncytia' && <SyncytiaCells cx={d.x} cy={112} />}
            {d.kind === 'neutralized' && (
              <>
                <HealthyCells cx={d.x} cy={112} />
                {/* Little Y-shaped antibodies blocking virus dots */}
                {[[-32, -32], [28, -32], [-34, 30], [32, 28]].map(([dx, dy], k) => (
                  <g key={k} transform={`translate(${d.x + dx}, ${112 + dy})`}>
                    <circle cx={0} cy={0} r={3} fill="#fb7185" opacity={0.65} />
                    <path d="M-4,-6 L0,-2 L4,-6 M0,-2 L0,4" stroke="#60a5fa" strokeWidth={1.6} fill="none" strokeLinecap="round" />
                  </g>
                ))}
              </>
            )}

            <text x={d.x} y={190} textAnchor="middle" fill="#9aa3b8" fontSize={10}>{d.sub1}</text>
            <text x={d.x} y={205} textAnchor="middle" fill="#9aa3b8" fontSize={10}>{d.sub2}</text>

            <rect x={d.x - 90} y={224} width={180} height={38} rx={8} fill={idx === 1 ? 'rgba(251,113,133,0.14)' : idx === 2 ? 'rgba(96,165,250,0.14)' : 'rgba(52,211,153,0.12)'} />
            <text x={d.x} y={240} textAnchor="middle" fill={d.color} fontSize={9.5} fontFamily={MONO} fontWeight={700}>{d.badge}</text>
            <text x={d.x} y={255} textAnchor="middle" fill="#eef2ff" fontSize={10}>{d.result}</text>
          </motion.g>
        ))}
      </svg>
    </div>
  )
}

/* =====================================================================
   3. 15,894-nt RNA Genome Map + Outbreak Phylogenetic Chain
      Interactive gene selector so users can inspect every viral gene.
   ===================================================================== */
const GENES = [
  { id: 'N', name: 'Nucleoprotein (N)', len: 1689, frac: 0.12, color: '#fbbf24', role: 'Wraps every 6 nucleotides of RNA into a protective helical core (15,894 = 6 × 2,649).' },
  { id: 'P/V/C', name: 'Phosphoprotein (P, V, C)', len: 1655, frac: 0.12, color: '#a78bfa', role: 'Polymerase cofactor (P) plus two immune-evasion proteins (V & C) that block host interferon.' },
  { id: 'M', name: 'Matrix (M)', len: 1466, frac: 0.10, color: '#60a5fa', role: 'Lines the inner viral membrane and orchestrates assembly and budding of new particles.' },
  { id: 'F', name: 'Fusion (F)', len: 2373, frac: 0.16, color: '#34d399', role: 'Fuses the viral envelope with host cells — and fuses neighboring cells into giant syncytia.' },
  { id: 'H', name: 'Hemagglutinin (H)', len: 1958, frac: 0.14, color: '#fb7185', role: 'Surface attachment spike that locks onto SLAM (CD150) on immune cells and Nectin-4 in airways.' },
  { id: 'L', name: 'Large Polymerase (L)', len: 6644, frac: 0.36, color: '#38bdf8', role: 'RNA-dependent RNA polymerase that copies the 15,894-nt viral genome inside the cytoplasm.' },
]

const GENOME_X0 = 40
const GENOME_X1 = 680
const GENOME_TOTAL_W = GENOME_X1 - GENOME_X0
const GENE_BLOCKS = GENES.reduce((acc, g) => {
  const prev = acc[acc.length - 1]
  const x = prev ? prev.x + prev.fullW : GENOME_X0
  const fullW = g.frac * GENOME_TOTAL_W
  acc.push({ ...g, x, fullW, w: fullW - 4 })
  return acc
}, [])

export function GenomeMapAndTree() {
  const [ref, inView] = useInView(0.25)
  const [active, setActive] = useState(GENES[4]) // default H spike
  const W = 720, H = 260
  const x0 = GENOME_X0, x1 = GENOME_X1, totalW = GENOME_TOTAL_W
  const blocks = GENE_BLOCKS

  return (
    <div ref={ref}>
      <div className="toggle-row" role="tablist" aria-label="Select a measles virus gene">
        {GENES.map((g) => (
          <button key={g.id} type="button" className={active.id === g.id ? 'on' : ''} onClick={() => setActive(g)}>
            {g.id} gene
          </button>
        ))}
      </div>

      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Measles virus 15,894-nucleotide single-stranded RNA genome map and outbreak mutation tracking chain">
        {/* Genome header */}
        <text x={x0} y={20} fill="#9aa3b8" fontSize={10} fontFamily={MONO}>3′ LEADER</text>
        <text x={360} y={20} textAnchor="middle" fill="#eef2ff" fontSize={11} fontFamily={MONO} fontWeight={700}>
          MEASLES VIRUS (−)ssRNA · 15,894 NUCLEOTIDES · 6 GENES → 8 PROTEINS
        </text>
        <text x={x1} y={20} textAnchor="end" fill="#9aa3b8" fontSize={10} fontFamily={MONO}>TRAILER 5′</text>

        {/* Gene blocks */}
        {blocks.map((b, i) => {
          const isSel = active.id === b.id
          return (
            <motion.g
              key={b.id}
              style={{ cursor: 'pointer' }}
              onClick={() => setActive(b)}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 8 }}
              transition={{ delay: 0.1 + i * 0.08 }}
            >
              <rect
                x={b.x} y={34} width={b.w} height={44} rx={7}
                fill={b.color} fillOpacity={isSel ? 0.32 : 0.14}
                stroke={b.color} strokeWidth={isSel ? 2.4 : 1.2}
              />
              <text x={b.x + b.w / 2} y={55} textAnchor="middle" fill="#eef2ff" fontSize={12} fontWeight={700} fontFamily={MONO}>{b.id}</text>
              <text x={b.x + b.w / 2} y={70} textAnchor="middle" fill="#9aa3b8" fontSize={9} fontFamily={MONO}>{b.len.toLocaleString()} nt</text>
            </motion.g>
          )
        })}

        {/* Active gene readout */}
        <rect x={x0} y={90} width={totalW} height={42} rx={10} fill="rgba(255,255,255,0.04)" stroke={active.color} strokeOpacity={0.5} />
        <text x={x0 + 14} y={108} fill={active.color} fontSize={10.5} fontFamily={MONO} fontWeight={700}>{active.name}</text>
        <text x={x0 + 14} y={123} fill="#cdd3e4" fontSize={10.5}>{active.role}</text>

        {/* Bottom half: Outbreak mutation tracing */}
        <text x={x0} y={158} fill="#9aa3b8" fontSize={10} fontFamily={MONO} letterSpacing={1.2}>
          HOW SEQUENCING PROVES PERSON-TO-PERSON TRANSMISSION (N-450 & WHOLE GENOME)
        </text>

        {/* Chain */}
        {[
          { x: 96, title: 'Index case', seq: 'Genotype D8', mut: '0 SNPs (baseline)', color: '#fb7185' },
          { x: 280, title: 'Exposure 1', seq: 'Same D8 + 1 SNP', mut: 'pos 4,812 A→G', color: '#fbbf24' },
          { x: 464, title: 'Exposure 2', seq: 'Same D8 + 2 SNPs', mut: '+ pos 11,204 C→T', color: '#34d399' },
          { x: 626, title: 'Unrelated B3', seq: 'Genotype B3', mut: '>400 nt different', color: '#60a5fa' },
        ].map((node, i) => (
          <g key={node.title}>
            {i < 2 && (
              <line x1={node.x + 64} x2={node.x + 120} y1={198} y2={198} stroke="rgba(255,255,255,0.3)" strokeWidth={1.8} markerEnd="url(#arr)" />
            )}
            <rect x={node.x - 64} y={172} width={128} height={54} rx={10} fill="rgba(255,255,255,0.04)" stroke={node.color} strokeOpacity={0.55} />
            <text x={node.x} y={190} textAnchor="middle" fill={node.color} fontSize={10} fontFamily={MONO} fontWeight={700}>{node.title}</text>
            <text x={node.x} y={205} textAnchor="middle" fill="#eef2ff" fontSize={10}>{node.seq}</text>
            <text x={node.x} y={219} textAnchor="middle" fill="#9aa3b8" fontSize={8.8} fontFamily={MONO}>{node.mut}</text>
          </g>
        ))}

        {/* Dashed separator before unrelated genotype */}
        <line x1={546} x2={546} y1={168} y2={232} stroke="rgba(255,255,255,0.14)" strokeDasharray="3 3" />

        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="rgba(255,255,255,0.45)" />
          </marker>
        </defs>

        <text x={x0} y={248} fill="#5d6578" fontSize={9.6}>
          Reverse genetics (Radecke et al., EMBO J 1995) rebuilt live, infectious measles virus from this exact 15,894-nt DNA copy in the lab.
        </text>
      </svg>
    </div>
  )
}

/* =====================================================================
   4. The German "Measles Trial" (Lanka vs Bardens, 2011–2017):
      Visual timeline debunking the #1 viral-denialist meme.
   ===================================================================== */
const TRIAL_STEPS = [
  { yr: '2011', title: 'The €100,000 bet', body: 'Biologist Stefan Lanka offers €100k for “eine Publikation” (one publication) proving measles virus exists and its size.', color: '#fbbf24' },
  { yr: '2012', title: '6 papers submitted', body: 'Physician David Bardens sends 6 classic papers (Enders & Peebles 1954, Nakai 1969, etc.) establishing isolation, EM & size.', color: '#60a5fa' },
  { yr: '2015', title: 'Court expert confirms virus', body: 'Ravensburg court’s independent virologist (Prof. Podbielski) verifies the 6 papers prove the virus exists. Lanka ordered to pay €100k.', color: '#34d399' },
  { yr: '2016–17', title: 'Reversed on contract wording only', body: 'Stuttgart appellate court & BGH rule Lanka’s unilateral offer asked for 1 paper, not 6 combined — NOT that measles doesn’t exist.', color: '#fb7185' },
]

export function CourtRulingTimeline() {
  const [ref, inView] = useInView(0.25)
  const W = 720, H = 225
  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Timeline of the 2011 to 2017 Lanka vs Bardens measles court case in Germany showing the court expert confirmed the virus exists and the appeal hinged solely on one paper versus six">
        <line x1={60} x2={660} y1={42} y2={42} stroke="rgba(255,255,255,0.14)" strokeWidth={2} />
        {TRIAL_STEPS.map((s, i) => {
          const cx = 96 + i * 176
          return (
            <motion.g
              key={s.yr}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 12 }}
              transition={{ delay: 0.15 + i * 0.18 }}
            >
              <circle cx={cx} cy={42} r={8} fill="#070a12" stroke={s.color} strokeWidth={3} />
              <text x={cx} y={24} textAnchor="middle" fill={s.color} fontSize={11} fontFamily={MONO} fontWeight={700}>{s.yr}</text>
              <rect x={cx - 80} y={62} width={160} height={148} rx={12} fill="rgba(255,255,255,0.035)" stroke={s.color} strokeOpacity={0.35} />
              <text x={cx} y={84} textAnchor="middle" fill="#eef2ff" fontSize={10.5} fontWeight={700}>{s.title}</text>
              <foreignObject x={cx - 72} y={92} width={144} height={110}>
                <div xmlns="http://www.w3.org/1999/xhtml" style={{ color: '#9aa3b8', fontSize: '10.5px', lineHeight: 1.4, textAlign: 'center', fontFamily: 'Inter, system-ui, sans-serif' }}>
                  {s.body}
                </div>
              </foreignObject>
            </motion.g>
          )
        })}
      </svg>
    </div>
  )
}

/* =====================================================================
   5. Immune Amnesia (Mina et al., Science 2019):
      VirScan antibody repertoire before vs after natural measles
      (77 unvaccinated Dutch children) vs vaccinated controls.
   ===================================================================== */
export function ImmuneAmnesiaChart() {
  const [ref, inView] = useInView(0.25)
  const W = 720, H = 235
  const rows = [
    { label: 'MMR-vaccinated infants (control)', retained: 100, lost: '0% loss', color: '#34d399', note: 'Antibody memory intact' },
    { label: 'Mild measles (median child)', retained: 80, lost: '~20% erased', color: '#fbbf24', note: '11–40% of prior repertoire lost' },
    { label: 'Severe measles (worst quartile)', retained: 27, lost: 'up to 73% erased', color: '#fb7185', note: 'Severe immune amnesia (Mina 2019)' },
  ]
  const bx0 = 235, bw = 340

  return (
    <div ref={ref}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Share of pre-existing antibody repertoire retained after MMR vaccination versus mild and severe natural measles infection">
        <text x={bx0} y={20} fill="#9aa3b8" fontSize={10} fontFamily={MONO}>PRE-EXISTING ANTIBODIES RETAINED (VIRSCAN · MINA ET AL., SCIENCE 2019)</text>
        {[0, 25, 50, 75, 100].map((pct) => {
          const x = bx0 + (pct / 100) * bw
          return (
            <g key={pct}>
              <line x1={x} x2={x} y1={34} y2={192} stroke="rgba(255,255,255,0.07)" />
              <text x={x} y={208} textAnchor="middle" fill="#5d6578" fontSize={9.5} fontFamily={MONO}>{pct}%</text>
            </g>
          )
        })}

        {rows.map((r, i) => {
          const y = 52 + i * 50
          const wRet = (r.retained / 100) * bw
          return (
            <g key={r.label}>
              <text x={bx0 - 12} y={y + 12} textAnchor="end" fill="#eef2ff" fontSize={10.8} fontWeight={600}>{r.label}</text>
              <text x={bx0 - 12} y={y + 26} textAnchor="end" fill="#9aa3b8" fontSize={9.2}>{r.note}</text>
              {/* full 100% backdrop showing what was erased */}
              <rect x={bx0} y={y} width={bw} height={26} rx={6} fill="rgba(251,113,133,0.12)" stroke="rgba(255,255,255,0.08)" />
              <motion.rect
                x={bx0} y={y} height={26} rx={6} fill={r.color}
                initial={{ width: bw }}
                animate={{ width: inView ? wRet : bw }}
                transition={{ duration: 1.1, delay: 0.2 + i * 0.2, ease: 'easeOut' }}
              />
              <text x={bx0 + bw + 12} y={y + 17} fill={r.color} fontSize={11} fontFamily={MONO} fontWeight={700}>{r.lost}</text>
            </g>
          )
        })}

        <text x={14} y={228} fill="#5d6578" fontSize={9.6}>
          77 unvaccinated Dutch children sampled before & 2 months after natural measles vs uninfected & MMR-vaccinated controls.
        </text>
      </svg>
    </div>
  )
}
