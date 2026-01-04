#!/bin/bash
# Comprehensive Text Download Script for BoM Stylometric Analysis
# This script downloads all available public domain texts for the project

set -e  # Exit on any error

echo "🚀 Starting automated text collection for BoM Stylometric Analysis..."

# Create all necessary directories
echo "📁 Creating directory structure..."
mkdir -p "data/raw/book_of_mormon/1830_edition"
mkdir -p "data/raw/control_corpora/king_james_version"
mkdir -p "data/raw/control_corpora/19th_century_novelists/jane_austen"
mkdir -p "data/raw/control_corpora/19th_century_novelists/walter_scott"
mkdir -p "data/raw/control_corpora/19th_century_novelists/james_fenimore_cooper"
mkdir -p "data/raw/control_corpora/19th_century_novelists/washington_irving"
mkdir -p "data/raw/control_corpora/19th_century_novelists/charles_dickens"
mkdir -p "data/raw/control_corpora/19th_century_novelists/maria_edgeworth"

echo "📖 Downloading Book of Mormon (HIGHEST PRIORITY)..."
curl -o "data/raw/book_of_mormon/1830_edition/book_of_mormon_complete.txt" \
  "https://www.gutenberg.org/ebooks/17.txt.utf-8" || echo "⚠️  BoM download failed"

echo "📖 Downloading King James Bible..."
curl -o "data/raw/control_corpora/king_james_version/kjv_complete.txt" \
  "https://www.gutenberg.org/ebooks/10.txt.utf-8" || echo "⚠️  KJV download failed"

echo "📚 Downloading Jane Austen works..."
curl -o "data/raw/control_corpora/19th_century_novelists/jane_austen/pride_and_prejudice.txt" \
  "https://www.gutenberg.org/ebooks/1342.txt.utf-8" || echo "⚠️  Pride & Prejudice download failed"
curl -o "data/raw/control_corpora/19th_century_novelists/jane_austen/emma.txt" \
  "https://www.gutenberg.org/ebooks/158.txt.utf-8" || echo "⚠️  Emma download failed"
curl -o "data/raw/control_corpora/19th_century_novelists/jane_austen/persuasion.txt" \
  "https://www.gutenberg.org/ebooks/105.txt.utf-8" || echo "⚠️  Persuasion download failed"
curl -o "data/raw/control_corpora/19th_century_novelists/jane_austen/sense_and_sensibility.txt" \
  "https://www.gutenberg.org/ebooks/161.txt.utf-8" || echo "⚠️  Sense & Sensibility download failed"

echo "📚 Downloading Walter Scott works..."
curl -o "data/raw/control_corpora/19th_century_novelists/walter_scott/ivanhoe.txt" \
  "https://www.gutenberg.org/ebooks/82.txt.utf-8" || echo "⚠️  Ivanhoe download failed"
curl -o "data/raw/control_corpora/19th_century_novelists/walter_scott/rob_roy.txt" \
  "https://www.gutenberg.org/ebooks/7025.txt.utf-8" || echo "⚠️  Rob Roy download failed"
curl -o "data/raw/control_corpora/19th_century_novelists/walter_scott/waverley.txt" \
  "https://www.gutenberg.org/ebooks/5998.txt.utf-8" || echo "⚠️  Waverley download failed"

echo "📚 Downloading James Fenimore Cooper works..."
curl -o "data/raw/control_corpora/19th_century_novelists/james_fenimore_cooper/last_of_mohicans.txt" \
  "https://www.gutenberg.org/ebooks/27681.txt.utf-8" || echo "⚠️  Last of Mohicans download failed"
curl -o "data/raw/control_corpora/19th_century_novelists/james_fenimore_cooper/the_pioneers.txt" \
  "https://www.gutenberg.org/ebooks/3163.txt.utf-8" || echo "⚠️  The Pioneers download failed"
curl -o "data/raw/control_corpora/19th_century_novelists/james_fenimore_cooper/the_prairie.txt" \
  "https://www.gutenberg.org/ebooks/6450.txt.utf-8" || echo "⚠️  The Prairie download failed"

