import os

frontend_dir = r"c:\Users\shado\Documents\GitHub\App\frontend"
for root, dirs, files in os.walk(frontend_dir):
    for file in files:
        if file.endswith('.jsx') or file.endswith('.js'):
            path = os.path.join(root, file)
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()
                if 'quotesApi' in content:
                    lines = content.split('\n')
                    for i, line in enumerate(lines):
                        if 'quotesApi' in line:
                            print(f"{file}:{i+1}: {line.strip()}")
            except Exception as e:
                pass
