
import logging
import sys
from pathlib import Path
import pandas as pd
import numpy as np

# Adjust path to allow imports from src
sys.path.append(str(Path(__file__).parent.parent))

from src import data_ingestion
from src import preprocessing
from src import feature_extraction
from src import analysis
from src import config

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def main():
    logger.info("Starting Stylometric Analysis Pipeline")

    # 1. Data Ingestion
    logger.info("--- Step 1: Data Ingestion ---")
    data_dir = Path("data/raw")
    if not data_dir.exists():
        logger.error(f"Data directory not found: {data_dir}. Please run download scripts first.")
        return

    texts = data_ingestion.load_texts_from_directory(data_dir)
    logger.info(f"Loaded {len(texts)} text files.")

    # Prefer explicit manifest (single source of truth). Fall back to generating metadata from paths.
    manifest_path = Path("data/metadata/documents_manifest.csv")
    if manifest_path.exists():
        metadata_df = pd.read_csv(manifest_path)
        logger.info(f"Loaded manifest metadata: {len(metadata_df)} files.")
    else:
        metadata_df = data_ingestion.generate_metadata_csv(
            texts_dict=texts,
            output_path="data/processed/metadata.csv"
        )
        logger.info(f"Generated metadata for {len(metadata_df)} files.")

    # Optional: quick validation
    try:
        validation = data_ingestion.validate_corpus(metadata_df)
        if validation.get('warnings'):
            logger.warning(f"Corpus warnings: {validation['warnings']}")
    except Exception as e:
        logger.warning(f"Corpus validation skipped due to error: {e}")

    # 2. Preprocessing & Chunking
    logger.info("--- Step 2: Preprocessing ---")
    processed_dir = Path("data/processed")
    processed_dir.mkdir(parents=True, exist_ok=True)
    
    # We define a chunk size (e.g. 1000 words)
    chunk_size = 1000
    processed_chunks_df = preprocessing.preprocess_corpus(
        texts_dict=texts,
        metadata_df=metadata_df,
        chunk_size=chunk_size,
        min_doc_words=getattr(config, "MIN_DOC_WORDS", 0),
        output_dir="data/processed/chunks"
    )
    logger.info(f"Generated {len(processed_chunks_df)} chunks.")

    # 3. Feature Extraction
    logger.info("--- Step 3: Feature Extraction ---")
    # Extract Function Words
    feature_matrix = feature_extraction.create_feature_matrix(
        processed_chunks_df=processed_chunks_df,
        output_dir="data/processed/feature_matrices"
    )
    logger.info(f"Feature matrix shape: {feature_matrix.shape}")

    # 4. Analysis
    logger.info("--- Step 4: Analysis ---")
    results_dir = Path("results")
    results_dir.mkdir(exist_ok=True)

    # Use function-word features for PCA/classification (objective: avoid mixing in non-stylistic numeric stats)
    feature_columns = getattr(feature_extraction, "FUNCTION_WORDS", None)
    if not feature_columns:
        logger.error("FUNCTION_WORDS not available; cannot run stylometric PCA/classification reliably.")
        return

    # PCA
    logger.info("Running PCA...")
    pca_data, pca_model, _ = analysis.perform_pca(feature_matrix, n_components=2, feature_columns=feature_columns)
    feature_matrix['PC1'] = pca_data[:, 0]
    feature_matrix['PC2'] = pca_data[:, 1]
    
    # Include richer metadata for better grouping in the dashboard (Point 2)
    pca_columns = ['chunk_id', 'author', 'category', 'subcategory', 'file_stem', 'text_id', 'PC1', 'PC2']
    pca_columns = [c for c in pca_columns if c in feature_matrix.columns]

    feature_matrix[pca_columns].to_csv(
        results_dir / 'pca_results.csv', index=False
    )

    # Classification / Authorship Attribution
    logger.info("Running Authorship Attribution...")
    
    # Split into BoM (Unknown) and Candidates/Controls (Known)
    # IMPORTANT: Use ONLY the complete Book of Mormon for cross-corpus attribution.
    # Internal-voice (Nephi/Alma/...) files remain in the corpus for internal-consistency tests,
    # but they are not used as the unknown target here.
    train_df = feature_matrix[feature_matrix['category'] != 'book_of_mormon']
    if 'file_stem' in feature_matrix.columns:
        unknown_df = feature_matrix[
            (feature_matrix['category'] == 'book_of_mormon') & (feature_matrix['file_stem'] == 'complete_bom')
        ].copy()
    else:
        unknown_df = feature_matrix[feature_matrix['category'] == 'book_of_mormon'].copy()
    
    if len(train_df) == 0:
        logger.error("No training data available (candidates/controls missing). Analysis cannot proceed.")
        return

    # Train Model
    results = analysis.train_classifiers(train_df, target_column='author', feature_columns=feature_columns)
    
    # Predict
    predictions_df = analysis.predict_authorship(results, unknown_df, feature_columns=feature_columns)
    
    # Save Predictions
    predictions_path = results_dir / 'bom_authorship_predictions.csv'
    predictions_df.to_csv(predictions_path, index=False)
    logger.info(f"Predictions saved to {predictions_path}")

    # 5. Summary
    logger.info("--- Step 5: Summary ---")
    # Simple console summary
    summary = predictions_df['predicted_author'].value_counts()
    print("\nPrediction Summary:")
    print(summary)

    logger.info("Pipeline completed successfully.")

if __name__ == "__main__":
    main()
