#!/usr/bin/env python3
"""
Download missing public domain texts for BoM stylometric analysis
"""
import os
import requests
import re
from pathlib import Path

def clean_gutenberg_text(text):
    """Remove Project Gutenberg headers and footers"""
    # Find start marker
    start_markers = [
        "*** START OF THE PROJECT GUTENBERG EBOOK",
        "*** START OF THIS PROJECT GUTENBERG EBOOK",
        "***START**THE SMALL PRINT",
    ]
    
    start_pos = 0
    for marker in start_markers:
        pos = text.find(marker)
        if pos != -1:
            # Find end of line after marker
            start_pos = text.find('\n', pos) + 1
            break
    
    # Find end marker
    end_markers = [
        "*** END OF THE PROJECT GUTENBERG EBOOK",
        "*** END OF THIS PROJECT GUTENBERG EBOOK",
        "***END**THE SMALL PRINT",
        "End of the Project Gutenberg",
    ]
    
    end_pos = len(text)
    for marker in end_markers:
        pos = text.find(marker)
        if pos != -1:
            end_pos = pos
            break
    
    # Extract clean text
    if start_pos < end_pos:
        clean_text = text[start_pos:end_pos].strip()
    else:
        clean_text = text.strip()
    
    return clean_text

def download_text(url, output_path, title):
    """Download and clean a text file from Project Gutenberg"""
    print(f"📖 Downloading: {title}")
    try:
        response = requests.get(url, timeout=30)
        response.raise_for_status()
        
        # Clean the text
        clean_text = clean_gutenberg_text(response.text)
        
        # Ensure directory exists
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        
        # Write clean text
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(clean_text)
        
        # Count words
        word_count = len(clean_text.split())
        print(f"✅ Success: {title} ({word_count:,} words)")
        return True
        
    except Exception as e:
        print(f"❌ Failed: {title} - {str(e)}")
        return False

def main():
    """Download all missing texts"""
    base_path = Path.cwd() / "data" / "raw" / "control_corpora"
    
    print("🚀 Downloading missing public domain texts...")
    print("=" * 50)
    
    # Download list: (URL, path, title)
    downloads = [
        # King James Bible (complete)
        ("https://www.gutenberg.org/files/10/10-0.txt", 
         base_path / "king_james_version" / "kjv_complete.txt", 
         "King James Bible (Complete)"),
        
        # Additional Jane Austen
        ("https://www.gutenberg.org/files/141/141-0.txt",
         base_path / "19th_century_novelists" / "jane_austen" / "mansfield_park.txt",
         "Mansfield Park - Jane Austen"),
        
        ("https://www.gutenberg.org/files/121/121-0.txt",
         base_path / "19th_century_novelists" / "jane_austen" / "northanger_abbey.txt", 
         "Northanger Abbey - Jane Austen"),
        
        # Additional Walter Scott
        ("https://www.gutenberg.org/files/5998/5998-0.txt",
         base_path / "19th_century_novelists" / "walter_scott" / "kenilworth.txt",
         "Kenilworth - Walter Scott"),
         
        ("https://www.gutenberg.org/files/7005/7005-0.txt",
         base_path / "19th_century_novelists" / "walter_scott" / "guy_mannering.txt",
         "Guy Mannering - Walter Scott"),
        
        # Additional James Fenimore Cooper
        ("https://www.gutenberg.org/files/27681/27681-0.txt",
         base_path / "19th_century_novelists" / "james_fenimore_cooper" / "last_of_mohicans_full.txt",
         "The Last of the Mohicans (Full) - Cooper"),
         
        ("https://www.gutenberg.org/files/3070/3070-0.txt",
         base_path / "19th_century_novelists" / "james_fenimore_cooper" / "the_deerslayer.txt",
         "The Deerslayer - Cooper"),
        
        # Additional Charles Dickens
        ("https://www.gutenberg.org/files/46/46-0.txt",
         base_path / "19th_century_novelists" / "charles_dickens" / "a_christmas_carol.txt",
         "A Christmas Carol - Dickens"),
         
        ("https://www.gutenberg.org/files/766/766-0.txt",
         base_path / "19th_century_novelists" / "charles_dickens" / "david_copperfield.txt",
         "David Copperfield - Dickens"),
        
        # American Authors
        ("https://www.gutenberg.org/files/77/77-0.txt",
         base_path / "19th_century_novelists" / "nathaniel_hawthorne" / "scarlet_letter.txt",
         "The Scarlet Letter - Hawthorne"),
         
        ("https://www.gutenberg.org/files/512/512-0.txt",
         base_path / "19th_century_novelists" / "nathaniel_hawthorne" / "house_seven_gables.txt",
         "House of Seven Gables - Hawthorne"),
        
        # Edgar Allan Poe
        ("https://www.gutenberg.org/files/2147/2147-0.txt",
         base_path / "19th_century_novelists" / "edgar_allan_poe" / "tales_of_mystery.txt",
         "Tales of Mystery - Poe"),
         
        # Additional Washington Irving  
        ("https://www.gutenberg.org/files/5408/5408-0.txt",
         base_path / "19th_century_novelists" / "washington_irving" / "tales_of_traveller_full.txt",
         "Tales of a Traveller (Full) - Irving"),
        
        # Maria Edgeworth additional
        ("https://www.gutenberg.org/files/9455/9455-0.txt",
         base_path / "19th_century_novelists" / "maria_edgeworth" / "belinda.txt",
         "Belinda - Edgeworth"),
    ]
    
    # Execute downloads
    successful = 0
    total = len(downloads)
    
    for url, path, title in downloads:
        if download_text(url, path, title):
            successful += 1
    
    print("=" * 50)
    print(f"📊 Download Summary:")
    print(f"   ✅ Successful: {successful}/{total}")
    print(f"   📁 Total files in corpus: {len(list(base_path.rglob('*.txt')))}")
    
    # Calculate total words
    total_words = 0
    for txt_file in base_path.rglob('*.txt'):
        try:
            with open(txt_file, 'r', encoding='utf-8') as f:
                content = f.read()
                words = len(content.split())
                total_words += words
        except:
            pass
    
    print(f"   📝 Total words: {total_words:,}")
    print("")
    print("🎯 Next steps:")
    print("   1. Run: jupyter notebook notebooks/01_data_ingestion.ipynb")
    print("   2. Begin stylometric analysis!")

if __name__ == "__main__":
    main()
