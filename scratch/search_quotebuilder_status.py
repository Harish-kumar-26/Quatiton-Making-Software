with open(r"c:\Users\shado\Documents\GitHub\App\frontend\src\pages\QuoteBuilder.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "status" in line or "Status" in line:
        print(f"{i+1}: {line.strip()}")
