"""
Baseline Comparison Module
Compare current analysis results against WordTree Foundation baseline data.
"""

import json
import re
from pathlib import Path
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class BaselineComparison:
    def __init__(self, data_dir="data"):
        self.data_dir = Path(data_dir)
        self.baseline_path = self.data_dir / "metadata" / "baselines" / "pseudobib1830bookofmormon.baseline.json"
    
    def load_baseline(self):
        """Load baseline JSON, handling potential formatting issues."""
        if not self.baseline_path.exists():
            logger.warning(f"Baseline file not found: {self.baseline_path}")
            return None
        
        try:
            with open(self.baseline_path, 'r', encoding='utf-8') as f:
                content = f.read()
                # Fix trailing commas (common JSON issue)
                content = re.sub(r',(\s*[}\]])', r'\1', content)
                return json.loads(content)
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse baseline JSON: {e}")
            return None
        except Exception as e:
            logger.error(f"Error loading baseline: {e}")
            return None
    
    def get_baseline_metadata(self):
        """Extract metadata from baseline."""
        baseline = self.load_baseline()
        if not baseline:
            return None
        
        return baseline.get('_meta', {})
    
    def get_baseline_ngram_frequency(self, ngram_text, n=None):
        """
        Get frequency of a specific n-gram from baseline.
        
        Args:
            ngram_text: The n-gram text (e.g., "and it came to pass")
            n: Optional n-gram size (1-4)
        
        Returns:
            Frequency count or None if not found
        """
        baseline = self.load_baseline()
        if not baseline:
            return None
        
        # Normalize n-gram text
        ngram_normalized = ngram_text.lower().strip()
        
        return baseline.get(ngram_normalized)
    
    def compare_ngram_frequencies(self, current_frequencies, ngram_type='unigram'):
        """
        Compare current n-gram frequencies against baseline.
        
        Args:
            current_frequencies: dict of {ngram: frequency}
            ngram_type: 'unigram', 'bigram', 'trigram', '4gram'
        
        Returns:
            dict with comparison metrics
        """
        baseline = self.load_baseline()
        if not baseline:
            return None
        
        metadata = baseline.get('_meta', {})
        total_baseline_count = metadata.get('book_count', 0)
        
        comparisons = []
        total_current = sum(current_frequencies.values())
        
        for ngram, current_freq in current_frequencies.items():
            baseline_freq = baseline.get(ngram.lower().strip())
            if baseline_freq is not None:
                current_pct = (current_freq / total_current * 100) if total_current > 0 else 0
                baseline_pct = (baseline_freq / total_baseline_count * 100) if total_baseline_count > 0 else 0
                diff = current_pct - baseline_pct
                
                comparisons.append({
                    'ngram': ngram,
                    'current_frequency': current_freq,
                    'baseline_frequency': baseline_freq,
                    'current_percentage': current_pct,
                    'baseline_percentage': baseline_pct,
                    'difference_percentage': diff,
                    'abs_difference': abs(diff)
                })
        
        # Sort by absolute difference
        comparisons.sort(key=lambda x: x['abs_difference'], reverse=True)
        
        return {
            'total_current_ngrams': total_current,
            'total_baseline_ngrams': total_baseline_count,
            'matched_ngrams': len(comparisons),
            'comparisons': comparisons,
            'top_differences': comparisons[:20]  # Top 20 differences
        }
    
    def validate_analysis_result(self, metric_name, current_value, expected_range=None):
        """
        Validate a single analysis metric against baseline expectations.
        
        Args:
            metric_name: Name of the metric
            current_value: Current calculated value
            expected_range: Optional tuple (min, max) for expected range
        
        Returns:
            dict with validation result
        """
        baseline = self.load_baseline()
        if not baseline:
            return {'valid': False, 'reason': 'Baseline not loaded'}
        
        # This is a placeholder - actual validation would depend on
        # what metrics are stored in the baseline
        metadata = baseline.get('_meta', {})
        
        return {
            'metric': metric_name,
            'current_value': current_value,
            'valid': True,  # Would implement actual validation logic
            'baseline_metadata': metadata
        }


def compare_with_baseline(current_ngram_freqs=None):
    """
    Main function to compare current analysis with baseline.
    
    Args:
        current_ngram_freqs: Optional dict of current n-gram frequencies
    
    Returns:
        dict with comparison results
    """
    logger.info("Starting Baseline Comparison...")
    comparator = BaselineComparison()
    
    baseline = comparator.load_baseline()
    if not baseline:
        logger.warning("Could not load baseline data")
        return {}
    
    metadata = comparator.get_baseline_metadata()
    logger.info(f"Baseline metadata: {metadata}")
    
    results = {
        'baseline_loaded': True,
        'baseline_metadata': metadata
    }
    
    if current_ngram_freqs:
        comparison = comparator.compare_ngram_frequencies(current_ngram_freqs)
        if comparison:
            results['ngram_comparison'] = comparison
    
    return results


if __name__ == "__main__":
    results = compare_with_baseline()
    if results:
        print("\n=== Baseline Comparison Results ===")
        if results.get('baseline_loaded'):
            meta = results.get('baseline_metadata', {})
            print(f"Baseline Description: {meta.get('description', 'N/A')}")
            print(f"Book Count: {meta.get('book_count', 'N/A'):,}")
            print(f"Year Range: {meta.get('book_range_start_year')} - {meta.get('book_range_end_year')}")
        else:
            print("Baseline not loaded")

