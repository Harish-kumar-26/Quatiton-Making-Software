import os

backend_dir = r"c:\Users\shado\Documents\GitHub\App\backend"
for root, dirs, files in os.walk(backend_dir):
    for file in files:
        if file.endswith('.py') and not 'venv' in root and not '__pycache__' in root:
            path = os.path.join(root, file)
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()
                if 'APPROVED' in content or 'approved' in content:
                    lines = content.split('\n')
                    for i, line in enumerate(lines):
                        if 'APPROVED' in line or 'approved' in line:
                            print(f"{file}:{i+1}: {line.strip()}")
            except Exception as e:
                pass
