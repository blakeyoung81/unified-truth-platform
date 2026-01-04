#!/usr/bin/env python3
"""
Extract multiple Book of Mormon editions from bomdb SQLite database.
Exports each edition as a complete text file.
"""

import sqlite3
from pathlib import Path
import sys

# Allow running from repo root
sys.path.append(str(Path(__file__).resolve().parent.parent))

def extract_editions(db_path, output_dir):
    """
    Extract all editions from bomdb database and save as text files.
    
    Args:
        db_path: Path to bomdb SQLite database
        output_dir: Directory to save extracted editions
    """
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Get all editions
    cursor.execute("""
        SELECT edition_id, edition_year, edition_name 
        FROM editions 
        ORDER BY edition_year
    """)
    editions = cursor.fetchall()
    
    print(f"Found {len(editions)} editions:")
    for ed_id, year, name in editions:
        print(f"  - {year}: {name}")
    
    # Get book names
    cursor.execute("SELECT book_id, book_name FROM books ORDER BY book_id")
    book_names = {bid: name for bid, name in cursor.fetchall()}
    
    # Extract each edition
    for edition_id, edition_year, edition_name in editions:
        print(f"\nExtracting {edition_year} ({edition_name})...")
        
        # Get all verses for this edition, ordered by book/chapter/verse
        cursor.execute("""
            SELECT c.verse_id, c.content_body, v.book_id, v.verse_chapter, v.verse_number
            FROM contents c
            JOIN verses v ON c.verse_id = v.verse_id
            WHERE c.edition_id = ?
            ORDER BY v.book_id, v.verse_chapter, v.verse_number
        """, (edition_id,))
        
        verses = cursor.fetchall()
        print(f"  Found {len(verses)} verses")
        
        if not verses:
            print(f"  Warning: No content found for {edition_year}")
            continue
        
        # Build full text
        full_text = []
        current_book = None
        current_chapter = None
        
        for verse_id, content, book_id, verse_chapter, verse_number in verses:
            book_name = book_names.get(book_id, f"Book{book_id}")
            
            # Skip if chapter/verse is None (headings)
            if verse_chapter is None or verse_number is None:
                continue
            
            # Add book header
            if book_name != current_book:
                if current_book is not None:
                    full_text.append("\n")
                full_text.append(f"\n{book_name}\n")
                current_book = book_name
                current_chapter = None
            
            # Add chapter header
            if verse_chapter != current_chapter:
                if current_chapter is not None:
                    full_text.append("\n")
                full_text.append(f"\nChapter {verse_chapter}\n")
                current_chapter = verse_chapter
            
            # Add verse content
            if content:
                full_text.append(f"{content} ")
        
        # Write to file
        filename = f"bom_{edition_year}.txt"
        output_path = output_dir / filename
        
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(''.join(full_text))
        
        word_count = len(''.join(full_text).split())
        print(f"  Saved to {output_path} ({word_count:,} words)")
    
    conn.close()
    print(f"\nExtraction complete! Files saved to {output_dir}")

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Extract BoM editions from bomdb")
    parser.add_argument("--db", default="/tmp/bomdb/data/book_of_mormon.db",
                       help="Path to bomdb SQLite database")
    parser.add_argument("--output", default="data/raw/book_of_mormon/editions",
                       help="Output directory for extracted editions")
    
    args = parser.parse_args()
    
    if not Path(args.db).exists():
        print(f"Error: Database not found at {args.db}")
        print("Please clone bomdb repository first:")
        print("  git clone https://github.com/wordtreefoundation/bomdb.git /tmp/bomdb")
        sys.exit(1)
    
    extract_editions(args.db, args.output)

