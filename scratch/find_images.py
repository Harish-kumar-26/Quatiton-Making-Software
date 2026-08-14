import os
import re

img_re = re.compile(r'<img\s+[^>]*src=["\']([^"\']+)["\']', re.IGNORECASE)
src_dir = r"c:\Users\shado\Documents\GitHub\App\frontend\src"

for root, dirs, files in os.walk(src_dir):
    for f in files:
        if f.endswith('.jsx'):
            path = os.path.join(root, f)
            with open(path, 'r', encoding='utf-8', errors='ignore') as file:
                content = file.read()
                matches = img_re.findall(content)
                if matches:
                    print(f"{f}: {matches}")
