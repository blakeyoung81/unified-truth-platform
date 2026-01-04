
import re
from pathlib import Path

INPUT_PATH = Path("data/raw/control_corpora/speculative_sources/ethan_smith/view_of_the_hebrews.txt")

def clean_voh():
    if not INPUT_PATH.exists():
        print("File not found.")
        return

    with open(INPUT_PATH, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    cleaned_lines = []
    start_found = False
    
    # Heuristic: Start after "CHAPTER 1." or "Introduction"
    # Looking at the file content, "Introduction" is at line 119.
    # "CHAPTER 1." is at 205.
    # Let's start at Introduction to capture maximum text.
    
    for line in lines:
        stripped = line.strip()
        
        # Detect Start
        if "INTRODUCTION" in stripped.upper() and not start_found:
            start_found = True
        
        if not start_found:
            continue
            
        # Basic Filters
        if not stripped: continue
        if stripped.isdigit(): continue # Page numbers
        if len(stripped) < 3: continue # Artifacts
        
        # Specific Artifacts from this OCR
        if "Digitized by" in stripped: continue
        if "archive.org" in stripped: continue
        
        cleaned_lines.append(stripped)

    # Join and save
    text = " ".join(cleaned_lines)
    
    # Save back
    with open(INPUT_PATH, 'w', encoding='utf-8') as f:
        f.write(text)
    
    print(f"Cleaned {len(lines)} lines down to {len(text)} chars.")

if __name__ == "__main__":
    clean_voh()
