"""
Book of Mormon Date Analysis (repo-verifiable)

Policy:
- Only compute what we can extract directly from raw text files in this repo.
- No hard-coded date lists copied from papers.
- No external "expected values" or odds tables.

What we do:
- Extract month/day patterns from `data/raw/book_of_mormon/complete_bom.txt` using simple regexes.
- Report counts + distributions of extracted dates.
"""

import re
import numpy as np
import pandas as pd
from pathlib import Path
from collections import Counter
import json
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def _normalize_for_matching(text: str) -> str:
    """
    Normalize raw OCR-ish text so phrases spanning line breaks can be found.
    - Join hyphenated line breaks: \"nine-\\nteenth\" -> \"nineteenth\"
    - Collapse whitespace/newlines to single spaces
    """
    if not text:
        return ""
    t = re.sub(r"([A-Za-z])-\s*\n\s*([A-Za-z])", r"\1\2", text)
    t = re.sub(r"\s+", " ", t)
    return t.strip()

def extract_dates_from_text(text, source_name="Unknown"):
    """
    Extract dates in the format "in the [X] year, in the [Y] month, on the [Z] day"
    Returns list of dicts with month, day, year if found.
    """
    dates = []
    
    # Conservative patterns. We normalize text first to handle linebreak hyphenation.
    # Capture token strings so we can parse both digit ordinals (e.g. 4th) and word ordinals (e.g. fourth).
    ord_tok = r"((?:\d+(?:st|nd|rd|th)?)|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)"

    patterns = [
        # "on the fourth day of the seventh month"
        rf'on the {ord_tok} day of the {ord_tok} month',
        # "on the fourth day of this seventh month"
        rf'on the {ord_tok} day of this {ord_tok} month',
        # "until the fourth day of this seventh month"
        rf'(?:until|even until)\s+the {ord_tok} day of this {ord_tok} month',
        # "on the twelfth day, in the tenth month" (comma style found in 1830 BoM)
        rf'on the {ord_tok} day,\s+in the {ord_tok} month',
        # "in the eleventh month ... on the tenth day"
        rf'in the {ord_tok} month[^.]{0,400}?on the {ord_tok} day',
        # "in the seventh month ... on the fourth day"
        rf'in the {ord_tok} month[^\n\r]{{0,200}}?on the {ord_tok} day',
    ]
    
    # Number word to integer mapping (extend to 31)
    word_to_num = {
        'first': 1, 'second': 2, 'third': 3, 'fourth': 4, 'fifth': 5,
        'sixth': 6, 'seventh': 7, 'eighth': 8, 'ninth': 9, 'tenth': 10,
        'eleventh': 11, 'twelfth': 12,
        'thirteenth': 13, 'fourteenth': 14, 'fifteenth': 15, 'sixteenth': 16,
        'seventeenth': 17, 'eighteenth': 18, 'nineteenth': 19, 'twentieth': 20,
        'twenty first': 21, 'twenty-first': 21,
        'twenty second': 22, 'twenty-second': 22,
        'twenty third': 23, 'twenty-third': 23,
        'twenty fourth': 24, 'twenty-fourth': 24,
        'twenty fifth': 25, 'twenty-fifth': 25,
        'twenty sixth': 26, 'twenty-sixth': 26,
        'twenty seventh': 27, 'twenty-seventh': 27,
        'twenty eighth': 28, 'twenty-eighth': 28,
        'twenty ninth': 29, 'twenty-ninth': 29,
        'thirtieth': 30,
        'thirty first': 31, 'thirty-first': 31,
    }

    def parse_token(tok: str):
        if not tok:
            return None
        t = tok.strip().lower()
        # digits with optional ordinal suffix
        m = re.fullmatch(r"(\d+)(?:st|nd|rd|th)?", t)
        if m:
            return int(m.group(1))
        t = t.replace('-', ' ')
        t = re.sub(r"\s+", " ", t).strip()
        return word_to_num.get(t)

    norm = _normalize_for_matching(text)
    
    for pattern in patterns:
        matches = re.finditer(pattern, norm, re.IGNORECASE)
        for match in matches:
            groups = match.groups()
            try:
                # Extract numbers
                parts = []
                for g in groups:
                    v = parse_token(g)
                    if v is not None:
                        parts.append(int(v))
                
                if len(parts) >= 2:
                    a, b = parts[0], parts[1]
                    if 1 <= a <= 31 and 1 <= b <= 12:
                        day, month = a, b
                    elif 1 <= a <= 12 and 1 <= b <= 31:
                        month, day = a, b
                    else:
                        continue
                    if month and day and 1 <= month <= 12 and 1 <= day <= 30:
                        snippet = match.group(0)[:180]
                        dates.append({"month": int(month), "day": int(day), "source": source_name, "snippet": snippet})
            except:
                continue
    
    return dates


