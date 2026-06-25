import os, re

# Read museum-data.js to get all artifact names
with open('museum-data.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Extract artifact names from ARTIFACT_DETAILS keys
details_keys = re.findall(r"'([^']+)'\s*:\s*\{", content)

# Get downloaded files
artifacts_dir = 'images/artifacts'
downloaded_files = []
if os.path.exists(artifacts_dir):
    downloaded_files = [f.replace('.jpg', '').lower() for f in os.listdir(artifacts_dir) if f.endswith('.jpg')]

print('=== DOWNLOADED IMAGES ===')
print(f'Total downloaded: {len(downloaded_files)}')
print()

# Check which are missing
missing = []
found = []
for name in sorted(set(details_keys)):
    # Generate the clean name the same way the JS code does
    clean = name.replace(' ', '_').lower()
    clean = re.sub(r"[^a-z0-9_\-]", '', clean)
    
    if clean in downloaded_files:
        found.append(name)
    else:
        missing.append((name, clean))

print('=== FOUND ARTIFACTS ===')
for f in found:
    print(f'  [OK] {f}')
print(f'Total found: {len(found)}')
print()

print('=== MISSING ARTIFACTS ===')
for name, clean in missing:
    print(f'  [MISSING] {name}  ->  {clean}.jpg')
print(f'Total missing: {len(missing)}')
