import fitz
import subprocess
import os
from PIL import Image

# Read app.js
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'r', encoding='utf-8') as f:
    text = f.read()

start_b64 = text.find("const RECEIPT_DEJAVU_B64 = '") + len("const RECEIPT_DEJAVU_B64 = '")
end_b64 = text.find("';", start_b64)
font_b64 = text[start_b64:end_b64]

html = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Receipt Print</title>
    <style>
        @page {{
            margin: 0;
            size: 80mm auto;
        }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
            font-weight: normal;
            font-style: normal;
        }}
        * {{
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }}
        html, body {{
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
            font-family: 'ReceiptDejaVu', Arial, sans-serif !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            text-rendering: geometricPrecision;
            width: 100% !important;
        }}
        .print-ticket-container {{
            width: 226.77pt;
            max-width: 226.77pt;
            margin: 0 auto;
            padding: 0;
            display: block;
        }}
        .print-kot-page {{
            display: block;
            width: 226.77pt;
            margin: 0 auto;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid;
            break-inside: avoid;
        }}
        .print-bill-page {{
            display: block;
            width: 226.77pt;
            margin: 0 auto;
            page-break-before: always !important;
            break-before: page !important;
            page-break-inside: avoid;
            break-inside: avoid;
        }}
        .kot-ticket {{
            width: 201.4pt;
            margin: 0 auto;
            background: #ffffff;
            color: #000000;
            font-family: 'ReceiptDejaVu', Arial, sans-serif;
            padding-top: 15pt;
            padding-bottom: 25pt;
        }}
        .exact-bill-wrap {{
            width: 201.4pt;
            max-width: 201.4pt;
            margin: 0 auto;
            padding-top: 20pt;
            padding-bottom: 25pt;
            background: #ffffff;
            color: #000000;
            font-family: 'ReceiptDejaVu', Arial, sans-serif;
            box-sizing: border-box;
            text-rendering: geometricPrecision;
        }}
    </style>
