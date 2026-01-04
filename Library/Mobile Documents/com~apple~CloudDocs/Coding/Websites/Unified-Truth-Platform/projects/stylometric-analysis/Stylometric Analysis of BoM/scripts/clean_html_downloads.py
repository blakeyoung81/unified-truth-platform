import os
from bs4 import BeautifulSoup
import re

def clean_html_file(input_path, output_path):
    print(f"Cleaning {input_path}...")
    try:
        with open(input_path, 'r', encoding='utf-8', errors='ignore') as f:
            html_content = f.read()
        
        soup = BeautifulSoup(html_content, 'html.parser')
        text = soup.get_text(separator='\n\n')
        
        # Basic cleaning
        text = re.sub(r'\n\s*\n', '\n\n', text)
        text = text.strip()
        
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(text)
        print(f"Saved cleaned text to {output_path}")
    except Exception as e:
        print(f"Error processing {input_path}: {e}")

if __name__ == "__main__":
    base_dir = "data/raw/contending_authors"
    
    # Spalding
    spalding_in = os.path.join(base_dir, "solomon_spalding/manuscript_story.html")
    spalding_out = os.path.join(base_dir, "solomon_spalding/manuscript_story.txt")
    if os.path.exists(spalding_in):
        clean_html_file(spalding_in, spalding_out)
        
    # Rigdon
    rigdon_in = os.path.join(base_dir, "sidney_rigdon/oration_1838.html")
    rigdon_out = os.path.join(base_dir, "sidney_rigdon/fourth_of_july_oration_1838.txt")
    if os.path.exists(rigdon_in):
        clean_html_file(rigdon_in, rigdon_out)