def calculate_month_day_distance(month, day):
    """Calculate absolute distance between month and day."""
    return abs(month - day)


def calculate_correlation(months1, months2):
    """Calculate correlation between two month distributions."""
    # Count occurrences of each month
    counts1 = Counter(months1)
    counts2 = Counter(months2)
    
    # Create vectors for all 12 months
    vec1 = np.array([counts1.get(i, 0) for i in range(1, 13)])
    vec2 = np.array([counts2.get(i, 0) for i in range(1, 13)])
    
    if np.std(vec1) == 0 or np.std(vec2) == 0:
        return 0.0
    
    # Manual Pearson correlation calculation
    mean1 = np.mean(vec1)
    mean2 = np.mean(vec2)
    
    numerator = np.sum((vec1 - mean1) * (vec2 - mean2))
    denominator = np.sqrt(np.sum((vec1 - mean1)**2) * np.sum((vec2 - mean2)**2))
    
    if denominator == 0:
        return 0.0
    
    corr = numerator / denominator
    return corr if not np.isnan(corr) else 0.0


def calculate_3dc(dates):
    """
    Calculate "three-distance clustering" metric.
    Sort dates chronologically, calculate distances between adjacent dates,
    average the three shortest distances.
    """
    if len(dates) < 4:
        return None
    
    # Sort by month and day (ignoring year)
    sorted_dates = sorted(dates, key=lambda x: (x['month'], x['day']))
    
    # Calculate distances in days (assuming 30-day months)
    distances = []
    for i in range(len(sorted_dates) - 1):
        d1 = sorted_dates[i]
        d2 = sorted_dates[i + 1]
        
        # Convert to day-of-year
        day1 = (d1['month'] - 1) * 30 + d1['day']
        day2 = (d2['month'] - 1) * 30 + d2['day']
        
        dist = abs(day2 - day1)
        distances.append(dist)
    
    if len(distances) < 3:
        return None
    
    # Average the three shortest distances
    distances.sort()
    return sum(distances[:3]) / 3.0


