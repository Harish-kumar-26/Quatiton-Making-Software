with open(r"c:\Users\shado\Documents\GitHub\App\frontend\src\pages\QuoteBuilder.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "status" in line or "APPROVED" in line or "approved" in line or "ref_no" in line or "refNo" in line:
        print(f"{i+1}: {line.strip()}")
