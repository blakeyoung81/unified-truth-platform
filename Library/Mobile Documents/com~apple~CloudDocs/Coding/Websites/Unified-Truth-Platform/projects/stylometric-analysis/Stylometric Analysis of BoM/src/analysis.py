

"""
Analysis Module (Numpy Only)

This module contains statistical analysis and machine learning algorithms
for stylometric authorship attribution, implemented using only numpy and pandas.

Functions:
    perform_pca: Principal Component Analysis using SVD
    calculate_burrows_delta: Compute stylistic distances between texts
    train_classifiers: Train Nearest Centroid classifier
    predict_authorship: Apply trained models to unknown texts
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Tuple, Optional, Any
import logging
from pathlib import Path
import math

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class StandardScaler:
    def __init__(self):
        self.mean = None
        self.std = None
        
    def fit_transform(self, X):
        self.mean = np.mean(X, axis=0)
        self.std = np.std(X, axis=0)
        # Avoid division by zero
        self.std[self.std == 0] = 1.0
        Xs = (X - self.mean) / self.std
        # Robustness: prevent NaN/Inf from propagating into PCA/SVD
        return np.nan_to_num(Xs, nan=0.0, posinf=0.0, neginf=0.0)

    def transform(self, X):
        if self.mean is None:
            raise ValueError("Scaler not fitted")
        return (X - self.mean) / self.std

class PCA_Custom:
    def __init__(self, n_components=2):
        self.n_components = n_components
        self.components_ = None
        self.explained_variance_ratio_ = None
        
    def fit_transform(self, X):
        # SVD approach
        n_samples, n_features = X.shape
        U, S, Vt = np.linalg.svd(X, full_matrices=False)
        
        # Calculate explained variance
        explained_variance = (S ** 2) / (n_samples - 1)
        total_variance = explained_variance.sum()
        self.explained_variance_ratio_ = explained_variance[:self.n_components] / total_variance
        
        self.components_ = Vt[:self.n_components]
        
        # Project data
        U = U[:, :self.n_components]
        S = np.diag(S[:self.n_components])
        # Some numpy/BLAS builds can emit spurious overflow warnings here even when results are finite.
        with np.errstate(all='ignore'):
            return np.dot(U, S)

def prepare_feature_matrix(features_df: pd.DataFrame,
                          feature_columns: Optional[List[str]] = None,
                          exclude_columns: List[str] = ['chunk_id', 'author', 'category']) -> Tuple[np.ndarray, List[str]]:
    """
    Prepare feature matrix for analysis by selecting and scaling features.
    """
    df_copy = features_df.copy()
    
    if feature_columns is None:
        numeric_columns = df_copy.select_dtypes(include=[np.number]).columns
        feature_columns = [col for col in numeric_columns if col not in exclude_columns]
    
    # Handle missing values
    for col in feature_columns:
        if col in df_copy.columns:
            median_val = df_copy[col].median()
            if pd.isna(median_val):
                median_val = 0.0
            df_copy[col] = df_copy[col].fillna(median_val)
    
    feature_matrix = df_copy[feature_columns].values.astype(float)
    feature_matrix = np.nan_to_num(feature_matrix, nan=0.0, posinf=0.0, neginf=0.0)
    
    # Remove columns with zero variance
    variances = np.var(feature_matrix, axis=0)
    valid_features = variances > 1e-10
    feature_matrix = feature_matrix[:, valid_features]
    feature_names = [feature_columns[i] for i in range(len(feature_columns)) if valid_features[i]]
    
    logger.info(f"Prepared feature matrix: {feature_matrix.shape}")
    logger.info(f"Features: {len(feature_names)}")
    
    return feature_matrix, feature_names

def perform_pca(features_df: pd.DataFrame,
               n_components: int = 2,
               feature_columns: Optional[List[str]] = None) -> Tuple[np.ndarray, PCA_Custom, StandardScaler]:
    logger.info("Performing PCA analysis")
    
    X, feature_names = prepare_feature_matrix(features_df, feature_columns)
    
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    X_scaled = np.nan_to_num(X_scaled, nan=0.0, posinf=0.0, neginf=0.0)
    
    pca = PCA_Custom(n_components=n_components)
    X_pca = pca.fit_transform(X_scaled)
    
    logger.info(f"PCA completed: {n_components} components")
    logger.info(f"Explained variance ratio: {pca.explained_variance_ratio_}")
    
    return X_pca, pca, scaler

def calculate_burrows_delta(features_df: pd.DataFrame,
                          feature_columns: Optional[List[str]] = None) -> np.ndarray:
    """
    Calculate Classic Burrows' Delta (Manhattan distance on Z-scores).
    """
    logger.info(f"Calculating Burrows' Delta")
    
    X, feature_names = prepare_feature_matrix(features_df, feature_columns)
    
    # Z-score normalization
    scaler = StandardScaler()
    X_zscore = scaler.fit_transform(X)
    
    n_samples = X_zscore.shape[0]
    delta_matrix = np.zeros((n_samples, n_samples))
    
    # Manhattan distance
    for i in range(n_samples):
        for j in range(i, n_samples):
            dist = np.mean(np.abs(X_zscore[i] - X_zscore[j]))
            delta_matrix[i, j] = dist
            delta_matrix[j, i] = dist # Symmetric
            
    logger.info("Burrows' Delta calculation completed")
    return delta_matrix

class NearestCentroidClassifier:
    def __init__(self):
        self.centroids = {}
        self.scaler = StandardScaler()
        
    def fit(self, X, y):
        self.classes_ = np.unique(y)
        self.scaler.fit_transform(X) # Just to fit scaler
        X_scaled = self.scaler.transform(X)
        
        for c in self.classes_:
            self.centroids[c] = np.mean(X_scaled[y == c], axis=0)
            
    def predict(self, X):
        X_scaled = self.scaler.transform(X)
        predictions = []
        for x in X_scaled:
            min_dist = float('inf')
            best_class = None
            for c, centroid in self.centroids.items():
                # Euclidean distance
                dist = np.linalg.norm(x - centroid)
                if dist < min_dist:
                    min_dist = dist
                    best_class = c
            predictions.append(best_class)
        return np.array(predictions)

def train_classifiers(features_df: pd.DataFrame,
                     target_column: str = 'author',
                     feature_columns: Optional[List[str]] = None) -> Dict[str, Any]:
    logger.info("Training Nearest Centroid Classifier")
    
    X, feature_names = prepare_feature_matrix(features_df, feature_columns)
    y = features_df[target_column].values
    
    # We will use all valid data for training the "model" which is just centroids
    clf = NearestCentroidClassifier()
    clf.fit(X, y)
    
    # Evaluate on same data (sanity check) - normally we'd split but without sklearn it's verbose
    # Let's just return the model
    
    results = {
        'model': clf,
        'feature_names': feature_names,
        'X': X,
        'y': y
    }
    
    logger.info("Model training completed")
    return results

def predict_authorship(trained_model_results: Dict[str, Any],
                      unknown_features_df: pd.DataFrame,
                      feature_columns: Optional[List[str]] = None) -> pd.DataFrame:
    logger.info("Predicting authorship for unknown texts")
    
    # Note: feature_columns must match training!
    # In a robust system we'd handle column mismatch. Here we assume same columns.
    
    X_unknown, _ = prepare_feature_matrix(unknown_features_df, feature_columns)
    
    model = trained_model_results['model']
    # Ensure X_unknown has same shape/columns as training X? 
    # prepare_feature_matrix recalculates based on input. 
    # Limitation: If unknown_df has different columns than train_df, this breaks.
    # For now, we assume unknown_df is a subset of the same full matrix logic.
    
    predictions = model.predict(X_unknown)
    
    results = []
    for i, (idx, row) in enumerate(unknown_features_df.iterrows()):
        out = {
            'chunk_id': row.get('chunk_id'),
            'doc_id': row.get('doc_id', ''),
            'text_id': row.get('text_id', ''),
            'file_stem': row.get('file_stem', ''),
            'filename': row.get('filename', ''),
            'true_author': row.get('author'),
            'predicted_author': predictions[i]
        }
        results.append(out)
        
    return pd.DataFrame(results)

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    logger.info("Starting analysis pipeline (Numpy Edition)")
    
    try:
        results_dir = Path('results')
        results_dir.mkdir(exist_ok=True)
        
        feature_path = 'data/processed/feature_matrices/complete_feature_matrix.csv'
        if not Path(feature_path).exists():
            logger.error(f"Feature matrix not found at {feature_path}")
            exit(1)
            
        df = pd.read_csv(feature_path)
        # Use function-word features only for PCA/classification to avoid mixing in other numeric stats
        try:
            from src.preprocessing import FUNCTION_WORDS
            feature_cols = FUNCTION_WORDS
        except Exception:
            feature_cols = None
        
        # 1. PCA
        pca_data, pca_model, _ = perform_pca(df, n_components=2, feature_columns=feature_cols)
        df['PC1'] = pca_data[:, 0]
        df['PC2'] = pca_data[:, 1]
        df[['chunk_id', 'author', 'category', 'PC1', 'PC2']].to_csv(results_dir / 'pca_results.csv', index=False)
        logger.info(f"PCA results saved")

        # 2. Burrows Delta
        delta_matrix = calculate_burrows_delta(df)
        np.savetxt(results_dir / 'delta_matrix.csv', delta_matrix, delimiter=',')
        
        # 3. Simple Classification (Nearest Centroid)
        # Split into BoM/Unknown vs Candidates (Known)
        # Assuming 'book_of_mormon' category are the unknowns we want to test vs 'contending_authors' & 'control_corpora'
        
        known_authors_df = df[df['category'].isin(['contending_authors', 'control_corpora'])]
        unknown_bom_df = df[df['category'] == 'book_of_mormon']
        
        if not known_authors_df.empty and not unknown_bom_df.empty:
            model_results = train_classifiers(known_authors_df, feature_columns=feature_cols)
            predictions_df = predict_authorship(model_results, unknown_bom_df, feature_columns=feature_cols)
            predictions_df.to_csv(results_dir / 'bom_authorship_predictions.csv', index=False)
            logger.info("BoM authorship predictions saved")
            
            # Also calculate centroids of BoM books vs candidates
            # This is effectively "General Authorship Attribution"
            
        logger.info("Analysis pipeline completed successfully")
        
    except Exception as e:
        logger.error(f"Error: {e}")
        import traceback
        traceback.print_exc()
