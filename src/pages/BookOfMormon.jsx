import React from 'react'
import { Link } from 'react-router-dom'
import { TopBar, Hero, Toc, Proof, Figure, Explain, Src, Verdict, NextClaims, CountUp } from '../components/ui'
import { HBar, Scatter, Lines, Donut, Gauge, DotStrip } from '../components/charts'
import bom from '../data/bom.json'

const NAMES = {
  biblical: 'King James Bible (1611)',
  multiple_claimed: 'Book of Mormon (all)',
  book_of_mormon: 'Book of Mormon',
  gilbert_hunt: 'The Late War (1816)',
  ethan_smith: 'View of the Hebrews (1823)',
  various_sermons: '19th-c. sermons',
  various_theologians: '19th-c. theologians',
  parley_p_pratt: 'Parley P. Pratt',
  joseph_smith: 'Joseph Smith',
  solomon_spalding: 'Solomon Spalding',
  sidney_rigdon: 'Sidney Rigdon',
  oliver_cowdery: 'Oliver Cowdery',
  late_war: 'The Late War (1816)',
  view_of_hebrews: 'View of the Hebrews (1823)',
  novelists: '19th-c. novelists',
  william_makepeace_thackeray: 'W. M. Thackeray',
  james_fenimore_cooper: 'J. F. Cooper',
}
const pretty = (s) => NAMES[s] || s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
const isBom = (s) => ['nephi', 'alma', 'mormon', 'moroni', 'mosiah', 'helaman', 'ether', 'jacob', 'enos', 'omni', 'jarom', 'words_of_mormon', 'multiple_claimed', 'book_of_mormon'].includes(s)

const C = { bom: '#f59e0b', kjv: '#60a5fa', js: '#fb7185', cand: '#c084fc', ctrl: '#64748b', ok: '#34d399' }

