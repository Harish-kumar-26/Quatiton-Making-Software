import os

search_dir = r"c:\Users\shado\Documents\GitHub\App\frontend\src"
for root, dirs, files in os.walk(search_dir):
    for file in files:
        if file.endswith(('.jsx', '.js', '.css')):
            path = os.path.join(root, file)
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()
                if 'APPROVED' in content or 'approved' in content or 'status' in content:
                    # Let's find occurrences of APPROVED
                    lines = content.split('\n')
                    for i, line in enumerate(lines):
                        if 'APPROVED' in line or 'approved' in line:
                            print(f"{file}:{i+1}: {line.strip()}")
            except Exception as e:
                pass
