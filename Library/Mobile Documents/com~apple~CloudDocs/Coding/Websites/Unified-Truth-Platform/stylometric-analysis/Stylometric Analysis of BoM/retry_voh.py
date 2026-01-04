
import requests
from pathlib import Path
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Alternative URL found via search heuristic
URL = "https://archive.org/stream/ViewOfTheHebrews1823/ViewOfTheHebrews1823_djvu.txt"
FILE_PATH = Path("data/raw/control_corpora/speculative_sources/ethan_smith/view_of_the_hebrews.txt")

def download():
    FILE_PATH.parent.mkdir(parents=True, exist_ok=True)
    try:
        logger.info(f"Downloading from {URL}...")
        response = requests.get(URL, timeout=30)
        response.raise_for_status()
        with open(FILE_PATH, 'w', encoding='utf-8') as f:
            f.write(response.text)
        logger.info("Success!")
    except Exception as e:
        logger.error(f"Failed: {e}")

if __name__ == "__main__":
    download()
