
import logging
import pandas as pd
import numpy as np
from scipy import stats
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.neighbors import NearestNeighbors
import re

logger = logging.getLogger(__name__)

class AdvancedStylometryTests:
    def __init__(self, feature_matrix_path="data/processed/feature_matrices/complete_feature_matrix.csv"):
        self.df = pd.read_csv(feature_matrix_path)
        
    def test_internal_consistency(self):
        """
        Point 11: Internal Voice Consistency (ANOVA)
        Tests if variance between stated authors (Nephi, Alma, etc.) is greater than variance within them.
        """
        logger.info("Running Internal Consistency Check (ANOVA)...")
        
        # Filter for BoM texts
        bom_df = self.df[self.df['category'] == 'book_of_mormon'].copy()
        
        # Target Authors (Major contributors)
        target_authors = ['nephi', 'alma', 'mormon', 'moroni']
        # Filter rows
        subset = bom_df[bom_df['author'].isin(target_authors)]
        
        if subset.empty:
            logger.warning("No internal authors found for ANOVA. Check metadata labeling.")
            return {}

        # Get top 50 feature columns (assumed to be the first 50 numeric columns)
        # In our matrix, numeric columns start after metadata
        numeric_cols = subset.select_dtypes(include=[np.number]).columns.tolist()
        
        # Exclude metric columns if present (like word_count) to focus on function words
        # Assuming function words are 'the', 'of', etc.
        # Let's heuristically take columns 5 to 55 (skipping IDs) or just all word columns.
        # The matrix has 'the', 'of', etc.
        
        # Identify word columns (usually lowercase, short)
        word_cols = [c for c in numeric_cols if c.islower() and len(c) < 10 and c not in ['chunk_id', 'word_count']]
        # Take top 50 mostly usage
        # Actually, let's just use the top 50 by mean frequency in this subset
        means = subset[word_cols].mean().sort_values(ascending=False)
        top_50_features = means.head(50).index.tolist()
        
        # Perform ANOVA for each feature
        p_values = []
        f_scores = []
        
        for feature in top_50_features:
            groups = [subset[subset['author'] == auth][feature].values for auth in target_authors]
            # remove empty groups
            groups = [g for g in groups if len(g) > 1]
            
            if len(groups) > 1:
                f, p = stats.f_oneway(*groups)
                f_scores.append(f)
                p_values.append(p)
        
        # Get details for significant features
        feature_details = []
        for feat, p, f in zip(top_50_features, p_values, f_scores):
            if p < 0.05:
                feature_details.append({'feature': feat, 'p_value': p, 'f_score': f})
        
        # Sort by F-score (significance magnitude)
        top_distinct = sorted(feature_details, key=lambda x: x['f_score'], reverse=True)[:5]
        
        significant_diffs = sum(1 for p in p_values if p < 0.05)
        avg_p_value = sum(p_values) / len(p_values) if p_values else 1.0

        result = {
            'authors_tested': target_authors,
            'avg_p_value': avg_p_value,
            'significant_features': significant_diffs,
            'total_features': len(top_50_features),
            'conclusion': "High Consistency" if significant_diffs < 10 else "Distinct Voices",
            'top_distinct_features': top_distinct
        }
        
        logger.info(f"ANOVA Result: {result}")
        return result

    def test_burrows_delta(self):
        """
        Point 12: Burrows' Delta
        Classic Burrows' Delta is Manhattan distance on per-feature Z-scores.

        We compute:
        - Z-score normalized feature vectors for each chunk (on frequent word features).
        - A centroid for Book of Mormon chunks (in Z-space).
        - A centroid per author (in Z-space), then Delta distance to the BoM centroid.

        Returns:
            Dict[str, Dict[str, Any]]: {
              author: { "delta": float, "category": str, "n_chunks": int }
            }
        """
        logger.info("Running Burrows' Delta...")

        if self.df.empty:
            return {}

        # Use only relevant categories for this comparison.
        # NOTE: dataset uses 'contending_authors' and 'control_corpora' (not 'candidate'/'control').
        allowed_categories = {'book_of_mormon', 'contending_authors', 'control_corpora', 'biblical'}
        df = self.df[self.df['category'].isin(allowed_categories)].copy()
        if df.empty:
            logger.warning("No rows found for Burrows' Delta categories. Check category labels.")
            return {}

        # Pick word-like numeric features (function word frequencies) and use top-N by mean frequency.
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        # Remove obvious non-word numeric columns
        exclude_cols = {'word_count', 'avg_sentence_length', 'sentence_length_var', 'type_token_ratio',
                        'hapax_legomena', 'hapax_ratio', 'unique_words', 'total_words', 'yules_k',
                        'simpsons_d', 'entropy', 'avg_word_length'}
        word_cols = [
            c for c in numeric_cols
            if c not in exclude_cols
            and not str(c).startswith('PC')
            and str(c).islower()
            and 1 <= len(str(c)) <= 12
        ]

        if not word_cols:
            logger.warning("No word-like numeric columns found for Burrows' Delta.")
            return {}

        means = df[word_cols].mean().sort_values(ascending=False)
        top_n = 150 if len(means) >= 150 else min(50, len(means))
        features = means.head(top_n).index.tolist()

        X = df[features].values.astype(float)
        # Z-score normalization across the full comparison corpus
        mu = np.mean(X, axis=0)
        sigma = np.std(X, axis=0)
        sigma[sigma == 0] = 1.0
        Z = (X - mu) / sigma

        df['_z_idx'] = np.arange(len(df))

        # BoM centroid in Z-space
        # IMPORTANT: For cross-corpus comparisons, use ONLY complete_bom (not internal-voice splits).
        if 'file_stem' in df.columns:
            bom = df[(df['category'] == 'book_of_mormon') & (df['file_stem'] == 'complete_bom')]
        else:
            bom = df[df['category'] == 'book_of_mormon']
        if bom.empty:
            logger.warning("No Book of Mormon rows found; cannot compute Delta.")
            return {}
        bom_centroid = np.mean(Z[bom['_z_idx'].values], axis=0)
        
        results = {}
        for author, grp in df.groupby('author'):
            idx = grp['_z_idx'].values
            if len(idx) < 1:
                continue
            author_centroid = np.mean(Z[idx], axis=0)
            delta = float(np.mean(np.abs(author_centroid - bom_centroid)))
            # mode category for this author (should be constant)
            cat = grp['category'].iloc[0] if 'category' in grp.columns else 'Unknown'
            results[str(author)] = {
                'delta': delta,
                'category': str(cat),
                'n_chunks': int(len(idx))
            }

        # Ensure BoM is present and exactly 0.0 distance from itself (for convenience)
        results['book_of_mormon'] = {
            'delta': 0.0,
            'category': 'book_of_mormon',
            'n_chunks': int(len(bom))
        }
            
        return results

    def test_passive_voice(self):
        # ... (Unchanged)
        # Point 13: Passive Voice Ratio (approximation)
        # Feature matrix stores normalized token frequencies, so:
        #   sum(passive_tokens) * 1000  ~= occurrences per 1000 words
        passives = ['is', 'are', 'was', 'were', 'be', 'been', 'being']
        numeric_cols = self.df.select_dtypes(include=[np.number]).columns
        available_passives = [p for p in passives if p in numeric_cols]
        if not available_passives: return {}
        # Prefer a curated set (internal authors + key comparators); fall back to all.
        preferred = [
            'nephi', 'alma', 'mormon', 'moroni', 'multiple_claimed',
            'joseph_smith', 'parley_p_pratt', 'oliver_cowdery', 'sidney_rigdon', 'solomon_spalding',
            'ethan_smith', 'biblical'
        ]

        results = {}

        present_authors = set(map(str, self.df['author'].unique()))
        target_authors = [a for a in preferred if a in present_authors]
        if not target_authors:
            target_authors = sorted(present_authors)

        for author in target_authors:
            auth_rows = self.df[self.df['author'] == author]
            if auth_rows.empty:
                continue
            avg_passive = float(auth_rows[available_passives].sum(axis=1).mean())
            results[str(author)] = avg_passive

        return results

    def test_sentiment_arc(self):
        # ... (Unchanged)
        logger.info("Running Sentiment Arc...")
        pos_words = ['good', 'great', 'love', 'joy', 'bless', 'holy', 'righteous', 'peace', 'light']
        neg_words = ['bad', 'evil', 'hate', 'sin', 'curse', 'dark', 'war', 'death', 'sorrow', 'wicked']
        pos_cols = [w for w in pos_words if w in self.df.columns]
        neg_cols = [w for w in neg_words if w in self.df.columns]
        bom_rows = self.df[self.df['category'] == 'book_of_mormon'].sort_values('chunk_id')
        sentiment_arc = []
        if pos_cols and neg_cols:
            full_arc = (bom_rows[pos_cols].sum(axis=1) - bom_rows[neg_cols].sum(axis=1)).rolling(window=10).mean()
            sentiment_arc = full_arc.fillna(0).tolist()
        return sentiment_arc

    def test_topic_modeling(self):
        """
        Point 15: Internal Authorship By Chapter (PCA) - REPLACEMENT
        Performs PCA on BoM chunks only to visualize internal consistency.
        Uses 'chunk_id' to infer internal book name (e.g. 1_nephi -> nephi).
        """
        logger.info("Running Internal Authorship PCA...")
        try:
            from sklearn.decomposition import PCA
            from sklearn.preprocessing import StandardScaler
            
            bom_rows = self.df[self.df['category'] == 'book_of_mormon'].copy()
            if bom_rows.empty: return []

            # 1. Feature Selection (Top 50 words)
            numeric_cols = bom_rows.select_dtypes(include=[np.number]).columns
            # Restrict to word-like features (function words) rather than mixing in large count-based stats.
            exclude_cols = {'word_count', 'avg_sentence_length', 'sentence_length_var', 'type_token_ratio',
                            'hapax_legomena', 'hapax_ratio', 'unique_words', 'total_words', 'yules_k',
                            'simpsons_d', 'entropy', 'avg_word_length'}
            word_cols = [
                c for c in numeric_cols
                if c not in exclude_cols
                and not str(c).startswith('PC')
                and str(c).islower()
                and 1 <= len(str(c)) <= 12
            ]
            
            means = bom_rows[word_cols].mean().sort_values(ascending=False)
            top_50 = means.head(50).index.tolist()
            
            X = bom_rows[top_50].values
            scaler = StandardScaler()
            X_scaled = scaler.fit_transform(X)
            X_scaled = np.nan_to_num(X_scaled, nan=0.0, posinf=0.0, neginf=0.0)
            
            pca = PCA(n_components=2)
            # Some BLAS builds emit spurious overflow warnings here even when output is finite.
            with np.errstate(all='ignore'):
                coords = pca.fit_transform(X_scaled)
            coords = np.nan_to_num(coords, nan=0.0, posinf=0.0, neginf=0.0)
            
            # 2. Label points by document/book (avoid parsing chunk_id when explicit fields exist)
            results = []
            for i, (idx, row) in enumerate(bom_rows.iterrows()):
                chunk_id = str(row.get('chunk_id', ''))
                file_stem = str(row.get('file_stem', '') or '').strip()
                clean_name = file_stem if file_stem else chunk_id.rsplit('_chunk', 1)[0]
                
                results.append({
                    'chunk': chunk_id,
                    'internal_author': clean_name,
                    'pc1': float(coords[i, 0]),
                    'pc2': float(coords[i, 1])
                })
                
            return results
        except Exception as e:
            logger.error(f"Internal PCA failed: {e}")
            return []

    def test_hapax_richness(self):
        """
        Point 18: Hapax Legomena Richness
        """
        if 'hapax_ratio' in self.df.columns:
            return self.df.groupby('author')['hapax_ratio'].mean().to_dict()
        return {}
        
    def test_wan(self, ngram_path="data/processed/feature_matrices/2grams_matrix.csv"):
        """
        Point 16: Function Word Adjacency Network (WAN)
        Extracts top function word bigrams to build a network.
        """
        logger.info("Building Word Adjacency Network...")
        try:
            ngrams_df = pd.read_csv(ngram_path)
            # Filter for BoM
            bom_ngrams = ngrams_df[ngrams_df['category'] == 'book_of_mormon']
            
            # Sum frequencies of bigrams
            # Columns (excluding metadata)
            meta_cols = ['chunk_id', 'author', 'category']
            bigram_cols = [c for c in ngrams_df.columns if c not in meta_cols]
            
            total_freqs = bom_ngrams[bigram_cols].sum().sort_values(ascending=False).head(20)
            
            edges = []
            for bigram, weight in total_freqs.items():
                parts = bigram.split('_')
                if len(parts) == 2:
                    edges.append({
                        'source': parts[0],
                        'target': parts[1],
                        'weight': float(weight)
                    })
            return edges
        except Exception as e:
            logger.warning(f"WAN failed: {e}")
            return []

    def test_ttr_window(self):
        """
        Point 17: Type-Token Ratio Moving Window
        """
        if 'type_token_ratio' not in self.df.columns:
            return []
        
        bom_rows = self.df[self.df['category'] == 'book_of_mormon'].sort_values('chunk_id')
        ttr_series = bom_rows['type_token_ratio'].rolling(window=20).mean().fillna(0)
        return ttr_series.tolist()

    def test_biblical_density(self, ngram_path="data/processed/feature_matrices/3grams_matrix.csv"):
        """
        Point 19: Biblical Phrasal Density Heatmap
        Uses 3-grams like 'and_it_came' to show density.
        """
        logger.info("Calculating Biblical Density...")
        try:
            ngrams_df = pd.read_csv(ngram_path)
            bom_ngrams = ngrams_df[ngrams_df['category'] == 'book_of_mormon'].sort_values('chunk_id')
            
            # Identify biblical-sounding trigrams
            biblical_trigrams = ['and_it_came', 'it_came_to', 'came_to_pass', 'the_land_of', 'behold_i_say', 'yea_i_say']
            available_cols = [c for c in biblical_trigrams if c in ngrams_df.columns]
            
            if not available_cols:
                return []
                
            density = bom_ngrams[available_cols].sum(axis=1).tolist()
            return density
        except Exception as e:
            logger.warning(f"Biblical Density failed: {e}")
            return []

    def test_cusum(self):
        """
        Point 20: CUSUM (Q-Sum)
        Cumulative Sum of deviation from average sentence length.
        """
        if 'avg_sentence_length' not in self.df.columns:
            return []
            
        bom_rows = self.df[self.df['category'] == 'book_of_mormon'].sort_values('chunk_id')
        lengths = bom_rows['avg_sentence_length'].values
        avg_len = np.mean(lengths)
        
        # Calculate CUSUM
        cusum = np.cumsum(lengths - avg_len)
        return cusum.tolist()

    def run_all_tests(self):
        return {
            'point_11_consistency': self.test_internal_consistency(),
            'point_12_delta': self.test_burrows_delta(),
            'point_13_passive': self.test_passive_voice(),
            'point_14_sentiment': self.test_sentiment_arc(),
            'point_15_topics': self.test_topic_modeling(),
            'point_16_wan': self.test_wan(),
            'point_17_ttr': self.test_ttr_window(),
            'point_18_hapax': self.test_hapax_richness(),
            'point_19_density': self.test_biblical_density(),
            'point_20_cusum': self.test_cusum()
        }
