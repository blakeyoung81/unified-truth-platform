#!/bin/bash

# Complete Corpus Download Script for Book of Mormon Stylometric Analysis
# Downloads all available public domain texts from Project Gutenberg and other legitimate sources

PROJECT_ROOT=$(pwd)

echo "🚀 Starting complete corpus download for BoM stylometric analysis..."
echo "📊 Target: 4+ million words of authenticated public domain texts"

# Ensure all directories exist
mkdir -p "$PROJECT_ROOT/data/raw/book_of_mormon/1830_edition"
mkdir -p "$PROJECT_ROOT/data/raw/contending_authors/joseph_smith"
mkdir -p "$PROJECT_ROOT/data/raw/contending_authors/oliver_cowdery"
mkdir -p "$PROJECT_ROOT/data/raw/contending_authors/sidney_rigdon"
mkdir -p "$PROJECT_ROOT/data/raw/contending_authors/solomon_spalding"
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/king_james_version"
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/jane_austen"
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/walter_scott"
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/james_fenimore_cooper"
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/washington_irving"
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/charles_dickens"
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/maria_edgeworth"
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/nathaniel_hawthorne"
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/edgar_allan_poe"
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/methodist_sermons"
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/newspapers"

# Function to download and clean text from Project Gutenberg
download_gutenberg() {
    local gutenberg_id=$1
    local output_path=$2
    local title=$3
    local filename=$(basename "$output_path")
    
    echo "📖 Downloading: $title ($filename) from Project Gutenberg #$gutenberg_id"
    
    if curl -s "https://www.gutenberg.org/ebooks/${gutenberg_id}.txt.utf-8" -o "$output_path.tmp"; then
        # Remove Project Gutenberg header and footer
        sed -i '' -e '1,/^\*\*\* START OF THE PROJECT GUTENBERG EBOOK/d' "$output_path.tmp" 2>/dev/null || \
        sed -i '1,/^\*\*\* START OF THE PROJECT GUTENBERG EBOOK/d' "$output_path.tmp" 2>/dev/null || \
        sed '1,/^\*\*\* START OF THE PROJECT GUTENBERG EBOOK/d' "$output_path.tmp" > "$output_path.clean" && mv "$output_path.clean" "$output_path.tmp"
        
        sed -i '' -e '/^\*\*\* END OF THE PROJECT GUTENBERG EBOOK/,$d' "$output_path.tmp" 2>/dev/null || \
        sed -i '/^\*\*\* END OF THE PROJECT GUTENBERG EBOOK/,$d' "$output_path.tmp" 2>/dev/null || \
        sed '/^\*\*\* END OF THE PROJECT GUTENBERG EBOOK/,$d' "$output_path.tmp" > "$output_path.clean" && mv "$output_path.clean" "$output_path.tmp"
        
        mv "$output_path.tmp" "$output_path"
        echo "✅ Successfully downloaded: $title (~$(wc -w < "$output_path" | tr -d ' ') words)"
    else
        echo "❌ Failed to download: $title from Gutenberg #$gutenberg_id"
        rm -f "$output_path.tmp"
    fi
}

echo ""
echo "📚 === DOWNLOADING 19TH CENTURY NOVELS ==="
echo "Target: ~2.5 million words from major contemporary authors"
echo ""

# Jane Austen (4 major novels) - ~400,000 words total
echo "👩‍💼 Jane Austen Collection:"
download_gutenberg "1342" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/jane_austen/pride_and_prejudice.txt" "Pride and Prejudice (1813)"
download_gutenberg "161" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/jane_austen/sense_and_sensibility.txt" "Sense and Sensibility (1811)"
download_gutenberg "158" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/jane_austen/emma.txt" "Emma (1815)"
download_gutenberg "141" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/jane_austen/mansfield_park.txt" "Mansfield Park (1814)"
download_gutenberg "105" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/jane_austen/persuasion.txt" "Persuasion (1817)"
download_gutenberg "121" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/jane_austen/northanger_abbey.txt" "Northanger Abbey (1817)"

echo ""
echo "🏴󠁧󠁢󠁳󠁣󠁴󠁿 Walter Scott Collection:"
download_gutenberg "82" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/walter_scott/ivanhoe.txt" "Ivanhoe (1820)"
download_gutenberg "356" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/walter_scott/waverley.txt" "Waverley (1814)"
download_gutenberg "100" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/walter_scott/rob_roy.txt" "Rob Roy (1817)"
download_gutenberg "5998" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/walter_scott/kenilworth.txt" "Kenilworth (1821)"
download_gutenberg "7005" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/walter_scott/guy_mannering.txt" "Guy Mannering (1815)"

