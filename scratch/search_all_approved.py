import os

root_dir = r"c:\Users\shado\Documents\GitHub\App"
exclude_dirs = {'venv', '__pycache__', 'node_modules', '.git', '.gemini'}

for root, dirs, files in os.walk(root_dir):
    # Exclude directories in-place
    dirs[:] = [d for d in dirs if d not in exclude_dirs]
    for file in files:
        if file.endswith(('.py', '.js', '.jsx', '.json', '.html', '.ts', '.tsx')):
            path = os.path.join(root, file)
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()
                if 'APPROVED' in content or 'approved' in content:
                    lines = content.split('\n')
                    for i, line in enumerate(lines):
                        if 'APPROVED' in line or 'approved' in line:
                            print(f"{os.path.relpath(path, root_dir)}:{i+1}: {line.strip()}")
            except Exception as e:
                pass
