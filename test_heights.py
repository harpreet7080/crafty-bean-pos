import fitz
import subprocess
import os

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'r', encoding='utf-8') as f:
    text = f.read()

start_b64 = text.find("const RECEIPT_DEJAVU_B64 = '") + len("const RECEIPT_DEJAVU_B64 = '")
end_b64 = text.find("';", start_b64)
font_b64 = text[start_b64:end_b64]

for h_size in ['200mm', '210mm', '297mm']:
    html = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
@page {{
    margin: 0;
    size: 80mm {h_size};
}}
@font-face {{
    font-family: 'ReceiptDejaVu';
    src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
}}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff;
    font-family: 'ReceiptDejaVu', Arial, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
}}
.print-kot-page {{
    display: block;
    width: 226.77pt;
    margin: 0 auto;
    page-break-after: always !important;
    break-after: page !important;
}}
.print-bill-page {{
    display: block;
    width: 226.77pt;
    margin: 0 auto;
    page-break-before: always !important;
    break-before: page !important;
}}
</style>
</head>
<body>
<div class="print-kot-page">
    <div style="width:201.4pt; margin:0 auto; padding:15pt 0;">
        <div style="text-align:center; font-size:12pt; font-weight:bold;">KOT - 7</div>
        <div style="text-align:center; font-size:11pt;">Dine In: Table 1</div>
        <div style="border-top:0.35pt solid #000; margin:6pt 0;"></div>
        <div>Stuffed Garlic Breads x 1</div>
        <div>Exotic Garlic Breads x 1</div>
    </div>
</div>
<div class="print-bill-page">
    <div style="width:201.4pt; margin:0 auto; padding:15pt 0;">
        <div style="text-align:center; font-size:11.1pt; font-weight:bold;">Crafty Bean</div>
        <div style="text-align:center; font-size:10.4pt;">SHAHKOT 03ILYPS9916L1ZU</div>
        <div style="border-top:0.35pt solid #000; margin:6pt 0;"></div>
        <div>Date: 11/11/26 16:24</div>
        <div>Bill No.: 6620</div>
        <div style="border-top:0.35pt solid #000; margin:6pt 0;"></div>
        <div>Stuffed Garlic Breads: 139.00</div>
        <div>Exotic Garlic Breads: 120.00</div>
        <div style="border-top:0.42pt solid #000; margin:6pt 0;"></div>
        <div style="font-weight:bold;">Grand Total: ₹ 272.00</div>
        <div style="text-align:center; margin-top:10pt; font-weight:bold;">Thanks</div>
    </div>
</div>
</body>
</html>"""
    test_p = f'test_h_{h_size}.html'
    pdf_p = f'test_h_{h_size}.pdf'
    with open(test_p, 'w', encoding='utf-8') as f:
        f.write(html)
    cmd = [
        r'C:\Program Files\Google\Chrome\Application\chrome.exe',
        '--headless=new',
        f'--print-to-pdf={os.path.abspath(pdf_p)}',
        '--no-pdf-header-footer',
        'file:///' + os.path.abspath(test_p).replace('\\', '/')
    ]
    subprocess.run(cmd, check=True)
    doc = fitz.open(pdf_p)
    print(f'Height {h_size}: Total Pages = {len(doc)}, Page 1 size: {doc[0].rect.width:.1f} x {doc[0].rect.height:.1f} pt ({doc[0].rect.width/72*25.4:.1f} x {doc[0].rect.height/72*25.4:.1f} mm)')
