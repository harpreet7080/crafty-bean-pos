import os
import subprocess
from PIL import Image

with open('tuned_bill.html', 'r', encoding='utf-8') as f:
    base = f.read()

tests = [
    ('case_A_ls030_stroke012', '0.30pt', '0.12px'),
    ('case_B_ls040_stroke012', '0.40pt', '0.12px'),
    ('case_C_ls050_stroke015', '0.50pt', '0.15px'),
    ('case_D_ls035_nostroke', '0.35pt', '0px')
]

for name, ls, strk in tests:
    h = base.replace('-webkit-text-stroke: 0.28px #000000;', f'-webkit-text-stroke: {strk} #000000;')
    h = h.replace('.bill-wrap {', f'.bill-wrap {{\n    letter-spacing: {ls};')
    html_name = f'{name}.html'
    png_name = f'{name}.png'
    with open(html_name, 'w', encoding='utf-8') as f_out:
        f_out.write(h)
    cmd = [
        r'C:\Program Files\Google\Chrome\Application\chrome.exe',
        '--headless=new',
        '--disable-gpu',
        '--force-device-scale-factor=1',
        '--window-size=303,550',
        f'--screenshot={os.path.abspath(png_name)}',
        os.path.abspath(html_name)
    ]
    subprocess.run(cmd, check=True)

imgs = [Image.open(f'{name}.png').crop((0, 0, 303, 545)) for name, _, _ in tests]
combo = Image.new('RGB', (303 * 4 + 60, 545), (220, 220, 220))
for i, img in enumerate(imgs):
    combo.paste(img, (i * (303 + 20), 0))
combo.save(r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\letter_spacing_options.png')
print('Saved letter_spacing_options.png successfully!')
