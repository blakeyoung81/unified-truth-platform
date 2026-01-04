# TODO: King James Version Bible Data Collection

## Objective
Collect KJV Bible texts to establish baseline patterns for biblical language, style, and structure that influenced 19th-century religious writing.

## Rationale for Inclusion
- **Book of Mormon** contains extensive biblical quotations and allusions
- **19th-century religious culture** was saturated with KJV language
- **Stylometric control** for biblical vs. individual authorship patterns
- **Genre comparison** for religious discourse analysis
- **Baseline establishment** for biblical phraseology and syntax

## Required Biblical Books

### 1. Books Extensively Quoted in Book of Mormon (HIGHEST PRIORITY)

#### Isaiah (Complete)
- **Most quoted** Old Testament book in BoM
- **Chapters 2-14** quoted extensively in 2 Nephi
- **Multiple passages** throughout BoM
- **Critical for comparison** analysis

#### Malachi (Complete)
- **Chapters 3-4** quoted in 3 Nephi
- **Jesus's discourse** parallels
- **Prophetic language** patterns

#### Matthew (Complete)
- **Sermon on the Mount** parallels (3 Nephi 12-14)
- **Jesus's teachings** extensive overlap
- **New Testament** primary source

#### 1 Corinthians (Complete)
- **Chapter 13** quoted in Moroni 7
- **Pauline theology** parallels
- **Doctrinal language** patterns

### 2. Narrative and Historical Books (HIGH PRIORITY)

#### Genesis (Complete)
- **Creation narrative** patterns
- **Historical chronicle** style
- **Genealogical structures**
- **Archetypal narrative** forms

#### Exodus (Complete)
- **Deliverance narratives** (similar to BoM themes)
- **Law-giving** discourse patterns
- **Divine intervention** narratives

#### 1 & 2 Kings (Complete)
- **Historical chronicle** style
- **Prophetic intervention** narratives
- **Political/religious** leadership themes

#### Psalms (Selection: 20-30 Psalms)
- **Poetic language** patterns
- **Religious discourse** style
- **Devotional language** baseline

### 3. Prophetic and Wisdom Literature (MEDIUM PRIORITY)

#### Jeremiah (Selected chapters)
- **Prophetic voice** patterns
- **Judgment and restoration** themes
- **Extended discourse** style

#### Ezekiel (Selected chapters)
- **Visionary narrative** style
- **Symbolic language** patterns
- **Prophetic discourse**

#### Proverbs (Selected chapters)
- **Wisdom literature** style
- **Instructional discourse**
- **Moral teaching** patterns

### 4. Additional New Testament (MEDIUM PRIORITY)

#### Acts (Complete)
- **Historical narrative** style
- **Missionary discourse**
- **Early church** chronicle patterns

#### Romans (Complete)
- **Theological exposition** style
- **Doctrinal argumentation**
- **Pauline discourse** patterns

#### Hebrews (Complete)
- **Theological discourse**
- **Old Testament** interpretation style
- **Sermonic structure**

## Exclusion Criteria

### EXCLUDE:
1. **Modern Bible translations** (NIV, ESV, etc.)
2. **Revised versions** with updated language
3. **Study Bible** annotations and footnotes
4. **Paraphrased versions**
5. **Partial or condensed** versions

### INCLUDE ONLY:
- **Authorized King James Version** (1769 standard text)
- **Pure biblical text** without annotations
- **Complete books** or substantial portions
- **Original spelling** and punctuation patterns

## File Preparation Standards

### 1. File Naming Convention
```
kjv_[book]_[chapters].txt

Examples:
- kjv_genesis_complete.txt
- kjv_isaiah_complete.txt
- kjv_matthew_complete.txt
- kjv_psalms_selection.txt
- kjv_1corinthians_complete.txt
```

### 2. File Format Structure
```
# King James Version - [Book Name]
#
# Book: [Biblical book name]
# Testament: [Old/New]
# Chapters: [Range or "Complete"]
# Source: [Specific KJV edition]
# Text Authority: [1769 Standard Text]
# 
# Genre: [Narrative/Prophetic/Wisdom/Epistle/Gospel]
# Language Style: [Biblical Hebrew/Aramaic/Greek origin]
# Literary Type: [History/Poetry/Prophecy/Discourse]
# Word Count: [Approximate count]

[CLEAN BIBLICAL TEXT]
```

### 3. Text Cleaning Guidelines
```
PRESERVE:
- Original KJV spelling ("shew" not "show")
- Archaic language forms ("ye", "thou", "hath")
- Original punctuation patterns
- Verse structure (but remove numbers)
- Chapter divisions (but remove headers)
- Poetic line structures
- Parallel structures

REMOVE:
- Verse numbers (1, 2, 3, etc.)
- Chapter numbers and headers
- Book headers and titles
- Page numbers
- Cross-references
- Editorial annotations
- Study notes
- Modern formatting

STRUCTURE:
- Maintain paragraph breaks
- Preserve poetic indentation
- Keep dialogue formatting
- Maintain narrative flow
```

## Data Sources

### Primary Sources

