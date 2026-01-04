"""
Text Preprocessing Module

This module handles cleaning and normalization of raw text data
for stylometric analysis.

Functions:
    clean_text: Remove unwanted characters and normalize text
    normalize_spelling: Handle archaic and variant spellings
    tokenize_text: Split text into tokens for analysis
    chunk_text: Divide texts into analysis-ready chunks
    preprocess_corpus: Process entire corpus systematically
"""

import re
import string
import pandas as pd
import numpy as np
from pathlib import Path
from typing import List, Dict, Tuple, Optional
import logging
from collections import Counter

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# Define function words list for analysis
FUNCTION_WORDS = [
    'the', 'of', 'and', 'to', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 
    'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 
    'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my', 
    'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if', 
    'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 
    'time', 'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 
    'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 
    'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back', 
    'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 
    'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us',
    'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'great', 'love', 'joy', 'bless', 'holy', 'righteous', 'peace', 'light',
    'bad', 'evil', 'hate', 'sin', 'curse', 'dark', 'war', 'death', 'sorrow', 'wicked'
]

# Archaic spelling normalizations common in 19th-century texts
ARCHAIC_NORMALIZATIONS = {
    r'\byea\b': 'yes',
    r'\bnay\b': 'no',
    r'\bwhither\b': 'where',
    r'\bwhence\b': 'from where',
    r'\bwhoso\b': 'whoever',
    r'\binsomuch\b': 'so much so',
    r'\bfourth\b': 'fourth',  # Example - add more as needed
    r'\bshew\b': 'show',
    r'\bshewed\b': 'showed',
    r'\bspake\b': 'spoke',
    r'\bsaith\b': 'says',
}


def strip_gutenberg_boilerplate(text: str) -> str:
    """
    Remove Project Gutenberg headers and footers.
    
    Args:
        text: Input text string
        
    Returns:
        Text without Gutenberg boilerplate
    """
    # Find start marker
    start_match = re.search(r'\*\*\* START OF (THE|THIS) PROJECT GUTENBERG EBOOK .* \*\*\*', text)
    if start_match:
        text = text[start_match.end():]
        
    # Find end marker
    end_match = re.search(r'\*\*\* END OF (THE|THIS) PROJECT GUTENBERG EBOOK .* \*\*\*', text)
    if end_match:
        text = text[:end_match.start()]
        
    return text.strip()


def remove_markup_and_numbers(text: str) -> str:
    """
    Remove modern markup, verse numbers, and chapter headers.
    
    Args:
        text: Input text string
        
    Returns:
        Cleaned text string
    """
    # Remove verse numbers (patterns like "1:1", "Chapter 1", etc.)
    text = re.sub(r'\b\d+:\d+\b', '', text)
    text = re.sub(r'Chapter \d+', '', text, flags=re.IGNORECASE)
    text = re.sub(r'CHAPTER \d+', '', text)
    
    # Remove standalone numbers at line beginnings (verse markers)
    text = re.sub(r'^\s*\d+\s*', '', text, flags=re.MULTILINE)
    
    # Remove footnote markers and references
    text = re.sub(r'\[\d+\]', '', text)
    text = re.sub(r'\(\d+\)', '', text)
    
    return text


def normalize_punctuation(text: str) -> str:
    """
    Standardize punctuation marks.
    
    Args:
        text: Input text string
        
    Returns:
        Text with normalized punctuation
    """
    # Normalize quotation marks
    text = re.sub(r'[""“”]', '"', text)
    text = re.sub(r"[''‘’]", "'", text)
    
    # Normalize dashes
    text = re.sub(r'[—–]', '-', text)
    
    # Fix spacing around punctuation
    text = re.sub(r'\s+([.!?;:,])', r'\1', text)
    text = re.sub(r'([.!?])\s*\n\s*', r'\1\n\n', text)
    
    # Normalize ellipsis
    text = re.sub(r'\.{3,}', '...', text)
    
    return text


def normalize_spelling(text: str, 
                     custom_normalizations: Optional[Dict[str, str]] = None) -> str:
    """
    Normalize archaic and variant spellings.
    
    Args:
        text: Input text string
        custom_normalizations: Additional normalization rules
        
    Returns:
        Text with normalized spellings
    """
    normalizations = ARCHAIC_NORMALIZATIONS.copy()
    if custom_normalizations:
        normalizations.update(custom_normalizations)
    
    for pattern, replacement in normalizations.items():
        text = re.sub(pattern, replacement, text, flags=re.IGNORECASE)
    
    return text


