import React from 'react'
import { Link } from 'react-router-dom'
import { TopBar, Hero, Toc, Proof, Figure, Explain, Src, Verdict, NextClaims, CountUp } from '../components/ui'
import { HBar } from '../components/charts'
import { LaserRanging, TrackingTimeline, LandingSitesMap, ConspiracyCurve, DustArcs, TVChain, MissionGantt } from '../components/moonGraphics'

/* Sample mass per mission. Apollo 14–17 from NASA mission pages (94 / 170 / 209 / 243 lb);
   Apollo 11 + 12 shown combined, by subtraction from the 382 kg curated total, because no
   per-mission figure was read from a primary page. Luna masses from LROC. */
const samples = [
  { label: 'Apollo 17 (1972)', value: 110.4, color: '#c4b5fd' },
  { label: 'Apollo 16 (1972)', value: 94.8, color: '#c4b5fd' },
  { label: 'Apollo 15 (1971)', value: 77.1, color: '#c4b5fd' },
  { label: 'Apollo 11 + 12 (1969)', value: 57.1, color: '#a78bfa', sub: 'combined, by subtraction' },
  { label: 'Apollo 14 (1971)', value: 42.6, color: '#c4b5fd' },
  { label: 'Luna 24 (1976, USSR)', value: 0.170, color: '#fb7185' },
  { label: 'Luna 16 (1970, USSR)', value: 0.101, color: '#fb7185' },
  { label: 'Luna 20 (1972, USSR)', value: 0.055, color: '#fb7185' },
]
const fmtMass = (v) => (v < 1 ? `${Math.round(v * 1000)} g` : `${v.toFixed(1)} kg`)

const doses = [
  { label: 'Apollo 7', value: 0.16 }, { label: 'Apollo 8', value: 0.16 }, { label: 'Apollo 9', value: 0.20 }, { label: 'Apollo 10', value: 0.48 },
  { label: 'Apollo 11', value: 0.18 }, { label: 'Apollo 12', value: 0.58 }, { label: 'Apollo 13', value: 0.24 }, { label: 'Apollo 14', value: 1.14 },
  { label: 'Apollo 15', value: 0.30 }, { label: 'Apollo 16', value: 0.51 }, { label: 'Apollo 17', value: 0.55 },
]

