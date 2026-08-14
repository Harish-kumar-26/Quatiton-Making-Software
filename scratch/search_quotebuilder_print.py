with open(r"c:\Users\shado\Documents\GitHub\App\frontend\src\pages\QuoteBuilder.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "handlePrint" in line or "Printer" in line or "pdf" in line or "PDF" in line:
        if len(line.strip()) < 120:
            print(f"{i+1}: {line.strip()}")
