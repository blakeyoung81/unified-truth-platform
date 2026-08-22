# Truth Seeking — pick a claim, watch it fall

A single Vite + React site where a visitor picks one of three popular "truths" and gets a short, graphic, definitive debunk:

| Route | Claim | What's there |
|---|---|---|
| `/earth` | "The Earth is flat" | Live 3D globe (react-three-fiber) with 10 stepped proofs: GPS, great-circle flights, hull-first ships, midnight sun, laser-over-water, eclipses, gravity… |
| `/book-of-mormon` | "The Book of Mormon is an ancient record" | Forensic stylometry of every chapter vs. the KJV, Joseph Smith, Pratt, Spalding and 19th-century novelists — charts generated from `public/stylometric/data.js` (distilled into `src/data/bom.json`). The full 20-test dashboard is served statically at `/stylometric/index.html`. |
| `/evolution` | "Evolution is just a theory" | Endogenous retroviruses (ERVs), the chromosome-2 fusion, the broken GULO gene, cytochrome-c distances, whale/Tiktaalik transitions, the Harvard MEGA-plate and Lenski's E. coli, the recurrent laryngeal nerve. |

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
