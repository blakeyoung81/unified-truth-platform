"""
Enhanced Late War Analysis Module

Repo-verifiable only:
- No external baseline JSONs / odds tables.
- Any "rarity" claims are computed against THIS repo's local corpus
  using `data/metadata/documents_manifest.csv` + `data/raw/**/*.txt`.

Tracks:
- Shared 4-grams and their local doc-frequency
- Thematic keyword parallels
- Simple chiasmus patterns
- Simple hebraism indicators
"""

import re
from pathlib import Path
from collections import Counter, defaultdict
from typing import List, Dict, Tuple, Set, Optional
import logging
import pandas as pd

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class LateWarAnalysis:
    def __init__(self, bom_text: str, late_war_text: str, manifest_path: Optional[str] = None, repo_root: str = "."):
        """
        Initialize Late War analysis.
        
        Args:
            bom_text: Book of Mormon text (lowercase)
            late_war_text: The Late War text (lowercase)
            manifest_path: Path to documents_manifest.csv for local corpus enumeration
            repo_root: Repo root used to resolve `file_path` values from the manifest
        """
        self.bom_text = bom_text.lower() if bom_text else ""
        self.late_war_text = late_war_text.lower() if late_war_text else ""
        self.manifest_path = Path(manifest_path) if manifest_path else None
        self.repo_root = Path(repo_root)
    
    def extract_ngrams(self, text, n=4):
        """Extract n-grams from text."""
        words = re.findall(r"\b[\w']+\b", text)
        return [tuple(words[i:i+n]) for i in range(len(words)-n+1)]
    
    def _shared_ngrams(self, n: int = 4) -> Dict[Tuple[str, ...], int]:
        """Return shared n-grams between BoM and Late War, keyed by n-gram with BoM counts."""
        bom_ngrams = self.extract_ngrams(self.bom_text, n=n)
        lw_ngrams = set(self.extract_ngrams(self.late_war_text, n=n))
        bom_counts = Counter(bom_ngrams)
        return {g: int(c) for g, c in bom_counts.items() if g in lw_ngrams}

    def _docfreq_in_local_corpus(self, grams: Set[Tuple[str, ...]], n: int = 4) -> Dict[Tuple[str, ...], int]:
        """
        Compute doc-frequency across the local corpus for a set of n-grams.

        Excludes:
        - Book of Mormon category docs (all)
        - KJV docs (subcategory == king_james_version)
        - Any Late War docs (file_stem contains 'late_war')
        """
        if not grams:
            return {}
        if not self.manifest_path or not self.manifest_path.exists():
            logger.warning("Manifest not available; cannot compute local doc-frequency.")
            return {}

        dfm = pd.read_csv(self.manifest_path)
        if 'category' in dfm.columns:
            dfm = dfm[dfm['category'] != 'book_of_mormon'].copy()
        if 'subcategory' in dfm.columns:
            dfm = dfm[dfm['subcategory'] != 'king_james_version'].copy()
        if 'file_stem' in dfm.columns:
            dfm = dfm[~dfm['file_stem'].astype(str).str.lower().str.contains('late_war')].copy()

        docfreq: Dict[Tuple[str, ...], int] = {g: 0 for g in grams}
        for _, row in dfm.iterrows():
            fp = str(row.get('file_path', '') or '').strip()
            if not fp:
                continue
            p = self.repo_root / fp if fp.startswith("data/") else Path(fp)
            if not p.exists():
                continue
            try:
                raw = p.read_text(encoding='utf-8', errors='ignore').lower()
            except Exception:
                continue
            words = re.findall(r"\b[\w']+\b", raw)
            if len(words) < n:
                continue
            doc_grams = set(tuple(words[i:i+n]) for i in range(len(words) - n + 1))
            hit = grams.intersection(doc_grams)
            for g in hit:
                docfreq[g] += 1
        return docfreq

    def find_rare_4grams(self, max_rows: int = 100):
        """
        Find shared 4-grams between BoM and Late War and score "local rarity"
        using ONLY this repo's corpus.
        
        Returns:
            List of shared 4-grams with BoM counts + local doc frequency
        """
        logger.info("Finding rare 4-grams...")
        
        shared = self._shared_ngrams(n=4)  # gram -> bom_count
        grams = set(shared.keys())
        docfreq = self._docfreq_in_local_corpus(grams, n=4)

        rows = []
        for g, bom_count in shared.items():
            rows.append({
                "ngram": " ".join(g),
                "bom_count": int(bom_count),
                "local_doc_freq": int(docfreq.get(g, 0)),
            })

        # Sort: most locally-unique first, then by BoM count
        rows.sort(key=lambda r: (r["local_doc_freq"], -r["bom_count"], r["ngram"]))
        logger.info(f"Found {len(rows)} shared 4-grams; returning top {min(max_rows, len(rows))}")
        return rows[:max_rows]
    
    def find_thematic_parallels(self):
        """
        Find thematic parallels identified in the WordTree study.
        
        Returns:
            dict with thematic categories and matches
        """
        themes = {
            'battles_at_forts': {
                'keywords': ['fort', 'ditch', 'slain', 'wounded', 'entrench', 'strong hold'],
                'bom_matches': [],
                'lw_matches': []
            },
            'striplings_2000': {
                'keywords': ['two thousand', 'stripling', 'young men', 'valiant', 'courage'],
                'bom_matches': [],
                'lw_matches': []
            },
            'cataclysms': {
                'keywords': ['thunder', 'earthquake', 'darkness', 'rocks', 'face of the earth'],
                'bom_matches': [],
                'lw_matches': []
            },
            'weapons_curious_workmanship': {
                'keywords': ['weapons of war', 'curious workmanship', 'instruments of destruction'],
                'bom_matches': [],
                'lw_matches': []
            },
            'liberty_standard': {
                'keywords': ['standard', 'liberty', 'freemen', 'king-men', 'cause of liberty'],
                'bom_matches': [],
                'lw_matches': []
            },
            'band_of_robbers': {
                'keywords': ['band of robbers', 'sea-robbers', 'destroy'],
                'bom_matches': [],
                'lw_matches': []
            }
        }
        
        # Extract sentences containing theme keywords
        bom_sentences = re.split(r'[.!?]+', self.bom_text)
        lw_sentences = re.split(r'[.!?]+', self.late_war_text)
        
        for theme_name, theme_data in themes.items():
            keywords = theme_data['keywords']
            
            for sentence in bom_sentences:
                if any(kw in sentence for kw in keywords):
                    if len(sentence.strip()) > 20:  # Meaningful length
                        themes[theme_name]['bom_matches'].append(sentence.strip()[:200])
            
            for sentence in lw_sentences:
                if any(kw in sentence for kw in keywords):
                    if len(sentence.strip()) > 20:
                        themes[theme_name]['lw_matches'].append(sentence.strip()[:200])
        
        return themes
    
    def detect_chiasmus(self, text, max_length=50):
        """
        Detect chiastic structures (A-B-B-A patterns).
        
        Args:
            text: Text to analyze
            max_length: Maximum phrase length to check
        
        Returns:
            List of detected chiasmus patterns
        """
        sentences = re.split(r'[.!?]+', text)
        chiasmus = []
        
        for sentence in sentences:
            words = re.findall(r"\b\w+\b", sentence.lower())
            if len(words) < 4:
                continue
            
            # Look for simple A-B-B-A patterns
            for i in range(len(words) - 3):
                if words[i] == words[i+3] and words[i+1] == words[i+2]:
                    chiasmus.append({
                        'pattern': f"{words[i]} {words[i+1]} {words[i+2]} {words[i+3]}",
                        'sentence': sentence.strip()[:200],
                        'type': 'ABBA'
                    })
        
        return chiasmus[:20]  # Top 20
    
    def detect_hebraisms(self, text):
        """
        Detect hebraisms: cognate accusative, negative questions, construct state, etc.
        
        Returns:
            dict with hebraism types and examples
        """
        hebraisms = {
            'cognate_accusative': [],  # "dreamed a dream"
            'negative_questions': [],   # "are we not..."
            'construct_state': [],      # "rod of iron", "house of the king"
            'compound_prepositions': [], # "by the hand of", "from before the"
            'adverbials': []            # "with joy", "in sorrow"
        }
        
        sentences = re.split(r'[.!?]+', text)
        
        for sentence in sentences:
            sentence_lower = sentence.lower()
            
            # Cognate accusative: verb + noun from same root
            if re.search(r'\b(dreamed|dreamt)\s+a\s+dream\b', sentence_lower):
                hebraisms['cognate_accusative'].append(sentence.strip()[:200])
            
            # Negative questions
            if re.search(r'\bare\s+we\s+not\b|\bis\s+it\s+not\b|\bdo\s+we\s+not\b', sentence_lower):
                hebraisms['negative_questions'].append(sentence.strip()[:200])
            
            # Construct state: "X of Y" patterns
            if re.search(r'\b\w+\s+of\s+(the\s+)?\w+\b', sentence_lower):
                matches = re.findall(r'\b\w+\s+of\s+(the\s+)?\w+\b', sentence_lower)
                for match in matches[:3]:  # Limit examples
                    if match not in hebraisms['construct_state']:
                        hebraisms['construct_state'].append(match)
            
            # Compound prepositions
            if re.search(r'\bby\s+the\s+hand\s+of\b|\bby\s+the\s+mouth\s+of\b|\bfrom\s+before\s+the\b', sentence_lower):
                hebraisms['compound_prepositions'].append(sentence.strip()[:200])
            
            # Adverbials: "with X", "in X"
            if re.search(r'\bwith\s+(joy|sorrow|patience|reverence)\b|\bin\s+(spirit|truth|safety|abundance)\b', sentence_lower):
                hebraisms['adverbials'].append(sentence.strip()[:200])
        
        # Limit examples per category
        for key in hebraisms:
            hebraisms[key] = hebraisms[key][:10]
        
        return hebraisms
    
    def find_specific_parallels(self, parallel_database):
        """
        Check for specific parallel passages identified in the WordTree study.
        
        Args:
            parallel_database: List of dicts with 'lw_location', 'bom_location', 'lw_text', 'bom_text'
        
        Returns:
            List of found parallels with match scores
        """
        found_parallels = []
        
        for parallel in parallel_database:
            lw_text = parallel.get('lw_text', '').lower()
            bom_text = parallel.get('bom_text', '').lower()
            
            # Check if these phrases appear in our texts
            lw_found = lw_text in self.late_war_text if lw_text else False
            bom_found = bom_text in self.bom_text if bom_text else False
            
            if lw_found and bom_found:
                # Calculate similarity score
                lw_words = set(re.findall(r'\b\w+\b', lw_text))
                bom_words = set(re.findall(r'\b\w+\b', bom_text))
                common_words = lw_words & bom_words
                similarity = len(common_words) / max(len(lw_words), len(bom_words), 1)
                
                found_parallels.append({
                    'lw_location': parallel.get('lw_location', ''),
                    'bom_location': parallel.get('bom_location', ''),
                    'similarity': similarity,
                    'common_words': len(common_words),
                    'match_type': 'exact' if similarity > 0.8 else 'partial'
                })
        
        return found_parallels
    
    def comprehensive_analysis(self, parallel_database=None):
        """
        Run comprehensive Late War analysis.
        
        Returns:
            dict with all analysis results
        """
        logger.info("Running comprehensive Late War analysis...")
        
        results = {
            'rare_4grams': self.find_rare_4grams(),
            'thematic_parallels': self.find_thematic_parallels(),
            'chiasmus_bom': self.detect_chiasmus(self.bom_text),
            'chiasmus_lw': self.detect_chiasmus(self.late_war_text),
            'hebraisms_bom': self.detect_hebraisms(self.bom_text),
            'hebraisms_lw': self.detect_hebraisms(self.late_war_text)
        }
        
        if parallel_database:
            results['specific_parallels'] = self.find_specific_parallels(parallel_database)
        
        # Summary statistics
        results['summary'] = {
            'rare_4gram_count': len(results['rare_4grams']),
            'thematic_categories': len([t for t in results['thematic_parallels'].values() 
                                       if t.get('bom_matches') or t.get('lw_matches')]),
            'chiasmus_bom_count': len(results['chiasmus_bom']),
            'chiasmus_lw_count': len(results['chiasmus_lw']),
            'hebraism_types_bom': sum(1 for h in results['hebraisms_bom'].values() if h),
            'hebraism_types_lw': sum(1 for h in results['hebraisms_lw'].values() if h)
        }
        
        return results


def analyze_late_war_enhanced(bom_text, late_war_text, manifest_path=None, repo_root="."):
    """
    Main function for enhanced Late War analysis.
    
    Args:
        bom_text: Book of Mormon text
        late_war_text: The Late War text
        manifest_path: Path to local documents_manifest.csv
        repo_root: Repo root for resolving manifest file paths
    
    Returns:
        Comprehensive analysis results
    """
    analyzer = LateWarAnalysis(bom_text, late_war_text, manifest_path=manifest_path, repo_root=repo_root)
    return analyzer.comprehensive_analysis()

