import React from 'react'
import { Link } from 'react-router-dom'
import { TopBar, Hero, Toc, Proof, Figure, Explain, Src, Verdict, NextClaims, CountUp } from '../components/ui'
import { HBar } from '../components/charts'
import { NambourForest, UVMechanism, UVSignature, PlasmaLog, BenzeneBatches, VitaminDLadder, SunSmartGeneration } from '../components/sunGraphics'

const incidence = [
  { label: 'Australia', value: 37.0, sub: '16,819 cases, 2022', color: '#fb923c' },
  { label: 'New Zealand', value: 29.8, sub: '2,739 cases, 2022', color: '#fbbf24' },
]

export default function Sunscreen() {
  const toc = ['The only randomised trial', 'A Group 1 carcinogen', 'The sun’s fingerprint', 'The burden follows the sun', 'The “it gets into your blood” study', 'The benzene scare', 'Vitamin D', 'The SunSmart generation']
  return (
    <div className="page sun">
      <TopBar title="Claim 05 · Health · “Sunscreen causes cancer — the sun doesn’t.”" />
      <Hero
        kicker="Claim 05 · Health"
        claim={<>“<span className="strike">Sunscreen causes cancer</span> — the sun doesn’t.”</>}
        verdict={<>Backwards. Ultraviolet light is a <b>Group 1 carcinogen</b> that writes its own signature into skin-cancer DNA, and the only randomised trial ever to test daily sunscreen against cancer found it cut invasive melanoma by <b>73%</b>. No randomised trial has ever shown sunscreen users getting more cancer, and pooled analyses of the observational studies find no association.</>}
        stats={[
          { n: 'Group 1', l: 'IARC’s class for solar & UV radiation — the tobacco-smoke tier' },
          { n: <CountUp to={73} prefix="−" suffix="%" />, l: 'invasive melanoma in the daily-sunscreen arm of the Nambour RCT (HR 0.27)' },
          { n: <CountUp to={92} suffix="%" />, l: 'of C→T mutations in the first melanoma genome sat at UV-damage sites (53% expected by chance)' },
          { n: '0', l: 'randomised trials in which sunscreen users got more skin cancer — the only RCT found less' },
        ]}
      />
      <Toc items={toc} />

      <div className="proofs">
        <Proof n={1} title="The only randomised trial of daily sunscreen halved melanoma"
          lede={<>In Nambour, Queensland, <b>1,621 adults</b> were randomised in 1992 to daily sunscreen or to use it as they pleased. Fourteen years on, the daily group had half the melanomas and a quarter of the invasive ones.</>}
          why="This is the one experiment on Earth that directly tests the claim. If sunscreen caused cancer, the daily-use arm would have more of it; it had markedly less, and the deep, dangerous melanomas fell hardest. A randomised trial is the only design that can separate cause from confounding."
          sources={<><Src href="https://ascopubs.org/doi/10.1200/JCO.2010.28.7078">Green et al., J Clin Oncol 29 (2011)</Src> — 1,621 adults, 11 vs 22 melanomas (HR 0.50), 3 vs 11 invasive (HR 0.27, 95% CI 0.08–0.97); <Src href="https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:21135266&resultType=core&format=json">abstract via Europe PMC</Src>; <Src href="https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=TITLE:%22Daily%20sunscreen%20application%20and%20betacarotene%20supplementation%22&resultType=core&format=json">Green et al., Lancet 354 (1999)</Src> — SCC rate ratio 0.61 (0.46–0.81), BCC 1.03 (0.73–1.46).</>}
        >
          <Figure title="Nambour trial: every cancer outcome, daily vs discretionary sunscreen" note="Diamonds are the point estimate; bars are 95% confidence intervals. Anything left of the dashed line is less cancer in the daily-sunscreen group. The all-melanoma interval just touches 1.0 (P = .051); the invasive-melanoma result does not. Basal cell carcinoma was unchanged. n = 1,621, randomised 1992, followed to 2006.">
            <NambourForest />
          </Figure>
          <Explain>The design matters more than the headline. Residents were chosen at random from the electoral roll, then allocated at random to the two arms, so sun-lovers and shade-seekers were split evenly between them. Whatever else differed between the groups, the sunscreen was the experiment. The daily group had 11 melanomas to the control group’s 22, and 3 invasive melanomas to their 11.</Explain>
          <Explain>The original 4.5-year trial already showed the direction: the number of squamous cell carcinoma tumours fell by 39% (the rate of people with a first new SCC, RR 0.88, was not significantly different). The 2011 follow-up, a decade after the intervention stopped, showed the melanoma effect arriving late — which is what you expect from a cancer with a long lag between the ultraviolet dose and the tumour.</Explain>
        </Proof>

        <Proof n={2} title="UV light is a Group 1 carcinogen — and it signs its work"
          lede={<>IARC puts solar radiation, UVA, UVB, UVC and tanning beds in <b>Group 1: carcinogenic to humans</b>, no qualifiers. The reason is mechanistic, not statistical — UV photons fuse adjacent DNA bases into dimers that copy out as C→T errors.</>}
          why="A carcinogen that leaves a unique fingerprint in the tumour’s genome is the strongest possible causal evidence. Sunscreen leaves no such fingerprint; sunlight’s is in nearly every melanoma sequenced. The ‘sun is natural, therefore harmless’ premise fails on the first page of the IARC monograph."
          sources={<><Src href="https://www.ncbi.nlm.nih.gov/books/NBK304366/">IARC Monographs Vol. 100D, Solar and Ultraviolet Radiation</Src> — Group 1 classification; cyclobutane pyrimidine dimers and 6-4 photoproducts; C→T and CC→TT at dipyrimidine sites; TP53 alterations in UV-induced SCC; evidence for cutaneous and ocular melanoma, non-melanoma skin cancer, conjunctival SCC and lip cancer; <Src href="https://www.who.int/news-room/questions-and-answers/item/radiation-the-known-health-effects-of-ultraviolet-radiation">WHO, the known health effects of UV radiation</Src> — UV as the main cause of skin cancers.</>}
        >
          <Figure title="From photon to tumour: the four steps, and IARC’s list" note="A UVB photon is absorbed directly by DNA and welds two neighbouring pyrimidine bases together. When the cell copies that stretch, the polymerase misreads it as a T. Land that error in TP53 and the cell has lost its brake.">
            <UVMechanism />
          </Figure>
          <Explain>Group 1 is not a hedge. It is the category for agents with sufficient evidence of carcinogenicity in humans — the tier that holds tobacco smoke. IARC’s working group put every form of ultraviolet in it, and UV-emitting tanning devices too, on the strength of the epidemiology and the mechanism together.</Explain>
          <Explain>The mechanism is what makes the fingerprint. A chemical that nicks DNA at random leaves no pattern. UV leaves a precise one: C→T, and the double CC→TT, only where two pyrimidines sit side by side. That specificity is what the next proof uses.</Explain>
        </Proof>

        <Proof n={3} title="Skin cancers carry the sun’s fingerprint in their DNA"
          lede={<>The first comprehensive catalogue of somatic mutations from a cancer genome came from a melanoma: <b>33,345 mutations</b>, overwhelmingly C→T at the exact sites UV damages. Across 7,042 tumours of 30 types, melanoma sits at the top of the mutation-burden chart, and its dominant signature is the UV one.</>}
          why="If sunscreen chemicals caused skin cancer, tumours would show some other mutational signature. They don’t. The mutations are the ones UV photons make, in the proportions UV makes them, in numbers that scale with sun exposure. The genome is the witness, and it names the sun."
          sources={<><Src href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3145108/">Pleasance et al., Nature 463 (2010)</Src> — COLO-829: 33,345 somatic substitutions, 92% of C→T at the 3′ base of a pyrimidine dinucleotide vs 53% expected; <Src href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3776390/">Alexandrov et al., Nature 500 (2013)</Src> — 4,938,362 mutations from 7,042 cancers across 30 classes; lung (tobacco) and melanoma (UV) highest prevalence, range ~0.001 to over 400 per megabase; Signature 7 in melanoma with transcription-coupled-repair strand bias.</>}
        >
          <Figure title="COLO-829: where the C→T mutations sit" note="A C→T mutation at a dipyrimidine site is the specific error UV dimers produce. If the mutations had fallen at random, about 53% would land there by chance. In this melanoma, 92% did.">
            <UVSignature />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><div className="big"><CountUp to={7042} /></div><h4>cancers, 30 types, one analysis</h4><p>Alexandrov and colleagues catalogued 4,938,362 mutations. Cancers tied to a chronic mutagen — lung to tobacco, melanoma to UV — had the highest mutation prevalence of all, across a range spanning roughly 0.001 to over 400 mutations per megabase.</p></div>
            <div className="mini"><div className="big">Signature 7</div><h4>The UV signature, named and numbered</h4><p>C&gt;T substitutions with a strand bias that matches pyrimidine dimers being repaired by transcription-coupled nucleotide excision repair. Found in melanoma and in squamous cancers of the head and neck.</p></div>
          </div>
          <Explain>This is why the claim cannot be rescued by appeal to an unknown chemical effect. Sequencing does not just count mutations; it reads what caused them. A tumour built by oxybenzone would carry a different pattern. Melanomas carry the sun’s.</Explain>
        </Proof>

        <Proof n={4} title="The burden is enormous, and it tracks sun, not sunscreen"
          lede={<>One in five Americans will get skin cancer; Australia, the sunniest rich country, has the world’s highest melanoma rate and treats over a million non-melanoma skin cancers a year. Countries with the least sun have the least skin cancer.</>}
          why="Geography is the giveaway. Incidence follows ambient UV and fair skin, topping out in Australia and New Zealand, not in whichever country buys the most sunscreen. Sixty-three per cent of Australian melanomas are attributable to UV; essentially all keratinocyte cancers are."
          sources={<><Src href="https://www.wcrf.org/preventing-cancer/cancer-statistics/skin-cancer-statistics/">World Cancer Research Fund, skin cancer statistics (GLOBOCAN 2022)</Src> — 331,722 melanomas and 58,667 deaths worldwide; Australia 37.0 and New Zealand 29.8 per 100,000 age-standardised; <Src href="https://www.aad.org/media/stats-skin-cancer">American Academy of Dermatology</Src> — 1 in 5 Americans, ~9,500 diagnoses a day; <Src href="https://www.cancer.org/cancer/types/melanoma-skin-cancer/about/key-statistics.html">American Cancer Society</Src> — ~112,000 melanomas and 8,510 deaths in the US in 2026; <Src href="https://www.cancer.org.au/about-us/policy-and-advocacy/prevention/uv-radiation/related-resources/skin-cancer-incidence-and-mortality">Cancer Council Australia</Src> — 2 in 3 Australians, 1.1 million Medicare NMSC services in 2022; <Src href="https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:26437734&resultType=core&format=json">Olsen et al., Aust N Z J Public Health 39 (2015)</Src> — 63% of melanomas attributable to UV; sunscreen prevented ~14,190 SCCs and ~1,730 melanomas.</>}
        >
          <Figure title="Age-standardised melanoma incidence per 100,000, 2022 — the two sunniest fair-skinned countries" note="GLOBOCAN 2022 via World Cancer Research Fund. Australia and New Zealand lead the world; together they carry nearly 20,000 of the 331,722 melanomas diagnosed globally that year.">
            <HBar data={incidence} max={45} labelW={200} rowH={44} format={(v) => v.toFixed(1)} />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><div className="big">1 in 5</div><h4>Americans who will get skin cancer</h4><p>About 9,500 people in the US are diagnosed with a skin cancer every day. The American Cancer Society expects roughly 112,000 melanomas and 8,510 melanoma deaths in 2026.</p></div>
            <div className="mini"><div className="big"><CountUp to={331722} /></div><h4>melanomas worldwide in 2022</h4><p>With 58,667 deaths. The map of incidence is a map of ultraviolet dose on fair skin, not a map of sunscreen sales.</p></div>
            <div className="mini"><div className="big">2 in 3</div><h4>Australians diagnosed with skin cancer in their lifetime</h4><p>Medicare paid for over 1,100,000 non-melanoma skin cancer services in 2022 — roughly 3,000 treatments a day.</p></div>
            <div className="mini"><div className="big">63%</div><h4>of Australian melanomas attributable to UV</h4><p>About 7,220 a year, and essentially all keratinocyte cancers. The same analysis estimated regular sunscreen use prevented around 14,190 SCCs and 1,730 melanomas.</p></div>
          </div>
          <Explain>Attribution studies run the claim in reverse and the numbers come out the right way round: UV causes most of the melanoma and almost all of the rest, and sunscreen is on the prevention side of the ledger, not the cause side.</Explain>
        </Proof>

        <Proof n={5} title="The ‘it gets into your blood’ study told people to keep using sunscreen"
          lede={<>The FDA’s own trials found oxybenzone in plasma at up to <b>~258 ng/mL</b> after maximal use — above the 0.5 ng/mL line that triggers further testing. The same paper’s conclusion: these results do not mean anyone should stop using sunscreen.</>}
          why="The 0.5 ng/mL figure is a screening threshold for asking questions, not a toxicity limit; crossing it obliges the FDA to request safety data, which it did. Absorption is not harm. Meanwhile, mineral filters are already on the FDA’s safe-and-effective list, so anyone worried has a ready alternative."
          sources={<><Src href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6549296/">Matta et al., JAMA 321 (2019)</Src> — 24 volunteers, four products on 75% of body surface four times a day for four days; oxybenzone 209.6, 194.9 and 169.3 ng/mL; all four ingredients above 0.5 ng/mL; <Src href="https://jamanetwork.com/journals/jama/fullarticle/2759002">Matta et al., JAMA 323 (2020)</Src> — 48 participants; oxybenzone 258.1 (lotion) and 180.1 (aerosol) ng/mL, avobenzone 3.3–7.1, octocrylene 6.6–7.8; all six ingredients above 0.5 ng/mL after one application; <Src href="https://www.federalregister.gov/documents/2019/02/26/2019-03019/sunscreen-drug-products-for-over-the-counter-human-use">FDA proposed rule, 84 FR 6204 (26 Feb 2019)</Src> — zinc oxide and titanium dioxide GRASE; PABA and trolamine salicylate not GRASE; more data requested on 12 others.</>}
        >
          <Figure title="Peak plasma concentration under maximal use, by ingredient and formulation" note="Matta et al., JAMA 2019: geometric-mean maximum concentration on day 4 of applying sunscreen to three-quarters of the body four times a day. The 0.5 ng/mL line is the level below which an unknown compound’s carcinogenic risk is assumed to be under 1 in 100,000 — a threshold for requesting studies, which is what the FDA then did. The paper’s own words: “These results do not indicate that individuals should refrain from the use of sunscreen.”">
            <PlasmaLog />
          </Figure>
          <Explain>Read the design before the numbers. Four applications a day to 75% of the skin for four days is the maximal-use protocol, built to find the ceiling of absorption, not to imitate a Tuesday. Oxybenzone did cross the line by a wide margin. That is an argument for the data the FDA asked for, and for using a mineral filter if you would rather not wait; it is not a finding of harm.</Explain>
          <Explain>The FDA’s 2019 proposed rule is precise about this. Two filters — zinc oxide and titanium dioxide — are generally recognised as safe and effective. Two — PABA and trolamine salicylate — are not. For twelve others, including oxybenzone, avobenzone and octocrylene, the FDA says it has insufficient data to decide either way. “Insufficient data” is not “carcinogen”, and the agency has never withdrawn them.</Explain>
        </Proof>

        <Proof n={6} title="The benzene scare was a contaminant, a recall, and a different thing entirely"
          lede={<>In 2021 a testing lab found benzene in <b>78 of 294</b> sunscreen batches; about half had only traces, 14 had over 2 ppm. Benzene is not a sunscreen ingredient. It was a manufacturing contaminant, mostly in aerosols, and the affected products were recalled.</>}
          why="A contaminant in some batches of some sprays is a quality-control failure, not evidence that sunscreen causes cancer — 217 of 294 batches had no benzene at all. The response was the system working: petition, recall, reformulation. Nothing in this episode touches the sun’s Group 1 status."
          sources={<><Src href="https://www.valisure.com/valisure-newsroom/citizen-petition-5-benzene-in-sunscreens">Valisure, FDA Citizen Petition #5: Benzene in Sunscreen Products (May 2021)</Src> — 294 batches from 69 companies: 14 at 2.78–6.26 ppm, 26 at 0.11–1.99 ppm, 38 under 0.1 ppm, 217 with none detected; benzene attributed to manufacturing and supply-chain contamination, not any active ingredient; <Src href="https://www.cnn.com/2021/07/17/health/sunscreen-recall-cancer-wellness">CNN, 17 Jul 2021</Src> — Johnson & Johnson recalled five Neutrogena and Aveeno aerosol sunscreens on 14 July 2021.</>}
        >
          <Figure title="Benzene in 294 tested sunscreen batches, Valisure 2021" note="The FDA’s conditional limit for benzene is 2 ppm. Fourteen batches broke that line. They were products with a contamination problem, not a class of drug with a cancer problem.">
            <BenzeneBatches />
          </Figure>
          <Explain>The tell is in the distribution. If the hazard were the sunscreen, every batch would carry it. Instead, 217 batches had no benzene at all and the worst offenders clustered in particular aerosol lines — the signature of a propellant or solvent contaminant introduced during manufacture. Valisure said as much in the petition.</Explain>
          <Explain>Seven weeks later Johnson &amp; Johnson pulled five Neutrogena and Aveeno sprays after its own testing confirmed low levels. A contaminant was found, named, and removed from the shelf. That is the opposite of a cover-up, and it has no bearing on whether the ingredients that were supposed to be in the bottle cause cancer.</Explain>
        </Proof>

        <Proof n={7} title="Real-world sunscreen does not cause vitamin D deficiency"
          lede={<>A systematic review of <b>76 studies</b> found that in real life — field trials and observational cohorts — sunscreen users had the same or higher vitamin D levels. Only laboratory lamps with perfect application lowered it.</>}
          why="The ‘sunscreen starves you of vitamin D’ line is the usual fallback once the cancer claim fails. It rests on lab conditions nobody reproduces outdoors; people apply thinly, miss patches, and get ample UVB through anyway. The trials that matter show no deficit."
          sources={<><Src href="https://academic.oup.com/bjd/article-abstract/181/5/907/6602215">Neale et al., Br J Dermatol 181 (2019)</Src> — 76 studies: 4 experimental, 3 field trials (2 randomised), 69 observational; little evidence that sunscreen lowers 25(OH)D in real-life settings; RCTs used SPF ~16; <Src href="https://www.who.int/news-room/questions-and-answers/item/radiation-the-known-health-effects-of-ultraviolet-radiation">WHO, the known health effects of UV radiation</Src> — face, hands and arms two to three times a week for half the time it takes to burn (about 12 minutes for skin type II at UV index 7) is sufficient for vitamin D.</>}
        >
          <Figure title="Vitamin D by study design — the drop appears only under laboratory lamps" note="Neale et al., 2019. The experimental studies used artificial UV with sunscreen applied at the full test thickness; the field trials and cohorts measured what happens when people use sunscreen as people do. Caveat: the randomised field trials used SPF ~16 products, and very-high-SPF sunscreens have not been tested this way.">
            <VitaminDLadder />
          </Figure>
          <Explain>The vitamin D dose is small. WHO’s guidance is a few minutes of sun on face, hands and arms two or three times a week — around 12 minutes at UV index 7 for skin type II, half the time it takes to burn. Nobody reaches that by a deficit; ordinary errands cover it. Sunscreen, applied the way real people apply it, leaves that margin intact, which is what 69 observational studies and both randomised field trials found.</Explain>
        </Proof>

        <Proof n={8} title="‘Melanoma rose while sunscreen use rose’ — and fell in the generation that grew up SunSmart"
          lede={<>Australia’s melanoma incidence rose <b>120%</b> between 1982 and 2019, driven by older cohorts who tanned before any campaign and by better detection. In 15–24-year-olds who grew up with Slip-Slop-Slap, incidence has fallen by more than half since the 1980s, and it is stable or falling in every age group under 40.</>}
          why="Correlation with sunscreen sales is confounded by age, detection and decades of lag. The test is generational: the first cohorts raised under sun-protection messaging are the first since records began to show falling melanoma, while their parents’ rates still climb. That is the opposite of what ‘sunscreen causes cancer’ predicts."
          sources={<><Src href="https://www.cancer.org.au/about-us/policy-and-advocacy/prevention/uv-radiation/related-resources/skin-cancer-incidence-and-mortality">Cancer Council Australia, skin cancer incidence and mortality</Src> — age-standardised incidence 29.6 → 65 per 100,000 (1982–2019); ages 15–24: 92.2 → 41.5 per million (1984–88 vs 2014–18); risk by age 30: 1 in 427 (1997) → 1 in 988 (2019); <Src href="https://onlinelibrary.wiley.com/doi/10.1002/ijc.31141">Aitken et al., Int J Cancer 142 (2018)</Src> — Queensland 1995–2014: stable or falling under 60, rising over 60; decline from the mid-1960s birth cohort onward; <Src href="https://www.mja.com.au/journal/2024/221/5/changes-incidence-melanoma-australia-2006-2021-age-group-and-ancestry-modelling">Med J Aust 221 (2024)</Src> — 2006–2021: negative annual change for all ages 34 and under (−5.6%/yr females and −7.3%/yr males aged 15–19), positive for 50 and over; <Src href="https://www.canceraustralia.gov.au/cancer-types/melanoma-skin/melanoma-skin-statistics">Cancer Australia (AIHW)</Src> — 17,443 melanomas and 1,455 deaths expected in 2025; age-standardised mortality 3.6 per 100,000 in 2022, 10% lower than 2012.</>}
        >
          <Figure title="The SunSmart generation: young Australians’ melanoma halved; the young fall while the old rise" note="Panel A: Cancer Council Australia, melanoma per million in 15–24-year-olds. Panel B: MJA 2024 modelling of 2006–2021 incidence by age band; solid bars are reported values, faded bars show direction only. Overall incidence is still up 120% since 1982, and Cancer Council notes it is unclear how much of that is real versus improved detection.">
            <SunSmartGeneration />
          </Figure>
          <Explain>Melanoma has a lag measured in decades. A 70-year-old diagnosed in 2019 did their sunburning in the 1960s, before any campaign and before modern sunscreen existed. Their rising incidence is the bill for that, plus a generation of dermatologists finding thinner lesions earlier. The cohort you want to watch is the one whose childhood was covered.</Explain>
          <Explain>Aitken’s Queensland analysis found the turn begins with people born in the mid-1960s and steepens for those born around 1980 and after; the 2024 MJA modelling shows every age band under 35 falling between 2006 and 2021, even after adjusting for ancestry. Risk of melanoma by age 30 has more than halved, from 1 in 427 to 1 in 988, and the national death rate is down 10% in a decade. If sunscreen caused cancer, the children who wore the most of it would be the first to show it. They are the first to show the opposite.</Explain>
        </Proof>
      </div>

      <Verdict title="Verdict: the sun writes the mutations; sunscreen blocks the pen."
        links={<>
          <a className="btn primary" href="#p1">Back to the Nambour trial ↑</a>
          <Link className="btn" to="/">← All claims</Link>
        </>}
      >
        <p>The claim inverts the evidence at every level. Ultraviolet light is a Group 1 carcinogen with a mechanism you can draw and a fingerprint you can sequence — 92% of a melanoma’s C→T mutations at the sites UV damages. The one randomised trial ever run on daily sunscreen found 73% fewer invasive melanomas in the people who used it. The generation raised under Slip-Slop-Slap is the first since records began whose melanoma rate is falling. And no randomised trial has found sunscreen users getting more skin cancer; the handful of old case-control studies that did were confounded by sun-seekers using more sunscreen, and pooled analyses show no association.</p>
        <p>What the data does not say: it does not make sunscreen a licence. Nambour tested daily use on head, neck, arms and hands, and shade, clothing, hats and avoiding peak UV matter at least as much; the all-melanoma interval just touched 1.0, and basal cell carcinoma did not fall. Most people apply far less than the labelled thickness, so real protection is below the SPF on the tube and reapplication matters; in one randomised trial the SPF 30 group sunbathed 25% longer than the SPF 10 group, which is the wrong way to use it. The FDA genuinely wants more data on twelve organic filters, and “insufficient data” is not “proven safe” — mineral filters are there for anyone who prefers them. The benzene recall was real and warranted. The vitamin D trials used SPF ~16, not the high-SPF products on sale now. And older Australians’ melanoma rates are still rising, partly from pre-campaign sun and partly from detection. None of that moves the sun out of Group 1, or the trial result out of the sunscreen column.</p>
      </Verdict>

      <NextClaims exclude="sun" />
    </div>
  )
}
