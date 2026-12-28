import fitz
from PIL import Image
import subprocess
import os
import re

chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
cur = os.path.abspath(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos')
art_dir = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d'

with open(os.path.join(cur, 'app.js'), 'r', encoding='utf-8') as f:
    code = f.read()

m = re.search(r'const RECEIPT_DEJAVU_B64\s*=\s*[\x27\x22]([^\x27\x22]+)[\x27\x22]', code)
font_b64 = m.group(1)

# Bill HTML with:
# 1. No time
# 2. Text size decreased by 5%
# 3. Safe right margin (printable width 195pt on 80mm roll so no right-side clipping)
# 4. Empty title in wrap
bill_html = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title></title>
    <style>
        @page {{ margin: 0 !important; size: 80mm 297mm; }}
        @media print {{ @page {{ margin: 0 !important; }} }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
            font-weight: 600;
        }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
            font-weight: 500;
        }}
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        html, body {{ margin: 0 !important; padding: 0 !important; background: #fff; color: #000; font-family: 'ReceiptDejaVu', Arial, sans-serif !important; }}
    </style>
</head>
<body>
    <div class="exact-bill-wrap" style="width:226.77pt; max-width:226.77pt; margin:0 auto; padding-top:20pt; padding-bottom:20pt; background:#ffffff; color:#000000; font-family:'ReceiptDejaVu', 'Liberation Sans', Arial, Helvetica, sans-serif; box-sizing:border-box;">

            <!-- 1. Restaurant Name: 13.7pt (-5%), font-weight 600, stroke 0.15px -->
            <div style="text-align:center; font-size:13.7pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; margin-bottom:8.0pt; width:100%;">
                Crafty Bean
            </div>

            <!-- 2. GSTIN: 11.5pt (-5%), font-weight 600, stroke 0.15px -->
            <div style="text-align:center; font-size:11.5pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; letter-spacing:0.5px; margin-bottom:8.5pt; width:100%;">
                SHAHKOT 03ILYPS9916L1ZU
            </div>

            <!-- Inner Width 195pt (with 12pt left margin, 19.77pt right safety margin) -->
            <div style="width:195pt; margin-left:12pt; -webkit-text-stroke:0.20px #000000;">
                <!-- Divider 1 -->
                <div style="border-top:0.40pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

                <!-- 3. Name label: 12.0pt (-5%) -->
                <div style="font-size:12.0pt; line-height:14.2pt; font-weight:500; padding:1.0pt 0 7.5pt 0;">
                    Name: 
                </div>

                <!-- Divider 2 -->
                <div style="border-top:0.40pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

                <!-- 4. Order Details: NO TIME, 12.0pt (-5%) -->
                <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:500; margin-bottom:2.5pt;">
                    <div>Date: 24/09/24</div>
                    <div style="width:85pt; text-align:left;">Dine In: 1</div>
                </div>

                <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:500;">
                    <div>Cashier: biller</div>
                    <div style="width:85pt; text-align:left;">Bill No.: 6639</div>
                </div>

                <!-- Divider 3 -->
                <div style="border-top:0.40pt solid #000000; margin-top:7.5pt; margin-bottom:7.0pt; width:100%;"></div>

                <!-- 5. Table Header: 11.4pt (-5%) -->
                <div style="display:flex; font-size:11.4pt; line-height:11.4pt; font-weight:500; margin-bottom:7.5pt;">
                    <div style="width:90pt; font-size:12.0pt; text-align:left;">Item</div>
                    <div style="width:24pt; text-align:center;">Qty.</div>
                    <div style="width:36pt; text-align:right;">Price</div>
                    <div style="width:45pt; text-align:right;">Amount</div>
                </div>

                <!-- Divider 4 -->
                <div style="border-top:0.40pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

                <!-- 6. Items: 12.0pt (-5%) -->
                <div style="display:flex; align-items:flex-start; margin-bottom:6.0pt; font-size:12.0pt; line-height:14.2pt; font-weight:500;">
                    <div style="width:90pt; word-break:break-word; text-align:left;">Delight Veggie Pizza<br><span style="font-size:10.8pt;">(Regular)</span></div>
                    <div style="width:24pt; text-align:center;">1</div>
                    <div style="width:36pt; text-align:right;">169.00</div>
                    <div style="width:45pt; text-align:right;">169.00</div>
                </div>
                <div style="display:flex; align-items:flex-start; margin-bottom:6.0pt; font-size:12.0pt; line-height:14.2pt; font-weight:500;">
                    <div style="width:90pt; word-break:break-word; text-align:left;">Cheesy Garlic Breads</div>
                    <div style="width:24pt; text-align:center;">1</div>
                    <div style="width:36pt; text-align:right;">99.00</div>
                    <div style="width:45pt; text-align:right;">99.00</div>
                </div>
                <div style="display:flex; align-items:flex-start; margin-bottom:6.0pt; font-size:12.0pt; line-height:14.2pt; font-weight:500;">
                    <div style="width:90pt; word-break:break-word; text-align:left;">Chicken Garlic Breads</div>
                    <div style="width:24pt; text-align:center;">1</div>
                    <div style="width:36pt; text-align:right;">149.00</div>
                    <div style="width:45pt; text-align:right;">149.00</div>
                </div>

                <!-- Divider 5 (Thick) -->
                <div style="border-top:0.55pt solid #000000; margin-bottom:6.5pt; width:100%;"></div>

                <!-- 7. Sub / Total Row: 12.0pt -->
                <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:500; margin-bottom:3.5pt;">
                    <div style="flex:1;"></div>
                    <div style="width:74pt;">Total Qty: 3</div>
                    <div style="width:32pt; text-align:right; line-height:1.1; margin-top:-2pt;">
                        <div style="font-size:10.5pt;">Sub</div>
                        <div style="font-size:10.5pt;">Total</div>
                    </div>
                    <div style="width:50pt; text-align:right;">417.00</div>
                </div>

                <!-- CGST -->
                <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:500; margin-bottom:3.0pt;">
                    <div style="flex:1;"></div>
                    <div style="width:65pt;">CGST@2.5</div>
                    <div style="width:32pt; text-align:right;">2.5%</div>
                    <div style="width:50pt; text-align:right;">10.43</div>
                </div>

                <!-- SGST -->
                <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:500; margin-bottom:7.5pt;">
                    <div style="flex:1;"></div>
                    <div style="width:65pt;">SGST@2.5</div>
                    <div style="width:32pt; text-align:right;">2.5%</div>
                    <div style="width:50pt; text-align:right;">10.43</div>
                </div>

                <!-- Divider 6 (Thick) -->
                <div style="border-top:0.55pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

                <!-- Round Off -->
                <div style="display:flex; justify-content:space-between; font-size:10.5pt; line-height:10.5pt; font-weight:500; margin-bottom:3.5pt;">
                    <div style="flex:1;"></div>
                    <div style="width:65pt; text-align:right; padding-right:10pt;">Round off</div>
                    <div style="width:40pt; text-align:right;">+0.14</div>
                </div>

                <!-- 8. Grand Total: 13.7pt (-5%), stroke 0.10px -->
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:13.7pt; line-height:13.7pt; font-weight:600; -webkit-text-stroke:0.10px #000000; margin-bottom:7.5pt;">
                    <div style="flex:1;"></div>
                    <div style="width:85pt;">Grand Total</div>
                    <div style="flex:1; text-align:right;">&#8377; 438.00</div>
                </div>

                <!-- Divider 7 (Thick) -->
                <div style="border-top:0.55pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>
            </div>

            <!-- 9. Thanks: 13.7pt (-5%), stroke 0.10px -->
            <div style="text-align:center; font-size:13.7pt; line-height:13.7pt; font-weight:600; -webkit-text-stroke:0.10px #000000; width:100%;">
                Thanks
            </div>
    </div>
</body>
</html>"""

# KOT HTML with:
# 1. No time (date only)
# 2. Qty column visible, properly aligned (Item 100pt, Note 55pt, Qty 35pt)
# 3. Text size decreased by 5%
kot_html = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title></title>
    <style>
        @page {{ margin: 0 !important; size: 80mm 297mm; }}
        @media print {{ @page {{ margin: 0 !important; }} }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
            font-weight: 700;
        }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
            font-weight: 500;
        }}
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        html, body {{ margin: 0 !important; padding: 0 !important; background: #fff; color: #000; font-family: 'ReceiptDejaVu', Arial, sans-serif !important; }}
    </style>
</head>
<body>
    <div class="kot-ticket" style="background:#ffffff; font-family:'ReceiptDejaVu', Arial, sans-serif; color:#000000; width:226.77pt; max-width:226.77pt; margin:0 auto; padding:18pt 0 14pt 0; -webkit-text-stroke:0.15px #000000;">
        <div style="width:195pt; margin-left:12pt;">
            <!-- Centered Header: NO TIME, date only -->
            <div style="text-align:center; line-height:1.4; margin-bottom:8px;">
                <div style="font-size:13.0pt; font-weight:500; color:#000000; margin-bottom:3px; letter-spacing:0.2px;">24/09/24</div>
                <div style="font-size:15.5pt; font-weight:700; color:#000000; margin-bottom:3px;">KOT - 1</div>
                <div style="font-size:17.0pt; font-weight:700; color:#000000; margin-bottom:2px;">Dine In</div>
                <div style="font-size:17.0pt; font-weight:700; color:#000000;">Table No: 1</div>
            </div>

            <!-- Dashed Divider -->
            <div style="border-top:1.5px dashed #000000; margin:8px 0;"></div>

            <!-- Items Table: 3 clear columns, Qty guaranteed inside printable width -->
            <table style="width:100%; border-collapse:collapse; table-layout:fixed; color:#000000; line-height:1.45;">
                <thead>
                    <tr>
                        <th style="text-align:left; vertical-align:bottom; width:100pt; font-size:13.0pt; font-weight:500; padding-bottom:6px; color:#000000;">
                            Item
                        </th>
                        <th style="text-align:left; vertical-align:bottom; width:55pt; font-size:12.0pt; font-weight:500; line-height:1.2; padding-bottom:6px; color:#000000;">
                            Special<br>Note
                        </th>
                        <th style="text-align:center; vertical-align:bottom; width:40pt; font-size:13.0pt; font-weight:500; padding-bottom:6px; color:#000000;">
                            Qty.
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="text-align:left; vertical-align:top; width:100pt; padding:4px 0; font-size:13.5pt; font-weight:700; color:#000000; word-break:break-word;">
                            Delight Veggie Pizza<br><span style="font-size:11.5pt; font-weight:500;">(Regular)</span>
                        </td>
                        <td style="text-align:left; vertical-align:top; width:55pt; padding:4px 0; font-size:12.5pt; font-weight:500; color:#000000;">
                            --
                        </td>
                        <td style="text-align:center; vertical-align:top; width:40pt; padding:4px 0; font-size:14.0pt; font-weight:700; color:#000000;">
                            1
                        </td>
                    </tr>
                    <tr>
                        <td style="text-align:left; vertical-align:top; width:100pt; padding:4px 0; font-size:13.5pt; font-weight:700; color:#000000; word-break:break-word;">
                            Cheesy Garlic Breads
                        </td>
                        <td style="text-align:left; vertical-align:top; width:55pt; padding:4px 0; font-size:12.5pt; font-weight:500; color:#000000;">
                            --
                        </td>
                        <td style="text-align:center; vertical-align:top; width:40pt; padding:4px 0; font-size:14.0pt; font-weight:700; color:#000000;">
                            1
                        </td>
                    </tr>
                    <tr>
                        <td style="text-align:left; vertical-align:top; width:100pt; padding:4px 0; font-size:13.5pt; font-weight:700; color:#000000; word-break:break-word;">
                            Chicken Garlic Breads
                        </td>
                        <td style="text-align:left; vertical-align:top; width:55pt; padding:4px 0; font-size:12.5pt; font-weight:500; color:#000000;">
                            --
                        </td>
                        <td style="text-align:center; vertical-align:top; width:40pt; padding:4px 0; font-size:14.0pt; font-weight:700; color:#000000;">
                            1
                        </td>
                    </tr>
                </tbody>
            </table>

            <!-- Dashed Divider -->
            <div style="border-top:1.5px dashed #000000; margin:10px 0;"></div>
        </div>
    </div>
</body>
</html>"""

for name, html_content in [('new_bill_preview', bill_html), ('new_kot_preview', kot_html)]:
    fn = os.path.join(cur, f"{name}.html")
    pdf = os.path.join(cur, f"{name}.pdf")
    with open(fn, 'w', encoding='utf-8') as f:
        f.write(html_content)
    subprocess.run([chrome, '--headless=new', '--disable-gpu', f'--print-to-pdf={pdf}', fn], check=True)
    doc = fitz.open(pdf)
    pix = doc[0].get_pixmap(dpi=150)
    pix.save(os.path.join(art_dir, f"{name}.png"))
    print(f"Rendered {name}")
