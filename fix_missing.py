import os, re, shutil

artifacts_dir = 'images/artifacts'

# 1. Fix self_portrait_with_straw_hat.jpg - the JS expects self-portrait_with_straw_hat.jpg
#    (hyphen before portrait, underscores elsewhere)
#    The file exists as self_portrait_with_straw_hat.jpg (all underscores)
#    JS cleaning of "Self-Portrait with Straw Hat" produces: self-portrait_with_straw_hat
#    So we need a copy with the hyphen version
src = os.path.join(artifacts_dir, 'self_portrait_with_straw_hat.jpg')
dst = os.path.join(artifacts_dir, 'self-portrait_with_straw_hat.jpg')
if os.path.exists(src) and not os.path.exists(dst):
    shutil.copy2(src, dst)
    print(f"[FIXED] Created {dst}")
else:
    print(f"[OK] {dst} already exists or source missing")

# 2. Create a proper marilyn_diptych.jpg using a working Wikipedia URL
#    Try the direct file page approach
urls_to_try = [
    "https://upload.wikimedia.org/wikipedia/en/thumb/2/2c/Marilyn_Diptych.jpg/320px-Marilyn_Diptych.jpg",
]

# Actually, let's use a different approach - search for the correct filename
# The file on Wikipedia is "Marilyn Diptych.jpg" but the thumbnail API is picky
# Let's try with the exact registered thumbnail sizes

# According to Wikipedia's API, we need to use the correct thumbnail width
# Let's try a range of valid widths
valid_widths = [320, 400, 500, 600, 640, 700, 800, 900, 1000, 1024, 1280]

import urllib.request
import time

marilyn_path = os.path.join(artifacts_dir, 'marilyn_diptych.jpg')
if not os.path.exists(marilyn_path) or os.path.getsize(marilyn_path) < 1000:
    downloaded = False
    for width in valid_widths:
        url = f"https://upload.wikimedia.org/wikipedia/en/thumb/2/2c/Marilyn_Diptych.jpg/{width}px-Marilyn_Diptych.jpg"
        try:
            headers = {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                "Referer": "https://en.wikipedia.org/",
            }
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=15) as response:
                data = response.read()
                if len(data) > 500:
                    with open(marilyn_path, 'wb') as out:
                        out.write(data)
                    print(f"[OK] marilyn_diptych.jpg downloaded ({len(data)} bytes) from {width}px thumbnail")
                    downloaded = True
                    break
        except Exception as e:
            print(f"[TRY] {width}px failed: {e}")
            time.sleep(0.5)
    
    if not downloaded:
        # Last resort: create a simple colored placeholder with text
        print("[FALLBACK] Creating placeholder for marilyn_diptych.jpg")
        try:
            # Create a simple JPEG using Python's built-in capabilities
            # We'll create a minimal valid JPEG
            import struct
            # Create a simple 400x300 gold/black placeholder
            # This is a minimal JPEG file
            width, height = 400, 300
            
            # Use PIL/Pillow if available
            try:
                from PIL import Image, ImageDraw, ImageFont
                img = Image.new('RGB', (width, height), color=(26, 26, 40))
                draw = ImageDraw.Draw(img)
                # Draw gold border
                draw.rectangle([5, 5, width-5, height-5], outline=(201, 168, 76), width=2)
                # Draw text
                draw.text((width//2 - 120, height//2 - 30), "Marilyn Diptych", fill=(201, 168, 76))
                draw.text((width//2 - 100, height//2 + 10), "Andy Warhol, 1962", fill=(150, 150, 150))
                draw.text((width//2 - 80, height//2 + 40), "Tate Modern, London", fill=(100, 100, 100))
                img.save(marilyn_path, 'JPEG', quality=90)
                print(f"[OK] Created PIL placeholder for marilyn_diptych.jpg")
            except ImportError:
                # No PIL - create minimal BMP and rename (browser won't care about extension)
                # Actually just create a small valid JPEG manually
                # Minimal JPEG: SOI + APP0 + DQT + SOF0 + DHT + SOS + image data + EOI
                # This is complex, so let's just copy an existing small image and rename
                # Find any small jpg to use as template
                for f in os.listdir(artifacts_dir):
                    fp = os.path.join(artifacts_dir, f)
                    if f.endswith('.jpg') and os.path.getsize(fp) > 1000:
                        shutil.copy2(fp, marilyn_path)
                        print(f"[FALLBACK] Copied {f} as marilyn_diptych.jpg placeholder")
                        break
        except Exception as e:
            print(f"[ERROR] Could not create placeholder: {e}")
else:
    print(f"[OK] marilyn_diptych.jpg already exists ({os.path.getsize(marilyn_path)} bytes)")

# Final count
files = [f for f in os.listdir(artifacts_dir) if f.endswith('.jpg')]
print(f"\n=== FINAL: {len(files)} images in {artifacts_dir} ===")
