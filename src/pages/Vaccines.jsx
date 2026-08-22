import React from 'react'
import { Link } from 'react-router-dom'
import { TopBar, Hero, Toc, Proof, Figure, Explain, Src, Verdict, NextClaims, CountUp } from '../components/ui'
import { HBar, Gauge, Donut } from '../components/charts'
import { PolioCollapse, AutismForest, MeaslesUS, CoverageGap, RiskLadder, BeforeAfter, Antibodies } from '../components/vaxGraphics'

const averted = [
  { label: 'Infants under 1', value: 101, color: '#60a5fa' },
  { label: 'Children 1–4', value: 45, color: '#2dd4bf' },
  { label: 'Age 5 and over', value: 8, color: '#a78bfa' },
]

const globalMeasles = [
  { label: '2000', value: 800062, sub: 'MMWR 2024 series', color: '#fb7185' },
  { label: '2023', value: 107482, sub: 'MMWR 2024 series', color: '#60a5fa' },
  { label: '2024', value: 95000, sub: 'WHO re-estimate', color: '#34d399' },
]

export default function Vaccines() {
  const toc = ['Smallpox & polio', '154 million lives', 'The autism fraud', 'Measles, twice', 'Measles worldwide', 'The 95% line', 'Disease vs vaccine', '“Sanitation did it”']
  return (
    <div className="page vax">
      <TopBar title="Claim 07 · Medicine · “We shouldn’t vaccinate.”" />
      <Hero
        kicker="Claim 07 · Medicine"
        bg={<div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 170, transform: 'translateY(-50%)', opacity: 0.2 }}><Antibodies /></div>}
        claim={<>“<span className="strike">We shouldn’t vaccinate</span> — the diseases are mild and the shots are the real risk.”</>}
        verdict={<>Vaccines erased smallpox, cornered polio to two countries and saved an estimated <b>154 million lives in 50 years</b>. The one study that linked MMR to autism was fraud, and the cohorts of 1.2 million children that followed found nothing. Every country that lets coverage slip gets its measles back.</>}
        stats={[
          { n: <CountUp to={154} suffix=" million" />, l: 'lives saved by vaccination, 1974–2024 (Lancet)' },
          { n: '0', l: 'natural smallpox cases since 1977; eradicated 1980' },
          { n: '350,000 → 52', l: 'wild polio cases per year, 1988 vs 2025' },
          { n: 'HR 0.93', l: 'autism risk, MMR vs no MMR, 657,461 children — no increase' },
        ]}
      />
      <Toc items={toc} />

      <div className="proofs">
        <Proof n={1} title="Two diseases, two verdicts: smallpox gone, polio down 99.98%"
          lede={<>Smallpox killed an estimated <b>300 million people in the 20th century</b> alone. A vaccine ended it: the last natural case was in Somalia in 1977, and in 1980 WHO declared it eradicated — the only human infectious disease to get there. Polio is the same story mid-flight: from roughly <b>350,000 paralysed children a year in 1988</b> to 52 wild-virus cases in 2025.</>}
          why="Eradication is the cleanest possible test of a vaccine: the pathogen is gone, so no rival explanation survives. Polio shows the same curve still falling — the virus now exists only where vaccination teams cannot reach, in parts of Afghanistan and Pakistan."
          sources={<><Src href="https://www.who.int/health-topics/smallpox">WHO – Smallpox</Src> — last natural case 1977, eradicated 1980; <Src href="https://www.cdc.gov/museum/pdf/cdcm-pha-stem-lesson-smallpox-eradication-lesson.pdf">CDC Museum – Smallpox Eradication</Src> — ~300 million 20th-century deaths; <Src href="https://www.who.int/news-room/fact-sheets/detail/poliomyelitis">WHO Poliomyelitis fact sheet (2025)</Src> — 350,000 cases in 1988, &gt;99% decline, 2 endemic countries; <Src href="https://www.who.int/news/item/11-11-2025-statement-of-the-forty-third-meeting-of-the-polio-ihr-emergency-committee">WHO Polio IHR Emergency Committee, Nov 2025</Src> — 99 WPV1 cases in 2024; <Src href="https://www.cidrap.umn.edu/polio/afghanistan-pakistan-report-more-wild-poliovirus-cases">CIDRAP, 2024</Src> — 12 WPV1 cases in 2023 (6 each in Afghanistan and Pakistan); <Src href="https://www.aopnews.com/health/who-afghanistan-reports-15-polio-cases-in-2026/">WHO counts reported by Afghan Online Press, Aug 2026</Src> — 52 in 2025 (21 Afghanistan, 31 Pakistan; WHO's March 2026 IHR statement had 40 before late confirmations), 18 to 2 Aug 2026 (15 Afghanistan, 3 Pakistan).</>}
        >
          <Figure title="Wild poliovirus cases per year since the eradication programme began — and the disease that already finished the curve"
            note="Log scale: each grid line is ten times the one below. WHO estimates more than 20 million people walk today who would otherwise have been paralysed. Counts differ slightly by cut-off date and source — CDC/GPEI tallies gave 94 for 2024 against WHO’s later 99 — and the 2025–26 figures come from WHO-sourced reporting.">
            <PolioCollapse />
          </Figure>
          <Explain>There is no “hygiene” explanation for smallpox. It was a virus with no animal reservoir, spread face to face, and it was hunted to extinction by ring-vaccination teams who vaccinated everyone around each new case until there were no new cases. The disease did not fade; it was cornered and killed.</Explain>
          <Explain>Polio is the same method, still running. In 1988 the virus was endemic in more than 125 countries. It is now endemic in two, and the cases that remain cluster exactly where vaccinators are blocked — which is the opposite of what you would see if the vaccine were incidental.</Explain>
        </Proof>

        <Proof n={2} title="154 million lives in 50 years"
          lede={<>WHO’s 50th-anniversary model of the Expanded Programme on Immunization puts the count at <b>154 million deaths averted since 1974</b> — 146 million of them children under five, 101 million of those infants under one. Vaccination explains <b>40% of the entire fall in global infant mortality</b> over the period.</>}
          why="This is the largest health-intervention effect ever measured, and it is a modelled estimate from 14 pathogens with published methods — not a slogan. It also prices the benefit in time: 66 years of full health gained per life saved, 10.2 billion years in total."
          sources={<><Src href="https://doi.org/10.1016/S0140-6736(24)00850-X">Shattock et al., Lancet 2024</Src> — 154 million deaths averted, 146 million under-5s, 101 million infants; 40% of the infant-mortality decline (52% in the African region); 66 healthy years per death averted; a child under 10 in 2024 is 40% more likely to reach their next birthday; <Src href="https://www.who.int/news/item/24-04-2024-global-immunization-efforts-have-saved-at-least-154-million-lives-over-the-past-50-years">WHO news release, 24 Apr 2024</Src> — measles vaccination accounts for 93.7 million (60.8%) of the total.</>}
        >
          <Figure title="Deaths averted by vaccination, 1974–2024, by age (millions)" note="Shattock et al. 2024, modelled across 14 pathogens. The three bars sum to 154 million.">
            <HBar data={averted} max={110} labelW={180} unit="M" />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><Gauge pct={40} label="of the global infant-mortality decline" color="#60a5fa" size={170} /><p style={{ textAlign: 'center', marginTop: 8 }}>Share of the fall in infant deaths since 1974 attributable to vaccination.</p></div>
            <div className="mini"><Gauge pct={52} label="in the WHO African region" color="#34d399" size={170} /><p style={{ textAlign: 'center', marginTop: 8 }}>The same measure where the burden was heaviest.</p></div>
            <div className="mini"><Donut data={[{ label: 'Measles vaccine', value: 93.7, color: '#60a5fa' }, { label: 'All other vaccines', value: 60.3, color: 'rgba(255,255,255,0.12)' }]} size={170} centerLabel="60.8%" centerSub="measles alone" /><div className="legend" style={{ justifyContent: 'center', marginTop: 8 }}><span><i style={{ background: '#60a5fa' }} />Measles: 93.7M</span><span><i style={{ background: 'rgba(255,255,255,0.25)' }} />Other: 60.3M</span></div></div>
          </div>
          <Explain>Put the number at human scale: in 2024, a child under ten is 40% more likely to survive to their next birthday than in a world where the vaccination programme never existed. For every death averted, the model counts 66 years of full health regained — 10.2 billion years in total.</Explain>
        </Proof>

        <Proof n={3} title="The autism link was fraud, and 1.2 million children proved it false"
          lede={<>The 1998 Lancet paper had <b>12 children</b>, no control group, altered histories and a lead author paid by litigators. It was retracted in 2010 and Andrew Wakefield was struck off the UK medical register. The Danish registries then followed <b>657,461 children</b> and found a hazard ratio of 0.93 — vaccinated children were, if anything, slightly <em>less</em> likely to be diagnosed.</>}
          why="This is the root of modern refusal, and it fails at both ends: the source was dishonest and the replication is overwhelming. Confidence intervals drawn on more than a million children leave no room for a hidden effect."
          sources={<><Src href="https://doi.org/10.1016/S0140-6736(10)60175-4">Lancet retraction, 2 Feb 2010</Src>; <Src href="https://doi.org/10.1136/bmj.c5347">Deer, BMJ 2011 — “How the case against the MMR vaccine was fixed”</Src> — altered histories; GMC found Wakefield acted “dishonestly and irresponsibly”, struck off May 2010; <Src href="https://doi.org/10.1056/NEJMoa021134">Madsen et al., NEJM 2002</Src> — 537,303 children, RR 0.92 (0.68–1.24); <Src href="https://doi.org/10.1016/j.vaccine.2014.04.085">Taylor et al., Vaccine 2014</Src> — meta-analysis, 1,256,407 children in cohorts, OR 0.84 (0.70–1.01); <Src href="https://doi.org/10.7326/M18-2101">Hviid et al., Annals of Internal Medicine 2019</Src> — 657,461 children, HR 0.93 (0.85–1.02).</>}
        >
          <Figure title="Every large study of vaccines and autism, on one axis — against the paper that started it"
            note="Relative risk (RR), odds ratio (OR) and hazard ratio (HR) all read the same way: 1.0 means no difference. Taylor 2014 also tested thimerosal (OR 1.00, 0.77–1.31). Hviid 2019 checked susceptible subgroups and time windows after vaccination and found no increase in any of them.">
            <AutismForest />
          </Figure>
          <Explain>Look at the widths. The original paper has no bar at all because it measured nothing: twelve children referred through lawyers, with no comparison group, is a list of anecdotes. The Danish studies used the national registry — every child born in the country — so there is no selection to argue about. Hviid’s cohort alone logged 5,025,754 person-years and 6,517 autism diagnoses.</Explain>
          <Explain>If MMR raised autism risk by even 10%, the 2019 interval (0.85–1.02) would have caught it. It did not. Taylor’s pooled estimate for any vaccination, 0.99 (0.92–1.06), is as close to exactly nothing as epidemiology gets.</Explain>
        </Proof>

        <Proof n={4} title="Measles: 3–4 million US cases a year, then elimination, then it came back when coverage fell"
          lede={<>Before 1963 the United States saw an estimated <b>3–4 million measles infections a year</b>, with some 48,000 hospitalisations, 1,000 cases of encephalitis and 400–500 deaths. After licensure reported cases fell by more than 95%, and elimination was declared in 2000. Then kindergarten coverage slid below 93%, and <b>2025 logged 2,289 cases and three deaths</b>; 2026 has already passed 2,777.</>}
          why="A natural experiment run twice in one country: the disease vanished with the vaccine and returned the moment coverage dropped. The deaths in 2025 were the first US measles deaths since 2015, and all three were in unvaccinated people."
          sources={<><Src href="https://www.cdc.gov/measles/about/questions.html">CDC – Questions about measles</Src> — 3–4 million infections, 400–500 deaths, 48,000 hospitalised, 1,000 encephalitis per year pre-vaccine; <Src href="https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-13-measles.html">CDC Pink Book ch. 13</Src> — 549,000 reported cases and 495 deaths a year in the decade before 1963, &gt;95% fall after; <Src href="https://doi.org/10.15585/mmwr.mm6840e2">Patel et al., MMWR 2019</Src> — 1,249 cases to 1 Oct 2019, 89% unvaccinated or unknown status; <Src href="https://www.cidrap.umn.edu/measles/cdc-adds-211-new-cases-accelerating-us-measles-outbreak">CIDRAP reporting CDC data, Aug 2026</Src> — 2,289 cases and 3 deaths in 2025; 2,777 cases, 36 outbreaks, 94% unvaccinated or unknown, 7% hospitalised in 2026 to mid-August.</>}
        >
          <Figure title="US reported measles cases per year, 1960–2026 (log scale)" note="The 2026 count is a moving weekly total; the 2025 figure settled at 2,289 after earlier CDC snapshots of 2,144. In 2019, 89% of cases were in people unvaccinated or of unknown status; in 2026, 94%.">
            <MeaslesUS />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><div className="big"><CountUp to={48000} /></div><h4>hospitalisations a year, pre-vaccine</h4><p>Among reported US cases before 1963, alongside about 1,000 cases of encephalitis and 400–500 deaths every year.</p></div>
            <div className="mini"><div className="big">2000</div><h4>Elimination declared</h4><p>No continuous transmission for more than a year. Reported cases in 2000: 86. In 2010: 63.</p></div>
            <div className="mini"><div className="big">3</div><h4>deaths in 2025 — first since 2015</h4><p>Two unvaccinated children in Texas and one unvaccinated adult in New Mexico; 11% of 2025 cases were hospitalised.</p></div>
          </div>
          <Explain>The shape of the curve is the argument. Reported cases did not drift down over decades as plumbing improved; they collapsed by more than 95% on the vaccine’s timetable, reached zero sustained transmission in 2000, and rose again only once the share of unvaccinated children crossed a threshold. The people catching it now are overwhelmingly the ones who skipped the shot.</Explain>
        </Proof>

        <Proof n={5} title="Globally, measles vaccination has averted 60 million deaths since 2000 — and deaths rise the moment coverage stalls"
          lede={<>Estimated global measles deaths fell <b>87%, from 800,062 in 2000 to 107,482 in 2023</b>, with 60.3 million deaths averted by vaccination over the period. Then cases rose 20% in a single year when first-dose coverage stuck at 83%, and the number of countries with large outbreaks went from 36 to 57.</>}
          why="This is a worldwide dose–response: where coverage climbs, deaths collapse; where it stalls, outbreaks multiply. The counterfactual is not hypothetical — it is 22.2 million children who missed their first dose in 2023."
          sources={<><Src href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11576049/">Minta et al., “Progress Toward Measles Elimination — Worldwide, 2000–2023”, MMWR 2024</Src> — deaths 800,062 → 107,482 (−87%); 60.3 million deaths averted; cases 36.9 million → 10.3 million (−72%) but +20% on 2022; MCV1 83%, MCV2 74%; 22.2 million children missed dose 1; large outbreaks in 36 countries (2022) → 57 (2023); <Src href="https://www.who.int/news-room/fact-sheets/detail/measles">WHO Measles fact sheet</Src> — 2024 re-estimate: 95,000 deaths, ~59 million prevented 2000–2024; latest coverage (2025) MCV1 ~84%, MCV2 77%.</>}
        >
          <Figure title="Estimated global measles deaths per year" note="The 2000 and 2023 values are the MMWR 2024 series; the 2024 value is WHO’s latest re-run of the model, which also revises 2000 to 780,000. Both series are modelled estimates, not counted deaths, and they move when the model is updated.">
            <HBar data={globalMeasles} labelW={120} format={(v) => v.toLocaleString('en-GB')} rowH={36} />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><div className="big"><CountUp to={60.3} decimals={1} suffix=" million" /></div><h4>deaths averted by measles vaccination, 2000–2023</h4><p>Against 10.3 million estimated cases in 2023 alone, the virus is still circulating wherever coverage is short.</p></div>
            <div className="mini"><div className="big">83% → +20%</div><h4>coverage stalls, cases rise</h4><p>First-dose coverage was 83% in 2023 and second-dose 74%. Cases rose 20% from 2022 to 2023; countries with large outbreaks rose from 36 to 57.</p></div>
            <div className="mini"><div className="big"><CountUp to={22.2} decimals={1} suffix=" million" /></div><h4>children missed their first dose in 2023</h4><p>That is the pool the next outbreaks draw from.</p></div>
          </div>
          <Explain>The same relationship holds in every region: the deaths that remain are concentrated where the vaccine is not. WHO’s 2024 numbers tell an identical story with slightly different totals — 95,000 deaths, about 59 million prevented — because the model was re-run, which is what honest estimates do.</Explain>
        </Proof>

        <Proof n={6} title="Measles needs ~95% coverage; US kindergartens are at 92.4% and exemptions have doubled"
          lede={<>Measles has a basic reproduction number commonly cited at <b>12–18</b>: each case infects a dozen or more people in a susceptible crowd. Stopping it needs roughly 95% of a population immune. US kindergarten MMR coverage fell from about <b>95% in 2019–20 to 92.4% in 2025–26</b>, while exemptions from one or more vaccines rose from 2.6% to 4.2% (non-medical exemptions alone reached 4.0%) — the largest one-year jump in 15 years.</>}
          why="Herd immunity is arithmetic, not opinion: below the threshold, one imported case becomes an outbreak. The coverage decline and the 2025–26 case surge are the same story told in two datasets."
          sources={<><Src href="https://doi.org/10.1016/S1473-3099(17)30307-9">Guerra et al., Lancet Infectious Diseases 2017</Src> — R0 12–18 commonly cited; 58 estimates across 18 studies show it varies more widely; <Src href="https://doi.org/10.15585/mmwr.mm7341a3">Seither et al., MMWR 2024</Src> — kindergarten MMR 92.7% in 2023–24, ~95% in 2019–20, 93% in 2022–23; exemptions 2.6% → 3.0% → 3.3%; 14 jurisdictions above 5%; <Src href="https://www.healio.com/news/pediatrics/20260818/cdc-kindergarten-vaccine-exemptions-exceed-4-nationwide">Healio on CDC SchoolVaxView, 18 Aug 2026</Src> — 92.5% (2024–25) and 92.4% (2025–26); non-medical exemptions 3.4% and 4.0% (all exemptions 3.6% and 4.2%); 24 states above 5% exempt; 12 states with MMR below 89%; only 10 states above 95% (19 in 2019–20).</>}
        >
          <Figure title="US kindergarten MMR coverage vs the herd-immunity line, with exemptions" note="The 1 − 1/R0 rule gives a threshold of 92–94% for R0 12–18; the usual 95% target allows for the vaccine being about 97% effective after two doses. Medical exemptions are flat at 0.2% — the entire rise is non-medical.">
            <CoverageGap />
          </Figure>
          <Explain>National averages understate the problem because outbreaks are local. In 2025–26, 24 states had more than 5% of kindergarteners exempt and 12 states had MMR coverage below 89%. Only 10 states were still above 95%, down from 19 in 2019–20. Measles does not care about the national mean; it finds the classroom where a third of the children are unprotected.</Explain>
        </Proof>

        <Proof n={7} title="The disease is a thousand times more dangerous than the vaccine"
          lede={<>Measles kills nearly <b>3 in 1,000</b> of the people it infects, causes encephalitis in about 1 in 1,000 and pneumonia in up to 1 in 20. It also wipes out <b>11–73% of a child’s existing antibody memory</b>. The MMR vaccine causes a febrile seizure in roughly 1 in 3,000 doses and anaphylaxis in about 3.5–10 per million; its possible encephalitis risk is under 1 per million doses.</>}
          why="“Rare side effects” is true of the vaccine and catastrophically true of the infection. Put on one log scale the comparison ends the argument: vaccine encephalitis is under 1 per million doses, about 1,000 times below the infection’s rate."
          sources={<><Src href="https://www.idsociety.org/ID-topics/infectious-disease/measles/know-the-facts">IDSA – Measles: know the facts (citing CDC)</Src> — 1 in 20 pneumonia, ~1 in 1,000 encephalitis, nearly 3 in 1,000 die; two doses ~97% effective; <Src href="https://cdn.who.int/media/docs/default-source/pvg/global-vaccine-safety/mmr-vaccine-rates-information-sheet.pdf">WHO MMR adverse-reaction rates information sheet</Src> — encephalomyelitis ~1 per 1,000 infected (half with permanent damage) vs &lt;1 per million doses; febrile seizure ~1 in 3,000; thrombocytopenia 1 in 30,000–40,000; anaphylaxis 3.5–10 per million; <Src href="https://stacks.cdc.gov/view/cdc/77647/cdc_77647_DS1.pdf">McNeil et al., JACI 2016 (Vaccine Safety Datalink)</Src> — 33 anaphylaxis cases in 25,173,965 doses of all vaccines = 1.31 per million; <Src href="https://doi.org/10.1126/science.aay6485">Mina et al., Science 2019</Src> — measles erased 11–73% of pre-existing antibodies in 77 unvaccinated children; not seen after MMR.</>}
        >
          <Figure title="Risk per million: catching measles vs receiving the MMR vaccine" note="Log scale — every grid line is 10×. Infection rates are per million infected; vaccine rates per million doses. The anaphylaxis bar uses WHO’s upper figure of 10 per million; the VSD count across all vaccines is 1.31 per million. MMR’s encephalitis figure is a ceiling (“under 1 per million”), drawn here at 1.">
            <RiskLadder />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><div className="big">11–73%</div><h4>of antibody memory erased by measles</h4><p>Mina et al. measured the antibody repertoire of 77 unvaccinated children before and after infection: measles deleted protection against other diseases they had already earned. MMR-vaccinated infants showed no such loss.</p></div>
            <div className="mini"><div className="big">1 in 2</div><h4>measles encephalitis survivors left with permanent CNS damage</h4><p>WHO: post-infectious encephalomyelitis in about 1 per 1,000 infected, half with lasting impairment. Vaccination has also nearly eliminated SSPE, the fatal late complication.</p></div>
          </div>
          <Explain>The side effects are real, and they are listed in full on the WHO sheet — which is the point. A febrile seizure in 1 of 3,000 doses is unpleasant and almost always harmless. Pneumonia in 1 of 20 infections, encephalitis in 1 of 1,000 and death in nearly 3 of 1,000 is what the vaccine is weighed against. The comparison is not close; it is three orders of magnitude.</Explain>
        </Proof>

        <Proof n={8} title="“Sanitation did it” fails on Hib, HPV and measles itself"
          lede={<>Hib meningitis is not a sewage disease, and it fell <b>99%</b> within a few years of the 1987 conjugate vaccine — from about 20,000 invasive cases a year in US under-fives to 17 confirmed cases nationally in 2022. Sweden’s HPV vaccine cut invasive cervical cancer by <b>88%</b> in women vaccinated before 17 — a cancer, in a country that has had clean water for a century.</>}
          why="If hygiene explained the declines, diseases untouched by hygiene would not drop, and the drops would not coincide with licensure dates. Hib, HPV and measles each fell on the vaccine’s timetable, not the plumber’s."
          sources={<><Src href="https://www.immunize.org/ask-experts/topic/hib/">Immunize.org – Ask the Experts: Hib</Src> — ~20,000 invasive cases/yr in under-5s pre-vaccine, two-thirds meningitis, 3–6% fatal; 99% fall 1989–2000; 17 confirmed cases in 2022; <Src href="https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-8-haemophilus-influenzae.html">CDC Pink Book ch. 8</Src> — 99% decline to &lt;1 per 100,000; 2015–2022 average 0.14 per 100,000; <Src href="https://doi.org/10.1056/NEJMoa1917338">Lei et al., NEJM 2020</Src> — 1,672,983 Swedish girls and women, cervical cancer in 19 vaccinated vs 538 unvaccinated (47 vs 94 per 100,000), IRR 0.12 (0.00–0.34) if vaccinated before 17, 0.47 (0.27–0.75) at 17–30; <Src href="https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-13-measles.html">CDC Pink Book ch. 13</Src> — measles reported cases fell &gt;95% after 1963.</>}
        >
          <Figure title="Before and after the vaccine: three diseases sanitation cannot touch" note="Hib and measles bars are annual case counts; the Swedish panel shows cumulative cervical-cancer incidence per 100,000 in vaccinated vs unvaccinated women aged 10–30, followed 2006–2017. The ‘after’ bars are drawn to scale — which is why two of them are barely visible.">
            <BeforeAfter />
          </Figure>
          <Explain>Hib is the clean test. It is carried in the throat, spread by droplets, and was the leading cause of bacterial meningitis in small children through the 1980s — a decade in which American plumbing did not change. The conjugate vaccine arrived in 1987 and incidence fell 99% by 2000. Nothing else happened to Hib.</Explain>
          <Explain>HPV is the other direction: the vaccine prevents a cancer, diagnosed decades after exposure, in one of the most sanitary countries on Earth. Among 1.67 million Swedish girls and women, those vaccinated before 17 had 88% less invasive cervical cancer. No sewer explains that.</Explain>
        </Proof>
      </div>

      <Verdict title="Verdict: vaccinate. The eradications, the cohorts and the outbreaks all say the same thing."
        links={<>
          <a className="btn primary" href="#p1">Back to smallpox & polio ↑</a>
          <Link className="btn" to="/">← All claims</Link>
        </>}
      >
        <p>The claim fails on the cleanest evidence medicine has: a disease that is extinct, another that is cornered in two countries, 154 million people alive who would not be, and a fraud at the root of the autism scare that 1.2 million children’s records could not reproduce. The measles story runs the experiment in reverse — coverage drops, cases return, and the people who die are unvaccinated.</p>
        <p>What the data does not say: that vaccines are risk-free or perfect. MMR causes a febrile seizure in about 1 in 3,000 doses, thrombocytopenia in 1 in 30,000–40,000 and anaphylaxis in roughly 1–10 per million; two doses are about 97% effective, not 100%, and polio and pertussis immunity wane. Surveillance has pulled products — RotaShield in 1999 after 15 intussusception reports and an estimated excess of about 1 case per 10,000 infants, and the Janssen COVID-19 vaccine was paused for ten days in April 2021 after 6 (later 15) clotting cases in about 8 million doses — which is evidence the monitoring works, not that it is absent. The 154 million figure and the global measles death counts are model-based estimates that get revised; wild-polio and US measles counts shift with cut-off dates; and several CDC pages were confirmed through mirrors rather than read directly. None of those caveats moves a single conclusion above.</p>
      </Verdict>

      <NextClaims exclude="vax" />
    </div>
  )
}
