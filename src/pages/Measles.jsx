import React from 'react'
import { Link } from 'react-router-dom'
import { TopBar, Hero, Toc, Proof, Figure, Explain, Src, Verdict, NextClaims, CountUp } from '../components/ui'
import { MeaslesVirionsBg, VirusScaleAndAnatomy, CellCultureControl, GenomeMapAndTree, CourtRulingTimeline, ImmuneAmnesiaChart } from '../components/measlesGraphics'
import { MeaslesUS } from '../components/vaxGraphics'

export default function Measles() {
  const toc = [
    'Photographed at atomic scale',
    'Isolated & neutralized (1954)',
    '15,894-nt RNA & reverse genetics',
    'The German €100k court myth',
    'Immune amnesia & SSPE',
    'One isolate made it vanish',
  ]

  return (
    <div className="page measles">
      <TopBar title="Claim 08 · Virology · “The measles virus has never been proven to exist.”" />
      <Hero
        kicker="Claim 08 · Virology"
        bg={<div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 170, transform: 'translateY(-50%)', opacity: 0.22 }}><MeaslesVirionsBg /></div>}
        claim={<>“<span className="strike">The measles virus has never been proven to exist</span> — nobody has ever isolated or photographed it.”</>}
        verdict={<>Measles virus has been <b>isolated in cell culture since 1954</b>, photographed down to <b>atomic resolution by cryo-EM</b>, sequenced across its exact <b>15,894-letter RNA genome</b>, rebuilt from scratch in a lab, and used to trace outbreaks person to person. A vaccine derived from one 11-year-old’s 1954 isolate cut US cases by more than 95%.</>}
        stats={[
          { n: '1954', l: 'first isolated from David Edmonston (Enders & Peebles)' },
          { n: <CountUp to={15894} suffix=" nt" />, l: 'exact RNA genome length (6 genes, 8 viral proteins)' },
          { n: '3.4–4.3 Å', l: 'cryo-EM atomic resolution of its H/F spikes & N core' },
          { n: '97%', l: 'protection from two doses of the 1954 Edmonston-derived shot' },
        ]}
      />
      <Toc items={toc} />

      <div className="proofs">
        <Proof n={1} title="Photographed down to individual protein spikes — and why a classroom microscope can’t see it"
          lede={<>Bacteria like <em>Listeria</em> and <em>E. coli</em> are <b>1,000–2,000 nanometers</b> wide — big enough to see under a standard light microscope and grow on selective agar plates. Measles virions are <b>100–300 nanometers</b> wide, right below the ~200 nm diffraction limit of visible light. Switch from photons to electrons and the particle appears immediately, down to its surface spikes and coiled genetic core.</>}
          why="You cannot photograph an imaginary object at 3.4-angstrom atomic resolution from purified particles in independent labs on three continents. Electron microscopy and cryo-EM map the exact 3D coordinates of the measles Hemagglutinin (H) and Fusion (F) spikes and the helical nucleocapsid inside."
          sources={<><Src href="https://doi.org/10.1038/1921138a0">Waterson et al., Nature 1961</Src> — early negative-stain electron microscopy of measles virions; <Src href="https://doi.org/10.1128/jvi.3.2.187-197.1969">Nakai et al., J Virol 1969</Src> — virion ultrastructure and diameter (100–300 nm); <Src href="https://doi.org/10.1073/pnas.1105770108">Liljeroos et al., PNAS 2011</Src> — cryo-electron tomography of intact measles virions; <Src href="https://doi.org/10.1038/nsmb.1969">Hashiguchi et al., Nature Structural & Molecular Biology 2011</Src> — crystal structure of measles H protein bound to its SLAM receptor (PDB 3ALZ); <Src href="https://doi.org/10.1073/pnas.1816417116">Desfosses et al., PNAS 2019</Src> — cryo-EM atomic model of the measles nucleocapsid (PDB 6H5Q).</>}
        >
          <Figure
            title="Why light microscopes see bacteria (Listeria, E. coli) while measles requires electron & cryo-EM imaging"
            note="Logarithmic size scale in nanometers alongside the Cryo-EM architecture of a measles virion. Food-safety labs confirm Listeria and E. coli by selective plating + PCR + whole-genome sequencing; virology labs confirm measles with EM/cryo-EM, cell culture, RT-PCR, and RNA sequencing."
          >
            <VirusScaleAndAnatomy />
          </Figure>
          <Explain>Visible light has wavelengths of 400–700 nm, so physics prevents a light microscope from resolving objects smaller than about 200 nm. That is why you can see a red blood cell or an <em>E. coli</em> bacterium in a high-school lab, while seeing a measles particle requires a transmission electron microscope (which uses an electron beam with a wavelength thousands of times shorter).</Explain>
          <Explain>How do you know the sphere in the photo is the virus and not random cell debris? Two physical checks: first, spinning infected fluid at ~100,000× <em>g</em> through a density gradient separates particles by weight into a distinct infectious band of uniform spiked spheres; second, <b>immunogold labeling</b> attaches tiny gold nanoparticles to measles-specific antibodies — under the electron microscope, the gold dots stick exclusively to the H and F spikes of those spheres, never to background debris.</Explain>
          <Explain>Modern cryo-electron microscopy freezes purified measles particles in vitreous ice and reconstructs their proteins in 3D: the Hemagglutinin (H) spike that locks onto human SLAM (CD150) and Nectin-4 receptors, the Fusion (F) spike that merges membranes, the Matrix (M) shell, and the herringbone N-RNA core.</Explain>
        </Proof>

        <Proof n={2} title="Isolated in 1954 — and the antibody control refutes “it’s just dying lab cells”"
          lede={<>In 1954, Nobel laureate John Enders and Thomas Peebles took blood and throat washings from an 11-year-old boy named <b>David Edmonston</b>, filtered out bacteria, and added the filtrate to human and monkey kidney cells. The cells fused into giant multinucleated <b>syncytia</b> and died. Uninfected control dishes stayed normal — and adding convalescent serum from recovered measles patients <b>completely stopped the damage</b>.</>}
          why="The most common viral-denialist claim is that cell-culture cytopathic effect is just cell starvation or toxic lab antibiotics. Dish 3 kills that objection on the spot: identical cells, identical media, identical filtrate — plus antibodies from a recovered patient — and the cells stay completely healthy."
          sources={<><Src href="https://doi.org/10.3181/00379727-86-21073">Enders & Peebles, Proc Soc Exp Biol Med 1954</Src> — propagation of measles agent in tissue culture, syncytia, and specific neutralization by convalescent human serum; <Src href="https://doi.org/10.1371/journal.ppat.0030178">de Swart et al., PLOS Pathogens 2007</Src> — macaques infected with recombinant GFP-expressing measles virus develop classic measles and glow green in SLAM+ lymphoid and respiratory tissues.</>}
        >
          <Figure
            title="The three-dish control: how virologists separate a real virus from cell debris or toxic media"
            note="If culture media or starvation caused the cell death, Dish 1 (mock control) would die too and Dish 3 (convalescent antibodies) would not rescue the cells. Only a specific transmissible agent neutralized by measles antibodies produces this pattern."
          >
            <CellCultureControl />
          </Figure>
          <Explain>Virologists do not confuse cell debris with a virus because every assay runs paired controls: uninfected cells in the exact same media, plus plaque-reduction neutralization tests (PRNT) where antibodies from a measles survivor or vaccinated person physically bind the H and F spikes and prevent infection.</Explain>
          <Explain>The proof also runs in living hosts: in 2007, de Swart and colleagues infected macaques with a cloned measles virus carrying a jellyfish green fluorescent protein (GFP) tag. The animals developed classic measles rash and viremia, and under fluorescence microscopy the exact SLAM-positive immune cells and airway lining lit up bright green.</Explain>
        </Proof>

        <Proof n={3} title="Its exact 15,894-letter RNA genome has been sequenced, rebuilt from scratch, and used to trace outbreaks"
          lede={<>Every wild measles virus carries a single strand of negative-sense RNA of exactly <b>15,894 nucleotides</b> (a strict multiple of six: 6 × 2,649, because each nucleoprotein wraps six bases). In 1995, researchers rebuilt live, infectious measles virus purely from cloned DNA copies of that sequence — and today WHO labs read its tiny mutations to trace exactly who infected whom.</>}
          why="You cannot synthesize a 15,894-letter string of code, put it into cells, and rescue a live, self-replicating, GFP-glowing pathogen if that genome is “computer-assembled noise.” And outbreak trees match real-world contact tracing down to single-letter mutations."
          sources={<><Src href="https://doi.org/10.1002/j.1460-2075.1995.tb00266.x">Radecke et al., EMBO Journal 1995</Src> — rescue of live measles virus from cloned cDNA (reverse genetics); <Src href="https://www.who.int/groups/global-measles-and-rubella-laboratory-network">WHO Global Measles and Rubella Laboratory Network (GMRLN)</Src> — 24 recognized genotypes, N-450 window and whole-genome surveillance; <Src href="https://doi.org/10.1016/j.virol.2005.09.020">Parks et al., Virology 2001 / GenBank NC_001498</Src> — full 15,894-nt reference genome organization.</>}
        >
          <Figure
            title="Interactive 15,894-nucleotide measles RNA genome map and outbreak mutation tracing"
            note="Click any gene above to inspect its exact role. During outbreaks, RT-PCR detects measles-specific RNA within hours, and whole-genome sequencing distinguishes linked chains (e.g., Genotype D8 differing by 1–2 single-letter SNPs) from unrelated importations (Genotype B3, >400 letters different)."
          >
            <GenomeMapAndTree />
          </Figure>
          <Explain>A common skeptical claim is that viral genomes are “stitched together by software from human debris.” Reverse genetics settles that permanently: when Radecke et al. (1995) introduced a laboratory-assembled DNA copy of the 15,894-nt sequence into helper cells, live measles virions budded out, formed syncytia, and were neutralized by human measles antibodies.</Explain>
          <Explain>In public health, sequencing works like a paternity test for outbreaks. As measles passes from Person A to Person B to Person C, its polymerase makes occasional single-letter copying errors. Two patients who share an identical D8 sequence plus a rare SNP were part of the same transmission chain — while a traveler carrying genotype B3 is mathematically ruled out as the source.</Explain>
        </Proof>

        <Proof n={4} title="The German “€100,000 measles trial” did NOT rule that the virus doesn’t exist"
          lede={<>Viral-denialist posts constantly claim “Germany’s Supreme Court ruled the measles virus doesn’t exist.” In reality, the court’s own independent virologist <b>confirmed the six submitted papers proved the virus exists</b> — and the appellate court reversed the €100,000 payout solely because the bet’s wording asked for <em>one single</em> publication instead of six combined.</>}
          why="This is the single most repeated meme in measles denialism, and it relies on nobody reading the actual Stuttgart judgment. The court explicitly separated contract wording (“eine Publikation”) from scientific reality."
          sources={<><Src href="https://www.bbc.com/news/world-europe-31864218">BBC News, 12 Mar 2015</Src> — Ravensburg court orders Stefan Lanka to pay €100,000 after court-appointed expert confirms existence of measles virus; <Src href="https://www.skepticalraptor.com/skepticalraptorblog.php/german-court-measles-virus-exists-lanka-wins-technicality/">OLG Stuttgart ruling (Az. 12 U 63/15, Feb 2016) & BGH denial of appeal (Dec 2016 / Jan 2017)</Src> — reversal strictly on unilateral prize-offer wording (“eine Publikation”) under § 657 BGB, not on the existence of the virus.</>}
        >
          <Figure
            title="What actually happened in Lanka v. Bardens (2011–2017)"
            note="Under German civil code (§ 657 BGB, Auslobung), whoever writes a public prize offer sets its literal rules. Because Lanka wrote “eine Publikation” (singular), combining six peer-reviewed papers did not meet his literal contract wording — even though the court’s expert confirmed those papers proved the virus exists."
          >
            <CourtRulingTimeline />
          </Figure>
          <Explain>No single 1954 paper had electron microscopy, atomic structure, and whole-genome sequencing — because electron microscopy of measles came in 1961 and RNA sequencing decades later. Science builds proof across studies, which is why David Bardens submitted six foundational papers together. Prof. Andreas Podbielski, appointed by the Ravensburg court, testified that together they proved the measles virus exists beyond doubt.</Explain>
          <Explain>On appeal, the Higher Regional Court in Stuttgart ruled only on the literal text of Lanka’s prize advertisement: he had asked for <em>one</em> paper containing everything, so he didn’t have to pay the prize. Turning a German contract-law technicality into “courts proved measles isn’t real” is the exact opposite of what the judges wrote.</Explain>
        </Proof>

        <Proof n={5} title="An imaginary virus can’t erase 11–73% of your antibodies — or hide in brain neurons for a decade"
          lede={<>Natural measles is not a harmless rash. In a 2019 <em>Science</em> study of 77 unvaccinated Dutch children sampled before and after infection, measles physically wiped out <b>11% to 73% of their pre-existing antibody memory</b> against other diseases — an effect called <b>immune amnesia</b> that never appeared in MMR-vaccinated children. And in roughly 1 in 600 infected infants, mutated measles RNA persists in the brain and causes fatal <b>SSPE</b> 7–10 years later.</>}
          why="Measles leaves physical, measurable biological scars that no toxin, rash cream, or vitamin deficiency produces: selective depletion of SLAM-positive memory B cells in blood, and measles nucleocapsids literally inside brain neurons years after recovery."
          sources={<><Src href="https://doi.org/10.1126/science.aay6485">Mina et al., Science 2019</Src> — VirScan profiling of 77 unvaccinated children before/after measles: 11–73% of antibody repertoire eliminated; no loss in controls or MMR-vaccinated infants; <Src href="https://doi.org/10.1093/cid/cix594">Wendorf et al., Clinical Infectious Diseases 2017</Src> — California SSPE risk ~1 in 609 infants infected under 12 months (1 in 1,367 under age 5); <Src href="https://www.cdc.gov/measles/signs-symptoms/index.html">CDC – Measles Symptoms and Complications</Src> — ~1 in 5 unvaccinated US cases hospitalized, 1 in 20 pneumonia, 1 in 1,000 encephalitis, 1–3 in 1,000 die.</>}
        >
          <Figure
            title="Pre-existing antibody memory retained after natural measles vs MMR vaccination (Mina et al., Science 2019)"
            note="Because measles H spikes specifically target the SLAM (CD150) receptor on memory B and T cells, natural infection wipes out years of earned immunity to other pathogens. MMR vaccination produces measles immunity without triggering immune amnesia."
          >
            <ImmuneAmnesiaChart />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><div className="big">90%</div><h4>attack rate in unprotected contacts</h4><p>Measles droplets linger in the air for up to 2 hours after an infected person leaves a room; 9 in 10 susceptible people exposed will catch it.</p></div>
            <div className="mini"><div className="big">1 in 5</div><h4>unvaccinated US cases hospitalized</h4><p>Alongside ~1 in 20 developing pneumonia, ~1 in 1,000 brain swelling (encephalitis), and 1–3 in 1,000 dying.</p></div>
            <div className="mini"><div className="big">1 in 600</div><h4>infants infected under 1 develop SSPE</h4><p>Subacute sclerosing panencephalitis: fatal brain degeneration 7–10 years later, with hypermutated measles RNA found directly in brain tissue.</p></div>
          </div>
          <Explain>If measles were merely “detox” or a non-specific rash, blood draws taken before and two months after illness would not show a targeted wipeout of memory lymphocytes expressing the exact CD150/SLAM receptor that the measles H spike binds. Structure predicts biology, and biology confirms structure.</Explain>
        </Proof>

        <Proof n={6} title="The ultimate proof: a weakened copy of David Edmonston’s 1954 virus made 99% of US measles vanish"
          lede={<>The live-attenuated measles strain in the MMR vaccine is a direct descendant of the virus isolated from David Edmonston in 1954. After licensure in 1963, US cases plummeted from <b>3–4 million infections a year</b> to elimination in 2000. When kindergarten coverage later slipped to 92.4%, measles surged back — <b>2,289 cases and 3 deaths in 2025</b>, and over <b>2,777 cases in 2026</b>, 94% in unvaccinated or unknown-status people.</>}
          why="An attenuated copy of a specific virus can only protect 97% of recipients against a disease if that exact virus causes the disease. When coverage drops below ~95%, the virus immediately finds the unprotected pockets."
          sources={<><Src href="https://www.cdc.gov/measles/vaccines/index.html">CDC – Measles Vaccination</Src> — 1 dose ~93% effective, 2 doses ~97% effective; live-attenuated contraindications (pregnancy, severe immunocompromise, severe allergy, infants &lt;6 mo); <Src href="https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-13-measles.html">CDC Pink Book ch. 13</Src> — Edmonston strain licensure in 1963, &gt;95% drop, elimination in 2000; <Src href="https://www.cidrap.umn.edu/measles/cdc-adds-211-new-cases-accelerating-us-measles-outbreak">CIDRAP reporting CDC data, Aug 2026</Src> — 2,289 cases & 3 deaths in 2025; 2,777 cases in 2026 to mid-August, 94% unvaccinated or unknown.</>}
        >
          <Figure
            title="US reported measles cases per year, 1960–2026 (log scale)"
            note="The same curve from our Vaccines page: collapse immediately after the 1963 Edmonston-strain vaccine, elimination in 2000, and resurgence the moment kindergarten coverage dipped below the ~95% herd-immunity threshold."
          >
            <MeaslesUS />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini">
              <h4>Who actually shouldn’t get MMR</h4>
              <p>Because MMR is a weakened live virus, doctors advise against or delay it for <b>severely immunocompromised</b> people (chemo, severe immune deficiency), <b>pregnant</b> people (wait until after delivery), anyone with a <b>severe allergic reaction</b> to a prior dose/component, and <b>infants under 6 months</b>.</p>
            </div>
            <div className="mini">
              <h4>Why everyone else matters</h4>
              <p>Two doses are <b>~97% effective</b> and typically lifelong. Keeping community coverage at <b>95%+</b> is the only shield protecting newborn babies and chemo patients who cannot take the live shot themselves.</p>
            </div>
          </div>
          <Explain>Notice how the medical contraindications themselves confirm the biology: the reason a severely immunocompromised patient cannot receive MMR is precisely because it contains a real, weakened live measles virus that requires a functioning immune system to clear — and the reason healthy people get lifelong protection is that their immune system learns the exact H and F spikes of that virus.</Explain>
        </Proof>
      </div>

      <Verdict
        title="Verdict: the measles virus is one of the best-documented pathogens in human history."
        links={<>
          <a className="btn primary" href="#p1">Back to cryo-EM proof ↑</a>
          <Link className="btn" to="/vaccines">See full Vaccines page →</Link>
          <Link className="btn" to="/">← All claims</Link>
        </>}
      >
        <p>Every independent branch of biology converges on the exact same physical object: electron microscopy photographs the 100–300 nm spiked virion; cryo-EM maps its H, F, and N proteins to atomic coordinates; cell culture with antibody neutralization separates it from cell debris; reverse genetics rebuilds live virus from its 15,894-letter RNA code; VirScan catches it erasing 11–73% of pre-existing antibodies; and a vaccine made from one boy’s 1954 isolate cut cases by more than 95%.</p>
        <p>What the evidence does not claim: that a single 1954 paper contained every modern technique (which is the only reason Stefan Lanka won a German contract-law appeal on wording), or that the MMR vaccine is for everyone (infants under 6 months, pregnant people, and severely immunocompromised patients rely on herd immunity instead). Neither caveat casts a shred of doubt on the physical existence of the virus.</p>
      </Verdict>

      <NextClaims exclude="measles" />
    </div>
  )
}
