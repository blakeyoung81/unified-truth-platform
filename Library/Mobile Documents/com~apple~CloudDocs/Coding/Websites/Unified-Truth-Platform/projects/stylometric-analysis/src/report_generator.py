
import pandas as pd
import numpy as np
import logging
from pathlib import Path
from src.historical_tests import HistoricalValidityTests

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

HTML_TEMPLATE = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Book of Mormon: Stylometric Analysis Report</title>
    <style>
        body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 900px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; }}
        h1 {{ color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; }}
        h2 {{ color: #34495e; margin-top: 30px; }}
        .card {{ background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); margin-bottom: 20px; }}
        .metric-value {{ font-size: 2em; font-weight: bold; color: #2980b9; }}
        .chart-container {{ margin-top: 15px; }}
        .bar-row {{ display: flex; align-items: center; margin-bottom: 8px; }}
        .bar-label {{ width: 150px; font-size: 0.9em; }}
        .bar-wrapper {{ flex-grow: 1; background: #ecf0f1; height: 24px; border-radius: 12px; overflow: hidden; }}
        .bar {{ height: 100%; background: #3498db; display: flex; align-items: center; padding-left: 10px; color: white; font-size: 0.8em; transition: width 0.5s ease; }}
        .bar.red {{ background: #e74c3c; }}
        .bar.green {{ background: #27ae60; }}
        .trend-container {{ height: 100px; display: flex; align-items: flex-end; gap: 2px; margin-top: 20px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }}
        .trend-bar {{ flex: 1; background: #9b59b6; opacity: 0.7; }}
        table {{ width: 100%; border-collapse: collapse; margin-top: 10px; }}
        th, td {{ padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }}
        th {{ background-color: #f2f2f2; }}
    </style>
</head>
<body>
    <h1>Book of Mormon: Stylometric Analysis Report</h1>
    <p>Generated on {date}</p>

    <div class="card">
        <h2>1. KJV Intertextuality (1611 Bible)</h2>
        <p>Percentage of 4-word phrases in the Book of Mormon that appear verbatim in the 1611 King James Bible.</p>
        <div class="metric-value">{kjv_percent:.2f}%</div>
        <div class="chart-container">
            <div class="bar-row">
                <div class="bar-wrapper">
                    <div class="bar" style="width: {kjv_percent}%;"></div>
                </div>
            </div>
        </div>
        <p><em>Interpretation: {kjv_interpretation}</em></p>
    </div>

    <div class="card">
        <h2>2. Authorship Attribution (Top Candidates)</h2>
        <p>Number of 1,000-word chunks attributed to each candidate by the classifier.</p>
        <div class="chart-container">
            {authorship_bars}
        </div>
    </div>

    <div class="card">
        <h2>3. 19th-Century Theological Terms</h2>
        <p>Frequency of specific theological phrases considered anachronistic.</p>
        <div class="chart-container">
            {anachronism_bars}
        </div>
    </div>

    <div class="card">
        <h2>4. Vocabulary Richness Trend</h2>
        <p>Simpson's D (Diversity Index) across the narrative (Start &rarr; End). Higher bars indicate <strong>lower</strong> diversity (more repetitive).</p>
        <div class="trend-container">
            {richness_bars}
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 0.8em; color: #666; margin-top: 5px;">
            <span>1 Nephi</span>
            <span>Alma</span>
            <span>Moroni</span>
        </div>
        <p><em>Average Simpson's D: {avg_d:.4f}</em></p>
    </div>
</body>
</html>
"""

def generate_bar_html(label, value, max_val, color_class=""):
    width = (value / max_val) * 100 if max_val > 0 else 0
    return f"""
    <div class="bar-row">
        <div class="bar-label">{label}</div>
        <div class="bar-wrapper">
            <div class="bar {color_class}" style="width: {width}%;">{value}</div>
        </div>
    </div>
    """

def generate_report(output_path="results/Full_Analysis_Report.html"):
    output_file = Path(output_path)
    logger.info("Initializing HTML Report Generation...")
    
    # 1. Historical Tests
    tests = HistoricalValidityTests()
    
    # KJV
    logger.info("Calculating KJV overlap...")
    kjv_overlap = tests.test_kjv_intertextuality(n=4)
    kjv_interp = "High reliance on KJV." if kjv_overlap > 15 else "Moderate/Low reliance."
    
    # Anachronisms
    logger.info("Counting anachronisms...")
    anachronisms = tests.test_theological_anachronisms()
    max_ana = max(anachronisms.values()) if anachronisms else 1
    anachronism_bars = "".join([
        generate_bar_html(term.title(), count, max_ana, "red") 
        for term, count in anachronisms.items()
    ])
    
    # Richness
    logger.info("Calculating richness...")
    d_values = tests.test_vocabulary_richness()
    avg_d = np.mean(d_values) if d_values else 0
    
    # Trend bars (simple divs)
    richness_html = ""
    if d_values:
        min_d, max_d = min(d_values), max(d_values)
        range_d = max_d - min_d
        for val in d_values:
            # Normalize height between 10% and 100%
            height = 10 + ((val - min_d) / range_d * 90) if range_d > 0 else 50
            richness_html += f'<div class="trend-bar" style="height: {height}%;" title="{val:.4f}"></div>'

    # 2. Authorship
    logger.info("Loading authorship data...")
    auth_csv = Path("results/bom_authorship_predictions.csv")
    if auth_csv.exists():
        df = pd.read_csv(auth_csv)
        counts = df['predicted_author'].value_counts()
        max_auth = counts.max()
        authorship_bars = "".join([
            generate_bar_html(auth, count, max_auth, "green")
            for auth, count in counts.items()
        ])
    else:
        authorship_bars = "<p>No authorship data found.</p>"

    # Render
    logger.info("Rendering HTML...")
    from datetime import datetime
    html_content = HTML_TEMPLATE.format(
        date=datetime.now().strftime("%Y-%m-%d %H:%M"),
        kjv_percent=kjv_overlap,
        kjv_interpretation=kjv_interp,
        authorship_bars=authorship_bars,
        anachronism_bars=anachronism_bars,
        richness_bars=richness_html,
        avg_d=avg_d
    )
    
    output_file.write_text(html_content, encoding='utf-8')
    logger.info(f"Report saved to {output_file.resolve()}")

if __name__ == "__main__":
    generate_report()