def clean_whitespace(text: str) -> str:
    """
    Clean up excessive whitespace and line breaks.
    
    Args:
        text: Input text string
        
    Returns:
        Text with normalized whitespace
    """
    # Replace multiple spaces with single space
    text = re.sub(r'[ \t]+', ' ', text)
    
    # Normalize line breaks (max 2 consecutive)
    text = re.sub(r'\n\s*\n\s*\n+', '\n\n', text)
    
    # Remove leading/trailing whitespace from lines
    text = re.sub(r'^\s+|\s+$', '', text, flags=re.MULTILINE)
    
    # Remove leading/trailing whitespace from entire text
    text = text.strip()
    
    return text


def clean_text(text: str, 
               preserve_case: bool = False,
               normalize_archaisms: bool = True,
               custom_normalizations: Optional[Dict[str, str]] = None) -> str:
    """
    Comprehensive text cleaning pipeline.
    
    Args:
        text: Input text string
        preserve_case: Whether to preserve original case
        normalize_archaisms: Whether to normalize archaic spellings
        custom_normalizations: Additional normalization rules
        
    Returns:
        Cleaned text string
    """
    if not text:
        return ""
    
    logger.debug("Starting text cleaning pipeline")
    
    # Strip Gutenberg boilerplate first
    text = strip_gutenberg_boilerplate(text)
    
    # Remove markup and numbers
    text = remove_markup_and_numbers(text)
    
    # Normalize punctuation
    text = normalize_punctuation(text)
    
    # Normalize spelling if requested
    if normalize_archaisms:
        text = normalize_spelling(text, custom_normalizations)
    
    # Convert to lowercase if not preserving case
    if not preserve_case:
        text = text.lower()
    
    # Clean whitespace
    text = clean_whitespace(text)
    
    logger.debug("Text cleaning pipeline complete")
    return text


def tokenize_text(text: str, 
                 include_punctuation: bool = False,
                 min_word_length: int = 1) -> List[str]:
    """
    Tokenize text into words.
    
    Args:
        text: Input text string
        include_punctuation: Whether to include punctuation as tokens
        min_word_length: Minimum word length to include
        
    Returns:
        List of tokens
    """
    if include_punctuation:
        # Split on whitespace, keeping punctuation attached
        tokens = text.split()
    else:
        # Extract only alphabetic words
        tokens = re.findall(r'\b[a-zA-Z]+\b', text)
    
    # Filter by minimum length
    tokens = [token for token in tokens if len(token) >= min_word_length]
    
    return tokens


def chunk_text(text: str, 
               chunk_size: int = 1000,
               overlap: int = 0,
               preserve_sentences: bool = True) -> List[Dict[str, any]]:
    """
    Divide text into chunks for analysis.
    
    Args:
        text: Input text string
        chunk_size: Number of words per chunk
        overlap: Number of overlapping words between chunks
        preserve_sentences: Whether to avoid breaking sentences
        
    Returns:
        List of chunk dictionaries with metadata
    """
    tokens = tokenize_text(text, include_punctuation=True)
    
    if len(tokens) < chunk_size:
        # Text is shorter than chunk size, return as single chunk
        return [{
            'chunk_id': 1,
            'text': text,
            'tokens': tokens,
            'word_count': len(tokens),
            'start_word': 0,
            'end_word': len(tokens) - 1
        }]
    
    chunks = []
    step_size = chunk_size - overlap
    
    for i in range(0, len(tokens) - chunk_size + 1, step_size):
        chunk_tokens = tokens[i:i + chunk_size]
        chunk_text = ' '.join(chunk_tokens)
        
        # If preserving sentences, try to end at sentence boundary
        if preserve_sentences and i + chunk_size < len(tokens):
            # Look for sentence-ending punctuation in last 10% of chunk
            search_start = int(len(chunk_tokens) * 0.9)
            for j in range(len(chunk_tokens) - 1, search_start - 1, -1):
                if chunk_tokens[j].endswith(('.', '!', '?')):
                    chunk_tokens = chunk_tokens[:j + 1]
                    chunk_text = ' '.join(chunk_tokens)
                    break
        
        chunk_data = {
            'chunk_id': len(chunks) + 1,
            'text': chunk_text,
            'tokens': chunk_tokens,
            'word_count': len(chunk_tokens),
            'start_word': i,
            'end_word': i + len(chunk_tokens) - 1
        }
        
        chunks.append(chunk_data)
    
    # Handle remaining words in final chunk
    remaining_start = chunks[-1]['end_word'] + 1 if chunks else 0
    if remaining_start < len(tokens):
        remaining_tokens = tokens[remaining_start:]
        if len(remaining_tokens) >= chunk_size // 2:  # Only if substantial
            chunk_data = {
                'chunk_id': len(chunks) + 1,
                'text': ' '.join(remaining_tokens),
                'tokens': remaining_tokens,
                'word_count': len(remaining_tokens),
                'start_word': remaining_start,
                'end_word': len(tokens) - 1
            }
            chunks.append(chunk_data)
    
    return chunks


