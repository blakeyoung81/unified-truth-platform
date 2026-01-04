from pathlib import Path

# Project Root
PROJECT_ROOT = Path(__file__).parent.parent

# Data Directories
DATA_DIR = PROJECT_ROOT / "data"
RAW_DATA_DIR = DATA_DIR / "raw"
PROCESSED_DIR = DATA_DIR / "processed"
CHUNKS_DIR = PROCESSED_DIR / "chunks"
FEATURES_DIR = PROCESSED_DIR / "feature_matrices"

# Results Directory
RESULTS_DIR = PROJECT_ROOT / "results"
DOCS_DIR = PROJECT_ROOT / "docs"

# Analysis Parameters
CHUNK_SIZE = 1000       # Number of words per chunk
NUM_FEATURES = 100      # Number of most frequent words to use as features
PCA_COMPONENTS = 2      # Number of principal components for visualization

# Data quality thresholds
# Objective: extremely short documents can dominate variance and destabilize stylometry.
MIN_DOC_WORDS = 200
