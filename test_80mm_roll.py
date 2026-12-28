import fitz
import subprocess
import os

# Let's test with real bill content and 80mm roll size
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'r', encoding='utf-8') as f:
    text = f.read()

start_b64 = text.find("const RECEIPT_DEJAVU_B64 = '") + len("const RECEIPT_DEJAVU_B64 = '")
end_b64 = text.find("';", start_b64)
font_b64 = text[start_b64:end_b64]

html = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
@page {{
    margin: 0;
    size: 80mm 200mm;
}}
@font-face {{
    font-family: 'ReceiptDejaVu';
    src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
}}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
    margin: 0 !important;
    padding: 0 !important;
    background: #fff;
    font-family: 'ReceiptDejaVu', Arial, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
}}
.print-kot-page {{
    page-break-after: always !important;
    break-after: page !important;
    width: 80mm;
    box-sizing: border-box;
}}
.print-bill-page {{
    page-break-before: always !important;
    break-before: page !important;
    width: 80mm;
    box-sizing: border-box;
}}
</style>
</head>
<body>
<div class="print-kot-page">
    <div style="width:201.4pt; margin:0 auto; padding:15pt 0;">
        <h2 style="text-align:center;">KOT - 7</h2>
        <p style="text-align:center;">Dine In: Table 1</p>
        <p>Stuffed Garlic Breads x 1</p>
        <p>Exotic Garlic Breads x 1</p>
    </div>
</div>
<div class="print-bill-page">
    <div style="width:201.4pt; margin:0 auto; padding:15pt 0;">
        <h2 style="text-align:center;">Crafty Bean</h2>
        <p style="text-align:center;">SHAHKOT 03ILYPS9916L1ZU</p>
        <p>Bill No: 6620</p>
        <p>Grand Total: ₹ 272.00</p>
        <p style="text-align:center; font-weight:bold; margin-top:10pt;">Thanks</p>
    </div>
</div>
</body>
</html>"""

with open('test_80mm_roll.html', 'w', encoding='utf-8') as f:
    f.write(html)

pdf_out = os.path.abspath('test_80mm_roll.pdf')
cmd = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    '--headless=new',
    f'--print-to-pdf={pdf_out}',
    '--no-pdf-header-footer',
    'file:///' + os.path.abspath('test_80mm_roll.html').replace('\\', '/')
]
subprocess.run(cmd, check=True)

doc = fitz.open(pdf_out)
print(f'Total pages: {len(doc)}')
for i, page in enumerate(doc):
    print(f'Page {i+1}: {page.rect.width} x {page.rect.height} pt ({page.rect.width/72*25.4:.1f} x {page.rect.height/72*25.4:.1f} mm)')
    pix = page.get_pixmap(dpi=150)
    pix.save(f'test_80mm_roll_page_{i+1}.png')
print('Success!')
