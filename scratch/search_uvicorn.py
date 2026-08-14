import os

root_dir = r"c:\Users\shado\Documents\GitHub\App"
for root, dirs, files in os.walk(root_dir):
    if 'node_modules' in root or 'venv' in root or '.git' in root:
        continue
    for file in files:
        if file.endswith(('.py', '.bat', '.sh', '.json')):
            path = os.path.join(root, file)
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()
                if 'uvicorn' in content:
                    print(f"{os.path.relpath(path, root_dir)}: found uvicorn")
            except:
                pass
