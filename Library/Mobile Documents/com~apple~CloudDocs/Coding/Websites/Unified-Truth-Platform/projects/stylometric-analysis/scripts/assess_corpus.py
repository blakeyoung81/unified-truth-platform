#!/usr/bin/env python3
"""
Assess current corpus for BoM stylometric analysis
"""
import os
from pathlib import Path

def count_words_in_file(filepath):
    """Count words in a text file"""
    try:
        with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
            return len(content.split())
    except:
        return 0

def assess_corpus():
    """Assess the current corpus"""
    base_path = Path("data/raw")
    
    print("📊 CURRENT CORPUS ASSESSMENT")
    print("=" * 50)
    
    # Book of Mormon
    # Repo currently stores BoM texts directly under data/raw/book_of_mormon/
    # (older versions used data/raw/book_of_mormon/1830_edition/)
    bom_path = base_path / "book_of_mormon"
    bom_files = []
    bom_words = 0
    
    if bom_path.exists():
        for txt_file in bom_path.glob("*.txt"):
            words = count_words_in_file(txt_file)
            bom_files.append((txt_file.name, words))
            bom_words += words
    
    print(f"📖 BOOK OF MORMON (1830 EDITION)")
    print(f"   📁 Files: {len(bom_files)}")
    print(f"   📝 Words: {bom_words:,}")
    for name, words in sorted(bom_files):
        print(f"      {name}: {words:,} words")
    
    # 19th Century Novels
    novels_path = base_path / "control_corpora/19th_century_novelists"
    total_novels = 0
    total_novel_words = 0
    
    if novels_path.exists():
        print(f"\n📚 19TH CENTURY NOVELS")
        for author_dir in sorted(novels_path.iterdir()):
            if author_dir.is_dir():
                author_files = []
                author_words = 0
                for txt_file in author_dir.glob("*.txt"):
                    words = count_words_in_file(txt_file)
                    author_files.append((txt_file.name, words))
                    author_words += words
                    total_novel_words += words
                    total_novels += 1
                
                print(f"   👤 {author_dir.name.replace('_', ' ').title()}: {len(author_files)} works, {author_words:,} words")
                for name, words in sorted(author_files):
                    print(f"      {name}: {words:,} words")
    
    # King James Bible
    bible_path = base_path / "control_corpora/king_james_version"
    bible_words = 0
    bible_files = 0
    
    if bible_path.exists():
        for txt_file in bible_path.glob("*.txt"):
            words = count_words_in_file(txt_file)
            bible_words += words
            bible_files += 1
    
    print(f"\n📜 KING JAMES BIBLE")
    print(f"   📁 Files: {bible_files}")
    print(f"   📝 Words: {bible_words:,}")
    
    # Contending Authors
    contending_path = base_path / "contending_authors"
    contending_words = 0
    contending_files = 0
    
    if contending_path.exists():
        print(f"\n🎯 CONTENDING AUTHORS")
        for author_dir in sorted(contending_path.iterdir()):
            if author_dir.is_dir():
                author_files = []
                author_words = 0
                for txt_file in author_dir.glob("*.txt"):
                    words = count_words_in_file(txt_file)
                    author_files.append((txt_file.name, words))
                    author_words += words
                    contending_words += words
                    contending_files += 1
                
                if author_files:
                    print(f"   👤 {author_dir.name.replace('_', ' ').title()}: {len(author_files)} texts, {author_words:,} words")
                    for name, words in sorted(author_files):
                        print(f"      {name}: {words:,} words")
    
    # TOTALS
    total_words = bom_words + total_novel_words + bible_words + contending_words
    total_files = len(bom_files) + total_novels + bible_files + contending_files
    
    print("\n" + "=" * 50)
    print("📊 CORPUS SUMMARY")
    print("=" * 50)
    print(f"📁 Total files: {total_files}")
    print(f"📝 Total words: {total_words:,}")
    print(f"📖 Book of Mormon: {bom_words:,} words ({bom_words/total_words*100:.1f}%)")
    print(f"📚 19th C. Novels: {total_novel_words:,} words ({total_novel_words/total_words*100:.1f}%)")
    print(f"📜 Biblical texts: {bible_words:,} words ({bible_words/total_words*100:.1f}%)")
    print(f"🎯 Contending authors: {contending_words:,} words ({contending_words/total_words*100:.1f}%)")
    
    print("\n🎯 ANALYSIS READINESS")
    print("=" * 30)
    if total_words >= 500000:
        print("✅ EXCELLENT: 500K+ words - Ready for comprehensive analysis")
    elif total_words >= 250000:
        print("✅ GOOD: 250K+ words - Ready for robust analysis")  
    elif total_words >= 100000:
        print("🟡 ADEQUATE: 100K+ words - Ready for preliminary analysis")
    else:
        print("🔴 MINIMAL: <100K words - Need more texts")
    
    print(f"\n🚀 NEXT STEPS:")
    print("1. jupyter notebook notebooks/01_data_ingestion.ipynb")
    print("2. Begin stylometric analysis with current corpus")
    print("3. Add more texts as needed during analysis")

if __name__ == "__main__":
    assess_corpus()
