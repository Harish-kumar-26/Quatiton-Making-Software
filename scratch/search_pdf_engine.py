with open(r"c:\Users\shado\Documents\GitHub\App\backend\services\pdf_engine.py", "r", encoding="utf-8") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "status" in line or "APPROVED" in line or "approved" in line or "db" in line or "update" in line:
        if len(line.strip()) < 120:
            print(f"{i+1}: {line.strip()}")