function TimelineIsaiah() {
  const W = 720, H = 150
  const years = [-600, -540, 421, 1611, 1829]
  const labels = ['600 BC\nLehi leaves Jerusalem\nwith the brass plates', 'c. 540 BC\nIsaiah 40–55 written\n(Babylonian exile)', 'AD 421\nMoroni buries\nthe gold plates', 'AD 1611\nKing James Bible\npublished', 'AD 1829\nJoseph Smith\ndictates the book']
  const sx = (y) => 40 + ((y + 600) / 2429) * (W - 80)
  // compress the big gaps visually
  const xs = [95, 215, 350, 505, 635]
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`}>
      <line x1={60} x2={W - 60} y1={60} y2={60} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
      {xs.map((x, i) => (
        <g key={i}>
          <circle cx={x} cy={60} r={i === 1 || i === 3 ? 8 : 6} fill={i === 1 || i === 3 ? '#fb7185' : C.bom} />
          {labels[i].split('\n').map((l, j) => (
            <text key={j} x={x} y={84 + j * 13} textAnchor="middle" fill={j === 0 ? '#eef2ff' : '#9aa3b8'} fontSize={j === 0 ? 12 : 10} fontWeight={j === 0 ? 700 : 400}>{l}</text>
          ))}
        </g>
      ))}
      <path d={`M${xs[1]},52 C${xs[1] + 40},10 ${xs[4] - 40},10 ${xs[4]},52`} fill="none" stroke="#fb7185" strokeWidth={1.5} strokeDasharray="4 4" />
      <path d={`M${xs[3]},52 C${xs[3] + 40},25 ${xs[4] - 30},25 ${xs[4]},52`} fill="none" stroke="#fb7185" strokeWidth={1.5} strokeDasharray="4 4" />
      <text x={(xs[1] + xs[4]) / 2} y={18} textAnchor="middle" fill="#fb7185" fontSize={11}>both end up quoted, in 1611 English, in the 1829 text</text>
    </svg>
  )
}

export default function BookOfMormon() {
  const va = bom.verdict_all
  const totalChunks = Object.values(va).reduce((a, b) => a + b, 0)
  const donut = Object.entries(va).map(([k, v]) => ({
    label: pretty(k), value: v,
    color: k === 'biblical' ? C.kjv : k === 'joseph_smith' ? C.js : k === 'gilbert_hunt' ? '#f97316' : k === 'parley_p_pratt' ? '#c084fc' : '#475569',
  }))
  const ngram = bom.ngram3.filter((r, i, a) => a.findIndex((x) => x.label === r.label) === i).slice(0, 9)
  const passiveBom = ['nephi', 'alma', 'mormon', 'moroni'].map((k) => ({ label: pretty(k), v: bom.passive[k] }))
  const passiveReal = ['sidney_rigdon', 'oliver_cowdery', 'solomon_spalding', 'parley_p_pratt', 'joseph_smith'].map((k) => ({ label: pretty(k).split(' ').pop(), v: bom.passive[k] }))
  const delta = bom.delta.filter((r) => !isBom(r.name)).slice(0, 12)
  const hapax = bom.hapax.filter((r) => !['enos', 'jarom', 'omni', 'words_of_mormon', 'oliver_cowdery', 'sidney_rigdon'].includes(r.name) && !(isBom(r.name) && r.name !== 'multiple_claimed' && !['nephi', 'alma', 'mormon', 'moroni'].includes(r.name)))
  const pcaSeries = [
    { name: '19th-century control authors', color: C.ctrl, opacity: 0.45, r: 2.5, pts: bom.pca.filter((s) => s.cat === 'control_corpora' && s.name !== 'biblical').flatMap((s) => s.pts) },
    { name: 'King James Bible', color: C.kjv, opacity: 0.7, r: 3, pts: bom.pca.filter((s) => s.name === 'biblical').flatMap((s) => s.pts) },
    { name: 'Candidate authors (Smith, Pratt, Spalding…)', color: C.cand, opacity: 0.85, r: 3.2, pts: bom.pca.filter((s) => s.cat === 'contending_authors').flatMap((s) => s.pts) },
    { name: 'Book of Mormon chunks', color: C.bom, opacity: 0.85, r: 3.2, pts: bom.pca.filter((s) => s.cat === 'book_of_mormon').flatMap((s) => s.pts) },
  ]

  const toc = ['1611 English', 'Revival jargon', 'Recycled names', 'One voice', 'Not an anthology', 'Dictated sentences', 'A small word-hoard', 'The suspect ladder', 'Beyond the text']

  return (
    <div className="page bom">
      <TopBar title="Claim 02 · “The Book of Mormon is an ancient record”" />
      <Hero
        kicker="Claim 02 · History"
        claim={<>“The Book of Mormon is <span className="strike">an ancient record</span>, translated from gold plates engraved between 600 BC and AD 421.”</>}
        verdict={<>We fed every chapter into the authorship-attribution tools used to unmask anonymous writers, alongside the King James Bible, Joseph Smith’s own writings and thirty authors of his era. The fingerprints point one way: <b>upstate New York, 1829, one dictating voice.</b></>}
        stats={[
          { n: <CountUp to={bom.meta.bom_chunks} />, l: 'text chunks analysed' },
          { n: '36', l: 'comparison authors & corpora' },
          { n: '20', l: 'forensic tests run' },
          { n: <CountUp to={bom.ngram3[0].pct} decimals={1} suffix="%" />, l: 'of its 3-word phrases appear verbatim in the 1611 KJV' },
        ]}
      />
      <Toc items={toc} />

      <div className="proofs">
        <Proof n={1} title="It speaks 1611 English, not reformed Egyptian"
          lede={<>The plates were supposedly engraved in an ancient script and sealed in AD 421. Their “translation” reproduces the <b>King James Bible</b> — an English text finished in 1611 — phrase for phrase.</>}
          why="A real translation of an ancient text matches the KJV about as often as any modern Bible does — a few percent at most, and never in its translators’ distinctive 17th-century wording. The only way to get 1611 English out of AD 421 plates is to have the 1611 English open on the table."
          sources={<>Dashboard <Src href="/stylometric/index.html#point-3">test 3</Src> (4-gram intertextuality) and <Src href="/stylometric/index.html#point-8b">test 8b</Src> (3-gram similarity across 59 documents).</>}
        >
          <div className="mini-grid" style={{ marginBottom: 14 }}>
            <Figure title="4-word phrases lifted verbatim from the KJV">
              <Gauge pct={bom.kjv_overlap_pct} label="of all 4-grams" color={C.bom} />
              <p className="fig-note">Baseline for 19th-century novels: under 1%.</p>
            </Figure>
            <Figure title="Share of the book’s 3-word phrases that also appear in…">
              <HBar rowH={26} labelW={200} unit="%" data={ngram.map((r) => ({ label: pretty(r.label), value: r.pct, color: r.label === 'biblical' ? C.kjv : r.cat === 'contending_authors' ? C.cand : C.ctrl }))} />
            </Figure>
          </div>
          <Figure title="The timeline problem">
            <TimelineIsaiah />
            <p className="fig-note">The book quotes Isaiah 48–51 (1 Nephi 20–21, 2 Nephi 7–8) — chapters mainstream scholarship dates to the Babylonian exile, decades after Lehi supposedly sailed with the only copy — and it quotes them in the KJV’s English, translator’s italics included.</p>
          </Figure>
          <Explain>One in five of the book’s four-word sequences is a verbatim King James phrase; 45% of its three-word sequences are. Nothing else in the corpus comes close — not even Parley Pratt, a Mormon apostle deliberately writing in scriptural register.</Explain>
        </Proof>

        <Proof n={2} title="The vocabulary of a revival tent, not a temple"
          lede={<>Words carry timestamps. The book is dense with the <b>slogans of the Second Great Awakening</b> — the Methodist and Campbellite preaching that saturated Joseph Smith’s “burned-over district” in the 1820s.</>}
          why="“Plan of salvation”, “infinite atonement” and “plan of redemption” are the house style of 1820s American revivalism; “secret combinations” was the anti-Masonic rallying cry of upstate New York after the 1826 Morgan affair. A text full of the slogans of one decade in one place was written there and then."
          sources={<>Dashboard <Src href="/stylometric/index.html#point-4">test 4</Src> (dictionary scan). Context: Second Great Awakening, Anti-Masonic Party (founded Batavia, NY, 1828).</>}
        >
          <Figure title="Occurrences of 19th-century revivalist / anti-Masonic terms in the text">
            <HBar rowH={30} labelW={180} data={Object.entries(bom.anachronisms).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: `“${k}”`, value: v, color: C.bom }))} />
          </Figure>
        </Proof>

        <Proof n={3} title="Its “new” names are Bible names with the serial numbers filed off"
          lede={<>The book introduces hundreds of supposedly Hebrew-Egyptian-American names. Run them through <b>Soundex</b> — the algorithm that reduces a name to how it sounds — and they collapse onto the King James index.</>}
          why="Genuinely foreign names have their own sound-inventory. Names composed by someone who has read the Bible aloud for years sound like the Bible. These do."
          sources={<>Dashboard <Src href="/stylometric/index.html#point-6">test 6</Src>: {bom.phonetics.bom_unique_count} unique Book of Mormon names vs {bom.phonetics.kjv_unique_count} KJV names.</>}
        >
          <div className="mini-grid">
            <Figure title="Unique Book of Mormon names sharing a Soundex code with a KJV name">
              <Gauge pct={Math.round(bom.phonetics.phonetic_match_percent * 10) / 10} label="phonetic match rate" color={C.bom} />
            </Figure>
            <div className="mini">
              <h4>How Soundex works</h4>
              <p>Keep the first letter, encode the consonants that follow by sound class, drop the vowels: <span style={{ fontFamily: 'var(--mono)' }}>Smith → S530</span>, <span style={{ fontFamily: 'var(--mono)' }}>Smyth → S530</span>. It is what the US Census and genealogists use to catch the same name spelled differently.</p>
              <p style={{ marginTop: 10 }}>Sherem, Teomner, Rezin, Amlici, Zeezrom, Korihor… run them and they land on King James codes.</p>
            </div>
          </div>
        </Proof>

        <Proof n={4} title="Four “authors” across a thousand years — one set of verbal tics"
          lede={<>The book claims at least four main writers: <b>Nephi</b> (c. 600 BC), <b>Alma</b>, <b>Mormon</b> and <b>Moroni</b> (c. AD 400), separated by the rise and fall of whole civilisations. Their unconscious habits are identical.</>}
          why="Passive-voice rate is an unconscious habit; it survives translation (translated Bible books still differ from each other) and cannot be faked for 270,000 words. Four real authors scatter like the five real 19th-century men do. One dictating voice does not."
          sources={<>Dashboard <Src href="/stylometric/index.html#point-13">test 13</Src> (passive constructions per 1,000 words) and <Src href="/stylometric/index.html#point-5">test 5</Src> (Simpson’s diversity across 138 windows).</>}
        >
          <Figure title="Passive constructions per 1,000 words">
            <div className="legend"><span><i style={{ background: C.bom }} />Book of Mormon narrators</span><span><i style={{ background: C.js }} />Real 19th-century candidates (same dialect, same decade)</span><span><i style={{ background: C.kjv }} />KJV</span></div>
            <DotStrip min={20} max={50} height={150} groups={[
              { label: 'BoM narrators', color: C.bom, items: passiveBom },
              { label: '19th-c. candidates', color: C.js, items: passiveReal },
              { label: 'King James Bible', color: C.kjv, items: [{ label: 'KJV', v: bom.passive.biblical }] },
            ]} />
            <p className="fig-note">Spread of the four supposedly separate ancient authors: {(Math.max(...passiveBom.map((p) => p.v)) - Math.min(...passiveBom.map((p) => p.v))).toFixed(1)} per 1,000. Spread of five real contemporaries: {(Math.max(...passiveReal.map((p) => p.v)) - Math.min(...passiveReal.map((p) => p.v))).toFixed(1)}.</p>
          </Figure>
          <Figure title="Vocabulary richness (Simpson’s D) from 1 Nephi to Moroni" note="138 consecutive windows. A compilation of distinct authors produces steps and jumps; this is a flat line.">
            <Lines height={200} xLabel="1 Nephi  →  Moroni" yMin={0} yMax={0.03} series={[{ name: 'Simpson D', color: C.bom, values: bom.richness.trend }]} bands={[{ lo: bom.richness.average * 0.85, hi: bom.richness.average * 1.15, color: C.bom }]} />
          </Figure>
        </Proof>

        <Proof n={5} title="It does not behave like an anthology"
          lede={<>We measured, chunk by chunk, how far each text drifts from Joseph Smith’s personal style-centroid. A real multi-author scripture — the <b>King James Bible</b>, 66 books, dozens of authors, ~1,000 years — lurches. The Book of Mormon does not.</>}
          why="A book that genuinely came from fifteen hands over a millennium should look like the blue line. It looks like the amber one: one voice wandering a little, the way a person does when dictating for two months — noticeably steadier than a true anthology, if not as polished as an edited single-author novel."
          sources={<>Dashboard <Src href="/stylometric/index.html#point-7">test 7</Src> (Euclidean distance from the Joseph Smith centroid, 50 function words).</>}
        >
          <Figure title="Distance from Joseph Smith’s style, across each text (smoothed)">
            <div className="legend"><span><i style={{ background: C.bom }} />Book of Mormon</span><span><i style={{ background: C.kjv }} />King James Bible</span><span><i style={{ background: C.ctrl }} />19th-c. novels (single authors)</span></div>
            <Lines height={260} yMin={6} yMax={22} series={[
              { name: 'novels', color: C.ctrl, values: bom.drift.novels, width: 1.5 },
              { name: 'kjv', color: C.kjv, values: bom.drift.kjv },
              { name: 'bom', color: C.bom, values: bom.drift.bom, width: 2.6 },
            ]} />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            {[['kjv', 'King James Bible', C.kjv], ['bom', 'Book of Mormon', C.bom], ['novels', 'Single-author novels', C.ctrl]].map(([k, l, c]) => (
              <div className="mini" key={k}><div className="big" style={{ color: c }}>σ = {bom.drift.stats[k].sd}</div><h4>{l}</h4><p>Raw chunk-to-chunk volatility (standard deviation of distance). Mean {bom.drift.stats[k].mean}.</p></div>
            ))}
          </div>
        </Proof>

        <Proof n={6} title="Sentences of a man talking, not of scribes engraving"
          lede={<>The book was dictated aloud in about <b>65 working days</b> in 1829, head in a hat, with no revision between sentences. Engraving on metal plates rewards brevity. Dictation rewards run-on. The text is run-on.</>}
          why="Sentence length and its variance are the most reliable fingerprints of speech versus writing. The book’s sentences are a third longer than the KJV’s and twice as erratic as any comparison text — exactly what a transcript of oral dictation looks like, and the opposite of what space-limited metal engraving produces."
          sources={<>Dashboard <Src href="/stylometric/index.html#point-10">test 10</Src> (syntactic analysis). Moroni’s own complaint about the plates: Ether 12:23–25.</>}
        >
          <Figure title="Average words per sentence">
            <HBar rowH={30} labelW={210} data={Object.entries(bom.syntax).map(([k, v]) => ({ label: pretty(k), value: v.len, color: k === 'book_of_mormon' ? C.bom : C.ctrl }))} />
          </Figure>
          <Figure title="Sentence-length variance (how erratic)">
            <HBar rowH={30} labelW={210} format={(v) => String(Math.round(v))} data={Object.entries(bom.syntax).map(([k, v]) => ({ label: pretty(k), value: v.var, color: k === 'book_of_mormon' ? C.bom : C.ctrl }))} />
          </Figure>
        </Proof>

        <Proof n={7} title="A word-hoard as small as the KJV’s — far below any novelist"
          lede={<>Hapax ratio: the share of a text’s words used only once. It measures how wide an author’s active vocabulary is. The Book of Mormon’s is <b>the narrowest in the corpus</b>, tied with the KJV it imitates.</>}
          why="Every 19th-century author in the comparison set — including Solomon Spalding and Ethan Smith, the favourite alternative ‘real authors’ — is far richer. The one living writer in the same band is Joseph Smith. The book is written with the limited, KJV-shaped vocabulary of the man who dictated it."
          sources={<>Dashboard <Src href="/stylometric/index.html#point-18">test 18</Src> (hapax legomena ratio).</>}
        >
          <Figure title="Hapax legomena ratio (words used exactly once ÷ all words)">
            <HBar rowH={24} labelW={215} format={(v) => v.toFixed(3)} data={hapax.map((r) => ({ label: pretty(r.name), value: r.v, color: isBom(r.name) ? C.bom : r.name === 'biblical' ? C.kjv : r.name === 'joseph_smith' ? C.js : ['parley_p_pratt', 'solomon_spalding', 'ethan_smith', 'gilbert_hunt'].includes(r.name) ? C.cand : C.ctrl }))} />
          </Figure>
        </Proof>

        <Proof n={8} title="The suspect ladder: who is closest?"
          lede={<>Burrows’ Delta is the standard forensic measure of stylistic distance — the method that identified Robert Galbraith as J. K. Rowling. Smaller is closer. Here is everybody, ranked by distance from the Book of Mormon.</>}
          why="The ancient-author theory fails: no ancient voice, just 1611 English. But the exotic alternatives fail the same tests. Solomon Spalding’s lost manuscript, Sidney Rigdon as ghost-writer, Ethan Smith’s View of the Hebrews — each sits further from the book than the man who dictated it. Zero chunks were assigned to Rigdon or Cowdery. The simplest explanation is the one the data keeps returning: Joseph Smith, speaking in a King James accent."
          sources={<>Dashboard <Src href="/stylometric/index.html#point-12">test 12</Src> (Burrows’ Delta, 150 most frequent words), <Src href="/stylometric/index.html#point-1">test 1</Src> (nearest-centroid classifier), <Src href="/stylometric/index.html#point-2">test 2</Src> (PCA).</>}
        >
          <Figure title="Burrows’ Delta from the Book of Mormon (lower = closer)">
            <HBar rowH={26} labelW={215} format={(v) => v.toFixed(2)} data={delta.map((r) => ({ label: pretty(r.name), value: r.delta, color: r.name === 'biblical' ? C.kjv : r.name === 'joseph_smith' ? C.js : r.cat === 'contending_authors' || ['ethan_smith', 'gilbert_hunt'].includes(r.name) ? C.cand : C.ctrl }))} />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <Figure title={`Nearest-centroid classifier: where each of ${totalChunks} chunks lands`}>
              <Donut data={donut} centerLabel={`${Math.round((va.biblical / totalChunks) * 100)}%`} centerSub="reads as KJV" />
              <div className="legend" style={{ justifyContent: 'center', marginTop: 8 }}>{donut.slice(0, 5).map((d) => <span key={d.label}><i style={{ background: d.color }} />{d.label} ({d.value})</span>)}</div>
              <p className="fig-note">Second place is <em>The Late War</em> (1816) — a New York schoolbook about the War of 1812 written in fake-KJV prose: the exact genre Joseph Smith grew up reading. Among the human candidates: Smith {bom.verdict_candidates.joseph_smith}, Pratt {bom.verdict_candidates.parley_p_pratt}, Spalding {bom.verdict_candidates.solomon_spalding}, Rigdon 0, Cowdery 0.</p>
            </Figure>
            <Figure title="Stylistic fingerprint (PCA of the 50 most frequent words)">
              <div className="legend">{pcaSeries.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}</div>
              <Scatter series={pcaSeries} height={340} xLabel="PC1" yLabel="PC2" />
              <p className="fig-note">The amber cloud sits on top of the blue (KJV) and purple (Smith/Pratt) clouds, away from the grey novelists. Controls are down-sampled for legibility.</p>
            </Figure>
          </div>
        </Proof>

        <Proof n={9} title="Beyond the text: three outside checks"
          lede={<>Stylometry is one witness. Three independent fields reach the same verdict.</>}
          sources={<>Church essay <Src href="https://www.churchofjesuschrist.org/study/manual/gospel-topics-essays/book-of-mormon-and-dna-studies">“Book of Mormon and DNA Studies”</Src> (2014); Smithsonian Institution statement on the Book of Mormon (1996); Deutero-Isaiah scholarship (Duhm 1892 onward).</>}
        >
          <div className="mini-grid">
            <div className="mini"><div className="big">DNA</div><h4>No Israelite lineage in the Americas</h4><p>Every ancient and modern Native American genome sequenced descends from Siberian/East-Asian founders who crossed Beringia 15,000+ years ago. No Near-Eastern ancestry appears anywhere. The Church’s own 2014 essay concedes the genetic data and argues only that the Lamanites might be undetectable.</p></div>
            <div className="mini"><div className="big">Dig</div><h4>No horses, steel, chariots, wheat, silk</h4><p>The text describes all of these in the pre-Columbian Americas. None existed there. Two centuries of archaeology have found no Nephite city, coin, inscription or burial; the Smithsonian’s standing statement is that its archaeologists see “no direct connection” between the book and New World archaeology.</p></div>
            <div className="mini"><div className="big">Isaiah</div><h4>Quoting chapters not yet written</h4><p>Lehi leaves Jerusalem in 600 BC carrying scripture on brass plates. His descendants then quote Isaiah 48–54 — the “Second Isaiah” chapters written during the Babylonian exile, c. 540 BC — in the King James wording.</p></div>
          </div>
        </Proof>

        <Proof n={10} title="Chapter-by-chapter textual findings (1 Nephi – Enos)"
          lede={<>A brief summary of what emerges when reading 1 Nephi, 2 Nephi, Jacob, and Enos line by line against primary manuscripts, archaeology, and 1820s history.</>}
          sources={<>Full verse-by-verse breakdown in the <Src href="/scripture/">Critical Scripture Reader</Src>; primary manuscripts at <Src href="https://www.josephsmithpapers.org/paper-summary/original-manuscript-of-the-book-of-mormon-circa-12-april-1828-circa-1-july-1829/1">Joseph Smith Papers</Src>.</>}
        >
          <div className="mini-grid">
            <div className="mini"><div className="big">1829</div><h4>Dictated last (Mosiah Priority)</h4><p>1 Nephi–Enos were dictated in late June 1829 <em>after</em> Mosiah–Moroni to replace the lost 116 pages—explaining 1 Nephi 1:20’s thesis, ch. 6 &amp; 9’s “two sets of plates,” and 2 Nephi 27’s reenactment of Martin Harris’s 1828 visit to Charles Anthon.</p></div>
            <div className="mini"><div className="big">KJV</div><h4>1611 text &amp; post-exilic quotes</h4><p>600–420 BCE prophets quote post-exilic Deutero-Isaiah (1 Ne 20–21; 2 Ne 6–8), Malachi 4:1 (1 Ne 22:15), Origen’s ~230 CE “Bethabara” variant (1 Ne 10:9), <em>Hamlet</em> (2 Ne 1:14), Latin “Lucifer” (2 Ne 24:12), Romans 7–8, Revelation 15:3, Luke 17:19 (Enos 1:8), and French “adieu” (Jacob 7:27).</p></div>
            <div className="mini"><div className="big">1830→</div><h4>Theological &amp; racial edits</h4><p>The 1830 edition read “mother of God” (1 Ne 11:18, edited to “Son of God” in 1837) and “white and delightsome” (2 Ne 30:6, changed to “pure” in 1840/1981), while Jacob 2:24–27 condemns David &amp; Solomon’s polygamy—directly contradicting D&amp;C 132:38–39 (1843).</p></div>
          </div>
          <p className="fig-note" style={{ marginTop: 12 }}>
            <strong>Bottom line across 1 Nephi – Enos:</strong> USARIEM desert-march physiology (8–12 L water/day without camels), pre-Columbian horses/cattle/steel (1 Ne 18:25; Enos 1:21), and 1820s revivalist conversions (Joseph Sr.’s 1811 dream in 1 Ne 8; Enos 1:4) all converge on a single 1829 New York composition. <a href="/scripture/" style={{ color: 'var(--accent)', fontWeight: 600 }}>Explore every chapter &amp; verse in the Critical Reader →</a>
          </p>
        </Proof>
      </div>

      <Verdict title="Verdict: written in 1829, in New York, in Joseph Smith’s voice."
        links={<>
          <a className="btn primary" href="/stylometric/index.html">Open the full 20-test dashboard</a>
          <a className="btn" href="/scripture/">Open Critical Scripture Reader →</a>
          <Link className="btn" to="/">← All claims</Link>
        </>}
      >
        <p>The book is 1611 English wall-to-wall, stuffed with 1820s revival slogans, named from the KJV index, spoken in one unconscious grammatical voice with the sentence rhythms of dictation and the vocabulary of a single limited author. Every alternative human author scores worse than Joseph Smith; every ancient one scores nowhere at all. Outside the text, the DNA, the dirt and the dates agree.</p>
        <p><strong>What the data does not say.</strong> The narrators are not carbon copies: test 11 finds measurable variation between Nephi, Alma, Mormon and Moroni on 25 of 50 function words — about what you see between one novelist’s characters. We show it in the full dashboard rather than hide it. Every number on this page is reproducible from the published pipeline.</p>
      </Verdict>

      <NextClaims exclude="bom" />
    </div>
  )
}
