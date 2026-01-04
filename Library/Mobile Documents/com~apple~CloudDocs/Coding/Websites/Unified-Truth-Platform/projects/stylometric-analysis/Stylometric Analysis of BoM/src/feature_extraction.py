"""
Feature Extraction Module

This module extracts stylometric features from preprocessed text chunks
for authorship attribution analysis.

Functions:
    extract_function_words: Count frequencies of common function words
    extract_ngrams: Extract and count n-gram patterns
    extract_vocabulary_stats: Calculate lexical diversity measures
    extract_syntactic_features: Extract part-of-speech and syntax features
    create_feature_matrix: Combine all features into analysis-ready matrix
"""

import pandas as pd
import numpy as np
from collections import Counter, defaultdict
from typing import List, Dict, Tuple, Optional
import re
import logging
from pathlib import Path

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Function words for stylometric analysis
from src.preprocessing import FUNCTION_WORDS

def simple_tokenize(text):
    return re.findall(r'\b[a-z]+\b', text.lower())

def extract_function_words(text: str, 
                          function_words: List[str] = FUNCTION_WORDS,
                          normalize: bool = True) -> Dict[str, float]:
    tokens = simple_tokenize(text)
    total_words = len(tokens)
    
    if total_words == 0:
        return {word: 0.0 for word in function_words}
    
    word_counts = Counter(tokens)
    frequencies = {}
    for word in function_words:
        count = word_counts.get(word, 0)
        frequencies[word] = count / total_words if normalize else count
    
    return frequencies

def extract_ngrams(text: str, 
                  n: int = 2, 
                  top_k: int = 100,
                  normalize: bool = True) -> Dict[str, float]:
    tokens = simple_tokenize(text)
    if len(tokens) < n:
        return {}
    
    ngrams = []
    for i in range(len(tokens) - n + 1):
        ngram = '_'.join(tokens[i:i + n])
        ngrams.append(ngram)
    
    ngram_counts = Counter(ngrams)
    total_ngrams = len(ngrams)
    
    top_ngrams = ngram_counts.most_common(top_k)
    frequencies = {}
    for ngram, count in top_ngrams:
        frequencies[ngram] = count / total_ngrams if normalize else count
    
    return frequencies

def extract_vocabulary_stats(text: str) -> Dict[str, float]:
    tokens = simple_tokenize(text)
    if not tokens:
        return {k: 0 for k in ['total_words', 'unique_words', 'type_token_ratio', 'hapax_legomena', 'hapax_ratio', 'avg_word_length', 'yules_k', 'simpsons_d', 'entropy']}
    
    total_words = len(tokens)
    unique_words = len(set(tokens))
    word_counts = Counter(tokens)
    
    type_token_ratio = unique_words / total_words
    hapax_legomena = sum(1 for count in word_counts.values() if count == 1)
    hapax_ratio = hapax_legomena / total_words
    avg_word_length = sum(len(word) for word in tokens) / total_words
    
    # Simple Yule's K approximation
    m1 = total_words
    m2 = sum(c**2 for c in word_counts.values())
    yules_k = 10000 * (m2 - m1) / (m1 * m1) if m1 > 0 else 0

    return {
        'total_words': total_words,
        'unique_words': unique_words,
        'type_token_ratio': type_token_ratio,
        'hapax_legomena': hapax_legomena,
        'hapax_ratio': hapax_ratio,
        'avg_word_length': avg_word_length,
        'yules_k': yules_k,
        'simpsons_d': 0, # Skipped for simplicity
        'entropy': 0 # Skipped for simplicity
    }

def extract_syntactic_features(text: str) -> Dict[str, float]:
    # Simplified version without POS tagging
    sentences = re.split(r'[.!?]+', text)
    sentences = [s for s in sentences if s.strip()]
    
    if not sentences:
        return {'avg_sentence_length': 0}
        
    sentence_lengths = [len(simple_tokenize(s)) for s in sentences]
    return {
        'avg_sentence_length': np.mean(sentence_lengths) if sentence_lengths else 0,
        'sentence_length_var': np.var(sentence_lengths) if sentence_lengths else 0
    }


