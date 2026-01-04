import re
import numpy as np
import pandas as pd
from collections import Counter
from pathlib import Path
import logging
from src.analysis import perform_pca, calculate_burrows_delta, NearestCentroidClassifier
from src.late_war_analysis import LateWarAnalysis

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class HistoricalValidityTests:
    def __init__(self, data_dir="data"):
        self.data_dir = Path(data_dir)
        self.raw_dir = self.data_dir / "raw"
        self.meta_dir = self.data_dir / "metadata"
        
        # Load Resources
        self.kjv_text, self.kjv_text_raw = self._load_kjv()
        self.bom_text, self.bom_text_raw = self._load_bom()
        
    def _load_kjv(self):
        """Load KJV Bible Text. Returns (lower, raw)."""
        path = self.raw_dir / "control_corpora" / "king_james_version" / "kjv_complete.txt"
        if not path.exists():
            logger.warning("KJV text not found.")
            return "", ""
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            raw = f.read()
            return raw.lower(), raw

    def _load_bom(self):
        """Load Complete Book of Mormon Text. Returns (lower, raw)."""
        path = self.raw_dir / "book_of_mormon" / "complete_bom.txt"
        if not path.exists():
             logger.warning("Complete BoM text not found.")
             return "", ""
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            raw = f.read()
            return raw.lower(), raw

    def _load_late_war(self):
        """Load The Late War text. Returns (lower, raw)."""
        path = self.raw_dir / "control_corpora" / "speculative_sources" / "gilbert_hunt" / "the_late_war.txt"
        if not path.exists():
            logger.warning("The Late War text not found.")
            return "", ""
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            raw = f.read()
            return raw.lower(), raw

    def _get_ngrams(self, text, n=3, normalize=True):
        """
        Generate n-grams from text.
        
        Args:
            text: Input text string
            n: Size of n-gram (default 3)
            normalize: If True, normalize to lowercase and handle punctuation
        
        Returns:
            set of n-gram tuples
        """
        if normalize:
            text = text.lower()
        # Extract words, handling contractions and punctuation
        words = re.findall(r"\b[\w']+\b", text)
        if len(words) < n:
            return set()
        return set(tuple(words[i:i+n]) for i in range(len(words)-n+1))

    def _get_rolling_ngrams(self, text, n=3, normalize=True):
        """
        Generate list of n-grams (not set) for rolling analysis.
        Preserves order and allows duplicates for frequency analysis.
        
        Args:
            text: Input text string
            n: Size of n-gram (default 3)
            normalize: If True, normalize to lowercase
        
        Returns:
            list of n-gram tuples (preserves order, allows duplicates)
        """
        if normalize:
            text = text.lower()
        # Extract words, handling contractions
        words = re.findall(r"\b[\w']+\b", text)
        if len(words) < n:
            return []
        return [tuple(words[i:i+n]) for i in range(len(words)-n+1)]

    def test_kjv_intertextuality(self, n=5):
        """
        Calculate the percentage of BoM n-grams that appear exactly in the KJV.
        High overlap (e.g. >20% for 5-grams) indicates direct borrowing/copying.
        """
        logger.info(f"Running KJV Intertextuality Test (n={n})...")
        if not self.kjv_text or not self.bom_text:
            return 0.0

        kjv_ngrams = self._get_ngrams(self.kjv_text, n)
        bom_ngrams = self._get_rolling_ngrams(self.bom_text, n) # Keep sequence
        
        matches = sum(1 for gram in bom_ngrams if gram in kjv_ngrams)
        total = len(bom_ngrams)
        
        percentage = (matches / total) * 100 if total > 0 else 0
        logger.info(f"KJV Overlap (n={n}): {percentage:.2f}%")
        return percentage

    def test_theological_anachronisms(self):
        """
        Check for 19th-century theological terms.
        Returns a dict of {term: count}.
        """
        logger.info("Running Theological Anachronisms Test...")
        # Terms distinct to 19th-century revivalism or specific to BoM theology
        # that critics argue were anachronistic.
        terms = [
            "infinite atonement", "plan of salvation", "plan of happiness",
            "plan of redemption", "secret combinations", "reformed egyptian"
        ]
        
        counts = {}
        for term in terms:
            counts[term] = self.bom_text.count(term)
        
        return counts

    def test_vocabulary_richness(self, chunk_size=2000):
        """
        Calculate Simpson's D (Diversity) over the course of the book.
        Returns a list of D values for sequential chunks.
        Lower D = Higher Diversity.
        """
        logger.info("Running Vocabulary Richness Test (Simpson's D)...")
        words = re.findall(r"\b\w+\b", self.bom_text)
        chunks = [words[i:i+chunk_size] for i in range(0, len(words), chunk_size)]
        
        d_values = []
        for chunk in chunks:
            if len(chunk) < 500: continue
            
            counts = Counter(chunk)
            N = len(chunk)
            # Simpson's D = sum(n*(n-1)) / N*(N-1)
            # Represents probability that two randomly selected words are the same.
            numerator = sum(n * (n - 1) for n in counts.values())
            denominator = N * (N - 1)
            d = numerator / denominator if denominator > 0 else 0
            d_values.append(d)
            
        return d_values

    def test_phonetic_similarity(self):
        """
        Compare unique proper nouns in BoM vs KJV using Soundex.
        Returns dict with overlap stats and name lists.
        """
        logger.info("Running Phonetic Similarity Test...")
        
        def get_soundex(name):
            """Simple Soundex implementation."""
            name = name.upper()
            soundex = ""
            
            # 1. Retain first letter
            soundex += name[0]
            
            # 2. Map occurrences
            dictionary = {"BFPV": "1", "CGJKQSXZ": "2", "DT": "3", "L": "4", "MN": "5", "R": "6"}
            for char in name[1:]:
                for key in dictionary.keys():
                    if char in key:
                        code = dictionary[key]
                        if code != soundex[-1]:
                            soundex += code
            
            # 3. Trim/Pad
            soundex = soundex.replace("0", "")
            soundex = soundex[:4].ljust(4, "0")
            return soundex

        def extract_names(text):
            # Heuristic: Capitalized words not at start of sentence (simplified), 
            # and not in a common english word list (would need a long list, 
            # so we'll just use a basic heuristic of length and frequency/context if possible.
            # For now, let's just grab capitalized words that appear > 1 time to filter noise)
            words = re.findall(r'\b[A-Z][a-z]+\b', text)
            counts = Counter(words)
            # Filter distinct names (appearing > 1 time to remove accidental capitalizations)
            # This is rough but distinct identifiers usually repeat.
            return {w for w, c in counts.items() if c > 2}

        bom_names = extract_names(self.bom_text_raw)
        kjv_names = extract_names(self.kjv_text_raw)
        
        # Filter out common shared words (like "And", "The", "Lord", "God")
        common_false_positives = {"And", "The", "It", "To", "For", "In", "Of", "That", "He", "She", "They", "But", "Lord", "God", "Jesus", "Christ"}
        bom_names -= common_false_positives
        kjv_names -= common_false_positives
        
        bom_soundex = {name: get_soundex(name) for name in bom_names}
        kjv_soundex = {name: get_soundex(name) for name in kjv_names}
        
        # Calculate overlap
        # How many BoM names have a soundex match in KJV?
        matches = 0
        for b_name, b_code in bom_soundex.items():
            if b_code in kjv_soundex.values():
                matches += 1
                
        percent_phonetic_match = (matches / len(bom_names)) * 100 if bom_names else 0
        
        return {
             "bom_unique_count": len(bom_names),
             "kjv_unique_count": len(kjv_names),
             "phonetic_match_percent": percent_phonetic_match,
             "sample_matches": list(bom_names)[:10] # Just for debug/display
        }

    def test_stylistic_drift(self, feature_matrix_path="data/processed/feature_matrices/complete_feature_matrix.csv"):
        """
        Calculate Euclidean distance of each BoM chunk from the Joseph Smith centroid.
        Also calculates drift for a comparator text (KJV) against the SAME centroid.
        Requires the feature matrix.
        """
        logger.info("Running Stylistic Drift Test...")
        path = Path(feature_matrix_path)
        if not path.exists():
            logger.warning(f"Feature matrix not found at {path}")
            return {}

        df = pd.read_csv(path)

        # Use function-word features only (objective: stylometry should not mix in other numeric stats).
        try:
            from src.feature_extraction import FUNCTION_WORDS
            feature_cols = [c for c in FUNCTION_WORDS if c in df.columns]
        except Exception:
            feature_cols = []

        if not feature_cols:
            logger.warning("No function-word columns available for stylistic drift.")
            return {}

        # Z-score normalize feature space across the full dataset for comparability.
        X = df[feature_cols].astype(float)
        mu = X.mean(axis=0)
        sigma = X.std(axis=0).replace(0, 1.0)
        Xz = (X - mu) / sigma
        Xz = Xz.replace([np.inf, -np.inf], 0.0).fillna(0.0)

        # 1) Joseph Smith centroid in z-scored space
        js_mask = df['author'] == 'joseph_smith'
        if js_mask.sum() < 1:
            logger.warning("No Joseph Smith data found for centroid.")
            return {}
        centroid = Xz[js_mask].mean(axis=0).values

        def _bom_order_key(file_stem: str, order_list: list[str]) -> int:
            try:
                return order_list.index(file_stem)
            except ValueError:
                return len(order_list) + 999

        def get_drift(rows, order_list: list[str] | None = None):
            # Prefer stable narrative ordering (file_stem + chunk_number).
            # Sorting by chunk_id is NOT meaningful after doc_id-based chunk ids.
            r = rows.copy()
            if 'chunk_number' in r.columns:
                r['chunk_number'] = pd.to_numeric(r['chunk_number'], errors='coerce').fillna(0).astype(int)
            else:
                r['chunk_number'] = 0

            if order_list and 'file_stem' in r.columns:
                r['_order'] = r['file_stem'].astype(str).apply(lambda s: _bom_order_key(s, order_list))
                r = r.sort_values(['_order', 'chunk_number', 'chunk_id'])
            elif 'file_stem' in r.columns:
                r = r.sort_values(['file_stem', 'chunk_number', 'chunk_id'])
            else:
                r = r.sort_values(['chunk_number', 'chunk_id'])

            feats = Xz.loc[r.index, feature_cols].values
            dists = np.linalg.norm(feats - centroid, axis=1)
            return [float(x) for x in dists]

        def window_slopes(y: list[float], window_size: int = 20) -> list[float]:
            """Slope of a linear regression line fit within each consecutive window."""
            slopes: list[float] = []
            if not y or window_size <= 2:
                return slopes
            for i in range(0, len(y), window_size):
                seg = y[i:i + window_size]
                if len(seg) < 5:
                    continue
                x = np.arange(len(seg), dtype=float)
                # slope of y ~ a*x + b
                a = float(np.polyfit(x, np.array(seg, dtype=float), 1)[0])
                slopes.append(a)
            return slopes
        
        # BoM narrative order
        bom_narrative_order = [
            '1_nephi', '2_nephi', 'jacob', 'enos', 'jarom', 'omni', 'words_of_mormon',
            'mosiah', 'alma', 'helaman', '3_nephi', '4_nephi', 'mormon', 'ether', 'moroni'
        ]

        # BoM dictation/translation order (commonly described: Mosiah→Moroni, then 1 Nephi→Words of Mormon)
        bom_dictation_order = [
            'mosiah', 'alma', 'helaman', '3_nephi', '4_nephi', 'mormon', 'ether', 'moroni',
            '1_nephi', '2_nephi', 'jacob', 'enos', 'jarom', 'omni', 'words_of_mormon'
        ]

        # IMPORTANT: For drift comparisons against external corpora, use ONLY complete_bom.
        # Internal book/voice splits are for internal authorship/voice analyses.
        if 'file_stem' in df.columns:
            bom_rows = df[(df['category'] == 'book_of_mormon') & (df['file_stem'] == 'complete_bom')].copy()
        else:
            bom_rows = df[df['category'] == 'book_of_mormon'].copy()

        # For complete_bom, narrative and dictation order are the same (chunk order).
        bom_drift_narrative = get_drift(bom_rows, order_list=None)
        bom_drift_dictation = bom_drift_narrative[:]
        bom_slopes = window_slopes(bom_drift_dictation, window_size=20)
        
        # 3. Calculate Distance for Comparators
        
        # KJV (Author: 'biblical')
        kjv_rows = df[df['author'] == 'biblical'].copy()
        if kjv_rows.empty:
             logger.warning("No KJV ('biblical') data found for drift comparison.")
             kjv_drift = []
        else:
            kjv_drift = get_drift(kjv_rows)
            
        # 19th Century Novelists (Baseline)
        novelist_authors = ['charles_dickens', 'jane_austen', 'james_fenimore_cooper', 'walter_scott', 'washington_irving']
        novelist_rows = df[df['author'].isin(novelist_authors)].copy()
        
        if novelist_rows.empty:
            logger.warning("No Novelist data found for drift comparison.")
            novelist_drift = []
        else:
            # For novelists, we might want to sample them or just take the first N chunks 
            # Includes Austen, Cooper, Scott, Dickens, Irving, Hawthorne, Melville
            # And newly: Shelley, Brontës, Thackeray, Emerson, Poe
            novelist_authors = [
                'jane_austen', 'james_fenimore_cooper', 'walter_scott', 
                'charles_dickens', 'washington_irving', 'nathaniel_hawthorne', 
                'herman_melville', 'mary_shelley', 'charlotte_bronte', 
                'emily_bronte', 'william_makepeace_thackeray', 'ralph_waldo_emerson',
                'edgar_allan_poe'
            ]
            novelist_rows = df[df['author'].isin(novelist_authors)]
            novelist_drift = get_drift(novelist_rows)

        # Theological Contemporaries (New Baseline)
        theological_rows = df[df['subcategory'] == 'theological']
        if theological_rows.empty:
            theological_drift = []
        else:
            theological_drift = get_drift(theological_rows)

        # Speculative Sources 1: The Late War (Gilbert Hunt)
        late_war_rows = df[df['author'] == 'gilbert_hunt']
        late_war_drift = get_drift(late_war_rows) if not late_war_rows.empty else []

        # Speculative Sources 2: View of the Hebrews (Ethan Smith)
        voh_rows = df[df['author'] == 'ethan_smith']
        voh_drift = get_drift(voh_rows) if not voh_rows.empty else []



        return {
            # keep old keys but make them meaningful
            'bom_trend': bom_drift_dictation,
            'bom_trend_narrative': bom_drift_narrative,
            'bom_trend_dictation': bom_drift_dictation,
            'bom_dictation_window_size_chunks': 20,
            'bom_dictation_slopes': bom_slopes,
            'kjv_trend': kjv_drift,
            'nov_trend': novelist_drift,
            'late_war_trend': late_war_drift,
            'voh_trend': voh_drift,
            'theological_trend': theological_drift
        }

    def test_late_war_vs_bom(self, n=4, feature_matrix_path="data/processed/feature_matrices/complete_feature_matrix.csv"):
        """
        Direct comparison between The Late War and the Book of Mormon.

        Returns objective similarity measures:
        - n-gram overlap (percent of BoM rolling n-grams found in Late War)
        - cosine similarity of mean function-word vectors (raw feature space)
        - Burrows-style Delta + Euclidean distance between centroids (z-scored space)
        - top differentiating function words (by absolute mean difference)
        """
        logger.info("Running Late War vs BoM comparison...")

        late_war_text, _ = self._load_late_war()
        if not late_war_text or not self.bom_text:
            return {}

        # N-gram overlap
        try:
            lw_ngrams = self._get_ngrams(late_war_text, n)
            bom_ngrams_seq = self._get_rolling_ngrams(self.bom_text, n)
            total = len(bom_ngrams_seq)
            matches = sum(1 for gram in bom_ngrams_seq if gram in lw_ngrams)
            ngram_overlap_pct = (matches / total) * 100 if total else 0.0
        except Exception as e:
            logger.warning(f"Late War n-gram overlap failed: {e}")
            ngram_overlap_pct = 0.0

        # Feature-space comparison (function words)
        path = Path(feature_matrix_path)
        if not path.exists():
            logger.warning(f"Feature matrix not found at {path}")
            return {"ngram_n": int(n), "ngram_overlap_pct": float(ngram_overlap_pct)}

        df = pd.read_csv(path)
        try:
            from src.feature_extraction import FUNCTION_WORDS
            fw_cols = [c for c in FUNCTION_WORDS if c in df.columns]
        except Exception:
            fw_cols = []
        if not fw_cols:
            return {"ngram_n": int(n), "ngram_overlap_pct": float(ngram_overlap_pct)}

        # IMPORTANT: Late War vs BoM should use ONLY the complete BoM (not per-book/internal-voice splits).
        if 'file_stem' in df.columns:
            bom_mask = (df['category'] == 'book_of_mormon') & (df['file_stem'] == 'complete_bom')
        else:
            bom_mask = (df['category'] == 'book_of_mormon')
        lw_mask = df['author'] == 'gilbert_hunt'

        if bom_mask.sum() < 1 or lw_mask.sum() < 1:
            logger.warning("Missing BoM or Late War rows in feature matrix.")
            return {"ngram_n": int(n), "ngram_overlap_pct": float(ngram_overlap_pct)}

        X = df[fw_cols].astype(float)
        # raw means (for cosine + diffs)
        bom_mean = X[bom_mask].mean(axis=0)
        lw_mean = X[lw_mask].mean(axis=0)

        # cosine similarity in raw space
        a = bom_mean.values
        b = lw_mean.values
        denom = (np.linalg.norm(a) * np.linalg.norm(b))
        cosine = float(np.dot(a, b) / denom) if denom else 0.0

        # z-scored centroid distances (Delta + Euclid)
        mu = X.mean(axis=0)
        sigma = X.std(axis=0).replace(0, 1.0)
        Xz = (X - mu) / sigma
        Xz = Xz.replace([np.inf, -np.inf], 0.0).fillna(0.0)

        bom_c = Xz[bom_mask].mean(axis=0).values
        lw_c = Xz[lw_mask].mean(axis=0).values
        delta_z = float(np.mean(np.abs(lw_c - bom_c)))
        euclid_z = float(np.linalg.norm(lw_c - bom_c))

        diffs = (lw_mean - bom_mean).abs().sort_values(ascending=False).head(12)
        top_diffs = [
            {
                "word": str(w),
                "bom_mean": float(bom_mean[w]),
                "late_war_mean": float(lw_mean[w]),
                "abs_diff": float(diffs[w])
            }
            for w in diffs.index
        ]

        # Phrase-level matching: find specific parallel passages
        parallel_passages = self._find_parallel_passages(late_war_text, self.bom_text, n)
        
        # Enhanced analysis using only repo data (no external baselines).
        # "Rarity" is computed against our local corpus (documents_manifest.csv), excluding BoM + KJV + Late War itself.
        try:
            enhanced_analyzer = LateWarAnalysis(
                bom_text=self.bom_text,
                late_war_text=late_war_text,
                manifest_path=str(self.meta_dir / "documents_manifest.csv"),
                repo_root=str(self.data_dir.parent),
            )
            enhanced_results = enhanced_analyzer.comprehensive_analysis()
        except Exception as e:
            logger.warning(f"Enhanced Late War analysis failed: {e}")
            enhanced_results = {}
        
        return {
            "ngram_n": int(n),
            "ngram_overlap_pct": float(ngram_overlap_pct),
            "cosine_similarity": float(cosine),
            "delta_z": float(delta_z),
            "euclid_z": float(euclid_z),
            "n_chunks": {
                "book_of_mormon": int(bom_mask.sum()),
                "late_war": int(lw_mask.sum())
            },
            "top_function_word_diffs": top_diffs,
            "parallel_passages": parallel_passages,
            "enhanced_analysis": enhanced_results
        }
    
    def _find_parallel_passages(self, text1, text2, n=4, min_length=20):
        """
        Find parallel passages between two texts using phrase-level matching.
        Returns top matching passages with their locations.
        
        Args:
            text1: First text (Late War)
            text2: Second text (BoM)
            n: N-gram size for matching
            min_length: Minimum phrase length to consider
        
        Returns:
            List of parallel passage matches
        """
        logger.info("Finding parallel passages...")
        
        # Extract n-grams with positions
        def get_ngrams_with_positions(text, n_val):
            words = re.findall(r"\b[\w']+\b", text.lower())
            ngrams = {}
            for i in range(len(words) - n_val + 1):
                ngram = tuple(words[i:i+n_val])
                if ngram not in ngrams:
                    ngrams[ngram] = []
                ngrams[ngram].append(i)
            return ngrams, words
        
        lw_ngrams, lw_words = get_ngrams_with_positions(text1, n)
        bom_ngrams, bom_words = get_ngrams_with_positions(text2, n)
        
        # Find common n-grams and track their positions
        common_ngrams = set(lw_ngrams.keys()) & set(bom_ngrams.keys())
        
        # Group consecutive matches into passages
        passages = []
        for ngram in list(common_ngrams)[:100]:  # Limit to top 100 for performance
            lw_positions = lw_ngrams[ngram]
            bom_positions = bom_ngrams[ngram]
            
            for lw_pos in lw_positions[:3]:  # Limit positions per ngram
                for bom_pos in bom_positions[:3]:
                    # Extract surrounding context
                    lw_start = max(0, lw_pos - 10)
                    lw_end = min(len(lw_words), lw_pos + n + 10)
                    bom_start = max(0, bom_pos - 10)
                    bom_end = min(len(bom_words), bom_pos + n + 10)
                    
                    lw_phrase = ' '.join(lw_words[lw_start:lw_end])
                    bom_phrase = ' '.join(bom_words[bom_start:bom_end])
                    
                    if len(lw_phrase) >= min_length and len(bom_phrase) >= min_length:
                        passages.append({
                            'late_war_text': lw_phrase[:200],  # Truncate for display
                            'bom_text': bom_phrase[:200],
                            'match_length': n,
                            'similarity_score': 1.0  # Exact n-gram match
                        })
        
        # Sort by similarity and return top matches
        passages.sort(key=lambda x: x['similarity_score'], reverse=True)
        return passages[:20]  # Top 20 parallel passages

    def test_corpus_ngram_similarity(self, n=3, target='book_of_mormon:complete_bom', max_docs=None, use_edition=None):
        """
        Compare the Book of Mormon to EVERY document in documents_manifest.csv using n-gram overlap.

        Similarity definition:
          similarity_pct = (% of rolling BoM n-grams that appear in the other document's unique n-gram set)

        Returns:
          {
            "ngram_n": 3,
            "target": "book_of_mormon:complete_bom",
            "total_docs": <int>,
            "bom_total_ngrams": <int>,
            "points": [
              {
                "doc_id": "...",
                "label": "author — filename",
                "author": "...",
                "category": "...",
                "subcategory": "...",
                "filename": "...",
                "file_stem": "...",
                "word_count": <int>,
                "similarity_pct": <float>
              }, ...
            ]
          }
        """
        logger.info(f"Running corpus n-gram similarity (n={n})...")

        manifest_path = self.meta_dir / "documents_manifest.csv"
        if not manifest_path.exists():
            logger.warning(f"Manifest not found: {manifest_path}")
            return {}

        if not self.bom_text:
            logger.warning("BoM text not loaded; cannot compute corpus similarity.")
            return {}

        # Rolling BoM n-grams (sequence) for denominator and match counting
        bom_ngrams_seq = self._get_rolling_ngrams(self.bom_text, n)
        bom_total = len(bom_ngrams_seq)
        if bom_total == 0:
            return {}

        dfm = pd.read_csv(manifest_path)
        if 'is_too_short' in dfm.columns:
            dfm = dfm[dfm['is_too_short'] == False].copy()  # noqa: E712

        # Safety: limit corpus size if ever expanded massively
        if max_docs is not None:
            dfm = dfm.head(int(max_docs)).copy()

        points = []
        for _, row in dfm.iterrows():
            file_path = str(row.get('file_path', '')).strip()
            if not file_path:
                continue

            p = self.data_dir.parent / file_path if file_path.startswith("data/") else Path(file_path)
            # In this repo, manifest paths are relative like data/raw/...
            if not p.exists():
                p = Path(file_path)
            if not p.exists():
                continue

            try:
                raw = p.read_text(encoding='utf-8', errors='ignore').lower()
            except Exception:
                continue

            doc_ngrams = self._get_ngrams(raw, n)
            if not doc_ngrams:
                continue

            matches = sum(1 for gram in bom_ngrams_seq if gram in doc_ngrams)
            similarity_pct = (matches / bom_total) * 100.0

            author = str(row.get('author', 'unknown'))
            filename = str(row.get('filename', p.name))
            label = f"{author} — {filename}"

            points.append({
                "doc_id": str(row.get('doc_id', '')),
                "label": label,
                "author": author,
                "category": str(row.get('category', 'unknown')),
                "subcategory": str(row.get('subcategory', '')),
                "filename": filename,
                "file_stem": str(row.get('file_stem', '')),
                "word_count": int(row.get('word_count', 0) or 0),
                "similarity_pct": float(similarity_pct)
            })

        return {
            "ngram_n": int(n),
            "target": str(target),
            "total_docs": int(len(points)),
            "bom_total_ngrams": int(bom_total),
            "points": points
        }

    def test_rolling_authorship(self, feature_df: pd.DataFrame):
        """
        Train a classifier on all candidates + controls and predict the author 
        for every chunk of the BoM.
        """
        logger.info("Calculating Rolling Authorship Attribution...")
        
        # 1. Prepare Training Data (Candidates + Controls)
        # We need to map authors to broad classes (e.g. "Smith", "Rigdon", "19th C. Fiction")
        
        # Define mappings
        # Candidates are kept as individuals
        # Controls are grouped? Or kept individual? Let's keep distinct to see if it picks "Melville" vs "Smith"
        
        # Filter for Training Data
        # Exclude BoM, and Speculative Sources (we want to see if it LOOKS like them, not train on them as distinct classes usually, 
        # but actually, if we want to see if it matches Late War style, we SHOULD include Late War as a class!)
        
        train_categories = ['contending_authors', 'control_corpora', 'speculative_sources']
        train_df = feature_df[feature_df['category'].isin(train_categories)].copy()
        
        # Clean labels: 
        # If subcategory is '19th_century_novelists', maybe group them? 
        # No, let's let the model decide between "Smith" and "Generic Novelist"
        # But we need to make sure we have enough data per class.
        
        # Let's use 'author' as the label.
        feature_cols = [c for c in train_df.columns if c not in ['chunk_id', 'author', 'category', 'subcategory']]
        X_train = train_df[feature_cols].values 
        y_train = train_df['author'].values
        
        # Train Classifier
        clf = NearestCentroidClassifier()
        clf.fit(X_train, y_train)
        
        # 2. Predict on Book of Mormon
        bom_rows = feature_df[feature_df['category'] == 'book_of_mormon'].sort_values('chunk_id')
        feature_cols = [c for c in bom_rows.columns if c not in ['chunk_id', 'author', 'category', 'subcategory']]
        X_bom = bom_rows[feature_cols].values
        
        predictions = clf.predict(X_bom)
        
        # 3. Format Results
        results = []
        for i, (idx, row) in enumerate(bom_rows.iterrows()):
            results.append({
                'chunk': i + 1,
                'predicted_author': predictions[i],
                # 'confidence': ... (NCC doesn't give proba easily without modification, skipping for now)
            })
            
        return results

    def test_sentence_structure(self, feature_matrix_path="data/processed/feature_matrices/complete_feature_matrix.csv"):
        """
        Compare sentence structure metrics (avg length, variance).
        Returns a dict with aggregated stats for BoM and comparison groups.
        """
        logger.info("Running Sentence Structure Analysis...")
        path = Path(feature_matrix_path)
        if not path.exists():
            logger.warning(f"Feature matrix not found at {path}")
            return {}

        df = pd.read_csv(path)
        
        # We look for columns like 'avg_sentence_length' and 'sentence_length_var'
        # These are expected to be in the matrix from feature extraction.
        
        needed_cols = ['avg_sentence_length', 'sentence_length_var', 'category', 'subcategory', 'author']
        if not all(col in df.columns for col in ['avg_sentence_length', 'sentence_length_var']):
             logger.warning("Sentence stats columns not found in feature matrix.")
             return {}

        def get_stats(group_df):
            return {
                'avg_length': float(group_df['avg_sentence_length'].mean()),
                'avg_variance': float(group_df['sentence_length_var'].mean())
            }

        # 1. Book of Mormon
        bom_stats = get_stats(df[df['category'] == 'book_of_mormon'])
        
        # 2. Key Comparisons
        kjv_stats = get_stats(df[df['author'] == 'biblical'])
        novelist_stats = get_stats(df[df['subcategory'] == '19th_century_novelists'])
        late_war_stats = get_stats(df[df['author'] == 'gilbert_hunt'])
        voh_stats = get_stats(df[df['author'] == 'ethan_smith'])
        
        return {
            'book_of_mormon': bom_stats,
            'biblical': kjv_stats,
            'novelists': novelist_stats,
            'late_war': late_war_stats,
            'view_of_hebrews': voh_stats
        }

if __name__ == "__main__":
    tests = HistoricalValidityTests()
    
    # ... existing tests ...
    
    # 4. Phonetics
    phonetics = tests.test_phonetic_similarity()
    print(f"\nPhonetic Match with KJV: {phonetics['phonetic_match_percent']:.2f}%")
    
    # 5. Drift
    drift = tests.test_stylistic_drift()
    print(f"\nStylistic Drift BoM (First 5): {drift.get('bom_drift', [])[:5]}")
    print(f"Stylistic Drift KJV (First 5): {drift.get('kjv_drift', [])[:5]}")