#### 1. Authoritative Digital Archives
- **Bible Gateway** (KJV selection): https://www.biblegateway.com/
- **Blue Letter Bible** (KJV): https://www.blueletterbible.org/
- **Bible Hub** (KJV text): https://biblehub.com/
- **Project Gutenberg** (KJV complete): https://www.gutenberg.org/

#### 2. Academic Sources
- **Oxford Text Archive**
- **Cambridge Digital Library**
- **British Library** digital collections
- **University digital** humanities projects

#### 3. Historical Text Collections
- **1769 Blayney Revision** (standard text)
- **Scanned historical** KJV editions
- **Textual criticism** resources
- **Biblical manuscript** projects

### Quality Verification

#### Cross-Reference Sources:
1. **Multiple digital** versions for accuracy
2. **Historical print** editions when possible
3. **Textual criticism** resources for variants
4. **Academic biblical** text projects

## Target Corpus Statistics
- **Total books**: 15-20 biblical books
- **Total words**: 400,000-500,000 words
- **Book distribution**:
  - Old Testament: 300,000 words (60%)
  - New Testament: 150,000 words (30%)
  - Psalms/Poetry: 50,000 words (10%)
- **Genre variety**: Narrative, prophecy, wisdom, epistles, gospels

## Stylometric Analysis Applications

### 1. Biblical Language Baseline
- **Function word** patterns in biblical text
- **Archaic language** frequency patterns
- **Syntactic structures** characteristic of KJV
- **Vocabulary richness** in biblical discourse

### 2. Genre Comparison Controls
- **Religious discourse** vs. secular writing
- **Narrative chronicle** vs. personal narrative
- **Prophetic voice** vs. individual voice
- **Theological argument** vs. personal opinion

### 3. Book of Mormon Comparison
- **Direct quotation** detection and analysis
- **Stylistic influence** measurement
- **Biblical vs. individual** style separation
- **Genre effect** quantification

## Collection Priority Timeline

### Phase 1 (Week 1): Core Books
1. Isaiah (complete) - highest BoM overlap
2. Matthew (complete) - Sermon on the Mount parallels
3. Genesis (complete) - foundational narrative
4. 1 Corinthians (complete) - doctrinal parallels

### Phase 2 (Week 2): Historical and Prophetic
1. Exodus (complete)
2. 1 & 2 Kings (complete)
3. Malachi (complete)
4. Acts (complete)

### Phase 3 (Week 3): Additional Materials
1. Selected Psalms (20-30)
2. Romans (complete)
3. Hebrews (complete)
4. Selected Jeremiah and Ezekiel

### Phase 4 (Week 4): Quality Control
1. Verify all transcriptions
2. Cross-check multiple sources
3. Complete file formatting
4. Calculate corpus statistics

## Quality Control Process

### 1. Text Verification
- [ ] Compare against multiple KJV sources
- [ ] Verify 1769 standard text conformity
- [ ] Check for transcription errors
- [ ] Validate biblical book completeness
- [ ] Ensure proper text boundaries

### 2. Formatting Consistency
- [ ] Consistent file naming
- [ ] Uniform text cleaning
- [ ] Proper metadata headers
- [ ] Standardized encoding (UTF-8)
- [ ] Verified line endings

### 3. Corpus Validation
- [ ] Calculate word counts per book
- [ ] Verify genre distribution
- [ ] Check Testament balance
- [ ] Validate selection coverage
- [ ] Document source attribution

## Special Considerations

### 1. Textual Variants
- **Use 1769 Blayney revision** as standard
- **Document any variants** found
- **Maintain consistency** across all books
- **Note differences** from other KJV editions

### 2. Book Selection Rationale
- **Prioritize BoM parallels** and quotations
- **Include genre variety** for controls
- **Balance narrative** and discourse
- **Ensure sufficient** text quantity

### 3. Analysis Applications
- **Direct quotation** identification in BoM
- **Biblical influence** quantification
- **Style separation** (biblical vs. individual)
- **Genre effect** measurement

## Completion Checklist
- [ ] Collect all priority biblical books
- [ ] Verify KJV textual authority
- [ ] Clean and format all texts consistently
- [ ] Create proper file naming and metadata
- [ ] Calculate comprehensive corpus statistics
- [ ] Document sources and methodology
- [ ] Validate text quality and completeness
- [ ] Prepare for stylometric analysis integration

## Integration with Analysis Pipeline

### File Organization:
```
data/raw/control_corpora/king_james_version/
├── kjv_genesis_complete.txt
├── kjv_isaiah_complete.txt
├── kjv_matthew_complete.txt
├── kjv_1corinthians_complete.txt
├── [additional books...]
└── TODO_DATA_COLLECTION.md (this file)
```

### Metadata Integration:
- **Genre classification**: Biblical text
- **Author attribution**: Biblical (composite)
- **Time period**: Biblical era (for metadata)
- **Language style**: KJV archaic English
- **Text type**: Religious/sacred discourse

This biblical control corpus will provide essential baseline data for distinguishing biblical language influence from individual authorship patterns in the stylometric analysis.
