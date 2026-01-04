
import os
import requests
from pathlib import Path
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DATA_DIR = Path("data/raw/control_corpora/speculative_sources")
DATA_DIR.mkdir(parents=True, exist_ok=True)

SOURCES = {
    "gilbert_hunt": {
        "title": "the_late_war",
        "url": "https://archive.org/stream/latewarbetweenun00hunt/latewarbetweenun00hunt_djvu.txt"
    },
    "ethan_smith": {
        "title": "view_of_the_hebrews",
        "url": "https://archive.org/stream/viewofhebrewsore00smit/viewofhebrewsore00smit_djvu.txt"
    },
    # New Contemporary Fiction
    "nathaniel_hawthorne": {
        "title": "scarlet_letter",
        "url": "https://www.gutenberg.org/files/25344/25344-0.txt"
    },
    "herman_melville": {
        "title": "moby_dick",
        "url": "https://www.gutenberg.org/files/2701/2701-0.txt"
    },
    "edgar_allan_poe": {
        "title": "fall_of_house_of_usher",
        "url": "https://www.gutenberg.org/cache/epub/932/pg932.txt"
    },
    # New Additions Checkpoint 868
    "mary_shelley": {
        "title": "frankenstein",
        "url": "https://www.gutenberg.org/files/84/84-0.txt"
    },
    "charlotte_bronte": {
        "title": "jane_eyre",
        "url": "https://www.gutenberg.org/files/1260/1260-0.txt"
    },
    "emily_bronte": {
        "title": "wuthering_heights",
        "url": "https://www.gutenberg.org/cache/epub/768/pg768.txt"
    },
    "william_makepeace_thackeray": {
        "title": "vanity_fair",
        "url": "https://www.gutenberg.org/files/599/599-0.txt"
    },
    "ralph_waldo_emerson": {
        "title": "essays",
        "url": "https://www.gutenberg.org/cache/epub/16643/pg16643.txt"
    },
    # New Theological Baseline
    "various_sermons": {
        "title": "worlds_great_sermons_vol4",
        "url": "https://www.gutenberg.org/cache/epub/44411/pg44411.txt"
    }
}

def download_text(author, info):
    url = info['url']
    title = info['title']
    author_dir = DATA_DIR / author
    author_dir.mkdir(exist_ok=True)
    
    file_path = author_dir / f"{title}.txt"
    
    if file_path.exists():
        logger.info(f"Skipping {title}, already exists.")
        return

    logger.info(f"Downloading {title} from {url}...")
    try:
        response = requests.get(url, timeout=30)
        response.raise_for_status()
        
        # Basic cleaning of Archive.org headers usually found in DJVU txt
        text = response.text
        
        # Save
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(text)
        logger.info(f"Saved to {file_path}")
        
    except Exception as e:
        logger.error(f"Failed to download {title}: {e}")

def main():
    for author, info in SOURCES.items():
        download_text(author, info)
    logger.info("Download Complete.")

if __name__ == "__main__":
    main()
