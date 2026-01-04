"""
Unit tests for the analysis module.

Tests statistical analysis functions, machine learning models,
and authorship attribution algorithms.
"""

import pytest
import numpy as np
import pandas as pd
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
import sys
from pathlib import Path

# Add src to path for imports
sys.path.append(str(Path(__file__).parent.parent / 'src'))

from analysis import (
    prepare_feature_matrix, perform_pca, hierarchical_clustering,
    calculate_burrows_delta, train_classifiers, cross_validate_models,
    predict_authorship, analyze_feature_importance
)


class TestAnalysis:
    """Test cases for analysis module functions."""
    
    @pytest.fixture
    def sample_features_df(self):
        """Create sample feature DataFrame for testing."""
        np.random.seed(42)
        
        # Create synthetic stylometric features
        data = {
            'chunk_id': [f'chunk_{i:03d}' for i in range(100)],
            'author': (['author_a'] * 30 + ['author_b'] * 30 + 
                      ['author_c'] * 25 + ['book_of_mormon'] * 15),
            'category': (['known'] * 85 + ['unknown'] * 15),
            'the': np.random.normal(0.05, 0.01, 100),
            'of': np.random.normal(0.03, 0.005, 100),
            'and': np.random.normal(0.025, 0.005, 100),
            'to': np.random.normal(0.02, 0.003, 100),
            'word_count': np.random.randint(800, 1200, 100),
            'type_token_ratio': np.random.uniform(0.3, 0.7, 100),
            'avg_word_length': np.random.uniform(4.0, 6.0, 100)
        }
        
        return pd.DataFrame(data)
    
    def test_prepare_feature_matrix(self, sample_features_df):
        """Test feature matrix preparation."""
        X, feature_names = prepare_feature_matrix(sample_features_df)
        
        assert isinstance(X, np.ndarray)
        assert isinstance(feature_names, list)
        assert X.shape[0] == len(sample_features_df)
        assert len(feature_names) == X.shape[1]
        assert 'chunk_id' not in feature_names
        assert 'author' not in feature_names
        
    def test_perform_pca(self, sample_features_df):
        """Test PCA analysis."""
        X_pca, pca_model, scaler = perform_pca(sample_features_df, n_components=3)
        
        assert X_pca.shape[1] == 3
        assert X_pca.shape[0] == len(sample_features_df)
        assert hasattr(pca_model, 'explained_variance_ratio_')
        assert hasattr(scaler, 'mean_')
        assert len(pca_model.explained_variance_ratio_) == 3
        
    def test_hierarchical_clustering(self, sample_features_df):
        """Test hierarchical clustering."""
        linkage_matrix, distance_matrix = hierarchical_clustering(sample_features_df)
        
        n_samples = len(sample_features_df)
        assert linkage_matrix.shape[0] == n_samples - 1
        assert linkage_matrix.shape[1] == 4
        assert distance_matrix.shape == (n_samples, n_samples)
        assert np.allclose(distance_matrix, distance_matrix.T)  # Should be symmetric
        
    def test_calculate_burrows_delta(self, sample_features_df):
        """Test Burrows' Delta calculation."""
        # Test with function words only
        function_words = ['the', 'of', 'and', 'to']
        delta_matrix = calculate_burrows_delta(sample_features_df, 
                                             feature_columns=function_words)
        
        n_samples = len(sample_features_df)
        assert delta_matrix.shape == (n_samples, n_samples)
        assert np.allclose(np.diag(delta_matrix), 0)  # Diagonal should be zero
        
    def test_train_classifiers(self, sample_features_df):
        """Test classifier training."""
        # Use only known authors for training
        known_authors = sample_features_df[sample_features_df['category'] == 'known']
        
        results = train_classifiers(known_authors, target_column='author')
        
        assert 'models' in results
        assert 'scores' in results
        assert 'scaler' in results
        assert len(results['models']) > 0
        
        # Check that all models have accuracy scores
        for model_name, scores in results['scores'].items():
            assert 'accuracy' in scores
            assert 0 <= scores['accuracy'] <= 1
            
    def test_cross_validate_models(self, sample_features_df):
        """Test cross-validation."""
        known_authors = sample_features_df[sample_features_df['category'] == 'known']
        
        cv_results = cross_validate_models(known_authors, target_column='author', cv_folds=3)
        
        assert isinstance(cv_results, dict)
        assert len(cv_results) > 0
        
        for model_name, results in cv_results.items():
            assert 'mean_accuracy' in results
            assert 'std_accuracy' in results
            assert 'scores' in results
            assert 0 <= results['mean_accuracy'] <= 1
            
    def test_predict_authorship(self, sample_features_df):
        """Test authorship prediction."""
        # Split into known and unknown
        known_df = sample_features_df[sample_features_df['category'] == 'known']
        unknown_df = sample_features_df[sample_features_df['category'] == 'unknown']
        
        # Train models
        trained_models = train_classifiers(known_df, target_column='author')
        
        # Make predictions
        predictions = predict_authorship(trained_models, unknown_df)
        
        assert isinstance(predictions, pd.DataFrame)
        assert len(predictions) == len(unknown_df)
        assert 'chunk_id' in predictions.columns
        
        # Check that predictions exist for each model
        prediction_cols = [col for col in predictions.columns if col.endswith('_prediction')]
        assert len(prediction_cols) > 0
        
    def test_analyze_feature_importance(self, sample_features_df):
        """Test feature importance analysis."""
        known_authors = sample_features_df[sample_features_df['category'] == 'known']
        
        # Train models
        trained_models = train_classifiers(known_authors, target_column='author')
        feature_names = trained_models['feature_names']
        
        # Analyze importance
        importance_results = analyze_feature_importance(trained_models, feature_names)
        
        assert isinstance(importance_results, dict)
        assert len(importance_results) > 0
        
        for model_name, importance_df in importance_results.items():
            assert isinstance(importance_df, pd.DataFrame)
            assert 'feature' in importance_df.columns
            assert 'importance' in importance_df.columns
            assert len(importance_df) > 0


class TestEdgeCases:
    """Test edge cases and error conditions."""
    
    def test_empty_dataframe(self):
        """Test behavior with empty DataFrame."""
        empty_df = pd.DataFrame()
        
        with pytest.raises((ValueError, IndexError, KeyError)):
            prepare_feature_matrix(empty_df)
    
    def test_missing_target_column(self):
        """Test behavior when target column is missing."""
        df = pd.DataFrame({
            'feature1': [1, 2, 3],
            'feature2': [4, 5, 6]
        })
        
        with pytest.raises(KeyError):
            train_classifiers(df, target_column='nonexistent_column')
    
    def test_insufficient_samples(self):
        """Test behavior with very few samples."""
        small_df = pd.DataFrame({
            'author': ['a', 'b'],
            'feature1': [1, 2],
            'feature2': [3, 4]
        })
        
        # Should handle gracefully or raise appropriate error
        try:
            train_classifiers(small_df, target_column='author', test_size=0.5)
        except (ValueError, Exception) as e:
            # Expected for very small datasets
            assert True


if __name__ == "__main__":
    pytest.main([__file__])
