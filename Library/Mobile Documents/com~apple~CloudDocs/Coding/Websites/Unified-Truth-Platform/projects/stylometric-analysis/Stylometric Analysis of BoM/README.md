# Stylometric Analysis of the Book of Mormon

A stylometric analysis project aiming to determine the authorship of the Book of Mormon using a "Numpy-only" Python implementation (no dependencies on NLTK, Scikit-learn, or Scipy for the core pipeline).

## Project Structure

- **`src/`**: Core source code modules.
  - `pipeline.py`: Main entry point to run the full analysis.
  - `data_ingestion.py`: Loads raw text.
  - `preprocessing.py`: Cleans and chunks text.
  - `feature_extraction.py`: Generates feature matrices (function words).
  - `analysis.py`: Implements PCA, Burrows' Delta, and Centroid Classification.
- **`data/`**: Project data.
  - `raw/`: Raw text files organized by author/category.
  - `processed/`: Intermediate chunks and feature matrices.
- **`results/`**: Analysis outputs.
  - `bom_authorship_predictions.csv`: Model predictions.
  - `pca_results.csv`: Coordinate data for visualization.
- **`scripts/`**: Helper scripts for downloading and organization.
- **`docs/`**: Documentation and guides.

## Quick Start

1.  **Dependencies**:
    Ensure you have `pandas` and `numpy` installed.
    ```bash
    pip install -r requirements.txt
    ```

2.  **Run the Analysis**:
    To execute the full pipeline (Ingestion -> Preprocessing -> Features -> Analysis):
    ```bash
    python3 src/pipeline.py
    ```

3.  **Build/Validate the corpus manifest (recommended)**:
    The pipeline will use `data/metadata/documents_manifest.csv` if it exists.
    This manifest is the single source of truth for author/category metadata.
    ```bash
    python3 scripts/build_documents_manifest.py
    python3 scripts/validate_documents_manifest.py
    ```

3.  **View Results**:
    Check the `results/` folder for CSV outputs.

4. **Generate the dashboard data and serve the site**:
   ```bash
   python3 -c "from src.export_web_data import export_data; export_data('public/data.js'); export_data('results/data.js')"
   python3 scripts/serve_dashboard.py --public
   ```

## Methodology
The pipeline uses:
- **Features**: Frequency of common function words.
- **Dimensionality Reduction**: Custom PCA implementation (via SVD).
- **Attribution**: Nearest Centroid Classifier on Z-scored feature vectors.

## Data model (what to trust)
- **Document manifest**: `data/metadata/documents_manifest.csv` (doc-level metadata; stable `doc_id`)
- **Chunk metadata**: `data/processed/processed_chunks_metadata.csv` (chunk-level metadata; `chunk_id` derived from `doc_id`)
- **Feature matrix**: `data/processed/feature_matrices/complete_feature_matrix.csv` (includes doc/chunk metadata + features)