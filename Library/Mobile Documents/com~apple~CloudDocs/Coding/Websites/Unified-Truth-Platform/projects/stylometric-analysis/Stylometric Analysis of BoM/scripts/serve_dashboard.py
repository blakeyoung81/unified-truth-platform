#!/usr/bin/env python3
"""
Serve the static dashboard locally.

Objective:
- The dashboard uses Plotly (browser JS) and a large `data.js`, so it must be served over HTTP.
- This script avoids guessing ports and makes "how do I view the site?" repeatable.
"""

from __future__ import annotations

import argparse
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os


def serve(directory: Path, port: int):
    os.chdir(directory)
    print(f"Serving {directory} at http://127.0.0.1:{port}/")
    httpd = ThreadingHTTPServer(("127.0.0.1", port), SimpleHTTPRequestHandler)
    httpd.serve_forever()


def main():
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--public", action="store_true", help="Serve public/index.html")
    group.add_argument("--results", action="store_true", help="Serve results/dashboard.html")
    parser.add_argument("--port", type=int, default=None)
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    if args.public:
        directory = repo_root / "public"
        port = args.port or 8000
        serve(directory, port)
    else:
        directory = repo_root / "results"
        port = args.port or 8001
        serve(directory, port)


if __name__ == "__main__":
    main()


