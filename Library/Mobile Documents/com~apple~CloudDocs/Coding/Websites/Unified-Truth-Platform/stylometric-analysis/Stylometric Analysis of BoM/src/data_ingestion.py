"""
Data Ingestion Module

This module handles loading raw text files from the data/raw directory
and creates structured datasets for analysis.

Functions:
    load_texts_from_directory: Recursively load text files from a directory
    generate_metadata: Create metadata CSV mapping files to authors
    validate_corpus: Check corpus integrity and completeness
    create_text_dataframe: Convert loaded texts to structured DataFrame
"""

import os
import pandas as pd
import hashlib
from pathlib import Path
from typing import Dict, List, Tuple, Optional
import logging
import hashlib as _hashlib

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def _stable_doc_id(file_path: str, file_hash: str) -> str:
    """
    Create a stable, collision-resistant ID for a document.
    Deterministic across machines; changes if content changes.
    """
    raw = f"{file_path}::{file_hash}".encode("utf-8")
    return _hashlib.sha1(raw).hexdigest()[:16]


def load_texts_from_directory(directory_path: str, 
                            file_extensions: List[str] = ['.txt']) -> Dict[str, str]:
    """
    Load text files from a directory and its subdirectories.
    
    Args:
        directory_path: Path to the directory containing text files
        file_extensions: List of file extensions to include
        
    Returns:
        Dictionary mapping file paths to text content
    """
    texts = {}
    directory = Path(directory_path)
    
    if not directory.exists():
        logger.error(f"Directory does not exist: {directory_path}")
        return texts
    
    for file_path in directory.rglob('*'):
        if file_path.is_file() and file_path.suffix in file_extensions:
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                    texts[str(file_path)] = content
                    logger.info(f"Loaded: {file_path}")
            except Exception as e:
                logger.error(f"Error loading {file_path}: {e}")
    
    return texts


def extract_metadata_from_path(file_path: str) -> Dict[str, str]:
    """
    Extract metadata from file path structure.
    
    Args:
        file_path: Path to the text file
        
    Returns:
        Dictionary of extracted metadata
    """
    path = Path(file_path)
    parts = path.parts
    
    metadata = {
        'filename': path.name,
        'file_path': str(path),
        'file_stem': path.stem,
        'subcategory': 'none'
    }
    
    # Extract category and author from path structure
    if 'book_of_mormon' in parts:
        metadata['category'] = 'book_of_mormon'
        
        # Internal Author Logic
        stem = path.stem.lower()
        if 'nephi' in stem:
            metadata['author'] = 'nephi'
        elif 'jacob' in stem:
            metadata['author'] = 'jacob'
        elif 'enos' in stem:
            metadata['author'] = 'enos'
        elif 'jarom' in stem:
            metadata['author'] = 'jarom'
        elif 'omni' in stem:
            metadata['author'] = 'omni'
        elif 'words_of_mormon' in stem:
            metadata['author'] = 'mormon'
        elif 'mosiah' in stem:
            metadata['author'] = 'mosiah'
        elif 'alma' in stem:
            metadata['author'] = 'alma'
        elif 'helaman' in stem:
            metadata['author'] = 'helaman'
        elif 'mormon' in stem:
            metadata['author'] = 'mormon'
        elif 'ether' in stem:
            metadata['author'] = 'ether'
        elif 'moroni' in stem:
            metadata['author'] = 'moroni'
        else:
            metadata['author'] = 'multiple_claimed'

        metadata['subcategory'] = 'book_of_mormon'
        if '1830_edition' in parts:
            metadata['edition'] = '1830'
        elif 'editions' in parts:
            # Extract edition year from filename like "bom_1829.txt"
            stem = path.stem.lower()
            if stem.startswith('bom_'):
                edition_match = stem.replace('bom_', '')
                # Validate it's a 4-digit year
                if edition_match.isdigit() and len(edition_match) == 4:
                    metadata['edition'] = edition_match
                    metadata['author'] = 'multiple_claimed'  # Editions are complete BoM
    elif 'contending_authors' in parts:
        metadata['category'] = 'contending_authors'
        # Extract author from path
        author_index = parts.index('contending_authors') + 1
        if author_index < len(parts):
            metadata['author'] = parts[author_index]
            metadata['subcategory'] = 'contending_authors'
    elif 'control_corpora' in parts:
        metadata['category'] = 'control_corpora'
        # Extract subcategory and potential author
        if 'king_james_version' in parts:
            metadata['author'] = 'biblical'
            metadata['subcategory'] = 'king_james_version'
        elif '19th_century_novelists' in parts:
            metadata['subcategory'] = '19th_century_novelists'
            author_index = parts.index('19th_century_novelists') + 1
            if author_index < len(parts):
                metadata['author'] = parts[author_index]
        elif 'theological_contemporaries' in parts:
            metadata['subcategory'] = 'theological'
            metadata['author'] = 'various_theologians'

        elif 'speculative_sources' in parts:
            metadata['subcategory'] = 'speculative_sources'
            author_index = parts.index('speculative_sources') + 1
            if author_index < len(parts):
                metadata['author'] = parts[author_index]
        elif 'pseudo_biblical' in parts:
            metadata['subcategory'] = 'pseudo_biblical'
            # Extract author from filename if present (format: "Title - Author - Year.txt")
            filename = metadata.get('filename', '')
            if ' - ' in filename:
                parts_name = filename.replace('.txt', '').split(' - ')
                if len(parts_name) >= 2:
                    # Use the author part (usually second to last)
                    metadata['author'] = parts_name[-2].lower().replace(' ', '_')
                else:
                    metadata['author'] = 'unknown_pseudo_biblical'
            else:
                metadata['author'] = metadata.get('file_stem', 'unknown_pseudo_biblical').lower().replace(' ', '_')
    
    return metadata


