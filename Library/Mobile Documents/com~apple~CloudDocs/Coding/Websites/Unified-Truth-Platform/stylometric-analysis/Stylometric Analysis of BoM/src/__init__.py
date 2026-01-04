"""
Stylometric Analysis of the Book of Mormon

A comprehensive computational stylometry package for authorship attribution
analysis of the Book of Mormon and related 19th-century texts.

Modules:
    data_ingestion: Load and structure raw text files
    preprocessing: Clean and normalize text data
    feature_extraction: Extract stylometric features from texts
    analysis: Statistical analysis and machine learning models
    visualization: Generate plots and visualizations

Author: [Your Name]
Date: 2024
"""

__version__ = "0.1.0"
__author__ = "Your Name"

from . import data_ingestion
from . import preprocessing
from . import feature_extraction
from . import analysis
try:
    from . import visualization
except ImportError:
    pass

__all__ = [
    "data_ingestion",
    "preprocessing", 
    "feature_extraction",
    "analysis",
    "visualization"
]
