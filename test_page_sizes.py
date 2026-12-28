import fitz
import subprocess
import os

chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
cur = os.path.abspath('.')

test_cases = [
    ('size_80mm_297mm', '@page { size: 80mm 297mm; margin: 0; }'),
    ('size_80mm_auto', '@page { size: 80mm auto; margin: 0; }'),
    ('size_80mm_200mm', '@page { size: 80mm 200mm; margin: 0; }')
]

for name, page_rule in test_cases:
    html = f"""<!DOCTYPE html><html><head><style>
    {page_rule}
    html, body {{ margin: 0; padding: 0; width: 80mm; }}
    .box {{ width: 226.77pt; padding: 10px; font-family: sans-serif; }}
    </style></head><body><div class="box"><h1>Crafty Bean</h1><p>Test item 1</p></div></body></html>"""
    fn = os.path.join(cur, f"{name}.html")
    pdf = os.path.join(cur, f"{name}.pdf")
    with open(fn, 'w') as f:
        f.write(html)
    subprocess.run([chrome, '--headless=new', '--disable-gpu', f'--print-to-pdf={pdf}', fn], check=True)
    doc = fitz.open(pdf)
    p = doc[0]
    w = p.rect.width * 25.4 / 72.0
    h = p.rect.height * 25.4 / 72.0
    print(f'{name}: pages={len(doc)}, w={w:.1f}mm, h={h:.1f}mm')