def analyze_dates():
    """Extract and analyze month/day patterns directly from the raw BoM text."""

    bom_path = Path("data/raw/book_of_mormon/complete_bom.txt")
    if not bom_path.exists():
        logger.warning(f"BoM text not found: {bom_path}")
        return pd.DataFrame([]), {}

    raw = bom_path.read_text(encoding='utf-8', errors='ignore')
    extracted = extract_dates_from_text(raw, source_name=str(bom_path))
    if not extracted:
        logger.warning("No dates extracted from BoM text with current patterns.")
        return pd.DataFrame([]), {
            "dates": [],
            "statistics": {"total_dates": 0},
            "month_distribution": {"bom": {}, "expected_random": {}},
            "day_distribution": {"bom": {}, "expected_random": {}},
            "month_day_distances": {"bom": [], "dates": []},
            "calendar_grid": {"grid": [[0] * 30 for _ in range(12)], "dates": []},
        }

    bom_df = pd.DataFrame(extracted)
    
    # Calculate month/day distances
    bom_df['m_d_distance'] = bom_df.apply(lambda x: calculate_month_day_distance(x['month'], x['day']), axis=1)
    
    logger.info("Extracted BoM dates (month/day patterns):")
    cols = [c for c in ['source', 'month', 'day', 'm_d_distance', 'snippet'] if c in bom_df.columns]
    logger.info(bom_df[cols].head(20).to_string())
    
    # Create output directory
    output_dir = Path("results/date_analysis")
    output_dir.mkdir(parents=True, exist_ok=True)
    
    # Calculate statistics (no external expectations / odds tables)
    avg_distance = float(bom_df['m_d_distance'].mean())
    std_distance = float(bom_df['m_d_distance'].std())
    days_le_12 = int(len(bom_df[bom_df['day'] <= 12]))
    days_le_5 = int(len(bom_df[bom_df['day'] <= 5]))
    all_dist_le_4 = int(len(bom_df[bom_df['m_d_distance'] <= 4]))
    bom_3dc = calculate_3dc(bom_df.to_dict('records'))
    
    # Prepare data structure for JSON export
    analysis_data = {
        "dates": bom_df.to_dict('records'),
        "statistics": {
            "avg_month_day_distance": avg_distance,
            "std_dev_distance": std_distance,
            "days_le_12": days_le_12,
            "total_dates": len(bom_df),
            "days_le_5": days_le_5,
            "all_distances_le_4": all_dist_le_4,
            "three_distance_clustering": float(bom_3dc) if bom_3dc else None
        },
        "month_distribution": {
            "bom": {str(i): int(bom_df[bom_df['month'] == i].shape[0]) for i in range(1, 13)},
            "expected_random": {}
        },
        "day_distribution": {
            "bom": {str(i): int(bom_df[bom_df['day'] == i].shape[0]) for i in range(1, 31)},
            "expected_random": {}
        },
        "month_day_distances": {
            "bom": bom_df['m_d_distance'].tolist(),
            "dates": [{"label": f"#{i+1}", "distance": float(row['m_d_distance']), "snippet": str(row.get('snippet',''))}
                     for i, (_, row) in enumerate(bom_df.iterrows())]
        },
        "calendar_grid": {
            # Create 12x30 grid showing which dates are present
            "grid": [[0] * 30 for _ in range(12)],
            "dates": []
        }
    }
    
    # Fill calendar grid
    for _, row in bom_df.iterrows():
        analysis_data["calendar_grid"]["grid"][row['month'] - 1][row['day'] - 1] = 1
        analysis_data["calendar_grid"]["dates"].append({
            "month": int(row['month']),
            "day": int(row['day']),
            "snippet": str(row.get('snippet', ''))
        })
    
    # Save to JSON
    json_path = output_dir / "date_analysis.json"
    with open(json_path, 'w') as f:
        json.dump(analysis_data, f, indent=2)
    
    # Save to CSV for easy inspection
    bom_df.to_csv(output_dir / "bom_dates.csv", index=False)
    
    logger.info(f"\n=== Summary Statistics (extracted from text) ===")
    logger.info(f"Total extracted dates: {len(bom_df)}")
    logger.info(f"Average Month/Day Distance: {avg_distance:.3f}")
    logger.info(f"Std Dev of Distances: {std_distance:.3f}")
    logger.info(f"Days ≤ 12: {days_le_12}/{len(bom_df)}")
    logger.info(f"Days ≤ 5: {days_le_5}/{len(bom_df)}")
    logger.info(f"All distances ≤ 4: {all_dist_le_4}/{len(bom_df)}")
    if bom_3dc:
        logger.info(f"Three-Distance Clustering (3DC): {bom_3dc:.2f}")
    
    logger.info(f"\nData saved to: {output_dir}")
    logger.info(f"  - JSON: {json_path}")
    logger.info(f"  - CSV: {output_dir / 'bom_dates.csv'}")
    
    return bom_df, analysis_data


if __name__ == "__main__":
    logger.info("Starting Book of Mormon Date Analysis...")
    bom_df, analysis_data = analyze_dates()
    logger.info("Analysis complete!")