def create_feature_matrix(processed_chunks_df: pd.DataFrame,
                         output_dir: str = 'data/processed/feature_matrices') -> pd.DataFrame:
    """
    Create comprehensive feature matrix from processed text chunks.
    
    Args:
        processed_chunks_df: DataFrame containing processed chunk metadata
        output_dir: Directory to save feature matrices
        
    Returns:
        DataFrame containing complete feature matrix
    """
    logger.info("Creating feature matrix from processed chunks")
    
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)
    
    all_features = []
    
    for _, chunk_row in processed_chunks_df.iterrows():
        chunk_file = chunk_row['processed_file']
        
        if not Path(chunk_file).exists():
            logger.warning(f"Chunk file not found: {chunk_file}")
            continue
        
        # Load chunk text
        with open(chunk_file, 'r', encoding='utf-8') as f:
            text = f.read()
        
        if not text.strip():
            logger.warning(f"Empty chunk: {chunk_file}")
            continue
        
        logger.debug(f"Extracting features from: {chunk_row['chunk_id']}")
        
        # Extract all feature types
        chunk_features = {
            'chunk_id': chunk_row['chunk_id'],
            'doc_id': chunk_row.get('doc_id', ''),
            'text_id': chunk_row.get('text_id', ''),
            'file_stem': chunk_row.get('file_stem', ''),
            'filename': chunk_row.get('filename', ''),
            'original_file': chunk_row.get('original_file', ''),
            'chunk_number': chunk_row.get('chunk_number', ''),
            'author': chunk_row['author'],
            'category': chunk_row['category'],
            'subcategory': chunk_row.get('subcategory', 'none'),
            'word_count': chunk_row['word_count']
        }
        
        # Function words
        function_word_features = extract_function_words(text)
        chunk_features.update(function_word_features)
        
        # Vocabulary statistics
        vocab_features = extract_vocabulary_stats(text)
        chunk_features.update(vocab_features)
        
        # Syntactic features
        syntax_features = extract_syntactic_features(text)
        chunk_features.update(syntax_features)
        
        all_features.append(chunk_features)
    
    # Create DataFrame
    features_df = pd.DataFrame(all_features)
    
    # Save feature matrix
    features_output = output_path / 'complete_feature_matrix.csv'
    features_df.to_csv(features_output, index=False)
    
    # Also save separate feature type matrices
    # Function words matrix
    meta_cols = ['chunk_id', 'doc_id', 'text_id', 'file_stem', 'filename', 'original_file', 'chunk_number', 'author', 'category', 'subcategory']
    function_word_cols = meta_cols + FUNCTION_WORDS
    function_words_df = features_df[function_word_cols]
    function_words_df.to_csv(output_path / 'function_words_matrix.csv', index=False)
    
    # Vocabulary stats matrix
    vocab_cols = meta_cols + ['total_words', 'unique_words', 
                 'type_token_ratio', 'hapax_legomena', 'hapax_ratio', 'avg_word_length',
                 'yules_k', 'simpsons_d', 'entropy']
    vocab_df = features_df[vocab_cols]
    vocab_df.to_csv(output_path / 'vocabulary_stats_matrix.csv', index=False)
    
    # Syntactic features matrix
    syntax_cols = meta_cols + [col for col in features_df.columns 
                  if col.endswith('_freq') or 'sentence' in col or 'clause' in col or 'passive' in col]
    syntax_df = features_df[syntax_cols]
    syntax_df.to_csv(output_path / 'syntactic_features_matrix.csv', index=False)
    
    logger.info(f"Feature extraction complete: {len(features_df)} chunks processed")
    logger.info(f"Complete feature matrix saved to: {features_output}")
    logger.info(f"Feature matrix shape: {features_df.shape}")
    
    return features_df


def extract_ngram_features(processed_chunks_df: pd.DataFrame,
                          n_values: List[int] = [2, 3],
                          top_k: int = 100,
                          output_dir: str = 'data/processed/feature_matrices') -> Dict[int, pd.DataFrame]:
    """
    Extract n-gram features separately due to potentially large feature space.
    
    Args:
        processed_chunks_df: DataFrame containing processed chunk metadata
        n_values: List of n-gram sizes to extract
        top_k: Number of most frequent n-grams to keep per size
        output_dir: Directory to save n-gram matrices
        
    Returns:
        Dictionary mapping n-gram size to feature DataFrame
    """
    logger.info(f"Extracting n-gram features for n={n_values}")
    
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)
    
    ngram_dfs = {}
    
    for n in n_values:
        logger.info(f"Processing {n}-grams")
        
        # First pass: collect all n-grams to find global top-k
        all_ngrams = Counter()
        
        for _, chunk_row in processed_chunks_df.iterrows():
            chunk_file = chunk_row['processed_file']
            
            if not Path(chunk_file).exists():
                continue
            
            with open(chunk_file, 'r', encoding='utf-8') as f:
                text = f.read()
            
            chunk_ngrams = extract_ngrams(text, n=n, top_k=None, normalize=False)
            all_ngrams.update(chunk_ngrams)
        
        # Get top-k global n-grams
        top_ngrams = [ngram for ngram, count in all_ngrams.most_common(top_k)]
        
        # Second pass: extract features for top n-grams
        ngram_features = []
        
        for _, chunk_row in processed_chunks_df.iterrows():
            chunk_file = chunk_row['processed_file']
            
            if not Path(chunk_file).exists():
                continue
            
            with open(chunk_file, 'r', encoding='utf-8') as f:
                text = f.read()
            
            chunk_features = {
                'chunk_id': chunk_row['chunk_id'],
                'doc_id': chunk_row.get('doc_id', ''),
                'text_id': chunk_row.get('text_id', ''),
                'file_stem': chunk_row.get('file_stem', ''),
                'author': chunk_row['author'],
                'category': chunk_row['category'],
                'subcategory': chunk_row.get('subcategory', 'none')
            }
            
            # Extract n-gram frequencies
            ngram_freqs = extract_ngrams(text, n=n, top_k=None, normalize=True)
            
            # Add frequencies for top n-grams (0 if not present)
            for ngram in top_ngrams:
                chunk_features[ngram] = ngram_freqs.get(ngram, 0.0)
            
            ngram_features.append(chunk_features)
        
        # Create DataFrame and save
        ngram_df = pd.DataFrame(ngram_features)
        ngram_output = output_path / f'{n}grams_matrix.csv'
        ngram_df.to_csv(ngram_output, index=False)
        
        ngram_dfs[n] = ngram_df
        
        logger.info(f"{n}-gram matrix saved: {ngram_output}")
        logger.info(f"Shape: {ngram_df.shape}")
    
    return ngram_dfs



if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    print("Running feature extraction pipeline...")
    
    try:
        metadata_path = 'data/processed/processed_chunks_metadata.csv'
        if not Path(metadata_path).exists():
            logger.error(f"Processed chunks metadata not found at {metadata_path}. Run preprocessing first.")
            exit(1)
            
        processed_chunks_df = pd.read_csv(metadata_path)
        
        # Create full feature matrix
        create_feature_matrix(processed_chunks_df)
        
        # Extract n-grams
        extract_ngram_features(processed_chunks_df)
        
        print("Feature extraction pipeline completed successfully.")
        
    except Exception as e:
        logger.error(f"Error in feature extraction pipeline: {e}")
        exit(1)