</head>
<body>
    <div class="print-ticket-container">
        <!-- Page 1: KOT -->
        <div class="print-kot-page">
            <div class="kot-ticket">
                <div style="text-align:center; margin-bottom:6pt;">
                    <div style="font-size:9.5pt;">11/11/26 16:24</div>
                    <div style="font-size:13.5pt; font-weight:bold; margin-top:2pt;">KOT - 7</div>
                    <div style="font-size:12.5pt; font-weight:bold; margin-top:2pt;">Dine In</div>
                    <div style="font-size:12.5pt; font-weight:bold;">Table No: 1</div>
                </div>
                <div style="border-top:0.35pt solid #000; margin-bottom:6pt;"></div>
                <div style="display:flex; font-size:9.5pt; margin-bottom:4pt;">
                    <div style="width:110pt;">Item</div>
                    <div style="width:55pt;">Special Note</div>
                    <div style="flex:1; text-align:right;">Qty.</div>
                </div>
                <div style="display:flex; font-size:9.5pt; font-weight:bold; margin-bottom:4pt;">
                    <div style="width:110pt;">Stuffed Garlic Breads</div>
                    <div style="width:55pt; font-weight:normal;">--</div>
                    <div style="flex:1; text-align:right;">1</div>
                </div>
                <div style="display:flex; font-size:9.5pt; font-weight:bold;">
                    <div style="width:110pt;">Exotic Garlic Breads</div>
                    <div style="width:55pt; font-weight:normal;">--</div>
                    <div style="flex:1; text-align:right;">1</div>
                </div>
            </div>
        </div>

        <!-- Page 2: Customer Bill -->
        <div class="print-bill-page">
            <div class="exact-bill-wrap">
                <div style="text-align:center; font-size:11.1pt; line-height:11.1pt; font-weight:bold; margin-bottom:3.8pt;">
                    Crafty Bean
                </div>
                <div style="text-align:center; font-size:10.4pt; line-height:10.4pt; margin-bottom:7.5pt;">
                    SHAHKOT 03ILYPS9916L1ZU
                </div>
                <div style="border-top:0.35pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>
                <div style="font-size:9.7pt; line-height:9.7pt; margin-bottom:7.8pt;">
                    Name:
                </div>
                <div style="border-top:0.28pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>
                <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:2.0pt;">
                    <div style="width:99.4pt;">Date: 11/11/26</div>
                    <div>Dine In: 1</div>
                </div>
                <div style="font-size:9.7pt; line-height:9.7pt; margin-bottom:2.0pt;">
                    16:24
                </div>
                <div style="display:flex; font-size:9.7pt; line-height:9.7pt;">
                    <div style="width:99.4pt;">Cashier: biller</div>
                    <div>Bill No.: 6620</div>
                </div>
                <div style="border-top:0.35pt solid #000000; margin-top:7.5pt; margin-bottom:8.0pt; width:100%;"></div>
                <div style="display:flex; font-size:9.3pt; line-height:9.3pt; margin-bottom:8.0pt;">
                    <div style="width:99pt; font-size:9.7pt;">Item</div>
                    <div style="width:20pt; text-align:center;">Qty.</div>
                    <div style="width:40pt; text-align:right;">Price</div>
                    <div style="flex:1; text-align:right;">Amount</div>
                </div>
                <div style="border-top:0.35pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4.0pt; font-size:9.7pt; line-height:10.6pt;">
                    <div style="width:98pt; word-break:break-word;">Stuffed Garlic<br>Breads</div>
                    <div style="width:20pt; text-align:center;">1</div>
                    <div style="width:40pt; text-align:right;">139.00</div>
                    <div style="flex:1; text-align:right;">139.00</div>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4.0pt; font-size:9.7pt; line-height:10.6pt;">
                    <div style="width:98pt; word-break:break-word;">Exotic Garlic<br>Breads</div>
                    <div style="width:20pt; text-align:center;">1</div>
                    <div style="width:40pt; text-align:right;">120.00</div>
                    <div style="flex:1; text-align:right;">120.00</div>
                </div>
                <div style="border-top:0.42pt solid #000000; margin-top:6.0pt; margin-bottom:9.0pt; width:100%;"></div>
                <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:5.5pt;">
                    <div style="width:63.5pt;"></div>
                    <div style="width:68pt;">Total Qty: 2</div>
                    <div style="width:25pt; text-align:right; margin-top:-5.5pt; line-height:10.5pt;">
                        <div>Sub</div>
                        <div>Total</div>
                    </div>
                    <div style="flex:1; text-align:right;">259.00</div>
                </div>
                <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:3.2pt;">
                    <div style="width:69.5pt;"></div>
                    <div style="width:60pt;">CGST@2.5</div>
                    <div style="width:25pt; text-align:right;">2.5%</div>
                    <div style="flex:1; text-align:right;">6.48</div>
                </div>
                <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:6.5pt;">
                    <div style="width:69.5pt;"></div>
                    <div style="width:60pt;">SGST@2.5</div>
                    <div style="width:25pt; text-align:right;">2.5%</div>
                    <div style="flex:1; text-align:right;">6.48</div>
                </div>
                <div style="border-top:0.42pt solid #000000; margin-bottom:7.0pt; width:100%;"></div>
                <div style="display:flex; font-size:8.4pt; line-height:8.4pt; margin-bottom:4.8pt;">
                    <div style="width:98.3pt;"></div>
                    <div style="width:55pt;">Round off</div>
                    <div style="flex:1; text-align:right;">+0.04</div>
                </div>
                <div style="display:flex; font-size:11.1pt; line-height:11.1pt; font-weight:bold; margin-bottom:6.5pt;">
                    <div style="width:63.5pt;"></div>
                    <div style="width:75pt;">Grand Total</div>
                    <div style="flex:1; text-align:right;">&#8377;&nbsp;272.00</div>
                </div>
                <div style="border-top:0.42pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>
                <div style="text-align:center; font-size:11.1pt; line-height:11.1pt; font-weight:bold;">
                    Thanks
                </div>
            </div>
        </div>
    </div>
</body>
</html>"""

test_html = os.path.abspath('verify_separate_pages.html')
with open(test_html, 'w', encoding='utf-8') as f:
    f.write(html)

pdf_out = os.path.abspath('verify_separate_pages.pdf')
cmd = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    '--headless=new',
    f'--print-to-pdf={pdf_out}',
    '--no-pdf-header-footer',
    'file:///' + test_html.replace('\\', '/')
]
subprocess.run(cmd, check=True)

doc = fitz.open(pdf_out)
print(f'Total pages in PDF: {len(doc)}')
for i, page in enumerate(doc):
    print(f'=== Page {i+1} ({page.rect.width} x {page.rect.height} pt) ===')
    print(page.get_text().strip())
    pix = page.get_pixmap(dpi=150)
    pix.save(f'page_{i+1}_preview.png')