echo "📚 Downloading Washington Irving works..."
curl -o "data/raw/control_corpora/19th_century_novelists/washington_irving/sketch_book.txt" \
  "https://www.gutenberg.org/ebooks/2048.txt.utf-8" || echo "⚠️  Sketch Book download failed"
curl -o "data/raw/control_corpora/19th_century_novelists/washington_irving/tales_of_traveller.txt" \
  "https://www.gutenberg.org/ebooks/12111.txt.utf-8" || echo "⚠️  Tales of a Traveller download failed"
curl -o "data/raw/control_corpora/19th_century_novelists/washington_irving/history_of_new_york.txt" \
  "https://www.gutenberg.org/ebooks/13042.txt.utf-8" || echo "⚠️  History of NY download failed"

echo "📚 Downloading Charles Dickens works..."
curl -o "data/raw/control_corpora/19th_century_novelists/charles_dickens/pickwick_papers.txt" \
  "https://www.gutenberg.org/ebooks/580.txt.utf-8" || echo "⚠️  Pickwick Papers download failed"
curl -o "data/raw/control_corpora/19th_century_novelists/charles_dickens/oliver_twist.txt" \
  "https://www.gutenberg.org/ebooks/730.txt.utf-8" || echo "⚠️  Oliver Twist download failed"

echo "📚 Downloading Maria Edgeworth works..."
curl -o "data/raw/control_corpora/19th_century_novelists/maria_edgeworth/castle_rackrent.txt" \
  "https://www.gutenberg.org/ebooks/1424.txt.utf-8" || echo "⚠️  Castle Rackrent download failed"

echo "🧹 Cleaning downloaded files (removing Project Gutenberg headers/footers)..."

# Function to clean Project Gutenberg files
clean_gutenberg_file() {
    local file="$1"
    if [ -f "$file" ]; then
        # Remove everything before "*** START OF" and after "*** END OF"
        sed -i.bak '/\*\*\* START OF/,$!d; /\*\*\* END OF/,$d' "$file" 2>/dev/null || true
        # Remove the START line itself
        sed -i.bak '/\*\*\* START OF/d' "$file" 2>/dev/null || true
        # Remove backup files
        rm -f "${file}.bak" 2>/dev/null || true
        echo "✅ Cleaned: $(basename "$file")"
    fi
}

# Clean all downloaded files
echo "🧹 Cleaning Project Gutenberg headers and footers..."
find data/raw -name "*.txt" -exec bash -c 'clean_gutenberg_file "$0"' {} \; 2>/dev/null || true

echo "📊 Calculating corpus statistics..."
total_files=$(find data/raw -name "*.txt" | wc -l)
total_size=$(find data/raw -name "*.txt" -exec wc -c {} + | tail -1 | awk '{print $1}')
total_words=$(find data/raw -name "*.txt" -exec wc -w {} + | tail -1 | awk '{print $1}')

echo ""
echo "🎉 DOWNLOAD COMPLETE!"
echo "📊 Corpus Statistics:"
echo "   📁 Total files: $total_files"
echo "   💾 Total size: $((total_size / 1024 / 1024)) MB"
echo "   📝 Total words: $total_words"
echo ""
echo "✅ Available texts:"
find data/raw -name "*.txt" | sed 's|data/raw/||' | sort

echo ""
echo "📋 Next Steps:"
echo "1. Run: python -m src.data_ingestion"
echo "2. Run: python -m src.preprocessing"
echo "3. Run: python -m src.feature_extraction"
echo ""
echo "⚠️  Still needed (manual collection):"
echo "   - Joseph Smith personal writings"
echo "   - Sidney Rigdon pre-1830 sermons"
echo "   - Oliver Cowdery correspondence"
echo "   - Solomon Spalding Manuscript Story"
echo "   - Methodist sermons"
echo "   - Contemporary newspapers"

# Export the clean function for manual use if needed
export -f clean_gutenberg_file