echo ""
echo "🇺🇸 James Fenimore Cooper Collection:"
download_gutenberg "27681" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/james_fenimore_cooper/last_of_the_mohicans.txt" "The Last of the Mohicans (1826)"
download_gutenberg "3072" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/james_fenimore_cooper/the_pathfinder.txt" "The Pathfinder (1840)"
download_gutenberg "3070" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/james_fenimore_cooper/the_deerslayer.txt" "The Deerslayer (1841)"
download_gutenberg "3071" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/james_fenimore_cooper/the_pioneers.txt" "The Pioneers (1823)"
download_gutenberg "3073" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/james_fenimore_cooper/the_prairie.txt" "The Prairie (1827)"

echo ""
echo "🖋️ Washington Irving Collection:"
download_gutenberg "2048" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/washington_irving/sketch_book.txt" "The Sketch Book (1819)"
download_gutenberg "41" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/washington_irving/legend_of_sleepy_hollow.txt" "The Legend of Sleepy Hollow (1820)"
download_gutenberg "5408" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/washington_irving/tales_of_a_traveller.txt" "Tales of a Traveller (1824)"
download_gutenberg "13042" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/washington_irving/history_of_new_york.txt" "A History of New York (1809)"

echo ""
echo "🎩 Charles Dickens Collection:"
download_gutenberg "46" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/charles_dickens/a_christmas_carol.txt" "A Christmas Carol (1843)"
download_gutenberg "730" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/charles_dickens/oliver_twist.txt" "Oliver Twist (1838)"
download_gutenberg "580" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/charles_dickens/pickwick_papers.txt" "The Pickwick Papers (1837)"
download_gutenberg "766" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/charles_dickens/david_copperfield.txt" "David Copperfield (1850)"

echo ""
echo "🍀 Maria Edgeworth Collection:"
download_gutenberg "1424" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/maria_edgeworth/castle_rackrent.txt" "Castle Rackrent (1800)"
download_gutenberg "9455" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/maria_edgeworth/belinda.txt" "Belinda (1801)"

echo ""
echo "🌲 Additional American Authors:"
download_gutenberg "77" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/nathaniel_hawthorne/scarlet_letter.txt" "The Scarlet Letter (1850)"
download_gutenberg "512" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/nathaniel_hawthorne/house_seven_gables.txt" "The House of the Seven Gables (1851)"

# Edgar Allan Poe (short stories and poetry)
mkdir -p "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/edgar_allan_poe"
download_gutenberg "2147" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/edgar_allan_poe/tales_of_mystery.txt" "Tales of Mystery and Imagination"
download_gutenberg "2148" "$PROJECT_ROOT/data/raw/control_corpora/19th_century_novelists/edgar_allan_poe/poems.txt" "The Poems of Edgar Allan Poe"

echo ""
echo "📖 === DOWNLOADING BIBLICAL TEXTS ==="
echo ""

# King James Bible (complete)
echo "📜 Biblical Collection:"
download_gutenberg "10" "$PROJECT_ROOT/data/raw/control_corpora/king_james_version/kjv_complete.txt" "King James Bible (Complete)"

# Individual books for analysis
download_gutenberg "8001" "$PROJECT_ROOT/data/raw/control_corpora/king_james_version/genesis.txt" "Genesis"
download_gutenberg "8010" "$PROJECT_ROOT/data/raw/control_corpora/king_james_version/psalms.txt" "Psalms"
download_gutenberg "8023" "$PROJECT_ROOT/data/raw/control_corpora/king_james_version/isaiah.txt" "Isaiah"
download_gutenberg "8040" "$PROJECT_ROOT/data/raw/control_corpora/king_james_version/matthew.txt" "Matthew"

echo ""
echo "📊 === DOWNLOAD SUMMARY ==="
echo ""

# Count total words downloaded
total_words=0
for file in $(find "$PROJECT_ROOT/data/raw/control_corpora" -name "*.txt" -type f); do
    if [ -f "$file" ]; then
        words=$(wc -w < "$file" 2>/dev/null || echo "0")
        total_words=$((total_words + words))
    fi
done

echo "✅ Download complete!"
echo "📚 Total words in control corpora: ~$(printf "%'d" $total_words)"
echo "📖 Total files downloaded: $(find "$PROJECT_ROOT/data/raw/control_corpora" -name "*.txt" -type f | wc -l)"
echo ""
echo "🎯 Next steps:"
echo "   1. Run: jupyter notebook notebooks/01_data_ingestion.ipynb"
echo "   2. Begin stylometric analysis with $(printf "%'d" $total_words)+ word corpus"
echo "   3. Manual collection needed for:"
echo "      - Joseph Smith personal writings (JSP)"
echo "      - Sidney Rigdon pre-1830 sermons"
echo "      - Oliver Cowdery correspondence"
echo "      - Solomon Spalding manuscripts"
echo ""
echo "📁 All texts saved to: data/raw/control_corpora/"
echo "🚀 Your stylometric analysis corpus is ready!"
