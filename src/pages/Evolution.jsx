import React from 'react'
import { Link } from 'react-router-dom'
import { TopBar, Hero, Toc, Proof, Figure, Explain, Src, Verdict, NextClaims, CountUp } from '../components/ui'
import { HBar } from '../components/charts'
import { ERVGenomes, ERV_GROUPS, Chromosome2Fusion, GuloGene, WhaleTimeline, Megaplate, LaryngealNerve, Helix } from '../components/evoGraphics'

const cyto = [
  { label: 'Chimpanzee', value: 0 }, { label: 'Rhesus monkey', value: 1 }, { label: 'Rabbit', value: 9 }, { label: 'Pig', value: 10 },
  { label: 'Horse', value: 12 }, { label: 'Chicken', value: 13 }, { label: 'Tuna', value: 21 }, { label: 'Fruit fly', value: 29 },
  { label: 'Wheat', value: 43 }, { label: 'Yeast', value: 44 },
]

export default function Evolution() {
  const toc = ['Fossil viruses', 'A welded chromosome', 'The same broken gene', 'One protein, one tree', 'Legs to flippers', 'Watch it happen', 'A 4.6-metre detour']
  return (
    <div className="page evo">
      <TopBar title="Claim 03 · “Evolution is just a theory”" />
      <Hero
        kicker="Claim 03 · Biology"
        bg={<div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 170, transform: 'translateY(-50%)', opacity: 0.22 }}><Helix /></div>}
        claim={<>“Evolution is <span className="strike">just a theory</span> — humans were created separately from other animals.”</>}
        verdict={<>In science a <b>theory</b> is the top of the ladder, not the bottom — germ theory, the theory of gravity. Below are seven things you can look at, starting with the one that ends the argument on its own: <b>fossil viruses written into your DNA, in the same places as in a chimpanzee’s.</b></>}
        stats={[
          { n: <CountUp to={8} suffix="%" />, l: 'of your genome is dead retrovirus' },
          { n: '73 vs 45', l: 'human-only vs chimp-only HERV-K insertions — out of tens of thousands shared' },
          { n: '24 → 23', l: 'ape chromosome pairs → human: one fusion, seam still visible' },
          { n: '11 days', l: 'for E. coli to evolve 1,000× antibiotic resistance' },
        ]}
      />
      <Toc items={toc} />

      <div className="proofs">
        <Proof n={1} title="Your genome is full of fossil viruses — and chimps have the same ones in the same places"
          lede={<>A retrovirus (HIV is one) copies itself into the DNA of the cell it infects. Occasionally that cell is a sperm or egg, and the viral scar is inherited — forever, at that exact spot — by every descendant. These are <b>endogenous retroviruses, ERVs</b>. Roughly 8% of your DNA is made of them.</>}
          why="An insertion lands at an effectively random position among 3 billion base pairs. Two species independently catching the same virus at the same base pair, once, is a one-in-billions event. Sharing thousands of them, in a pattern that nests exactly along the family tree drawn from skeletons a century earlier, has one explanation: the scars happened once, in shared ancestors, and were inherited. Separate creation cannot produce this. Common descent cannot avoid it."
          sources={<><Src href="https://www.nature.com/articles/nature04072">Chimpanzee Sequencing & Analysis Consortium, Nature 437 (2005)</Src> — 73 human-specific and 45 chimp-specific HERV-K insertions; <Src href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.0030110">Yohn et al., PLoS Biology (2005)</Src> — PtERV1 in chimp & gorilla at non-matching sites; <Src href="https://www.nature.com/articles/35057062">Lander et al., Nature (2001)</Src> — ~8% of the human genome is LTR-retroviral.</>}
        >
          <Figure title="ERV insertion sites across five primate genomes — click a class to isolate it">
            <ERVGenomes />
            <div className="legend" style={{ marginTop: 10 }}>{ERV_GROUPS.map((g) => <span key={g.key}><i style={{ background: g.color }} />{g.label}</span>)}</div>
            <p className="fig-note">Dots on the tree mark when each class of virus got in. Every insertion older than a branching point is carried by every species below it — which is why the ticks line up. Real counts: the 2005 chimp genome found just 73 human-only and 45 chimp-only insertions across the whole still-active HERV-K family; the rest sit at identical positions in both. The chimp-specific PtERV1 family is absent from humans, and where chimps and gorillas both carry it, the copies sit at <em>different</em> sites — independent infections after the split, exactly as descent predicts.</p>
          </Figure>
          <Explain>Think about what “same place” means. The human genome is a string of 3.1 billion letters. An ERV in a chimpanzee sitting between the same two letters as in you — with the same viral sequence, the same decay, flanked by the same duplicated host DNA — is not a coincidence that can happen twice. It happened once, in an animal that was the ancestor of both of you.</Explain>
          <Explain>And it nests. Insertions shared by human + chimp + gorilla but not orangutan; by all great apes but not macaques; by all five. Lay the classes on a tree and they fall on the branches in the order the fossils and the skeletons already predicted. Three independent sciences, one tree.</Explain>
        </Proof>

        <Proof n={2} title="A welded chromosome, seam still visible"
          lede={<>Chimpanzees, gorillas and orangutans have <b>24</b> pairs of chromosomes. We have <b>23</b>. If we share an ancestor, two of its chromosomes must have fused in our line — and a fusion leaves very specific debris.</>}
          why="This was a prediction that could have failed. Telomeres belong at chromosome ends; finding two of them fused head-to-head in the middle of chromosome 2, plus a disabled second centromere, plus a band-for-band match to chimp 2A and 2B, is exactly — and only — what a fusion leaves behind. There is no design reason to weld two chromosomes together and leave the seam."
          sources={<><Src href="https://www.pnas.org/doi/10.1073/pnas.88.20.9051">Ijdo et al., PNAS 88 (1991)</Src> — “Origin of human chromosome 2: an ancestral telomere-telomere fusion”; <Src href="https://www.science.org/doi/10.1126/science.7063861">Yunis & Prakash, Science 215 (1982)</Src> — banding homology.</>}
        >
          <Figure title="Chimp chromosomes 2A + 2B → human chromosome 2">
            <Chromosome2Fusion />
          </Figure>
          <Explain>Telomeres are the protective caps at the ends of every chromosome: thousands of repeats of TTAGGG. In 1991 researchers found them in the middle of human chromosome 2, at band 2q13, running head-to-head into their mirror image — two chromosome ends glued together. Further along, at 2q21, sits the remains of a second centromere, switched off. The two halves match chimp chromosomes 2A and 2B band for band.</Explain>
        </Proof>

        <Proof n={3} title="We share the same broken vitamin-C gene — broken the same way"
          lede={<>Almost every mammal makes its own vitamin C with an enzyme called <b>GULO</b>. Humans can’t: without dietary vitamin C we get scurvy. Our GULO gene is still there — as a wreck. So is a chimp’s. The same wreck.</>}
          why="Separate creation does not predict a broken gene at all, let alone the same broken gene, missing the same pieces, with the same typos in what remains, in every species on one branch of the tree. Inheritance from one fruit-eating ancestor that lost the gene ~60 million years ago — when a fruit diet made it harmless — predicts exactly that. Guinea pigs, which lost it separately, are the control: broken too, but broken differently."
          sources={<><Src href="https://pubmed.ncbi.nlm.nih.gov/10572964/">Ohta & Nishikimi, BBA 1472 (1999)</Src> — shared substitutions in the human, chimp, orangutan & macaque GULO pseudogene; <Src href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3145266/">Drouin, Godin & Pagé, Curr. Genomics (2011)</Src> — primates lost 7 of 12 exons; guinea pig lost exons 1, 5 and part of 6 independently.</>}
        >
          <Figure title="The GULO gene, exon by exon">
            <GuloGene />
          </Figure>
          <Explain>Genes come in pieces called exons. The rat’s GULO has twelve working ones. In humans, chimpanzees, gorillas, orangutans and macaques the same seven are deleted and the surviving fragments carry the same individual point mutations — the molecular equivalent of five manuscripts sharing the same copyist’s errors. Guinea pigs also can’t make vitamin C, but their copy is missing different exons and has different errors. That is what an independent accident looks like; the primate pattern is what inheritance looks like.</Explain>
        </Proof>

        <Proof n={4} title="One protein, one tree"
          lede={<>Cytochrome c is a 104-amino-acid protein in every oxygen-breathing cell, doing the same job in all of them. Its sequence could be anything that works. Instead, the differences from ours fall on a ladder.</>}
          why="Nothing about the protein’s job requires a chimp’s to be identical to ours and a yeast’s to differ at 44 positions. Only one thing orders these numbers: how long ago each lineage split from ours. That ordering matches the tree from skeletons, from fossils and from ERVs — four independent measurements agreeing on one history."
          sources={<>Fitch & Margoliash, Science 155 (1967); classic compilation in Kimball’s Biology (<Src href="https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/19%3A_The_Diversity_of_Life/19.01%3A_Eukaryotic_Life/19.1.01%3A_Taxonomy">LibreTexts</Src>).</>}
        >
          <Figure title="Amino-acid differences from human cytochrome c (out of 104)">
            <HBar rowH={28} labelW={150} max={50} data={cyto.map((d) => ({ ...d, color: d.value === 0 ? '#34d399' : d.value < 15 ? '#2dd4bf' : d.value < 30 ? '#60a5fa' : '#a78bfa' }))} />
          </Figure>
        </Proof>

        <Proof n={5} title="Legs to flippers: the transitions are in the rock"
          lede={<>“Where are the transitional fossils?” Here are five, in order, for one lineage. Whales are mammals with <b>land-animal ear bones, lungs and a vestigial pelvis</b>; the fossils show the legs shrinking over ten million years.</>}
          why="Transitional forms were predicted by Darwin and mocked for a century as missing. Then they turned up — in the predicted order, in rocks of the predicted age. Tiktaalik is the sharpest case: in 2004 Shubin’s team reasoned that fish-to-land should happen ~375 Mya in fresh water, looked for 375-million-year-old freshwater rock exposed at the surface, went to Ellesmere Island, and dug up a fish with a neck, a flat head and wrist bones. A theory that tells you where to dig, and is right, is doing something no creation story has ever done."
          sources={<><Src href="https://www.nature.com/articles/35102550">Thewissen et al., Nature 413 (2001)</Src> — Pakicetus; <Src href="https://www.science.org/doi/10.1126/science.1063902">Gingerich et al., Science 293 (2001)</Src> — Rodhocetus; <Src href="https://www.nature.com/articles/nature04639">Daeschler, Shubin & Jenkins, Nature 440 (2006)</Src> — Tiktaalik.</>}
        >
          <Figure title="The whale lineage, 50 million years → today (schematic)">
            <WhaleTimeline />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><div className="big">375 Mya</div><h4>Tiktaalik — a prediction that paid off</h4><p>Predicted age, predicted environment, predicted location. Found on the fourth expedition: fins with wrist and finger-like bones, a neck, lungs and gills.</p></div>
            <div className="mini"><div className="big">Ear bones</div><h4>The smoking gun of whale ancestry</h4><p>Pakicetus was a wolf-sized land animal, but its inner-ear bone (the involucrum) is a structure found in no other mammal group — only whales.</p></div>
            <div className="mini"><div className="big">Pelvis</div><h4>Modern whales still have hip bones</h4><p>Free-floating pelvic bones anchored to nothing. Occasionally a living whale is born with small external hind limbs — the genes are still there.</p></div>
          </div>
        </Proof>

        <Proof n={6} title="Watch it happen: 11 days, 1,000× resistance"
          lede={<>Evolution is not only an inference about the past. It is an experiment you can film. In 2016 Harvard built a 120 × 60 cm agar plate with bands of antibiotic rising from zero to <b>1,000× the lethal dose</b> and released ordinary E. coli at the edges.</>}
          why="Random mutation plus selection, on camera: at each wall the population stalls, a mutant appears, and its descendants sweep the next band. In the longest-running experiment in biology, Lenski’s E. coli have been evolving in flasks since 1988 and in 2008 one line invented a brand-new metabolic ability — eating citrate — through a chain of several mutations. New function, new information, by the mechanism the claim says cannot produce it."
          sources={<><Src href="https://www.science.org/doi/10.1126/science.aag0822">Baym et al., Science 353 (2016)</Src> — the MEGA-plate; <Src href="https://www.pnas.org/doi/10.1073/pnas.0803151105">Blount, Borland & Lenski, PNAS 105 (2008)</Src> — citrate use after ~31,500 generations; <Src href="https://lenski.mmg.msu.edu/ecoli/">LTEE</Src>, 75,000+ generations and counting.</>}
        >
          <Figure title="The MEGA-plate, replayed (scroll here to restart)">
            <Megaplate />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><div className="big"><CountUp to={75000} suffix="+" /></div><h4>generations of E. coli since 24 Feb 1988</h4><p>Twelve identical flasks, one founder, every 500 generations frozen. Lenski’s lab can thaw the ancestors and race them against their descendants — and the descendants win, every time.</p></div>
            <div className="mini"><div className="big">Gen 31,500</div><h4>A new ability appears</h4><p>One of twelve lines evolved to eat citrate in the presence of oxygen — something E. coli by definition cannot do. Replaying from frozen ancestors showed it needed earlier “potentiating” mutations first: contingent, step-wise, exactly as predicted.</p></div>
          </div>
        </Proof>

        <Proof n={7} title="A 4.6-metre detour for a 10-centimetre job"
          lede={<>The recurrent laryngeal nerve connects your brain to your voice box — a few centimetres apart. It gets there by running down into the chest, <b>looping under the aorta</b>, and climbing back up. In a giraffe that is a 4.6-metre round trip.</>}
          why="A designer starting from scratch routes the nerve directly. Evolution cannot start from scratch: it can only stretch what is already there. In fish the nerve’s straight path ran past a gill arch; that arch became the aortic arch, the neck lengthened, and the nerve was dragged along for 400 million years. Bodies are full of these fingerprints — the tailbone, hiccups, goosebumps, the blind spot in your eye."
          sources={<>Wedel, M. J., <Src href="https://www.tandfonline.com/doi/abs/10.4202/app.2011.0019">Acta Palaeontologica Polonica 57 (2012)</Src> — the RLN in sauropods and giraffes; Dawkins, <em>The Greatest Show on Earth</em> (2009), ch. 11.</>}
        >
          <Figure title="Route of the left recurrent laryngeal nerve in a giraffe">
            <LaryngealNerve />
          </Figure>
        </Proof>
      </div>

      <Verdict title="Verdict: descent with modification — in your viruses, your chromosomes, your broken genes and your nerves."
        links={<>
          <a className="btn primary" href="#p1">Back to the ERVs ↑</a>
          <Link className="btn" to="/">← All claims</Link>
        </>}
      >
        <p>“Just a theory” mistakes the word. A scientific theory is an explanation that has survived every attempt to break it and keeps making risky predictions that come true: where to dig for Tiktaalik, what the seam on chromosome 2 would look like, that guinea pigs’ scurvy gene would be broken differently from ours. Evolution has made those predictions for 160 years and lost none of them.</p>
        <p>The ERVs alone settle common descent: thousands of viral scars, at the same base pairs, nesting along the same tree the bones and the proteins draw. Everything after that — the fusion, GULO, the whales, the MEGA-plate, the nerve — is the same answer arriving from a different direction.</p>
      </Verdict>

      <NextClaims exclude="evo" />
    </div>
  )
}