export default function MoonLanding() {
  const toc = ['A mirror that still answers', 'The world was listening', 'Photographed from orbit', '382 kg of rock', 'A 3.7-year secret', 'Lunar physics on film', 'The Van Allen dose', 'Six landings, one near-miss']
  return (
    <div className="page moon">
      <TopBar title="Claim 04 · Space · “The Moon landings were faked in a studio.”" />
      <Hero
        kicker="Claim 04 · Space"
        claim={<>“The Moon landings were <span className="strike">faked in a studio</span>.”</>}
        verdict={<>Hardware left at Tranquility Base in July 1969 <b>still bounces laser pulses back to Earth</b>, and five later crews left rovers, instruments, tracks and flags that orbiters photograph today. A studio cannot reflect a laser from 384,000 km away.</>}
        stats={[
          { n: '1 mm', l: 'precision of laser ranging to the Apollo reflectors today' },
          { n: <CountUp to={382} suffix=" kg" />, l: 'lunar rock and soil returned by six Apollo crews, 1969–72' },
          { n: '3.7 years', l: 'modelled lifespan of a 411,000-person hoax before exposure' },
          { n: '3–5 of 6', l: 'Apollo flags still casting shadows in orbital images (LROC says five; the Surface Journal confirms three)' },
        ]}
      />
      <Toc items={toc} />

      <div className="proofs">
        <Proof n={1} title="Apollo 11's mirror still answers a laser, 57 years on"
          lede={<>Armstrong and Aldrin set down a <b>retroreflector array</b> at Tranquility Base on 20 July 1969. Fire a laser at it from New Mexico tonight and the photons come back about 2.5 seconds later.</>}
          why="This is the single fact a studio cannot survive: a physical object at a known spot on the Moon, placed on the date NASA says, returning light to independent observatories in the USA, France, Italy and Germany. The measurement has been repeated thousands of times a year since 1969. If the first landing was a set, what put the mirror there?"
          sources={<><Src href="https://iopscience.iop.org/article/10.1086/526428">Murphy et al., PASP 120:20 (2008)</Src> — APOLLO at Apache Point, 3.5 m telescope, 1 mm range precision, first detections October 2005; <Src href="https://tmurphy.physics.ucsd.edu/apollo/basics.html">APOLLO project: LLR basics (UCSD)</Src> — 2.34–2.71 s round trip, 20 pulses/s, 1–5 returning photons, four targets, 3.8 cm/yr recession; <Src href="https://www.ife.uni-hannover.de/en/research/main-research-focus/lunar-laser-ranging">Leibniz University Hannover: Lunar Laser Ranging</Src> — stations, decimetre-to-millimetre history.</>}
        >
          <Figure title="Lunar laser ranging — one pulse, out and back (animates while in view)" note="Four reflector targets: Apollo 11, 14 and 15, plus a French-built reflector on the Soviet Lunokhod 2 rover. The Apollo 15 array is three times larger than the others. Ranging precision went from decimetres in 1969 to 1 mm with APOLLO at Apache Point (first detections October 2005).">
            <LaserRanging />
          </Figure>
          <Explain>A corner-cube reflector sends light straight back the way it came, whatever the angle. Apache Point fires 20 pulses per second at it through a 3.5-metre telescope; of the enormous number of photons that leave, typically one to five come back per pulse, 2.34 to 2.71 seconds later depending on where the Moon is in its orbit. Timing that return to the picosecond is how the distance is known to a millimetre.</Explain>
          <Explain>The experiment is not a one-off. Stations at Apache Point and McDonald in the USA, Grasse in France, Matera in Italy and Wettzell in Germany range to the Moon (Haleakala in Hawaii did so until 1990), and the data they share show the Moon drifting away from Earth by 3.8 cm a year through tidal friction. A decades-long international measurement programme is built on a mirror that, according to the hoax, was never delivered.</Explain>
        </Proof>

        <Proof n={2} title="The world's telescopes watched Eagle land – and so did the Soviets"
          lede={<>Jodrell Bank in England tracked Eagle's descent and a Soviet probe, <b>Luna 15</b>, in the same sky at the same time. A 20 m dish in West Germany recorded the touchdown voice loop independently of NASA.</>}
          why="Radio signals from the Moon arrive from the Moon; a Manchester radio telescope pointed at Tranquility Base cannot be fooled by a Nevada soundstage. The USSR had its own deep-space tracking network, a probe in lunar orbit that very day and every motive to expose a fraud. It never did."
          sources={<><Src href="https://www.jb.man.ac.uk/news/2009/luna15-apollo11/">Jodrell Bank Centre for Astrophysics (2009)</Src> — the Lovell telescope tracked Apollo 11 and Luna 15 over three days; <Src href="https://www.jb.man.ac.uk/history/tracking/part2.html">Jodrell Bank history: early space tracking, part 2</Src> — Luna 15 retrorocket at 15:46 UT, crash 15:50 UT, 480 km/h; <Src href="https://www.jodrellbank.net/explore/stories/the-moon-landing-and-jodrell-bank/">Jodrell Bank: The Moon landing and Jodrell Bank</Src> — Lovell's live notes; <Src href="https://www.honeysucklecreek.net/other_stations/bochum/main.html">Honeysuckle Creek archive: Bochum Radio Observatory</Src> — 20 m dish received Eagle's voice at touchdown.</>}
        >
          <Figure title="13–24 July 1969 (UT): two spacecraft, two nations, independent ears on the ground" note="Bochum heard Eagle's voice loop at touchdown but not Houston's uplink, and lost the Moon below its horizon before the moonwalk — it did not record the EVA television.">
            <TrackingTimeline />
          </Figure>
          <Explain>Luna 15 launched three days before Apollo 11, entered lunar orbit on 17 July and, in Sir Bernard Lovell's words on the control-room tape, changed its orbit to take it closer to the American landing site. A tip from what he called a well-informed source in Moscow said it was about to land. It fired its retrorocket at 15:46 UT on 21 July and hit the surface at 15:50 UT, a little over two hours before Eagle lifted off. Jodrell's recording has the astronauts' voices in the background as Lovell narrates.</Explain>
          <Explain>Heinz Kaminski's 20-metre antenna at Bochum was not part of NASA's network. It picked up the Lunar Module's transmissions at touchdown on its own, from the direction of the Moon. Two foreign observatories, one of them following a Soviet spacecraft, both heard Apollo 11 where NASA said it was.</Explain>
        </Proof>

        <Proof n={3} title="Orbiters photograph the landers, the tracks and the flags"
          lede={<>From 21 km up, NASA's Lunar Reconnaissance Orbiter resolves <b>25 cm per pixel</b>. The descent stages, the science packages, the rovers and the astronauts' own foot trails are all there.</>}
          why="Six sites, six sets of hardware, photographed four decades after the fact with the shadows moving as the Sun moves. That is not a photograph of a set; it is a photograph of the Moon."
          sources={<><Src href="https://www.planetary.org/articles/3172">The Planetary Society (2011)</Src> — LRO at 21 km for 28 days, 25 cm/pixel, Apollo 12, 14 and 17 sites, released 6 September 2011; <Src href="https://lroc.im-ldi.com/images/537">LROC: Question Answered! (27 July 2012)</Src> — flags casting shadows at Apollo 12, 14, 15, 16 and 17; Apollo 11's down; <Src href="https://science.nasa.gov/resource/apollo-11-landing-site/">NASA Science: Apollo 11 Landing Site</Src> — 2019 LRO image of the descent stage and foot trails; <Src href="https://lroc.im-ldi.com/images/9">LROC: Soviet Union Lunar Sample Return Missions</Src> — Luna 20 and Luna 24 landers imaged.</>}
        >
          <Figure title="Six Apollo sites, three Soviet sample-return sites — pick a mission" note="Flag count, honestly: LROC reports shadows at five sites. The Apollo Lunar Surface Journal's own image-sequence analysis finds clear shadows only at Apollo 12, 16 and 17 and no clear indication at 14 and 15. 'At least three, probably five' is the defensible wording. Site positions are schematic.">
            <LandingSitesMap />
          </Figure>
          <Explain>In 2011 LRO dropped from its usual orbit to 21 km for 28 days and photographed the Apollo 12, 14 and 17 sites at 25 cm per pixel. The ALSEP instrument packages, the descent stages and the Apollo 17 rover are resolved; the dark lines between them are the paths the astronauts trampled into the regolith. A 2019 image of Tranquility Base shows Eagle's descent stage and the trails Armstrong and Aldrin left around it.</Explain>
          <Explain>LROC also photographed the Soviet Luna 20 and Luna 24 sample-return landers, the latter on the rim of a 60-metre crater in Mare Crisium. The same camera, the same orbit, sees the other side's hardware too. Nobody argues the Soviet landers are props.</Explain>
        </Proof>

        <Proof n={4} title="382 kilograms of rock that nobody on Earth could have made"
          lede={<>Six crews brought home <b>382 kg in 2,200 samples</b>. Researchers in more than 15 countries have filed over 3,000 requests to study them, and the Soviets' own robotic samples share the same lunar fingerprints.</>}
          why="Lunar rock carries features 1969 could not forge: glass-lined micrometeorite zap pits, agglutinates welded by impacts, solar-wind hydrogen reduced to nanophase iron, cosmic-ray isotope profiles to 10 cm depth. Thousands of independent geologists have held the material. Forging one rock is a stretch; forging 382 kg against Soviet samples is not a hypothesis."
          sources={<><Src href="https://curator.jsc.nasa.gov/lunar/">NASA JSC Astromaterials Curation</Src> — 382 kg, 2,200 samples, nearly 400 distributed per year, ~300 g Soviet; <Src href="https://www.nasa.gov/specials/apollo50th/missions.html">NASA Apollo 50th: Missions</Src> — Apollo 15 170 lb, Apollo 16 209 lb, Apollo 17 243 lb; <Src href="https://www.nasa.gov/missions/apollo/apollo-14-mission-details/">NASA: Apollo 14 Mission Details</Src> — 94 lb; <Src href="https://lroc.im-ldi.com/images/9">LROC</Src> — Luna 16 101 g, Luna 20 55 g, Luna 24 170 g; <Src href="https://pubs.geoscienceworld.org/msa/elements/article/15/4/286/572793/The-Apollo-Sample-Collection-50-Years-Of-Solar">Elements 15(4):286 (2019)</Src> — 3,195 sample requests, 500+ investigators, 15+ countries; <Src href="https://commons.wikimedia.org/wiki/File:US_and_USSR_Exchange_Lunar_Samples_(18614896961).jpg">NASA photo caption</Src> — the 1971 exchange, 3 g of Luna 16 to NASA; <Src href="https://lsc.apolloinrealtime.org/">NASA Lunar Sample Compendium</Src> — zap pits, agglutinates, cosmic-ray profiles.</>}
        >
          <Figure title="Sample mass returned per mission" note="Apollo 14–17 from NASA mission pages (94, 170, 209 and 243 lb). Apollo 11 and 12 are shown as one bar, 57.1 kg, obtained by subtracting the four itemised missions from the curated 382 kg total; the individually documented figures (21.5 kg and 34.3 kg, 55.9 kg together) are slightly lower because the 382 kg total is rounded. Luna bars are in grams.">
            <HBar data={samples} format={fmtMass} labelW={210} rowH={30} />
            <div className="legend" style={{ marginTop: 10 }}><span><i style={{ background: '#c4b5fd' }} />Apollo (USA, crewed)</span><span><i style={{ background: '#fb7185' }} />Luna (USSR, robotic)</span></div>
          </Figure>
          <Explain>Nearly 400 samples leave the Johnson Space Center vault every year for research and teaching, and over fifty years 3,195 separate requests have come from more than 500 principal investigators in over 15 countries. In 1971 NASA and the Soviet Academy swapped material; NASA received 3 g of Luna 16 soil, giving investigators access to nine lunar sites between the two programmes.</Explain>
          <Explain>The Soviet samples do not "match" Apollo's chemically, and nobody should claim they do: Luna 16 returned low-titanium basalt, Apollo 11 high-titanium basalt, from different regions. What they share is what only the Moon produces — surfaces pitted by micrometeorites, soils welded into glassy agglutinates, solar-wind gases, isotope gradients from cosmic rays. One honest update: the rocks are not bone-dry. Trace hydroxyl and water have since been measured in Apollo and Chang'e-5 samples. They remain drastically drier than any terrestrial rock.</Explain>
        </Proof>

        <Proof n={5} title="400,000 people, and a secret with a 3.7-year shelf life"
          lede={<>Apollo employed <b>400,000 Americans</b> at its peak across 20,000 firms and universities. A 2016 model of how conspiracies leak gives a hoax that size under four years before exposure.</>}
          why="Every contractor, tracking-station operator, geologist and foreign astronomer would have to stay silent for 57 years, through the Cold War, Watergate and the internet. Grimes' model, built to be generous to conspirators, says a secret that large collapses by 1973. Instead the people who built Apollo wrote memoirs."
          sources={<><Src href="https://www.nasa.gov/history/the-first-step-langleys-contributions-to-apollo/">NASA History: Langley's Contributions to Apollo</Src> — 400,000 employed, 20,000 firms and universities; <Src href="https://doi.org/10.1371/journal.pone.0147905">Grimes DR (2016), PLoS ONE 11(1): e0147905</Src> — 411,000 conspirators, p = 4.09 × 10⁻⁶ per person per year, 95% exposure in 3.68 years; Table 4: 5 years needs ≤ 2,521 people, 10 years fewer than 1,000.</>}
        >
          <Figure title="How big a secret can be, against how long it has to hold (Grimes 2016)" note="The model is deliberately simple and has been criticised for its assumptions. Treat it as an argument about scale, not a proof: the leak probability used is the best case for the conspirators, and Apollo still lands two orders of magnitude above the curve.">
            <ConspiracyCurve />
          </Figure>
          <Explain>Grimes took real exposed conspiracies, estimated the chance that any one participant leaks in a given year, and asked how long a secret of a given size survives. With 411,000 NASA employees in on it and the most favourable leak rate he could justify, a faked Moon landing reaches a 95% chance of exposure in 3.68 years. To last five years a conspiracy can involve at most 2,521 people; to last a decade, fewer than a thousand.</Explain>
        </Proof>

        <Proof n={6} title="The physics in the footage is lunar, not Hollywood"
          lede={<>Dust thrown by the rover's wheels flies in clean parabolas and falls straight back, with no billowing cloud. Fit the arcs and you get <b>the Moon's gravity</b>, not Earth's.</>}
          why="A physicist can measure the lunar surface's gravitational field straight from the Apollo 16 video, and the dust shows no horizontal deceleration, which only happens in vacuum. The 1969 TV feed was a 10-frame-per-second slow-scan camera relayed live through dishes in California and Australia; there was no 1969 technology to store and replay hours of slowed-down footage to fake it."
          sources={<><Src href="https://doi.org/10.1119/1.3699957">Hsu & Horányi, American Journal of Physics 80, 452 (2012)</Src> — ballistic motion of dust in the Lunar Roving Vehicle trails; <Src href="https://www.popsci.com/blog-network/vintage-space/proof-we-landed-moon-dust/">Popular Science, Vintage Space</Src> — no horizontal deceleration, only possible in vacuum; <Src href="https://www.honeysucklecreek.net/Apollo_11/TV_from_Moon.html">Honeysuckle Creek: TV from the Moon</Src> — 320 lines, 10 fps, 500 kHz, Goldstone / Honeysuckle / Parkes, scan conversion to 525 lines, 30 fps.</>}
        >
          <Figure title="Rover dust: vacuum at 1.62 m/s² versus air at 9.81 m/s² (animates while in view)" note="Schematic. Hsu and Horányi applied ballistic equations to individual grains in the Apollo 16 footage and recovered the dust velocity and the surface gravitational field; the 'rooster tails' are the superposition of many such arcs.">
            <DustArcs />
          </Figure>
          <Explain>In air, a grain of dust thrown sideways slows almost immediately and hangs; a rover on Earth trails a cloud. In the Apollo 16 film every grain keeps its horizontal speed until it lands, tracing a textbook parabola, and the height and range of those parabolas fit a surface gravity of 1.62 m/s². Slowing the film down would not fix this: drag changes the shape of the arc, not just its speed.</Explain>
          <Figure title="How the first moonwalk reached your television" note="Only 500 kHz of bandwidth was available from the Moon, so Westinghouse built a 320-line, 10 frames-per-second slow-scan camera; ground stations converted it to 525-line, 30 fps broadcast video on the fly. Houston chose Honeysuckle Creek's cleaner picture; Parkes' signal was scan-converted at Sydney.">
            <TVChain />
          </Figure>
        </Proof>

        <Proof n={7} title="The Van Allen belts delivered less than the operational limit by a factor of several hundred"
          lede={<>Every Apollo crew wore dosimeters. Average skin doses ran from <b>0.16 rad</b> on Apollo 7 and 8 to <b>1.14 rad</b> on Apollo 14, against an operational limit of 400 rad.</>}
          why="The belts are a reason to fly through fast on a trajectory that skirts the densest region, which is exactly what Apollo did. NASA published the dose for every mission in 1975. The 'deadly belts' argument confuses hours of transit with living inside them."
          sources={<><Src href="https://ntrs.nasa.gov/api/citations/19760005583/downloads/19760005583.pdf">Bailey JV, 'Radiation Protection and Instrumentation', Biomedical Results of Apollo, NASA SP-368 (1975), ch. 3 & Table 2</Src> — per-mission skin doses; 400 rad skin / 50 rad blood-forming-organ limits; 1.0 mrad/h cislunar, 0.6 mrad/h on the surface; 360 rad possible in the August 1972 solar storm.</>}
        >
          <Figure title="Average crew skin dose per mission, rad (Bailey 1975, Table 2)" note="The operational limit was 400 rad to the skin and 50 rad to blood-forming organs — off this chart by a factor of 350 and 44 respectively. Bailey notes the doses were significantly lower than the yearly average permitted for radiation workers.">
            <HBar data={doses.map((d) => ({ ...d, color: d.value >= 1 ? '#fbbf24' : '#c4b5fd' }))} max={1.3} format={(v) => v.toFixed(2)} unit=" rad" labelW={120} rowH={26} />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><div className="big">1.0 mrad/h</div><h4>Galactic cosmic rays in cislunar space</h4><p>Average dose rate measured en route; 0.6 millirad per hour on the lunar surface, where the Moon itself shields half the sky.</p></div>
            <div className="mini"><div className="big">400 rad</div><h4>The mission skin limit</h4><p>No crew came within a factor of 300 of it. The plan was to cross the belts rapidly and avoid the South Atlantic anomaly region.</p></div>
            <div className="mini"><div className="big">360 rad</div><h4>The risk was real, and managed</h4><p>A crew outside during the August 1972 solar storm, between Apollo 16 and 17, could have taken about 360 rad to the skin. No major solar-particle event occurred during any Apollo flight.</p></div>
          </div>
          <Explain>Radiation was monitored, not ignored. Each astronaut carried personal dosimeters and the spacecraft carried survey meters; the numbers in the chart are the averages those instruments recorded, published in NASA's 1975 medical summary. The honest version of the belt argument is that Apollo flew through a gap in solar activity by monitoring, timing and some luck — not that it could not have flown at all.</Explain>
        </Proof>

        <Proof n={8} title="Nobody fakes a failure, then goes back five more times"
          lede={<>Apollo 13 blew an oxygen tank about <b>320,000 km</b> out with the world listening, and the crew came home. NASA then landed four more crews, the last staying three days.</>}
          why="A hoax gets harder with every repetition, and a staged near-disaster is the opposite of what a hoaxer wants. Apollo 17's crew spent 75 hours on the surface, drove 30.5 km and hauled back 110.4 kg of rock, with the rover's TV camera tracking the liftoff. Six landings over 41 months is a programme, not a film."
          sources={<><Src href="https://www.planetary.org/space-missions/apollo-13">The Planetary Society: Apollo 13</Src> — tank explosion 14 April 1970 03:07 UTC, ~320,000 km out, upwards of 40 million watched splashdown; <Src href="https://www.nasa.gov/missions/apollo/apollo-17-mission-details/">NASA: Apollo 17 Mission Details</Src> — 75 h on the surface, 22 h 4 min EVA, 30.5 km driven, 110.4 kg returned; <Src href="https://www.nasa.gov/specials/apollo50th/missions.html">NASA Apollo 50th: Missions</Src> — landing dates; <Src href="https://www.nasa.gov/history/apollo-11-mission-overview/">NASA History: Apollo 11 Mission Overview</Src> — 21 h 36 min on the surface; <Src href="https://www.nasa.gov/missions/apollo/apollo-15-mission-details/">Apollo 15 Mission Details</Src> — 66 h 55 min; <Src href="https://www.nasa.gov/missions/apollo/apollo-16-mission-details/">Apollo 16 Mission Details</Src> — 71 h 2 min.</>}
        >
          <Figure title="Six landings, July 1969 – December 1972, and the mission that did not land" note="Surface stays are charted only where a NASA mission page states them (Apollo 11, 15, 16, 17). Apollo 12 and 14 landed but their stay lengths were not read from a primary source for this page, so they appear as markers. Apollo 16 landed 20 April US time, 21 April UTC.">
            <MissionGantt />
          </Figure>
          <div className="mini-grid" style={{ marginTop: 14 }}>
            <div className="mini"><div className="big"><CountUp to={40} suffix=" million" /></div><h4>watched Apollo 13 splash down</h4><p>The tank blew minutes after a TV broadcast every major network had declined to carry. Three days later the whole world tuned in to see whether the crew had lived.</p></div>
            <div className="mini"><div className="big">30.5 km</div><h4>driven on the Moon by Apollo 17</h4><p>Three moonwalks totalling 22 hours 4 minutes, 110.4 kg of samples, liftoff on 14 December 1972 filmed by the rover's camera.</p></div>
          </div>
          <Explain>Each landing is a separate, independently witnessed event: a different launch watched by thousands, a different set of hardware now photographed on the surface, a different set of samples in the vault, a different round of radio tracking by foreign stations. A hoaxer who had got away with it once would stop. NASA did it six times, and broadcast a near-fatal failure in between.</Explain>
        </Proof>
      </div>

      <Verdict title="Verdict: the hardware is still on the Moon, and it answers when called."
        links={<>
          <a className="btn primary" href="#p1">Back to the mirror ↑</a>
          <Link className="btn" to="/">← All claims</Link>
        </>}
      >
        <p>The studio claim has to explain a reflector at Tranquility Base that observatories in four countries have ranged to for decades, one of them at millimetre precision, radio signals that Jodrell Bank and Bochum heard arriving from the Moon while a Soviet probe orbited overhead, 382 kg of rock with features no terrestrial process makes, and orbital photographs of six sets of hardware with shadows that move with the Sun. It has to do this with 400,000 people keeping quiet for 57 years. No single item above is the argument; the argument is that every independent line — optical, radio, geological, photographic, physical, human — lands in the same place.</p>
        <p>What the evidence does not say: the flag did not wave in a breeze — it was hung from a horizontal rod and swung when the pole was twisted, with no air to damp it. Stars are missing from the photographs because the sunlit surface forced fast shutters, as in any daytime picture on Earth. Laser ranging is not a back-garden experiment; it needs a metre-class telescope and single-photon detectors, which is why the honest claim is "any well-equipped observatory can do it, and several do". The Grimes model is an illustration of scale, not a proof. The LROC flag count of five is the agency's figure; the Apollo Lunar Surface Journal confirms three. Radiation was a managed risk, not an absent one: a crew outside during the August 1972 solar storm could have taken about 360 rad. And two figures on this page — Apollo 11 and 12's individual sample masses and the surface stays of Apollo 12 and 14 — were left out of the charts because no primary page stating them was read for this piece.</p>
      </Verdict>

      <NextClaims exclude="moon" />
    </div>
  )
}
