# Truth Seeking — pick a claim, watch it fall

A single Vite + React site where a visitor picks one of three popular "truths" and gets a short, graphic, definitive debunk:

| Route | Claim | What's there |
|---|---|---|
| `/earth` | "The Earth is flat" | Live 3D globe (react-three-fiber) with 10 stepped proofs: GPS, great-circle flights, hull-first ships, midnight sun, laser-over-water, eclipses, gravity… |
| `/book-of-mormon` | "The Book of Mormon is an ancient record" | Forensic stylometry of every chapter vs. the KJV, Joseph Smith, Pratt, Spalding and 19th-century novelists — charts generated from `public/stylometric/data.js` (distilled into `src/data/bom.json`). The full 20-test dashboard is served statically at `/stylometric/index.html`. |
| `/scripture/` | "Scripture Unveiled — Critical Bible & Book of Mormon Reader" | Full-text Bible (66 books) & Book of Mormon (15 books) critical reader with inline context, historical/archaeological notes, hoverable verse previews, glossary terms, manuscript timelines (Mosiah Priority, Paul before Mark), and primary source links (`Joseph Smith Papers`, `PubMed`, `NET Bible`, `Dead Sea Scrolls`). |
| `/evolution` | "Evolution is just a theory" | Endogenous retroviruses (ERVs), the chromosome-2 fusion, the broken GULO gene, cytochrome-c distances, whale/Tiktaalik transitions, the Harvard MEGA-plate and Lenski's E. coli, the recurrent laryngeal nerve. |

## Share Your Experience & Contribute

This project is open to the public—whether you're a reader, researcher, former believer, current believer, or historian:

- **Share your experience or perspective:** Open a [GitHub Issue](https://github.com/blakeyoung81/unified-truth-platform/issues) or Discussion to share how these passages, historical contexts, or textual timelines affected your own journey, or to suggest new chapters/passages to analyze.
- **Add verse breakdowns or sources:** Pull requests are welcome! Curated verse analyses and primary source links for `/scripture/` live in `public/scripture/app.js` (`VERSE_ANALYSES`, `GLOSSARY_TERMS`, `TRUSTED_SOURCE_RULES`). Please cite primary or peer-reviewed sources where possible.

## Dev

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

Node 22 is at `~/.local/node22/bin` on Blake's Mac.

## Regenerating the Book of Mormon data

The stylometry pipeline lives in `research/stylometric-analysis-bom`. After re-running it:

```bash
cp ../../research/stylometric-analysis-bom/public/{index.html,data.js} public/stylometric/
python3 scripts/build_bom_json.py    # -> src/data/bom.json
```

## Deploy

Vercel, linked to this GitHub repo — every push to `main` deploys. `vercel.json` rewrites all non-`/stylometric/` paths to `index.html` for client-side routing.
