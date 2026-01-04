"""
Verse Alignment Module
Port of bomdb's verse alignment algorithm to Python.
Aligns raw Book of Mormon text to standard verse numbers (1 Nephi 1:1, etc.)
"""

import re
import sqlite3
from pathlib import Path
from typing import List, Dict, Tuple, Optional
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class VerseAlignment:
    def __init__(self, bomdb_path="/tmp/bomdb/data/book_of_mormon.db", data_dir="data"):
        """
        Initialize verse alignment with bomdb database.
        
        Args:
            bomdb_path: Path to bomdb SQLite database
            data_dir: Local data directory
        """
        self.bomdb_path = Path(bomdb_path)
        self.data_dir = Path(data_dir)
        self.raw_dir = self.data_dir / "raw" / "book_of_mormon"
        
        # Load verse structure from bomdb
        self.verse_structure = self._load_verse_structure()
        self.book_names = self._load_book_names()
    
    def _load_verse_structure(self):
        """Load verse structure (book, chapter, verse) from bomdb."""
        if not self.bomdb_path.exists():
            logger.warning(f"bomdb database not found at {self.bomdb_path}")
            return []
        
        conn = sqlite3.connect(self.bomdb_path)
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT v.verse_id, b.book_name, v.verse_chapter, v.verse_number, c.content_body
            FROM verses v
            JOIN books b ON v.book_id = b.book_id
            LEFT JOIN contents c ON v.verse_id = c.verse_id AND c.edition_id = 2
            WHERE v.verse_chapter IS NOT NULL AND v.verse_number IS NOT NULL
            ORDER BY b.book_id, v.verse_chapter, v.verse_number
        """)
        
        verses = []
        for verse_id, book_name, chapter, verse_num, content in cursor.fetchall():
            verses.append({
                'verse_id': verse_id,
                'book': book_name,
                'chapter': chapter,
                'verse': verse_num,
                'reference': f"{book_name} {chapter}:{verse_num}",
                'standard_text': content.lower() if content else None
            })
        
        conn.close()
        logger.info(f"Loaded {len(verses)} verse structures from bomdb")
        return verses
    
    def _load_book_names(self):
        """Load book name mappings."""
        if not self.bomdb_path.exists():
            return {}
        
        conn = sqlite3.connect(self.bomdb_path)
        cursor = conn.cursor()
        cursor.execute("SELECT book_id, book_name FROM books ORDER BY book_id")
        books = {bid: name for bid, name in cursor.fetchall()}
        conn.close()
        return books
    
    def normalize_text(self, text):
        """Normalize text for comparison (lowercase, remove extra whitespace)."""
        text = text.lower()
        text = re.sub(r'\s+', ' ', text)
        return text.strip()
    
    def find_verse_matches(self, text, min_similarity=0.8):
        """
        Find verse matches in text using fuzzy matching.
        
        Args:
            text: Input text to align
            min_similarity: Minimum similarity threshold (0-1)
        
        Returns:
            List of (verse_ref, start_pos, end_pos, similarity) tuples
        """
        text_normalized = self.normalize_text(text)
        matches = []
        
        for verse in self.verse_structure:
            if not verse['standard_text']:
                continue
            
            std_text = self.normalize_text(verse['standard_text'])
            if not std_text:
                continue
            
            # Simple substring matching (can be enhanced with fuzzy matching)
            if std_text in text_normalized:
                start = text_normalized.find(std_text)
                end = start + len(std_text)
                similarity = 1.0
                matches.append({
                    'verse_ref': verse['reference'],
                    'book': verse['book'],
                    'chapter': verse['chapter'],
                    'verse': verse['verse'],
                    'start': start,
                    'end': end,
                    'similarity': similarity,
                    'text': std_text[:100]  # First 100 chars for debugging
                })
            # Try partial matches (first 50 chars)
            elif len(std_text) > 50:
                partial = std_text[:50]
                if partial in text_normalized:
                    start = text_normalized.find(partial)
                    end = start + len(std_text) if start + len(std_text) <= len(text_normalized) else len(text_normalized)
                    similarity = 0.7  # Lower confidence for partial match
                    matches.append({
                        'verse_ref': verse['reference'],
                        'book': verse['book'],
                        'chapter': verse['chapter'],
                        'verse': verse['verse'],
                        'start': start,
                        'end': end,
                        'similarity': similarity,
                        'text': partial
                    })
        
        # Sort by position in text
        matches.sort(key=lambda x: x['start'])
        return matches
    
    def align_text_to_verses(self, text, edition_year=None):
        """
        Align a text file to verse numbers.
        
        Args:
            text: Raw text content
            edition_year: Optional edition year for reference
        
        Returns:
            List of aligned verses with positions
        """
        matches = self.find_verse_matches(text)
        
        # Group by book and chapter
        aligned = []
        current_book = None
        current_chapter = None
        
        for match in matches:
            if match['book'] != current_book:
                current_book = match['book']
                current_chapter = None
            
            if match['chapter'] != current_chapter:
                current_chapter = match['chapter']
            
            aligned.append(match)
        
        logger.info(f"Aligned {len(aligned)} verses from text")
        return aligned
    
    def extract_verse_text(self, text, verse_ref):
        """
        Extract text for a specific verse reference.
        
        Args:
            text: Full text
            verse_ref: Verse reference like "1 Nephi 1:1"
        
        Returns:
            Extracted verse text or None
        """
        matches = self.find_verse_matches(text)
        for match in matches:
            if match['verse_ref'] == verse_ref:
                return text[match['start']:match['end']]
        return None


def align_bom_text(text_path, bomdb_path="/tmp/bomdb/data/book_of_mormon.db"):
    """
    Convenience function to align a BoM text file.
    
    Args:
        text_path: Path to text file
        bomdb_path: Path to bomdb database
    
    Returns:
        List of aligned verses
    """
    aligner = VerseAlignment(bomdb_path=bomdb_path)
    
    with open(text_path, 'r', encoding='utf-8', errors='ignore') as f:
        text = f.read()
    
    return aligner.align_text_to_verses(text)


if __name__ == "__main__":
    # Test alignment
    aligner = VerseAlignment()
    if aligner.verse_structure:
        print(f"Loaded {len(aligner.verse_structure)} verse structures")
        print(f"Sample verses:")
        for v in aligner.verse_structure[:5]:
            print(f"  {v['reference']}: {v['standard_text'][:60] if v['standard_text'] else 'N/A'}...")
    else:
        print("No verse structures loaded. Check bomdb database path.")

