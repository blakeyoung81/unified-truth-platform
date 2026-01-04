#!/usr/bin/env python3
"""
Build a canonical document manifest for the corpus.

Why this exists (objective):
- Today, author/category are inferred from folder names in multiple places.
- Some modules define text_id differently, causing inconsistent chunk IDs.
- A manifest makes metadata explicit and auditable.

Output:
  data/metadata/documents_manifest.csv
"""

from __future__ import annotations

import hashlib
from pathlib import Path
import pandas as pd

# Allow running as a script from repo root
import sys
sys.path.append(str(Path(__file__).resolve().parent.parent))

from src.data_ingestion import extract_metadata_from_path  # noqa: E402


def file_stats(path: Path) -> dict:
    content = path.read_text(encoding="utf-8", errors="ignore")
    words = content.split()
    return {
        "word_count": len(words),
        "char_count": len(content),
        "line_count": content.count("\n") + 1 if content else 0,
        "file_hash_md5": hashlib.md5(content.encode("utf-8", errors="ignore")).hexdigest(),
    }


def stable_doc_id(rel_path: str, file_hash_md5: str) -> str:
    # Deterministic across machines; changes if file content changes.
    raw = f"{rel_path}::{file_hash_md5}".encode("utf-8")
    return hashlib.sha1(raw).hexdigest()[:16]


def main():
    repo_root = Path(__file__).resolve().parent.parent
    raw_dir = repo_root / "data" / "raw"
    out_path = repo_root / "data" / "metadata" / "documents_manifest.csv"
    out_path.parent.mkdir(parents=True, exist_ok=True)

    rows = []
    for p in raw_dir.rglob("*.txt"):
        rel_path = p.relative_to(repo_root).as_posix()
        meta = extract_metadata_from_path(rel_path)
        stats = file_stats(p)
        doc_id = stable_doc_id(rel_path, stats["file_hash_md5"])
        author = meta.get("author", "unknown")
        file_stem = meta.get("file_stem")
        # Keep consistent with src.data_ingestion.generate_metadata_csv
        text_id = f"{author}_{file_stem}" if file_stem else author

        rows.append(
            {
                "doc_id": doc_id,
                "file_path": rel_path,              # path used by pipeline
                "filename": meta.get("filename"),
                "file_stem": meta.get("file_stem"),
                "category": meta.get("category"),
                "subcategory": meta.get("subcategory", "none"),
                "author": author,
                "text_id": text_id,
                "edition": meta.get("edition", ""),
                **stats,
                "is_too_short": stats["word_count"] < 1000,
            }
        )

    df = pd.DataFrame(rows).sort_values(["category", "author", "filename"])
    df.to_csv(out_path, index=False)
    print(f"Wrote {len(df)} rows to {out_path}")
    # Minimal, objective diagnostics
    print("\nTop categories:")
    print(df["category"].value_counts().head(10).to_string())
    print("\nDocs flagged as too short (<1000 words):", int(df["is_too_short"].sum()))


if __name__ == "__main__":
    main()


