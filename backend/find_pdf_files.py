import os

root_dir = r"c:\Users\shado\Documents\GitHub\App"
matches = []
for root, dirs, files in os.walk(root_dir):
    for file in files:
        if "pdf" in file.lower():
            matches.append(os.path.join(root, file))

print(f"Found {len(matches)} PDF related files in App:")
for m in matches:
    print(m)
