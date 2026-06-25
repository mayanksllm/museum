import os, re

# Read museum-data.js
with open('museum-data.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Extract artifact names from ARTIFACT_DETAILS keys
details_keys = list(dict.fromkeys(re.findall(r"'([^']+)'\s*:\s*\{", content)))

# Get downloaded files
artifacts_dir = 'images/artifacts'
downloaded = {}
if os.path.exists(artifacts_dir):
    for f in os.listdir(artifacts_dir):
        if f.endswith('.jpg'):
            downloaded[f.replace('.jpg', '').lower()] = f

print('=== ARTIFACT IMAGE STATUS ===')
missing = []
found = []
for name in details_keys:
    # JS cleaning: name.replace(/ /g, '_').toLowerCase().replace(/[^a-z0-9_\-]/g, '')
    clean = name.replace(' ', '_').lower()
    clean = re.sub(r"[^a-z0-9_\-]", '', clean)
    
    # Check exact match
    if clean in downloaded:
        found.append((name, clean, downloaded[clean]))
    else:
        # Check partial
        partial = None
        for dk, df in downloaded.items():
            if clean in dk or dk in clean:
                partial = df
                break
        if partial:
            found.append((name, clean, partial))
        else:
            missing.append((name, clean))

print(f'\nFOUND: {len(found)}')
for name, clean, file in found:
    size = os.path.getsize(os.path.join(artifacts_dir, file))
    print(f'  [OK] {name:50s} -> {file} ({size:,} bytes)')

print(f'\nMISSING: {len(missing)}')
for name, clean in missing:
    print(f'  [!!] {name:50s} -> expected: {clean}.jpg')

# Also check for duplicate/corrupt files
print(f'\n=== ALL FILES IN artifacts/ ===')
for f in sorted(os.listdir(artifacts_dir)):
    if f.endswith('.jpg'):
        size = os.path.getsize(os.path.join(artifacts_dir, f))
        print(f'  {f} ({size:,} bytes)')
