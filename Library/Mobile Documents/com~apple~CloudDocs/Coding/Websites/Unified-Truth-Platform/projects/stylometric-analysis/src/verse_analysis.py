"""
Verse-Level Analysis Module
Extract features at verse granularity and track wherefore/therefore usage by verse.
"""

import re
import sys
from pathlib import Path
from collections import Counter
import pandas as pd
import logging
import sqlite3

# Allow imports from src
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from src.verse_alignment import VerseAlignment

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class VerseAnalysis:
    def __init__(self, bomdb_path="/tmp/bomdb/data/book_of_mormon.db", data_dir="data"):
        """
        Initialize verse-level analysis.
        
        Args:
            bomdb_path: Path to bomdb SQLite database
            data_dir: Local data directory
        """
        self.aligner = VerseAlignment(bomdb_path=bomdb_path, data_dir=data_dir)
        self.bomdb_path = Path(bomdb_path)
        self.data_dir = Path(data_dir)
        self.raw_dir = self.data_dir / "raw" / "book_of_mormon"
    
    def analyze_verse(self, verse_text):
        """
        Analyze a single verse for features.
        
        Returns:
            dict with verse features
        """
        if not verse_text:
            return {}
        
        text_lower = verse_text.lower()
        
        # Word count
        words = re.findall(r'\b\w+\b', text_lower)
        word_count = len(words)
        
        # Wherefore/Therefore counts
        wherefore_count = len(re.findall(r'\bwherefore\b', text_lower))
        therefore_count = len(re.findall(r'\btherefore\b', text_lower))
        
        # Sentence count
        sentences = re.split(r'[.!?]+', verse_text)
        sentence_count = len([s for s in sentences if s.strip()])
        
        # Average sentence length
        avg_sentence_length = word_count / sentence_count if sentence_count > 0 else 0
        
        # Function words (common ones)
        function_words = ['the', 'and', 'of', 'to', 'a', 'in', 'that', 'it', 'is', 'was', 'for', 'as', 'with', 'his', 'he', 'on', 'be', 'at', 'by', 'not', 'this', 'but', 'from', 'they', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their']
        function_word_count = sum(1 for w in words if w in function_words)
        function_word_ratio = function_word_count / word_count if word_count > 0 else 0
        
        return {
            'word_count': word_count,
            'wherefore_count': wherefore_count,
            'therefore_count': therefore_count,
            'sentence_count': sentence_count,
            'avg_sentence_length': avg_sentence_length,
            'function_word_count': function_word_count,
            'function_word_ratio': function_word_ratio
        }
    
    def analyze_by_verse(self, text, edition_year=None):
        """
        Analyze text verse-by-verse using alignment.
        
        Args:
            text: Full text content
            edition_year: Optional edition year
        
        Returns:
            List of verse analyses with verse references
        """
        # Align text to verses
        aligned = self.aligner.align_text_to_verses(text, edition_year)
        
        verse_analyses = []
        text_normalized = self.aligner.normalize_text(text)
        
        for match in aligned:
            # Extract verse text
            verse_text = text[match['start']:match['end']] if match['end'] <= len(text) else text[match['start']:]
            
            # Analyze verse
            features = self.analyze_verse(verse_text)
            
            verse_analyses.append({
                'verse_ref': match['verse_ref'],
                'book': match['book'],
                'chapter': match['chapter'],
                'verse': match['verse'],
                'similarity': match['similarity'],
                **features
            })
        
        return verse_analyses
    
    def get_wherefore_therefore_by_book(self, verse_analyses):
        """
        Aggregate wherefore/therefore counts by book.
        
        Returns:
            dict mapping book name -> {wherefore: count, therefore: count}
        """
        by_book = {}
        
        for analysis in verse_analyses:
            book = analysis['book']
            if book not in by_book:
                by_book[book] = {'wherefore': 0, 'therefore': 0}
            
            by_book[book]['wherefore'] += analysis.get('wherefore_count', 0)
            by_book[book]['therefore'] += analysis.get('therefore_count', 0)
        
        return by_book
    
    def get_wherefore_therefore_trend(self, verse_analyses):
        """
        Get wherefore/therefore trend across verses (for visualization).
        
        Returns:
            dict with 'verse_indices', 'wherefore', 'therefore' lists
        """
        verse_indices = []
        wherefore_list = []
        therefore_list = []
        
        for i, analysis in enumerate(verse_analyses):
            verse_indices.append(i)
            wherefore_list.append(analysis.get('wherefore_count', 0))
            therefore_list.append(analysis.get('therefore_count', 0))
        
        return {
            'verse_indices': verse_indices,
            'wherefore': wherefore_list,
            'therefore': therefore_list
        }
    
    def analyze_edition(self, edition_year):
        """
        Analyze a specific BoM edition verse-by-verse.
        
        Args:
            edition_year: Edition year (e.g., 1829, 1830)
        
        Returns:
            dict with verse analyses and aggregations
        """
        path = self.raw_dir / "editions" / f"bom_{edition_year}.txt"
        if not path.exists():
            logger.warning(f"Edition {edition_year} not found at {path}")
            return None
        
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            text = f.read()
        
        verse_analyses = self.analyze_by_verse(text, edition_year)
        by_book = self.get_wherefore_therefore_by_book(verse_analyses)
        trend = self.get_wherefore_therefore_trend(verse_analyses)
        
        # Get Bible references
        references = self.get_bible_references()
        
        return {
            'edition': edition_year,
            'total_verses': len(verse_analyses),
            'verse_analyses': verse_analyses,
            'wherefore_therefore_by_book': by_book,
            'wherefore_therefore_trend': trend,
            'bible_references': references
        }
    
    def get_bible_references(self):
        """
        Extract Bible references from bomdb refs table.
        Creates mapping: BoM verse → Bible verse(s)
        
        Returns:
            dict mapping BoM verse_ref -> list of Bible references
        """
        if not self.bomdb_path.exists():
            logger.warning(f"bomdb database not found at {self.bomdb_path}")
            return {}
        
        conn = sqlite3.connect(self.bomdb_path)
        cursor = conn.cursor()
        
        # Get all Bible references (ref_name contains "Bible-OT" or "Bible-NT")
        cursor.execute("""
            SELECT v.verse_id, b.book_name, v.verse_chapter, v.verse_number,
                   r.ref_name, r.ref_book, r.ref_chapter, r.ref_verse
            FROM refs r
            JOIN verses v ON r.verse_id = v.verse_id
            JOIN books b ON v.book_id = b.book_id
            WHERE r.ref_name LIKE 'Bible-%'
            ORDER BY v.verse_id, r.ref_id
        """)
        
        references = {}
        for verse_id, bom_book, bom_chapter, bom_verse, ref_name, ref_book, ref_chapter, ref_verse in cursor.fetchall():
            bom_ref = f"{bom_book} {bom_chapter}:{bom_verse}"
            bible_ref = f"{ref_book} {ref_chapter}:{ref_verse}"
            
            if bom_ref not in references:
                references[bom_ref] = []
            
            references[bom_ref].append({
                'source': ref_name,
                'bible_reference': bible_ref,
                'book': ref_book,
                'chapter': ref_chapter,
                'verse': ref_verse
            })
        
        conn.close()
        logger.info(f"Loaded {len(references)} BoM verses with Bible references")
        return references


def analyze_verses(edition_year=1830):
    """
    Main function to run verse-level analysis.
    
    Args:
        edition_year: Edition to analyze (default 1830)
    
    Returns:
        dict with analysis results
    """
    logger.info(f"Starting Verse-Level Analysis for edition {edition_year}...")
    analyzer = VerseAnalysis()
    results = analyzer.analyze_edition(edition_year)
    
    if results:
        logger.info(f"Analyzed {results['total_verses']} verses")
        by_book = results['wherefore_therefore_by_book']
        logger.info("Wherefore/Therefore by book:")
        for book, counts in sorted(by_book.items()):
            logger.info(f"  {book}: wherefore={counts['wherefore']}, therefore={counts['therefore']}")
    
    return results


if __name__ == "__main__":
    results = analyze_verses(1830)
    if results:
        print(f"\n=== Verse Analysis Results ===")
        print(f"Edition: {results['edition']}")
        print(f"Total verses analyzed: {results['total_verses']}")
        print(f"\nWherefore/Therefore by book:")
        for book, counts in sorted(results['wherefore_therefore_by_book'].items()):
            print(f"  {book}: wherefore={counts['wherefore']}, therefore={counts['therefore']}")

