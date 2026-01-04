
import pandas as pd
import sys

def generate_summary(predictions_path):
    print(f"Reading predictions from {predictions_path}...")
    try:
        df = pd.read_csv(predictions_path)
    except FileNotFoundError:
        print("Error: Predictions file not found.")
        return

    # Prefer explicit metadata columns (manifest-first).
    # Fall back to parsing legacy chunk_id formats.
    def extract_book_row(row):
        if 'file_stem' in row and isinstance(row['file_stem'], str) and row['file_stem'].strip():
            return row['file_stem'].replace('_', ' ').title()
        if 'text_id' in row and isinstance(row['text_id'], str) and row['text_id'].strip():
            # text_id is usually author_stem; take the stem part if present
            parts = row['text_id'].split('_', 1)
            stem = parts[1] if len(parts) == 2 else row['text_id']
            return stem.replace('_', ' ').title()
        chunk_id = str(row.get('chunk_id', ''))
        # Legacy: multiple_claimed_<book>_chunk_<n> or <book>_chunk_<n>
        parts = chunk_id.replace('multiple_claimed_', '').split('_chunk_')[0]
        return parts.replace('_', ' ').title()

    df['Book'] = df.apply(extract_book_row, axis=1)

    # Group by Book and Predicted Author
    summary = df.groupby(['Book', 'predicted_author']).size().unstack(fill_value=0)
    
    # Calculate percentages
    summary_pct = summary.div(summary.sum(axis=1), axis=0) * 100
    
    print("\n--- Authorship Attribution Summary by Book ---")
    print(summary)
    
    print("\n--- Percentage Distribution ---")
    print(summary_pct.round(1))

    # Overall Metrics
    print("\n--- Overall Attribution ---")
    print(df['predicted_author'].value_counts())

if __name__ == "__main__":
    path = "results/bom_authorship_predictions.csv"
    generate_summary(path)
