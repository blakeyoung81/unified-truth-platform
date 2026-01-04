
import json
import pandas as pd
import numpy as np
from pathlib import Path
import logging
from src.historical_tests import HistoricalValidityTests
from src.date_analysis import analyze_dates
from src.edition_comparison import analyze_editions
from datetime import datetime, timezone

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def convert_numpy(obj):
    if isinstance(obj, np.integer):
        return int(obj)
    elif isinstance(obj, np.floating):
        return float(obj)
    elif isinstance(obj, np.ndarray):
        return obj.tolist()
    return obj

def export_data(output_path="results/data.js"):
    logger.info("Starting Data Export for Web Dashboard...")
    data = {}
    data["meta"] = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "output_path": str(output_path)
    }

    # 1. PCA Results
    pca_path = Path("results/pca_results.csv")
    if pca_path.exists():
        logger.info("Loading PCA data...")
        df_pca = pd.read_csv(pca_path)
        # Groups: BoM by book (not internal author), candidates by author, controls by subcategory
        data['pca'] = []
        
        # Split BoM vs others
        bom_df = df_pca[df_pca['category'] == 'book_of_mormon'].copy()
        other_df = df_pca[df_pca['category'] != 'book_of_mormon'].copy()
        
        # ---- BoM: use ONLY complete_bom for cross-corpus PCA (avoid internal-voice splits) ----
        if not bom_df.empty:
            bom_df_filtered = bom_df.copy()
            if 'file_stem' in bom_df_filtered.columns:
                bom_df_filtered = bom_df_filtered[bom_df_filtered['file_stem'] == 'complete_bom'].copy()
            if not bom_df_filtered.empty:
                data['pca'].append({
                    'name': 'Book of Mormon (Complete)',
                    'x': bom_df_filtered['PC1'].fillna(0).tolist(),
                    'y': bom_df_filtered['PC2'].fillna(0).tolist(),
                    'text': bom_df_filtered['chunk_id'].tolist(),
                    'category': 'book_of_mormon',
                    'subcategory': 'book_of_mormon'
                })
        
        # ---- Non‑BoM: fewer, clearer clusters (prefer book titles + people) ----
        if not other_df.empty:
            # Candidates: keep per-author
            cand = other_df[other_df.get('category', '') == 'contending_authors'].copy()
            if not cand.empty:
                for author, group in cand.groupby('author'):
                    label = f"Candidate: {str(author).replace('_', ' ').title()}"
                    data['pca'].append({
                        'name': label,
                        'x': group['PC1'].fillna(0).tolist(),
                        'y': group['PC2'].fillna(0).tolist(),
                        'text': group['chunk_id'].tolist(),
                        'category': 'contending_authors',
                        'subcategory': 'contending_authors'
                    })

            # Controls: prefer key *book titles* (Late War, View of Hebrews, KJV), else group by *person*
            controls = other_df[other_df.get('category', '') == 'control_corpora'].copy()
            if not controls.empty:
                import re

                def pretty(s: str) -> str:
                    return str(s).replace('_', ' ').strip().title()

                def label_control_row(row) -> str:
                    file_stem = str(row.get('file_stem', '') or '')
                    author = str(row.get('author', '') or '')
                    subcat = str(row.get('subcategory', '') or '')

                    stem_l = file_stem.lower()
                    author_l = author.lower()
                    subcat_l = subcat.lower()

                    # KJV
                    if author_l == 'biblical' or subcat_l == 'king_james_version' or stem_l.startswith('kjv'):
                        return "King James Bible (KJV)"

                    # View of the Hebrews
                    if 'view_of_the_hebrews' in stem_l or 'view of the hebrews' in stem_l:
                        return "View of the Hebrews"

                    # The Late War (prefer year if present)
                    if 'late_war' in stem_l or 'late war' in stem_l:
                        m = re.search(r'(18\\d{2})', file_stem)
                        return f"The Late War ({m.group(1)})" if m else "The Late War"

                    # Otherwise: group by person (author) when it looks like a person,
                    # or fall back to the file_stem when author is not meaningful.
                    if author and author_l not in ('unknown', 'various_theologians', 'various_sermons'):
                        return pretty(author)
                    return pretty(file_stem or 'Other Controls')

                controls = controls.copy()
                controls.loc[:, 'group_label'] = controls.apply(label_control_row, axis=1)

                # Keep legend manageable: top K control groups, rest -> Other Controls
                counts = controls['group_label'].value_counts()
                top_k = 12
                keep = set(counts.head(top_k).index.tolist())
                controls.loc[~controls['group_label'].isin(keep), 'group_label'] = 'Other Controls'

                for label, group in controls.groupby('group_label'):
                    # Prefix only if it's the "Other Controls" bucket; keep book/person names clean.
                    display = label if label != 'Other Controls' else 'Other Controls'
                    data['pca'].append({
                        'name': display,
                        'x': group['PC1'].fillna(0).tolist(),
                        'y': group['PC2'].fillna(0).tolist(),
                        'text': group['chunk_id'].tolist(),
                        'category': 'control_corpora',
                        'subcategory': 'control_corpora'
                    })

            # Anything else (e.g., biblical/speculative if present): group by category
            remainder = other_df[~other_df.get('category', '').isin(['contending_authors', 'control_corpora'])].copy()
            if not remainder.empty:
                for cat, group in remainder.groupby('category'):
                    label = f"{str(cat).replace('_', ' ').title()}"
                    data['pca'].append({
                        'name': label,
                        'x': group['PC1'].fillna(0).tolist(),
                        'y': group['PC2'].fillna(0).tolist(),
                        'text': group['chunk_id'].tolist(),
                        'category': str(cat),
                        'subcategory': str(group.get('subcategory', [''])[0]) if 'subcategory' in group.columns else ''
                    })
        
        data["meta"]["pca_rows"] = int(len(df_pca))
    else:
        logger.warning("PCA results not found.")
        data['pca'] = []

    # 2. Authorship Attribution
    auth_path = Path("results/bom_authorship_predictions.csv")
    if auth_path.exists():
        logger.info("Loading Authorship data...")
        df_auth = pd.read_csv(auth_path)
        counts = df_auth['predicted_author'].value_counts()
        data['authorship'] = {
            'labels': counts.index.tolist(),
            'values': counts.values.tolist()
        }
        data["meta"]["authorship_rows"] = int(len(df_auth))
    else:
        logger.warning("Authorship prediction results not found.")
        data['authorship'] = {'labels': [], 'values': []}

    # 3. Historical Validity Tests
    logger.info("Running Historical Tests for fresh data...")
    tests = HistoricalValidityTests()
    
    # KJV
    logger.info("Test: KJV Intertextuality...")
    kjv_val = tests.test_kjv_intertextuality(n=4)
    data['historical'] = {
        'kjv_overlap': kjv_val,
        'kjv_n': 4
    }

    # Anachronisms
    logger.info("Test: Anachronisms...")
    anachronisms = tests.test_theological_anachronisms()
    data['historical']['anachronisms'] = {
        'labels': list(anachronisms.keys()),
        'values': list(anachronisms.values())
    }

    # Vocabulary Richness
    logger.info("Test: Vocabulary Richness...")
    d_values = tests.test_vocabulary_richness(chunk_size=2000)
    data['historical']['richness'] = {
        'trend': d_values,
        'average': float(np.mean(d_values)) if d_values else 0.0
    }

    # Phonetics
    logger.info("Test: Phonetic Similarity...")
    phonetics = tests.test_phonetic_similarity()
    data['historical']['phonetics'] = phonetics

    # Drift
    logger.info("Test: Stylistic Drift...")
    drift_data = tests.test_stylistic_drift()
    # drift_data is now a dict { 'bom_drift': [], 'kjv_drift': [] }
    
    bom_drift = drift_data.get('bom_trend', [])
    kjv_drift = drift_data.get('kjv_trend', [])
    nov_drift = drift_data.get('nov_trend', [])
    theological_drift = drift_data.get('theological_trend', [])
    late_war_drift = drift_data.get('late_war_trend', [])
    voh_drift = drift_data.get('voh_trend', [])
    bom_slopes = drift_data.get('bom_dictation_slopes', [])
    bom_window = drift_data.get('bom_dictation_window_size_chunks', 0)

    # Late War direct comparison (extra metrics for Point 8)
    logger.info("Test: Late War vs BoM (direct metrics)...")
    late_war_metrics = tests.test_late_war_vs_bom(n=4)

    # Corpus-wide 3-gram similarity graph (BoM vs all docs)
    logger.info("Test: Corpus-wide BoM 3-gram similarity...")
    corpus_3gram = tests.test_corpus_ngram_similarity(n=3)
    
    # Corpus-wide 4-gram similarity (from 4-gram-study methodology)
    logger.info("Test: Corpus-wide BoM 4-gram similarity...")
    corpus_4gram = tests.test_corpus_ngram_similarity(n=4)
    
    # Edition Comparison Analysis
    logger.info("Test: Edition Comparison...")
    try:
        edition_comparison_data = analyze_editions()
    except Exception as e:
        logger.warning(f"Edition comparison failed: {e}")
        edition_comparison_data = {}
    
    # NOTE: Removed Verse/Bible reference export (it depended on external bomdb reference data).

    # Date Statistical Analysis
    logger.info("Test: Date Statistical Analysis...")
    try:
        _, date_analysis_data = analyze_dates()
    except Exception as e:
        logger.warning(f"Date analysis failed: {e}")
        date_analysis_data = {}
    
    # 6. Sentence Structure (Point 10)
    logger.info("Test: Sentence Structure...")
    sentence_stats = tests.test_sentence_structure()

    # 7. Advanced Tests (Points 11-20)
    from src.advanced_tests import AdvancedStylometryTests
    logger.info("Running Advanced Tests (Points 11-20)...")
    adv_tests = AdvancedStylometryTests()
    
    pt11 = adv_tests.test_internal_consistency()
    pt12 = adv_tests.test_burrows_delta()
    pt13 = adv_tests.test_passive_voice()
    pt14 = adv_tests.test_sentiment_arc()
    pt15 = adv_tests.test_topic_modeling() # String or object
    pt16 = adv_tests.test_wan()
    pt17 = adv_tests.test_ttr_window()
    pt18 = adv_tests.test_hapax_richness()
    pt19 = adv_tests.test_biblical_density()
    pt20 = adv_tests.test_cusum()
    
    # Structure data into 10 explicit points
    p1_data = data['authorship']
    # Define wanted candidates (Exclude Biblical to force 19th C comparison)
    wanted_authors = {'joseph_smith', 'sidney_rigdon', 'parley_p_pratt', 'oliver_cowdery', 'solomon_spalding'}
    
    filtered_labels = []
    filtered_values = []
    
    if 'labels' in p1_data and 'values' in p1_data:
        for l, v in zip(p1_data['labels'], p1_data['values']):
            if l in wanted_authors:
                filtered_labels.append(l)
                filtered_values.append(v)
    
    ten_points = {
        'point_1_verdict': {'labels': filtered_labels, 'values': filtered_values},
        'point_2_pca': data['pca'],           # Stylistic Fingerprint
        'point_3_biblical': {                 # Biblical DNA
            'kjv_overlap': kjv_val,
            'kjv_n': 4
        },
        'point_4_anachronisms': data['historical']['anachronisms'], # Theological Anachronisms
        'point_5_richness': data['historical']['richness'],         # Vocabulary Richness
        'point_6_phonetics': phonetics,                             # Phonetic Signature
        'point_7_drift': {                    # Narrative Drift (BoM vs KJV baseline)
            'bom_trend': bom_drift,
            'kjv_trend': kjv_drift,
            'bom_dictation_slopes': bom_slopes,
            'bom_dictation_window_size_chunks': bom_window,
            'bom_trend_narrative': drift_data.get('bom_trend_narrative', []),
            'bom_trend_dictation': drift_data.get('bom_trend_dictation', bom_drift)
        },
        'point_8_late_war': {                 # Late War Connection (Distance comparison)
            'late_war_trend': late_war_drift,
            'bom_trend': bom_drift, # For visual comparison
            'metrics': late_war_metrics
        },
        'point_9_voh': {                      # View of the Hebrews Connection
            'voh_trend': voh_drift,
            'bom_trend': bom_drift
        },
        # NEW: BoM vs all books (3-gram similarity)
        'point_8b_corpus_3gram': corpus_3gram,
        # NEW: BoM vs all books (4-gram similarity)
        'point_8c_corpus_4gram': corpus_4gram,
        'point_9b_date_analysis': date_analysis_data,  # Date Statistical Analysis
        'point_10_syntax': sentence_stats,     # Syntactic Complexity
        # NEW: Edition Comparison
        'point_21_editions': edition_comparison_data,
        
        # New Points 11-20
        'point_11_consistency': pt11,
        'point_12_delta': pt12,
        'point_13_passive': pt13,
        'point_14_sentiment': pt14,
        'point_15_topics': pt15,
        'point_16_wan': pt16,
        'point_17_ttr': pt17,
        'point_18_hapax': pt18,
        'point_19_density': pt19,
        'point_20_cusum': pt20
    }
    
    data['ten_points'] = ten_points
    
    # Keep legacy structure for backward compatibility if needed, but 'ten_points' is the new main driver.
    data['historical']['drift'] = {
        'bom_trend': bom_drift,
        'kjv_trend': kjv_drift,
        'nov_trend': nov_drift,
        'theological_trend': theological_drift,
        'late_war_trend': late_war_drift,
        'voh_trend': voh_drift,
        'average_bom': float(np.mean(bom_drift)) if bom_drift else 0.0,
        'average_kjv': float(np.mean(kjv_drift)) if kjv_drift else 0.0,
        'average_nov': float(np.mean(nov_drift)) if nov_drift else 0.0
    }

    # 4. Write to JS File
    logger.info(f"Writing data to {output_path}...")
    js_content = f"window.ANALYSIS_DATA = {json.dumps(data, indent=2, default=convert_numpy)};"
    
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(js_content)
    
    logger.info("Export Complete.")

if __name__ == "__main__":
    export_data()