def generate_metadata_csv(texts_dict: Dict[str, str], 
                        output_path: str = 'data/processed/metadata.csv') -> pd.DataFrame:
    """
    Generate a comprehensive metadata CSV file.
    
    Args:
        texts_dict: Dictionary of file paths to text content
        output_path: Where to save the metadata CSV
        
    Returns:
        DataFrame containing metadata for all texts
    """
    metadata_list = []
    
    for file_path, content in texts_dict.items():
        metadata = extract_metadata_from_path(file_path)
        
        # Add content-based metadata
        words = content.split()
        metadata.update({
            'word_count': len(words),
            'char_count': len(content),
            'line_count': len(content.split('\n')),
            'file_hash': hashlib.md5(content.encode()).hexdigest()
        })

        # Stable doc identifier (prevents collisions when stems repeat)
        metadata['doc_id'] = _stable_doc_id(metadata['file_path'], metadata['file_hash'])
        
        # Generate unique text_id
        metadata['text_id'] = f"{metadata.get('author', 'unknown')}_{metadata['file_stem']}"
        
        metadata_list.append(metadata)
    
    df = pd.DataFrame(metadata_list)
    
    # Save to CSV
    output_dir = Path(output_path).parent
    output_dir.mkdir(parents=True, exist_ok=True)
    df.to_csv(output_path, index=False)
    
    logger.info(f"Metadata saved to: {output_path}")
    return df


def validate_corpus(metadata_df: pd.DataFrame) -> Dict[str, any]:
    """
    Validate the corpus for completeness and quality.
    
    Args:
        metadata_df: DataFrame containing corpus metadata
        
    Returns:
        Dictionary containing validation results
    """
    validation_results = {
        'total_texts': len(metadata_df),
        'categories': metadata_df['category'].value_counts().to_dict(),
        'authors': metadata_df['author'].value_counts().to_dict(),
        'total_words': metadata_df['word_count'].sum(),
        'missing_files': [],
        'empty_files': [],
        'warnings': []
    }
    
    # Check for missing or empty files
    for _, row in metadata_df.iterrows():
        if not Path(row['file_path']).exists():
            validation_results['missing_files'].append(row['file_path'])
        elif row['word_count'] == 0:
            validation_results['empty_files'].append(row['file_path'])
    
    # Check for minimum corpus requirements
    if validation_results['categories'].get('book_of_mormon', 0) == 0:
        validation_results['warnings'].append("No Book of Mormon texts found")
    
    if validation_results['categories'].get('contending_authors', 0) < 2:
        validation_results['warnings'].append("Fewer than 2 contending authors found")
    
    if validation_results['categories'].get('control_corpora', 0) == 0:
        validation_results['warnings'].append("No control texts found")
    
    # Log validation results
    logger.info(f"Corpus validation complete:")
    logger.info(f"  Total texts: {validation_results['total_texts']}")
    logger.info(f"  Total words: {validation_results['total_words']:,}")
    logger.info(f"  Categories: {validation_results['categories']}")
    
    if validation_results['warnings']:
        for warning in validation_results['warnings']:
            logger.warning(warning)
    
    return validation_results


def create_text_dataframe(texts_dict: Dict[str, str], 
                        metadata_df: pd.DataFrame) -> pd.DataFrame:
    """
    Create a structured DataFrame combining texts and metadata.
    
    Args:
        texts_dict: Dictionary of file paths to text content
        metadata_df: DataFrame containing file metadata
        
    Returns:
        DataFrame with text content and metadata combined
    """
    # Create a mapping of file paths to metadata
    metadata_dict = metadata_df.set_index('file_path').to_dict('index')
    
    combined_data = []
    for file_path, content in texts_dict.items():
        if file_path in metadata_dict:
            row = metadata_dict[file_path].copy()
            row['text_content'] = content
            combined_data.append(row)
        else:
            logger.warning(f"No metadata found for: {file_path}")
    
    df = pd.DataFrame(combined_data)
    return df


def load_complete_corpus(base_path: str = 'data/raw') -> Tuple[Dict[str, str], pd.DataFrame]:
    """
    Load the complete corpus with metadata.
    
    Args:
        base_path: Base path to the raw data directory
        
    Returns:
        Tuple of (texts_dict, metadata_df)
    """
    logger.info("Loading complete corpus...")
    
    # Load all texts
    texts = load_texts_from_directory(base_path)
    
    # Generate metadata
    metadata_df = generate_metadata_csv(texts)
    
    # Validate corpus
    validation_results = validate_corpus(metadata_df)
    
    logger.info(f"Corpus loading complete: {len(texts)} texts loaded")
    
    return texts, metadata_df


if __name__ == "__main__":
    # Example usage
    texts, metadata = load_complete_corpus()
    print(f"Loaded {len(texts)} texts")
    print(f"Metadata shape: {metadata.shape}")
    print(f"Categories: {metadata['category'].value_counts()}")
