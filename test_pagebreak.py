import fitz
import subprocess
import os

html_test = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
@page {
    margin: 0;
    size: 80mm auto;
}
html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #fff;
    width: 100%;
}
.page {
    width: 226.77pt;
    max-width: 226.77pt;
    margin: 0 auto;
    display: block;
    box-sizing: border-box;
}
.kot-page {
    page-break-after: always !important;
    break-after: page !important;
}
.bill-page {
    page-break-before: always !important;
    break-before: page !important;
}
</style>
</head>
<body>
<div class="page kot-page">
    <h2>KOT - 7</h2>
    <p>Dine In: Table 1</p>
    <p>Item: Stuffed Garlic Breads x 1</p>
</div>
<div class="page bill-page">
    <h2>Crafty Bean</h2>
    <p>Bill No: 6620</p>
    <p>Grand Total: ₹ 272.00</p>
</div>
</body>
</html>"""

with open('test_pagebreak.html', 'w', encoding='utf-8') as f:
    f.write(html_test)

cmd = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    '--headless=new',
    '--print-to-pdf=test_pagebreak.pdf',
    '--no-pdf-header-footer',
    'file:///' + os.path.abspath('test_pagebreak.html').replace('\\', '/')
]
subprocess.run(cmd, check=True)
doc = fitz.open('test_pagebreak.pdf')
print(f'Total pages generated: {len(doc)}')
for i, p in enumerate(doc):
    print(f'Page {i+1}:\n{p.get_text().strip()}\n---')
