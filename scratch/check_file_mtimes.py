import os
from datetime import datetime

files = [
    r"c:\Users\shado\Documents\GitHub\App\backend\routers\quotes.py",
    r"c:\Users\shado\Documents\GitHub\App\frontend\src\pages\QuoteBuilder.jsx",
    r"c:\Users\shado\Documents\GitHub\App\backend\quotepro.db"
]

for file in files:
    if os.path.exists(file):
        mtime = os.path.getmtime(file)
        print(f"{os.path.basename(file)} modified: {datetime.fromtimestamp(mtime).isoformat()}")
    else:
        print(f"{file} does not exist")
