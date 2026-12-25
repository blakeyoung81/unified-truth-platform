"""Merge the research notes into the reader: python3 scripts/build_notes.py <folder with *.json notes>
Writes public/scripture/data/notes.json and prints every problem it finds."""
import glob, json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = f"{HERE}/public/scripture/data"
SRC = os.path.expanduser(sys.argv[1])
TOPICS = {"anachronism", "animals", "plants", "metal", "money", "population", "warfare", "geography", "KJV", "New Testament",
          "Old Testament dating", "1800s religion", "1800s politics", "folk magic", "internal contradiction", "116 pages",
          "text edits", "doctrine change", "race", "law of Moses", "language", "authorship", "physics & biology", "in its favor"}

verses = {}
for name in ("old-testament", "new-testament", "book-of-mormon"):
    for book in json.load(open(f"{DATA}/{name}.json"))["books"]:
        for ch in book["chapters"]:
            for v in ch["verses"]:
                verses[f'{book["book"]} {ch["chapter"]}:{v["verse"]}'] = v["text"]
bom = json.load(open(f"{DATA}/book-of-mormon.json"))["books"]
BOOKS = "|".join(sorted({re.sub(r" \d+:\d+$", "", k) for k in verses}, key=len, reverse=True))

notes, chapters, synopses, ratings, faults = {}, {}, {}, {}, []
for path in sorted(glob.glob(f"{SRC}/*.json")):
    base = os.path.basename(path)
    data = json.load(open(path))
    if base.endswith("_chapters.json"):
        chapters.update(data)
    elif base.startswith("synopses"):
        synopses.update(data)
    elif base.startswith("ratings"):
        ratings.update(data)
    else:
        for n in data:
            ref = n["ref"]
            if n.get("drop"):
                continue
            if ref not in verses:
                faults.append(f"{base}: no such verse {ref}")
                continue
            if ref in notes:
                faults.append(f"{base}: two notes on {ref}")
            text = " ".join([n["title"], n["assumed"], n["actual"], *n["body"]])
            if "—" in text:
                n = json.loads(json.dumps(n, ensure_ascii=False).replace(" — ", ", ").replace("—", ", "))
            for cited in re.findall(rf"\b({BOOKS}) (\d+):(\d+)", text):
                if f"{cited[0]} {cited[1]}:{cited[2]}" not in verses:
                    faults.append(f"{ref}: cites a verse that does not exist: {cited[0]} {cited[1]}:{cited[2]}")
            if n["topic"] not in TOPICS:
                faults.append(f'{ref}: unknown topic {n["topic"]}')
            if not 1 <= n["strength"] <= 5:
                faults.append(f"{ref}: strength {n['strength']}")
            for s in n["sources"]:
                if not s["url"].startswith("http"):
                    faults.append(f"{ref}: bad source {s}")
            notes[ref] = {k: n[k] for k in ("title", "assumed", "actual", "body", "tags", "sources", "strength", "topic")}

order = {f'{b["book"]} {c["chapter"]}:{v["verse"]}': i for i, (b, c, v) in enumerate((b, c, v) for b in bom for c in b["chapters"] for v in c["verses"])}
notes = dict(sorted(notes.items(), key=lambda kv: order.get(kv[0], 1e9)))
json.dump({"verses": notes, "chapters": chapters, "synopses": synopses, "ratings": ratings},
          open(f"{DATA}/notes.json", "w"), ensure_ascii=False, indent=1)
count = {}
for ref in notes:
    b = re.sub(r" \d+:\d+$", "", ref)
    count[b] = count.get(b, 0) + 1
print(count, "total", len(notes), "| chapters titled", len(chapters), "| summaries", list(synopses))
print("\n".join(faults) or "no faults")
