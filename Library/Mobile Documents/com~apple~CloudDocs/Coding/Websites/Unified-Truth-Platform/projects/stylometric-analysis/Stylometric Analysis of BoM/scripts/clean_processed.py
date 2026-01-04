#!/usr/bin/env python3
"""
Clean generated artifacts (processed chunks, feature matrices, results, dashboard data).

Objective:
- Makes runs reproducible (no mixing old/new outputs).
- Useful after changing chunk_id schemes or feature columns.

This does NOT delete raw data.
"""

from __future__ import annotations

import argparse
from pathlib import Path
import shutil


def rm_path(p: Path):
    if not p.exists():
        return
    if p.is_dir():
        shutil.rmtree(p)
    else:
        p.unlink()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--all", action="store_true", help="Remove processed + results + dashboard data")
    parser.add_argument("--processed", action="store_true", help="Remove data/processed")
    parser.add_argument("--results", action="store_true", help="Remove results/*.csv and results/data.js")
    parser.add_argument("--dashboard", action="store_true", help="Remove public/data.js and results/data.js")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent

    do_processed = args.all or args.processed
    do_results = args.all or args.results
    do_dashboard = args.all or args.dashboard

    if not (do_processed or do_results or do_dashboard):
        parser.error("Choose one: --all / --processed / --results / --dashboard")

    if do_processed:
        rm_path(repo_root / "data" / "processed")
        print("Removed data/processed/")

    if do_results:
        # Keep HTML reports; remove CSV outputs + data.js
        results_dir = repo_root / "results"
        for p in results_dir.glob("*.csv"):
            rm_path(p)
        rm_path(results_dir / "data.js")
        print("Removed results/*.csv and results/data.js")

    if do_dashboard:
        rm_path(repo_root / "public" / "data.js")
        rm_path(repo_root / "results" / "data.js")
        print("Removed public/data.js and results/data.js")


if __name__ == "__main__":
    main()


