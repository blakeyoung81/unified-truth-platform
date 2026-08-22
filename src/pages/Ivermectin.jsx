import React from 'react'
import { Link } from 'react-router-dom'
import { TopBar, Hero, Toc, Proof, Figure, Explain, Src, Verdict, NextClaims, CountUp } from '../components/ui'
import { HBar, Gauge } from '../components/charts'
import { RouteMatrix, ForestPlot, FadTimeline, BarrierDiagram, GuidelineGrid, Repopulation } from '../components/ivmGraphics'

const covidSerious = [
  { label: 'TOGETHER 2022', sub: 'Brazil · n=1,358 · 400 µg/kg × 3 days', measure: 'RR', est: 0.90, lo: 0.70, hi: 1.16, color: '#60a5fa' },
  { label: 'PRINCIPLE 2024', sub: 'UK · n=5,413 · hospitalisation or death', measure: 'OR', est: 1.02, lo: 0.63, hi: 1.62, color: '#a78bfa' },
]
const covidSeriousNotes = [
  { label: 'ACTIV-6 400 µg/kg 2022', text: 'hospitalised or died: 10/817 (1.2%) vs 9/774 (1.2%)' },
  { label: 'ACTIV-6 600 µg/kg 2023', text: 'hospitalised or died: 5/602 (0.8%) vs 2/604 (0.3%)' },
]
const covidRecovery = [
  { label: 'ACTIV-6 400 µg/kg × 3 d', sub: 'n=1,591 · median 12 vs 13 days', measure: 'HR', est: 1.07, lo: 0.96, hi: 1.17, color: '#60a5fa' },
  { label: 'ACTIV-6 600 µg/kg × 6 d', sub: 'n=1,206 · median 11 vs 11 days', measure: 'HR', est: 1.02, lo: 0.92, hi: 1.13, color: '#2dd4bf' },
  { label: 'PRINCIPLE (open-label)', sub: 'n=5,413 · 2.06 days faster · 94% vaccinated', measure: 'HR', est: 1.15, lo: 1.07, hi: 1.23, color: '#a78bfa' },
]
const elgazzar = [
  { label: 'All 12 studies', sub: 'including the Elgazzar preprint', measure: 'RR', est: 0.49, lo: 0.28, hi: 0.86, color: '#fb7185' },
  { label: 'Elgazzar removed', sub: '11 studies', measure: 'RR', est: 0.62, lo: 0.39, hi: 0.99, color: '#fbbf24' },
  { label: 'High risk-of-bias removed', sub: '', measure: 'RR', est: 0.90, lo: 0.57, hi: 1.42, color: '#60a5fa' },
  { label: 'All bias concerns removed', sub: '', measure: 'RR', est: 0.96, lo: 0.56, hi: 1.66, color: '#34d399' },
]
const mda = [
  { label: 'LF-endemic countries, 2000', sub: 'when WHO’s LF programme began', value: 72, color: '#fb7185' },
  { label: 'Countries receiving Mectizan', sub: 'since 1987', value: 62, color: '#fbbf24' },
  { label: 'Still LF-endemic today', sub: 'and still dosing', value: 39, color: '#a78bfa' },
  { label: 'LF eliminated', sub: 'MDA stopped', value: 21, color: '#34d399' },
  { label: 'Free of river blindness', sub: 'Colombia, Ecuador, Mexico, Guatemala, Niger', value: 5, color: '#2dd4bf' },
]

