"""
Edition Comparison Analysis
Compare different Book of Mormon editions to track changes over time.
Analyzes word-level differences, wherefore/therefore patterns, and stylistic drift.
"""

import re
import pandas as pd
from pathlib import Path
from collections import Counter
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class EditionComparison:
    def __init__(self, data_dir="data"):
        self.data_dir = Path(data_dir)
        self.raw_dir = self.data_dir / "raw" / "book_of_mormon" / "editions"
        self.meta_dir = self.data_dir / "metadata"
    
    def load_edition(self, edition_year):
        """Load a specific edition by year."""
        path = self.raw_dir / f"bom_{edition_year}.txt"
        if not path.exists():
            logger.warning(f"Edition {edition_year} not found at {path}")
            return None
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            return f.read()
    
    def get_available_editions(self):
        """Get list of available edition years."""
        editions = []
        for path in self.raw_dir.glob("bom_*.txt"):
            match = re.search(r'bom_(\d{4})\.txt', path.name)
            if match:
                editions.append(int(match.group(1)))
        return sorted(editions)
    
    def count_words(self, text):
        """Count total words in text."""
        return len(re.findall(r'\b\w+\b', text.lower()))
    
    def count_wherefore_therefore(self, text):
        """Count wherefore and therefore occurrences."""
        text_lower = text.lower()
        wherefore = len(re.findall(r'\bwherefore\b', text_lower))
        therefore = len(re.findall(r'\btherefore\b', text_lower))
        return wherefore, therefore
    
    def calculate_word_differences(self, text1, text2):
        """
        Calculate word-level differences between two texts.
        Returns: (words_only_in_1, words_only_in_2, common_words, total_diff_count)
        """
        words1 = set(re.findall(r'\b\w+\b', text1.lower()))
        words2 = set(re.findall(r'\b\w+\b', text2.lower()))
        
        only_in_1 = words1 - words2
        only_in_2 = words2 - words1
        common = words1 & words2
        
        return only_in_1, only_in_2, common, len(only_in_1) + len(only_in_2)
    
    def compare_editions(self, edition1_year, edition2_year):
        """
        Compare two editions and return metrics.
        
        Returns:
            dict with comparison metrics
        """
        text1 = self.load_edition(edition1_year)
        text2 = self.load_edition(edition2_year)
        
        if not text1 or not text2:
            return None
        
        # Word counts
        words1 = self.count_words(text1)
        words2 = self.count_words(text2)
        word_diff = words2 - words1
        word_diff_pct = (word_diff / words1 * 100) if words1 > 0 else 0
        
        # Wherefore/Therefore counts
        wf1, th1 = self.count_wherefore_therefore(text1)
        wf2, th2 = self.count_wherefore_therefore(text2)
        
        # Word differences
        only_in_1, only_in_2, common, total_diff = self.calculate_word_differences(text1, text2)
        
        return {
            'edition1': edition1_year,
            'edition2': edition2_year,
            'words1': words1,
            'words2': words2,
            'word_diff': word_diff,
            'word_diff_pct': word_diff_pct,
            'wherefore1': wf1,
            'therefore1': th1,
            'wherefore2': wf2,
            'therefore2': th2,
            'wherefore_diff': wf2 - wf1,
            'therefore_diff': th2 - th1,
            'unique_words_only_in_1': len(only_in_1),
            'unique_words_only_in_2': len(only_in_2),
            'common_words': len(common),
            'total_word_differences': total_diff
        }
    
    def analyze_all_editions(self):
        """
        Compare all editions pairwise and generate comprehensive analysis.
        
        Returns:
            dict with:
            - editions: list of available editions
            - comparisons: list of pairwise comparisons
            - wherefore_therefore_by_edition: dict mapping edition -> (wherefore, therefore)
            - word_counts_by_edition: dict mapping edition -> word_count
        """
        editions = self.get_available_editions()
        logger.info(f"Found {len(editions)} editions: {editions}")
        
        if len(editions) < 2:
            logger.warning("Need at least 2 editions for comparison")
            return None
        
        comparisons = []
        wherefore_therefore = {}
        word_counts = {}
        
        # Analyze each edition
        for edition in editions:
            text = self.load_edition(edition)
            if text:
                word_counts[edition] = self.count_words(text)
                wf, th = self.count_wherefore_therefore(text)
                wherefore_therefore[edition] = {'wherefore': wf, 'therefore': th}
        
        # Compare each pair
        for i, ed1 in enumerate(editions):
            for ed2 in editions[i+1:]:
                comp = self.compare_editions(ed1, ed2)
                if comp:
                    comparisons.append(comp)
        
        return {
            'editions': editions,
            'comparisons': comparisons,
            'wherefore_therefore_by_edition': wherefore_therefore,
            'word_counts_by_edition': word_counts
        }
    
    def get_wherefore_therefore_trend(self):
        """
        Get wherefore/therefore counts for each edition as a trend.
        Useful for visualizing changes over time.
        
        Returns:
            dict with 'editions', 'wherefore', 'therefore' lists
        """
        editions = self.get_available_editions()
        wherefore_list = []
        therefore_list = []
        edition_list = []
        
        for edition in sorted(editions):
            text = self.load_edition(edition)
            if text:
                wf, th = self.count_wherefore_therefore(text)
                edition_list.append(edition)
                wherefore_list.append(wf)
                therefore_list.append(th)
        
        return {
            'editions': edition_list,
            'wherefore': wherefore_list,
            'therefore': therefore_list
        }


def analyze_editions():
    """Main function to run edition comparison analysis."""
    logger.info("Starting Edition Comparison Analysis...")
    comparator = EditionComparison()
    results = comparator.analyze_all_editions()
    
    if not results:
        logger.warning("No edition comparison results generated")
        return {}
    
    # Also get wherefore/therefore trend
    trend = comparator.get_wherefore_therefore_trend()
    
    return {
        'editions': results['editions'],
        'comparisons': results['comparisons'],
        'wherefore_therefore_by_edition': results['wherefore_therefore_by_edition'],
        'word_counts_by_edition': results['word_counts_by_edition'],
        'wherefore_therefore_trend': trend
    }


if __name__ == "__main__":
    results = analyze_editions()
    if results:
        print(f"\n=== Edition Comparison Results ===")
        print(f"Editions analyzed: {results['editions']}")
        print(f"\nWord counts by edition:")
        for ed, count in sorted(results['word_counts_by_edition'].items()):
            print(f"  {ed}: {count:,} words")
        print(f"\nWherefore/Therefore by edition:")
        for ed in sorted(results['wherefore_therefore_by_edition'].keys()):
            wf = results['wherefore_therefore_by_edition'][ed]['wherefore']
            th = results['wherefore_therefore_by_edition'][ed]['therefore']
            print(f"  {ed}: wherefore={wf}, therefore={th}")
        print(f"\nTotal comparisons: {len(results['comparisons'])}")

