#!/bin/bash

# This script organizes the project structure for the Stylometric Analysis of the Book of Mormon.

# Exit immediately if a command exits with a non-zero status.
set -e

echo "Starting project organization..."

# --- Data Restructuring ---

# Consolidate Book of Mormon texts
echo "Consolidating Book of Mormon texts..."
mkdir -p data/raw/book_of_mormon
mv data/raw/book_of_mormon/1830_edition/* data/raw/book_of_mormon/
rmdir data/raw/book_of_mormon/1830_edition

# Rename 'contending_authors' to 'candidate_authors' for consistency
echo "Renaming 'contending_authors' to 'candidate_authors'..."
mv data/raw/contending_authors data/raw/candidate_authors

# Rename 'control_corpora' to 'controls'
echo "Renaming 'control_corpora' to 'controls'..."
mv data/raw/control_corpora data/raw/controls

# --- Remove Redundant Directories ---

echo "Removing redundant directories..."
rm -rf data/book_of_mormon
rm -rf data/candidate_authors
rm -rf data/controls
rm -rf analysis

# --- Replace TODOs with READMEs ---

echo "Replacing TODO files with READMEs..."

# Candidate Authors
find data/raw/candidate_authors -name "TODO_DATA_COLLECTION.md" -delete
echo "Place text files written by Joseph Smith in this directory." > data/raw/candidate_authors/joseph_smith/README.md
echo "Place text files written by Oliver Cowdery in this directory." > data/raw/candidate_authors/oliver_cowdery/README.md
echo "Place text files written by Sidney Rigdon in this directory." > data/raw/candidate_authors/sidney_rigdon/README.md
echo "Place text files written by Solomon Spalding in this directory." > data/raw/candidate_authors/solomon_spalding/README.md

# Controls
find data/raw/controls -name "TODO_DATA_COLLECTION.md" -delete
echo "Place texts from 19th-century novelists in subdirectories named after the author." > data/raw/controls/19th_century_novelists/README.md
echo "Place King James Version Bible texts in this directory." > data/raw/controls/king_james_version/README.md
echo "Place Methodist sermon texts from the early 19th century in this directory." > data/raw/controls/methodist_sermons/README.md
echo "Place newspaper texts from the early 19th century in this directory." > data/raw/controls/newspapers/README.md

echo "Project organization complete!"