def preprocess_corpus(texts_dict: Dict[str, str],
                     metadata_df: pd.DataFrame,
                     chunk_size: int = 1000,
                     min_doc_words: int = 0,
                     output_dir: str = 'data/processed/chunks') -> pd.DataFrame:
    """
    Preprocess entire corpus systematically.
    
    Args:
        texts_dict: Dictionary of file paths to text content
        metadata_df: DataFrame containing text metadata
        chunk_size: Size of text chunks for analysis
        output_dir: Directory to save processed chunks
        
    Returns:
        DataFrame containing processed chunk metadata
    """
    logger.info("Starting corpus preprocessing")
    
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)
    
    processed_chunks = []
    
    for file_path, text_content in texts_dict.items():
        # Get metadata for this file
        file_metadata = metadata_df[metadata_df['file_path'] == file_path]
        if file_metadata.empty:
            logger.warning(f"No metadata found for {file_path}")
            continue
        
        file_metadata = file_metadata.iloc[0]

        # Optionally skip extremely short documents (objective: they create tiny chunks that skew stats)
        try:
            doc_words = int(file_metadata.get('word_count', 0)) if hasattr(file_metadata, "get") else int(file_metadata['word_count'])
        except Exception:
            doc_words = len(str(text_content).split())
        if min_doc_words and doc_words < min_doc_words:
            logger.info(f"Skipping short doc (<{min_doc_words} words): {file_metadata.get('filename', file_path)} ({doc_words})")
            continue
        
        logger.info(f"Processing: {file_metadata['filename']}")
        
        # Clean the text
        cleaned_text = clean_text(text_content)
        
        # Create chunks
        chunks = chunk_text(cleaned_text, chunk_size=chunk_size)
        
        # Process each chunk
        for chunk_data in chunks:
            # Generate stable, collision-proof chunk ID
            # Prefer doc_id (manifest-first). Fall back to text_id for legacy metadata.
            base_id = None
            try:
                base_id = file_metadata.get('doc_id', None)
            except Exception:
                base_id = file_metadata['doc_id'] if 'doc_id' in file_metadata else None

            if not base_id:
                try:
                    base_id = file_metadata.get('text_id', None)
                except Exception:
                    base_id = file_metadata['text_id']

            # Use 4 digits for chunk index for better sorting and larger docs
            chunk_id = f"{base_id}_chunk_{chunk_data['chunk_id']:04d}"
            
            # Save cleaned chunk text
            chunk_filename = f"{chunk_id}.txt"
            chunk_filepath = output_path / chunk_filename
            
            with open(chunk_filepath, 'w', encoding='utf-8') as f:
                f.write(chunk_data['text'])
            
            # Combine metadata
            chunk_metadata = {
                'chunk_id': chunk_id,
                'doc_id': getattr(file_metadata, 'get', lambda k, d=None: d)('doc_id', ''),
                'text_id': getattr(file_metadata, 'get', lambda k, d=None: d)('text_id', ''),
                'file_stem': getattr(file_metadata, 'get', lambda k, d=None: d)('file_stem', ''),
                'author': file_metadata['author'],
                'category': file_metadata['category'],
                'subcategory': file_metadata.get('subcategory', 'none'),
                'filename': file_metadata['filename'],
                'chunk_number': chunk_data['chunk_id'],
                'word_count': chunk_data['word_count'],
                'start_word': chunk_data['start_word'],
                'end_word': chunk_data['end_word'],
                'processed_file': str(chunk_filepath),
                'original_file': file_path
            }
            
            processed_chunks.append(chunk_metadata)
    
    # Create DataFrame and save
    processed_df = pd.DataFrame(processed_chunks)
    metadata_output = output_path.parent / 'processed_chunks_metadata.csv'
    processed_df.to_csv(metadata_output, index=False)
    
    logger.info(f"Preprocessing complete: {len(processed_chunks)} chunks created")
    logger.info(f"Chunk metadata saved to: {metadata_output}")
    
    return processed_df


if __name__ == "__main__":
    from src.data_ingestion import load_texts_from_directory
    
    logging.basicConfig(level=logging.INFO)
    
    # Check if we should run the full pipeline
    print("Running preprocessing pipeline...")
    
    try:
        # Load raw data
        logger.info("Loading text data...")
        texts = load_texts_from_directory('data/raw')
        
        # Load metadata
        metadata_path = 'data/processed/metadata.csv'
        if not Path(metadata_path).exists():
            logger.error(f"Metadata file not found at {metadata_path}. Run data_ingestion first.")
            exit(1)
            
        metadata_df = pd.read_csv(metadata_path)
        
        # Run preprocessing
        preprocess_corpus(texts, metadata_df)
        
        print("Preprocessing pipeline completed successfully.")
        
    except Exception as e:
        logger.error(f"Error in preprocessing pipeline: {e}")
        exit(1)