export default function Ivermectin() {
  const toc = ['Nothing it treats is airborne', '9,000 people, no effect', 'The fad’s casualties', 'The brain barrier', 'The fabricated study', 'Mass dosing is aimed', 'No guideline says “everyone”', 'Blunting the drug']
  return (
    <div className="page ivm">
      <TopBar title="Claim 06 · Medicine · “Everyone should take ivermectin — there are parasites in the air.”" />
      <Hero
        kicker="Claim 06 · Medicine"
        claim={<>“Everyone should take ivermectin — <span className="strike">there are parasites in the air</span>.”</>}
        verdict={<>Every parasite ivermectin treats reaches you by a <b>bite, a barefoot step, a touch or a dirty hand</b> — none of them floats in the air. Taking it “just in case” has been tested in <b>9,000+ people</b> against COVID and did nothing, while the 2021 fad put people in intensive care.</>}
        stats={[
          { n: <CountUp to={0} />, l: 'airborne parasites on ivermectin’s WHO indication list' },
          { n: <CountUp to={24} suffix="×" />, l: 'jump in US ivermectin prescriptions by Aug 2021 (3,600 → 88,000 a week)' },
          { n: 'RR 0.90', l: '(0.70–1.16) effect on COVID hospitalisation, TOGETHER trial, n=1,358' },
          { n: <CountUp to={5} suffix=" bn" />, l: 'Mectizan doses donated since 1987 for real, bite-borne parasites' },
        ]}
      />
      <Toc items={toc} />

      <div className="proofs">
        <Proof n={1} title="Nothing ivermectin treats is airborne"
          lede={<>Ivermectin’s entire indication list is <b>worms, mites and lice</b>, and every one of them has a known, non-airborne route: blackfly bite, mosquito bite, bare skin on contaminated soil, skin-to-skin contact, head-to-head contact, or faeces-to-mouth.</>}
          why="The claim needs an airborne parasite that ivermectin kills. There isn’t one. If nothing in the air is susceptible to the drug, swallowing it “for the air” is pharmacology aimed at an empty room."
          sources={<><Src href="https://list.essentialmeds.org/medicines/58">WHO Model List of Essential Medicines — ivermectin</Src> (the indication list); <Src href="https://www.who.int/news-room/fact-sheets/detail/onchocerciasis">WHO: Onchocerciasis</Src>; <Src href="https://www.who.int/news-room/fact-sheets/detail/lymphatic-filariasis">WHO: Lymphatic filariasis</Src>; <Src href="https://www.who.int/news-room/fact-sheets/detail/soil-transmitted-helminth-infections">WHO: Soil-transmitted helminths</Src>; <Src href="https://www.cdc.gov/strongyloides/about/index.html">CDC: Strongyloides</Src>; <Src href="https://www.cdc.gov/scabies/about/index.html">CDC: Scabies</Src>; <Src href="https://www.cdc.gov/lice/about/head-lice.html">CDC: Head lice</Src>.</>}
        >
          <Figure title="Every ivermectin indication and how you actually catch it" note="Rows are the conditions on the WHO essential-medicines entry for ivermectin (plus topical head lice). Ticks are the documented transmission routes from WHO and CDC fact sheets. The dashed column is the one the claim needs.">
            <RouteMatrix />
          </Figure>
          <Explain>River blindness arrives only in the bite of a <em>Simulium</em> blackfly that breeds in fast-flowing rivers. Lymphatic filariasis needs a <em>Culex</em>, <em>Anopheles</em> or <em>Aedes</em> mosquito to carry microfilariae from one person to the next — 657 million people in 39 countries need preventive treatment for it. Hookworm and <em>Strongyloides</em> larvae enter through bare skin on contaminated soil; roundworm and whipworm eggs ride in on soil, water or unwashed vegetables. About 1.5 billion people carry a soil-transmitted worm. Scabies mites and head lice need prolonged contact, and lice die within two days off a head.</Explain>
          <Explain>Notice what all of that has in common: a vector, a surface, or a host. No parasite on this list has a life stage that drifts. The air is not a route for any of them, which is why no public-health body anywhere has ever dosed a population “against the air”.</Explain>
        </Proof>

        <Proof n={2} title="Given to 9,000+ people “just in case” for COVID — nothing happened"
          lede={<>Four large randomised trials gave ivermectin to early, mild COVID patients and measured what mattered: <b>hospital admission and recovery</b>. Every confidence interval for a serious outcome straddles no effect.</>}
          why="This is the closest thing to a real test of “take it just in case”: big, blinded, placebo-controlled, pre-registered. If a drug can’t move hospitalisation in 1,358 people or recovery in nearly 2,800, it isn’t doing anything a body can feel."
          sources={<><Src href="https://www.nejm.org/doi/full/10.1056/NEJMoa2115869">Reis et al., TOGETHER, NEJM 2022</Src>; <Src href="https://jamanetwork.com/journals/jama/fullarticle/2797483">Naggie et al., ACTIV-6 400 µg/kg, JAMA 2022</Src>; <Src href="https://jamanetwork.com/journals/jama/fullarticle/2801827">Naggie et al., ACTIV-6 600 µg/kg, JAMA 2023</Src>; <Src href="https://www.journalofinfection.com/article/S0163-4453(24)00064-1/fulltext">Hayward et al., PRINCIPLE, J. Infection 2024</Src>.</>}
        >
          <Figure title="Hospitalisation or death — ivermectin vs control" note="Diamonds are the point estimates; bars are 95% credible/confidence intervals. Both cross the no-effect line. ACTIV-6 reported raw counts: at the higher dose there were more hospitalisations or deaths on ivermectin (5) than placebo (2), from tiny numbers.">
            <ForestPlot rows={covidSerious} notes={covidSeriousNotes} xMin={0.5} xMax={2} favours={['fewer admissions on ivermectin', 'more admissions on ivermectin']} />
          </Figure>
          <Figure title="Time to recovery — hazard ratio (above 1 = faster on ivermectin)" note="PRINCIPLE pre-registered a hazard ratio of 1.2 as the smallest effect that would matter clinically. Its open-label result, 1.15, fell short of that and translated to about two days of self-reported symptoms; its hospitalisation effect was nil.">
            <ForestPlot rows={covidRecovery} xMin={0.7} xMax={1.5} nullLine={1} threshold={{ value: 1.2, label: 'PRINCIPLE threshold 1.2' }} favours={['slower recovery', 'faster recovery']} />
          </Figure>
          <Explain>TOGETHER, in Brazil, randomised 679 people per arm to three days of 400 µg/kg or placebo: 14.7% on ivermectin versus 16.3% on placebo ended up in hospital or in a prolonged emergency visit, a relative risk of 0.90 with an interval from 0.70 to 1.16. ACTIV-6, in the United States, tried it twice — the standard dose for three days, then a half-again higher dose for six — and found median recovery one day different at the standard dose (12 vs 13 days) and identical at the higher one (11 vs 11), with hazard ratios of 1.07 and 1.02, both straddling 1.</Explain>
          <Explain>PRINCIPLE, in the UK, is the largest and the most generous to the drug: 2,157 people on ivermectin against 3,256 on usual care, open-label, 94% vaccinated. Patients who knew they were taking it reported feeling better 2.06 days sooner. The odds ratio for hospitalisation or death was 1.02 (0.63–1.62), an absolute difference of zero. If prophylaxis-by-default worked on a respiratory virus, this is where it would have shown.</Explain>
        </Proof>

        <Proof n={3} title="The “everyone” fad sent people to intensive care"
          lede={<>When the 2021 take-it-anyway wave hit, US prescriptions went from <b>3,600 a week to 88,000</b>, poison-centre calls rose five-fold, and Oregon alone logged six hospitalisations in a month — four in ICU — all from people taking it to <b>prevent</b>, not treat.</>}
          why="Prophylaxis means dosing healthy people, repeatedly. Every hospitalised case in the Oregon series was a “preventer”, including the three with a doctor’s prescription. The harm side of the ledger for “everyone takes it” isn’t hypothetical; it was measured."
          sources={<><Src href="https://archive.cdc.gov/emergency_cdc_gov/han/2021/han00449.asp">CDC Health Alert Network HAN-00449, 26 Aug 2021</Src> — prescriptions and poison-centre multiples; <Src href="https://www.nejm.org/doi/full/10.1056/NEJMc2114907">Temple, Hoang & Hendrickson, NEJM 2021</Src> — the Oregon series; <Src href="https://abcnews.go.com/US/mississippi-officials-warn-livestock-ivermectin-prevent-covid-19/story?id=79569021">Mississippi State Dept of Health alert, via ABC News</Src>.</>}
        >
          <Figure title="The 2021 spike — prescriptions, poison-centre calls and what Oregon saw" note="Weekly prescription counts and poison-centre multiples from the CDC alert. Oregon’s monthly calls from the NEJM letter: 21 in August 2021, 17 involving veterinary products, 6 admitted, 4 in intensive care, no deaths.">
            <FadTimeline />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><Gauge pct={70} label="of Mississippi poison calls" color="#fb7185" size={150} /><p style={{ marginTop: 8 }}>At least 70% of recent ivermectin calls to Mississippi’s poison control involved livestock formulations bought at feed stores, the state health department warned in August 2021.</p></div>
            <div className="mini"><div className="big">6 of 6</div><h4>Oregon admissions were preventers</h4><p>Everyone hospitalised was taking it to ward off COVID, not to treat it — including the three with prescriptions. Veterinary doses ranged from 6.8 to 125 mg of 1.87% paste; the tablet-takers were on 21 mg twice a week.</p></div>
            <div className="mini"><div className="big">5×</div><h4>poison-centre calls by July 2021</h4><p>Three times baseline in January, five times by July, before the August peak. The CDC’s list of overdose effects: hypotension, confusion, hallucinations, seizures, coma and death.</p></div>
          </div>
        </Proof>

        <Proof n={4} title="Why it’s safe for worms and dangerous in overdose: the brain barrier"
          lede={<>Ivermectin jams open glutamate-gated chloride channels that invertebrates have and your brain doesn’t; what it <em>can</em> do to mammalian nerves is held back by a pump, <b>P-glycoprotein</b>, that keeps it out of the brain — until you swamp it.</>}
          why="This is the mechanism behind both halves of the story: the drug is brilliantly selective at labelled doses and neurotoxic at horse-paste doses. Mice without the pump die at a hundredth of the dose. “Just take more, just take it always” is exactly how you defeat your own safety margin."
          sources={<><Src href="https://www.nature.com/articles/371707a0">Cully et al., Nature 371 (1994)</Src> — the GluCl channel cloned from <em>C. elegans</em>; <Src href="https://www.cell.com/cell/abstract/0092-8674(94)90212-7">Schinkel et al., Cell 77 (1994)</Src> — mdr1a-knockout mice 100-fold more sensitive; <Src href="https://archive.cdc.gov/emergency_cdc_gov/han/2021/han00449.asp">CDC HAN-00449</Src> and <Src href="https://www.nejm.org/doi/full/10.1056/NEJMc2114907">Temple et al., NEJM 2021</Src> — overdose symptoms.</>}
        >
          <Figure title="One drug, two nervous systems — toggle the dose" note="Left: the parasite target. Right: the human blood–brain barrier. At a labelled dose P-glycoprotein ejects the drug back into the blood; flood the pumps and it reaches the brain’s GABA receptors. Schematic — molecule counts are illustrative, not measured.">
            <BarrierDiagram />
          </Figure>
          <Explain>In 1994 the avermectin target was pinned down: a glutamate-gated chloride channel cloned from the nematode <em>C. elegans</em>, a receptor class found in worms, insects and mites but not in the mammalian brain. Ivermectin locks the channel open, chloride pours into the nerve cell, the cell can no longer fire, and the parasite is paralysed. Avermectins also weakly touch vertebrate GABA receptors — which is why it matters that the drug is kept out of your brain.</Explain>
          <Explain>The same year, mice engineered without the mdr1a P-glycoprotein gene were found to be 100-fold more sensitive to ivermectin, with roughly 100-fold more drug accumulating in the brain, and they died of neurotoxicity. That pump is the safety margin. The Oregon patients who overwhelmed it with veterinary paste presented with confusion, ataxia, seizures and low blood pressure — the exact picture the knockout mice predict.</Explain>
        </Proof>

        <Proof n={5} title="The evidence that launched the fad was fabricated"
          lede={<>The single biggest “ivermectin saves lives” study — an Egyptian preprint of 400 patients — had <b>duplicated patients, deaths dated before the trial began, and plagiarised text</b>. It was withdrawn in July 2021, and the meta-analyses built on it collapsed with it.</>}
          why="The prophylaxis movement ran on pooled numbers, and one paper supplied the biggest chunk of the supposed survival benefit. Strip it and the bias-prone studies out and the mortality effect goes from “halved” to zero. That is the difference between a wonder cure and nothing."
          sources={<><Src href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8774052/">Hill, Mirchandani & Pilkington, “Ivermectin for COVID-19: Addressing Potential Bias and Medical Fraud”, Open Forum Infectious Diseases 2022</Src> — the withdrawal and the stepwise re-analysis; <Src href="https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD015017.pub3/full">Popp et al., Cochrane Review CD015017.pub3 (2022)</Src>.</>}
        >
          <Figure title="Pooled mortality risk ratio as the bad studies come out" note="Re-analysis of a widely cited meta-analysis. Each row removes another layer: first the withdrawn Elgazzar preprint, then the studies at high risk of bias, then every study with any bias concern. The estimate walks from 0.49 to 0.96 and the interval swallows 1.">
            <ForestPlot rows={elgazzar} xMin={0.25} xMax={2} favours={['fewer deaths on ivermectin', 'more deaths on ivermectin']} />
          </Figure>
          <Explain>Research Square withdrew the Elgazzar preprint on 15 July 2021 after reviewers found data for around 79 participants duplicated, some deaths recorded before the trial had started, and plagiarism. With it in, the pooled mortality risk ratio was 0.49 (0.28–0.86); with it out, 0.62 (0.39–0.99); with the high-risk-of-bias studies out, 0.90 (0.57–1.42); with every study carrying bias concerns out, 0.96 (0.56–1.66).</Explain>
          <Explain>Cochrane reached the same place by a different road. Its 2022 update dropped 7 of the 14 trials from its earlier version for lack of prospective registration or randomisation problems, kept 11 trials with 3,409 participants, and found no evidence supporting ivermectin for treating COVID-19 or preventing infection. As of December 2021 it could find no completed prophylaxis trial at all.</Explain>
        </Proof>

        <Proof n={6} title="Mass dosing is real — and it’s aimed, not universal"
          lede={<>Whole villages do take ivermectin once or twice a year. They live where blackflies breed or where filarial mosquitoes bite, and <b>the programme stops when the parasite is gone</b>. That is the honest version of “everyone takes it”, and it is the opposite of a global, indefinite prescription.</>}
          why="The claim borrows legitimacy from a genuine public-health triumph. But mass drug administration is defined by endemic maps, 80% coverage targets and a finish line; five countries have already crossed it and stopped dosing. Nobody runs MDA against air."
          sources={<><Src href="https://www.who.int/news-room/fact-sheets/detail/onchocerciasis">WHO: Onchocerciasis</Src> — 252.3 million needing treatment in 2024, five countries verified free; <Src href="https://www.who.int/news-room/fact-sheets/detail/lymphatic-filariasis">WHO: Lymphatic filariasis</Src> — 9.7 billion doses, 21 countries eliminated; <Src href="https://www.merck.com/news/merck-commemorates-5-billion-mectizan-treatments-donated-over-38-years/">Merck, 17 Nov 2025</Src> — 5 billion Mectizan treatments, LF endemic in 72 countries → 39 still dosing.</>}
        >
          <Figure title="Countries: where ivermectin MDA runs, and where it has finished" note="Counts from WHO fact sheets and the Mectizan Donation Program’s 2025 release. “Endemic” means mapped river-blindness or lymphatic-filariasis transmission; everywhere else there is no mass dosing at all.">
            <HBar rowH={36} labelW={230} max={80} data={mda} />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><div className="big"><CountUp to={252.3} decimals={1} suffix=" m" /></div><h4>people needing river-blindness treatment, 2024</h4><p>WHO’s rule: ivermectin at least once a year, for 10–15 years, at 80% coverage or better, in mapped endemic areas — then verification, then stop.</p></div>
            <div className="mini"><div className="big"><CountUp to={9.7} decimals={1} suffix=" bn" /></div><h4>LF doses delivered since 2000, 71 countries</h4><p>Annual rounds interrupt transmission after 4–6 effective cycles. Twenty-one countries have eliminated lymphatic filariasis and no longer dose.</p></div>
            <div className="mini"><div className="big">72 → 39</div><h4>LF-endemic countries since 2000</h4><p>The Mectizan Donation Program has supplied more than 5 billion treatments to 62 countries; river blindness or LF has been eliminated in 9 of them.</p></div>
          </div>
        </Proof>

        <Proof n={7} title="No guideline on Earth recommends it for everyone"
          lede={<>WHO, the Infectious Diseases Society of America and the FDA all say the same thing: outside parasite programmes and clinical trials, <b>don’t</b>. Not for treatment, not for prevention, and never the animal paste.</>}
          why="A drug on the WHO essential-medicines list for worms can still be the wrong drug for everything else. The bodies that decide what a medicine is for have looked at the COVID and “prophylaxis” data and written “against” in every column where “everyone” would need a “yes”."
          sources={<><Src href="https://www.who.int/news-room/feature-stories/detail/who-advises-that-ivermectin-only-be-used-to-treat-covid-19-within-clinical-trials">WHO, 31 Mar 2021</Src> — trials only; <Src href="https://www.idsociety.org/practice-guideline/covid-19-guideline-treatment-and-management/">IDSA COVID-19 treatment guideline</Src>; <Src href="https://www.nejm.org/doi/full/10.1056/NEJMc2114907">Temple et al., NEJM 2021</Src> — FDA-approved human indications; <Src href="https://archive.cdc.gov/emergency_cdc_gov/han/2021/han00449.asp">CDC HAN-00449</Src>.</>}
        >
          <Figure title="Who recommends what" note="WHO reviewed 16 randomised trials (2,407 participants) in March 2021, rated the evidence very low certainty, and confined use to clinical trials. IDSA recommends against outside a trial and has no prophylaxis indication. The FDA’s approved human uses are tablets for strongyloidiasis and onchocerciasis and topical products for lice and rosacea.">
            <GuidelineGrid />
          </Figure>
          <Explain>Note the empty column. No body has a “prophylaxis for the general public” recommendation because no body has ever been shown data to support one — Cochrane could not find a completed prophylaxis trial to assess. The FDA went further in August 2021 and warned that animal formulations are highly concentrated and that overdose can cause seizures, coma and death.</Explain>
        </Proof>

        <Proof n={8} title="Dosing everyone would blunt the drug where it actually saves sight"
          lede={<>Parasites evolve. In Ghana, after 6–18 annual rounds, worms in <b>4 of 10 communities</b> bounced back to over half their pre-treatment load within six months. A Nobel-winning drug with few replacements is not something to spray across the planet for no target.</>}
          why="The claim isn’t merely useless; it spends a finite resource. The Nobel committee credited ivermectin with improving the health of millions in the poorest regions of the world — precisely the people who lose if resistance spreads from pointless mass use elsewhere."
          sources={<><Src href="https://www.thelancet.com/journals/lancet/article/PIIS0140-6736(07)60942-8/fulltext">Osei-Atweneboana et al., Lancet 369 (2007)</Src> — suboptimal response in Ghana; <Src href="https://www.nobelprize.org/prizes/medicine/2015/press-release/">Nobel Prize in Physiology or Medicine 2015</Src>; <Src href="https://list.essentialmeds.org/medicines/58">WHO eEML — ivermectin</Src>, listed in three sections.</>}
        >
          <Figure title="Microfilariae coming back after a round of ivermectin, Ghana" note="2,501 people in 20 communities — 19 with 6–18 prior annual rounds plus one never treated. Every community cleared at day 30. In four of the ten analysed, skin microfilariae were back to 7.1–21.1% of the pre-treatment count by day 90 and 53.9% by day 180. Whether this is genetic resistance is still debated; the suboptimal response itself is not.">
            <Repopulation />
          </Figure>
          <Explain>The authors concluded that resistant adult-worm populations were emerging. Even on the cautious reading — suboptimal response rather than proven genetic resistance — the lesson is the same: this drug’s usefulness against river blindness depends on not squandering it. The 2015 Nobel Prize went to William C. Campbell and Satoshi Ōmura for “a novel therapy against infections caused by roundworm parasites”; the citation is about worms, and so is the drug.</Explain>
        </Proof>
      </div>

      <Verdict title="Verdict: a superb drug for the right worm — and no worm lives in the air."
        links={<>
          <a className="btn primary" href="#p1">Back to the route matrix ↑</a>
          <Link className="btn" to="/">← All claims</Link>
        </>}
      >
        <p>The claim fails at the first step and keeps failing. Ivermectin kills worms, mites and lice, every one of which needs a bite, a bare foot, a touch or a dirty hand to reach you. Taken “just in case” against the one airborne thing it was actually tested on — a respiratory virus — it did nothing measurable in four large trials; taken in the quantities the 2021 fad encouraged, it filled poison-centre lines and intensive-care beds. The survival signal that started the fad came from a withdrawn study.</p>
        <p>What the data does not say: that ivermectin is a bad drug. It is on the WHO essential-medicines list, won a Nobel Prize, has been donated 5 billion times, and mass dosing in mapped endemic areas has freed five countries of river blindness. At labelled doses it was well tolerated in TOGETHER, ACTIV-6 and PRINCIPLE; the serious harms came overwhelmingly from veterinary formulations and repeated self-dosing. PRINCIPLE did detect a roughly two-day faster self-reported recovery in an open-label design — below its own threshold for clinical meaning, and with no effect on hospitalisation. And whether the Ghanaian “suboptimal response” is true genetic resistance remains debated. None of those caveats puts a parasite in the air.</p>
      </Verdict>

      <NextClaims exclude="ivm" />
    </div>
  )
}
