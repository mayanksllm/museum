#!/usr/bin/env python3
"""Download the 3 remaining missing artifact images from Wikipedia."""
import urllib.request
import urllib.error
import os
import time

IMAGES_TO_DOWNLOAD = {
    "marilyn_diptych.jpg": {
        "urls": [
            "https://upload.wikimedia.org/wikipedia/en/thumb/2/2c/Marilyn_Diptych.jpg/1280px-Marilyn_Diptych.jpg",
            "https://upload.wikimedia.org/wikipedia/en/thumb/2/2c/Marilyn_Diptych.jpg/1024px-Marilyn_Diptych.jpg",
            "https://upload.wikimedia.org/wikipedia/en/thumb/2/2c/Marilyn_Diptych.jpg/640px-Marilyn_Diptych.jpg",
        ],
        "name": "Marilyn Diptych by Andy Warhol"
    },
    "self-portrait_with_straw_hat.jpg": {
        "urls": [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Vincent_van_Gogh_-_Self-Portrait_with_Straw_Hat_-_Google_Art_Project_%28454048%29.jpg/800px-Vincent_van_Gogh_-_Self-Portrait_with_Straw_Hat_-_Google_Art_Project_%28454048%29.jpg",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Vincent_van_Gogh_-_Self-Portrait_with_Straw_Hat_-_Google_Art_Project_%28454048%29.jpg/640px-Vincent_van_Gogh_-_Self-Portrait_with_Straw_Hat_-_Google_Art_Project_%28454048%29.jpg",
        ],
        "name": "Self-Portrait with Straw Hat by Van Gogh"
    },
    "dana.jpg": {
        "urls": [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Dana%C3%AB_by_Rembrandt.jpg/800px-Dana%C3%AB_by_Rembrandt.jpg",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Dana%C3%AB_by_Rembrandt.jpg/640px-Dana%C3%AB_by_Rembrandt.jpg",
            "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Dana%C3%AB_by_Rembrandt.jpg/480px-Dana%C3%AB_by_Rembrandt.jpg",
        ],
        "name": "Danaë by Rembrandt"
    },
}

OUTPUT_DIR = "images/artifacts"
os.makedirs(OUTPUT_DIR, exist_ok=True)

headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "image/webp,image/apng,image/*,*/*;q=0.8",
    "Referer": "https://en.wikipedia.org/",
}

success_count = 0
fail_count = 0

for filename, info in IMAGES_TO_DOWNLOAD.items():
    filepath = os.path.join(OUTPUT_DIR, filename)
    
    if os.path.exists(filepath) and os.path.getsize(filepath) > 1000:
        print(f"[SKIP] {filename} already exists ({os.path.getsize(filepath)} bytes)")
        success_count += 1
        continue
    
    downloaded = False
    for url in info["urls"]:
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=30) as response:
                data = response.read()
                if len(data) > 500:
                    with open(filepath, 'wb') as out:
                        out.write(data)
                    print(f"[OK] {filename} <- {info['name']} ({len(data)} bytes)")
                    downloaded = True
                    success_count += 1
                    break
                else:
                    print(f"[SMALL] {filename} from {url} - only {len(data)} bytes")
        except Exception as e:
            print(f"[FAIL] {filename} from {url}: {e}")
            continue
    
    if not downloaded:
        print(f"[MISSING] {filename} - all URLs failed")
        fail_count += 1
    
    time.sleep(3)  # Be extra nice to the server

print(f"\n=== RESULTS ===")
print(f"Downloaded/Skipped: {success_count}")
print(f"Failed: {fail_count}")

# List final state
files = sorted([f for f in os.listdir(OUTPUT_DIR) if f.endswith('.jpg')])
print(f"\nTotal images in {OUTPUT_DIR}: {len(files)}")
for f in files:
    size = os.path.getsize(os.path.join(OUTPUT_DIR, f))
    print(f"  {f} ({size:,} bytes)")
