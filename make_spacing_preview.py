import os
import subprocess
from PIL import Image

# Read tuned_bill.html and create spaced version
with open('tuned_bill.html', 'r', encoding='utf-8') as f:
    h = f.read()

# Replace root styling to include letter-spacing: 0.35pt and text-stroke: 0.10px
h_spaced = h.replace(
    '-webkit-text-stroke: 0.28px #000000;',
    'letter-spacing: 0.35pt;\n    -webkit-text-stroke: 0.10px #000000;'
)

with open('preview_spaced.html', 'w', encoding='utf-8') as f:
    f.write(h_spaced)

cmd = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    '--headless=new',
    '--disable-gpu',
    '--force-device-scale-factor=1',
    '--window-size=303,550',
    f'--screenshot={os.path.abspath("preview_spaced.png")}',
    os.path.abspath('preview_spaced.html')
]
subprocess.run(cmd, check=True)

# Generate Before (tight) vs After (spaced) side by side
tight = Image.open('tuned_bill.png').crop((0, 0, 303, 545))
spaced = Image.open('preview_spaced.png').crop((0, 0, 303, 545))

combo = Image.new('RGB', (303 * 2 + 30, 545), (230, 230, 230))
combo.paste(tight, (0, 0))
combo.paste(spaced, (303 + 30, 0))
combo_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\before_after_letter_spacing.png'
combo.save(combo_path)
print('Saved before_after_letter_spacing.png!')
