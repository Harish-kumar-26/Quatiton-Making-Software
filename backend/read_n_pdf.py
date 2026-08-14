import os

path = r"c:\Users\shado\Documents\GitHub\n\backend\services\pdf_service.py"
if os.path.exists(path):
    print("Found pdf_service.py in n folder")
    with open(path, "r", encoding="utf-8") as f:
        print(f.read()[:5000]) # Print first 5000 chars
else:
    print("pdf_service.py not found in n folder")
