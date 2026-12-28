import subprocess
import os
import fitz
import re
from PIL import Image

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'r', encoding='utf-8') as f:
    content = f.read()

m = re.search(r'const RECEIPT_DEJAVU_B64 = "([^"]+)"', content)
b64 = m.group(1) if m else ''

html = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title></title>
    <style>
        @page {{
            margin: 0;
            size: auto;
        }}
        @media print {{
            @page {{
                margin: 0mm;
                size: 80mm auto;
            }}
            html, body {{
                margin: 0 !important;
                padding: 0 !important;
            }}
        }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{b64}') format('truetype');
            font-weight: normal;
            font-style: normal;
        }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{b64}') format('truetype');
            font-weight: 600;
            font-style: normal;
        }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{b64}') format('truetype');
            font-weight: bold;
            font-style: normal;
        }}
        * {{
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }}
        body {{
            background: #ffffff;
            color: #000000;
            font-family: 'ReceiptDejaVu', Arial, sans-serif;
            margin: 0;
            padding: 0;
        }}
    </style>
</head>
<body>
    <div class="exact-bill-wrap" style="width:226.77pt; max-width:226.77pt; margin:0 auto; padding-top:20pt; padding-bottom:20pt; background:#ffffff; color:#000000; font-family:'ReceiptDejaVu', Arial, sans-serif; box-sizing:border-box;">

        <!-- 1. Restaurant Name: 13.7pt, font-weight 700, stroke 0.25px -->
        <div style="text-align:center; font-size:13.7pt; line-height:1.2; font-weight:700; -webkit-text-stroke:0.25px #000000; margin-bottom:8.0pt; width:100%;">
            Crafty Bean
        </div>

        <!-- 2. GSTIN: 11.5pt, font-weight 700, stroke 0.35px to match Crafty Bean weight -->
        <div style="text-align:center; font-size:11.5pt; line-height:1.2; font-weight:700; -webkit-text-stroke:0.35px #000000; letter-spacing:0.5px; margin-bottom:8.5pt; width:100%;">
            SHAHKOT 03ILYPS9916L1ZU
        </div>

        <!-- Safe Printable Width: 195pt (with 12pt left margin, 19.77pt right safety margin preventing right edge cutting) -->
        <!-- Decreased weight of other text by 10%: stroke reduced to 0.06px, font-weight 450 -->
        <div style="width:195pt; margin-left:12pt; -webkit-text-stroke:0.06px #000000;">
            <!-- Divider 1 -->
            <div style="border-top:0.40pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

            <!-- 3. Name label -->
            <div style="font-size:12.0pt; line-height:14.2pt; font-weight:450; padding:1.0pt 0 7.5pt 0;">
                Name: biller
            </div>

            <!-- Divider 2 -->
            <div style="border-top:0.40pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

            <!-- 4. Order Details (Time removed per request) -->
            <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:2.5pt;">
                <div>Date: 11/11/26</div>
                <div style="width:85pt; text-align:left;">Dine In: 1</div>
            </div>

            <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450;">
                <div>Cashier: biller</div>
                <div style="width:85pt; text-align:left;">Bill No.: 6641</div>
            </div>

            <!-- Divider 3 -->
            <div style="border-top:0.40pt solid #000000; margin-top:7.5pt; margin-bottom:7.0pt; width:100%;"></div>

            <!-- 5. Table Header -->
            <div style="display:flex; font-size:11.4pt; line-height:11.4pt; font-weight:450; margin-bottom:7.5pt;">
                <div style="width:90pt; font-size:12.0pt; text-align:left;">Item</div>
                <div style="width:24pt; text-align:center;">Qty.</div>
                <div style="width:36pt; text-align:right;">Price</div>
                <div style="width:45pt; text-align:right;">Amount</div>
            </div>

            <!-- Divider 4 -->
            <div style="border-top:0.40pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

            <!-- 6. Items Block -->
            <div style="display:flex; align-items:flex-start; margin-bottom:6.0pt; font-size:12.0pt; line-height:14.2pt; font-weight:450;">
                <div style="width:90pt; word-break:break-word; text-align:left;">Chicken Garlic Breads</div>
                <div style="width:24pt; text-align:center;">1</div>
                <div style="width:36pt; text-align:right;">149.00</div>
                <div style="width:45pt; text-align:right;">149.00</div>
            </div>
            <div style="display:flex; align-items:flex-start; margin-bottom:6.0pt; font-size:12.0pt; line-height:14.2pt; font-weight:450;">
                <div style="width:90pt; word-break:break-word; text-align:left;">Cheesy Garlic Breads</div>
                <div style="width:24pt; text-align:center;">1</div>
                <div style="width:36pt; text-align:right;">99.00</div>
                <div style="width:45pt; text-align:right;">99.00</div>
            </div>
            <div style="display:flex; align-items:flex-start; margin-bottom:6.0pt; font-size:12.0pt; line-height:14.2pt; font-weight:450;">
                <div style="width:90pt; word-break:break-word; text-align:left;">Exotic Garlic Breads</div>
                <div style="width:24pt; text-align:center;">1</div>
                <div style="width:36pt; text-align:right;">120.00</div>
                <div style="width:45pt; text-align:right;">120.00</div>
            </div>
            <div style="display:flex; align-items:flex-start; margin-bottom:6.0pt; font-size:12.0pt; line-height:14.2pt; font-weight:450;">
                <div style="width:90pt; word-break:break-word; text-align:left;">Stuffed Garlic Breads</div>
                <div style="width:24pt; text-align:center;">1</div>
                <div style="width:36pt; text-align:right;">139.00</div>
                <div style="width:45pt; text-align:right;">139.00</div>
            </div>

            <!-- Divider 5 (Thick) -->
            <div style="border-top:0.55pt solid #000000; margin-bottom:6.5pt; width:100%;"></div>

            <!-- 7. Sub / Total Row -->
            <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:3.5pt;">
                <div style="flex:1;"></div>
                <div style="width:74pt;">Total Qty: 4</div>
                <div style="width:32pt; text-align:right; line-height:1.1; margin-top:-2pt;">
                    <div style="font-size:10.5pt;">Sub</div>
                    <div style="font-size:10.5pt;">Total</div>
                </div>
                <div style="width:50pt; text-align:right;">507.00</div>
            </div>

            <!-- CGST -->
            <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:3.0pt;">
                <div style="flex:1;"></div>
                <div style="width:65pt;">CGST@2.5</div>
                <div style="width:32pt; text-align:right;">2.5%</div>
                <div style="width:50pt; text-align:right;">12.68</div>
            </div>

            <!-- SGST -->
            <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:7.5pt;">
                <div style="flex:1;"></div>
                <div style="width:65pt;">SGST@2.5</div>
                <div style="width:32pt; text-align:right;">2.5%</div>
                <div style="width:50pt; text-align:right;">12.68</div>
            </div>

            <!-- Divider 6 (Thick) -->
            <div style="border-top:0.55pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

            <!-- Round Off -->
            <div style="display:flex; justify-content:space-between; font-size:10.5pt; line-height:10.5pt; font-weight:450; margin-bottom:3.5pt;">
                <div style="flex:1;"></div>
                <div style="width:65pt; text-align:right; padding-right:10pt;">Round off</div>
                <div style="width:40pt; text-align:right;">-0.35</div>
            </div>

            <!-- 8. Grand Total -->
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:13.7pt; line-height:13.7pt; font-weight:600; -webkit-text-stroke:0.08px #000000; margin-bottom:7.5pt;">
                <div style="flex:1;"></div>
                <div style="width:85pt;">Grand Total</div>
                <div style="flex:1; text-align:right;">&#8377; 532.00</div>
            </div>

            <!-- Divider 7 (Thick) -->
            <div style="border-top:0.55pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>
        </div>

        <!-- 9. Thanks -->
        <div style="text-align:center; font-size:13.7pt; line-height:13.7pt; font-weight:600; -webkit-text-stroke:0.08px #000000; width:100%;">
            Thanks
        </div>
    </div>
</body>
</html>
"""

temp_html = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\test_bill_exact.html'
with open(temp_html, 'w', encoding='utf-8') as f:
    f.write(html)

chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
pdf_out = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\test_bill_exact.pdf'
subprocess.run([
    chrome, '--headless=new', f'--print-to-pdf={pdf_out}',
    '--no-pdf-header-footer',
    temp_html
], check=True)

doc = fitz.open(pdf_out)
page = doc[0]
pix = page.get_pixmap(dpi=200)
out_png = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\calibrated_bill_weights.png'
pix.save(out_png)
print('Saved calibrated bill image to', out_png)
