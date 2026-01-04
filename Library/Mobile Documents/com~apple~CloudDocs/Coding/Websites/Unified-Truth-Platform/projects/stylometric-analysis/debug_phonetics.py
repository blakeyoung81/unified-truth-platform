
from src.historical_tests import HistoricalValidityTests
import logging

# Setup basic logging to see output
logging.basicConfig(level=logging.INFO)

tests = HistoricalValidityTests()

# 1. Check if texts loaded
print(f"BoM Text Length: {len(tests.bom_text)}")
print(f"KJV Text Length: {len(tests.kjv_text)}")

# 2. Extract Names Debug
def debug_extract_names(text, label):
    import re
    from collections import Counter
    words = re.findall(r'\b[A-Z][a-z]+\b', text)
    print(f"[{label}] Raw Capitalized Words Found: {len(words)}")
    if len(words) > 0:
        print(f"[{label}] Sample raw: {words[:10]}")
    
    counts = Counter(words)
    names = {w for w, c in counts.items() if c > 2}
    print(f"[{label}] Filtered Names (Count > 2): {len(names)}")
    if len(names) > 0:
        print(f"[{label}] Sample names: {list(names)[:10]}")
    return names

print("\n--- extracting bom ---")
# Accessing private method logic by copying it or using the method if I assume it's same logic
# The method inside the class is 'extract_names' which is inner function.
# I'll just use the Logic from the file.

bom_names = debug_extract_names(tests.bom_text_raw, "BoM")
kjv_names = debug_extract_names(tests.kjv_text_raw, "KJV")

# 3. Soundex Debug
def get_soundex(name):
    name = name.upper()
    soundex = ""
    soundex += name[0]
    dictionary = {"BFPV": "1", "CGJKQSXZ": "2", "DT": "3", "L": "4", "MN": "5", "R": "6"}
    for char in name[1:]:
        for key in dictionary.keys():
            if char in key:
                code = dictionary[key]
                if code != soundex[-1]:
                    soundex += code
    soundex = soundex.replace("0", "")
    soundex = soundex[:4].ljust(4, "0")
    return soundex

print(f"\nSoundex('Nephi') = {get_soundex('Nephi')}")
print(f"Soundex('Joseph') = {get_soundex('Joseph')}")

# 4. Check Matches
bom_soundex = {name: get_soundex(name) for name in bom_names}
kjv_soundex = {name: get_soundex(name) for name in kjv_names}

matches = 0
for b_name, b_code in bom_soundex.items():
    if b_code in kjv_soundex.values():
        matches += 1

print(f"\nMatches found: {matches}")
print(f"Percentage: {(matches / len(bom_names)) * 100 if bom_names else 0}%")
