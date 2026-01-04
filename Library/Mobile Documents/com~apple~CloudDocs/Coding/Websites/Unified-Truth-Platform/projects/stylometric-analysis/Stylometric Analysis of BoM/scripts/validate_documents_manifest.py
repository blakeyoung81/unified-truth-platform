#!/usr/bin/env python3
"""
Validate the canonical document manifest.

Checks (objective):
- uniqueness of doc_id and file_path
- required columns present
- category values are within the known taxonomy
- flags extremely short docs that can distort stylometry
"""

from __future__ import annotations

from pathlib import Path
import sys
import pandas as pd


ALLOWED_CATEGORIES = {"book_of_mormon", "contending_authors", "control_corpora"}


def main():
    repo_root = Path(__file__).resolve().parent.parent
    manifest_path = repo_root / "data" / "metadata" / "documents_manifest.csv"
    if not manifest_path.exists():
        print(f"Manifest not found: {manifest_path}")
        print("Run: python3 scripts/build_documents_manifest.py")
        sys.exit(1)

    df = pd.read_csv(manifest_path)

    required = {"doc_id", "file_path", "category", "author", "text_id", "word_count"}
    missing_cols = sorted(required - set(df.columns))
    if missing_cols:
        print("FAIL: missing required columns:", missing_cols)
        sys.exit(2)

    dup_doc_id = int(df["doc_id"].duplicated().sum())
    dup_file_path = int(df["file_path"].duplicated().sum())

    bad_categories = sorted(set(df["category"].dropna()) - ALLOWED_CATEGORIES)
    too_short = df[df["word_count"] < 1000]
    tiny = df[df["word_count"] < 200]

    print("### Manifest validation")
    print(f"- Rows: {len(df)}")
    print(f"- Duplicate doc_id: {dup_doc_id}")
    print(f"- Duplicate file_path: {dup_file_path}")
    print(f"- Unknown categories: {bad_categories if bad_categories else 'None'}")
    print(f"- Docs <1000 words: {len(too_short)}")
    print(f"- Docs <200 words: {len(tiny)}")

    if dup_doc_id or dup_file_path or bad_categories:
        print("\nFAIL: fix the issues above before running analysis.")
        sys.exit(3)

    print("\nOK")


if __name__ == "__main__":
    main()


