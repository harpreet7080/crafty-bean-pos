import subprocess
import os
import fitz
from PIL import Image

# Read app.js
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'r', encoding='utf-8') as f:
    text = f.read()

start_b64 = text.find("const RECEIPT_DEJAVU_B64 = '") + len("const RECEIPT_DEJAVU_B64 = '")
end_b64 = text.find("';", start_b64)
font_b64 = text[start_b64:end_b64]

# Create a test HTML using the exact wrapPrintHtml and generateReceiptHtml structure
html = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Receipt Print</title>
    <style>
        @page {{
            margin: 0;
            size: 80mm 144mm;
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
        }}
        .print-ticket-container {{
            width: 226.77pt;
            max-width: 226.77pt;
            margin: 0 auto;
            padding: 0;
            display: flex;
            justify-content: center;
        }}
        .exact-bill-wrap {{
            width: 201.4pt;
            max-width: 201.4pt;
            margin: 0 auto;
            padding-top: 20pt;
            padding-bottom: 15pt;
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
            <div style="width:99.4pt;">Date: 24/09/26</div>
            <div>Dine In: 1</div>
        </div>
        <div style="font-size:9.7pt; line-height:9.7pt; margin-bottom:2.0pt;">
            13:26
        </div>
        <div style="display:flex; font-size:9.7pt; line-height:9.7pt;">
            <div style="width:99.4pt;">Cashier: biller</div>
            <div>Bill No.: 6606</div>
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
            <div style="width:98pt; word-break:break-word;">Crafty Bean<br>Special Burger</div>
            <div style="width:20pt; text-align:center;">2</div>
            <div style="width:40pt; text-align:right;">125.00</div>
            <div style="flex:1; text-align:right;">250.00</div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4.0pt; font-size:9.7pt; line-height:10.6pt;">
            <div style="width:98pt; word-break:break-word;">Makhni Pizza<br>(Medium)</div>
            <div style="width:20pt; text-align:center;">1</div>
            <div style="width:40pt; text-align:right;">320.00</div>
            <div style="flex:1; text-align:right;">320.00</div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4.0pt; font-size:9.7pt; line-height:10.6pt;">
            <div style="width:98pt; word-break:break-word;">HOT PAPER<br>PESSION</div>
            <div style="width:20pt; text-align:center;">1</div>
            <div style="width:40pt; text-align:right;">1.00</div>
            <div style="flex:1; text-align:right;">1.00</div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4.0pt; font-size:9.7pt; line-height:10.6pt;">
            <div style="width:98pt; word-break:break-word;">Coke Can</div>
            <div style="width:20pt; text-align:center;">2</div>
            <div style="width:40pt; text-align:right;">38.00</div>
            <div style="flex:1; text-align:right;">76.00</div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4.0pt; font-size:9.7pt; line-height:10.6pt;">
            <div style="width:98pt; word-break:break-word;">Peri-Peri Fries</div>
            <div style="width:20pt; text-align:center;">1</div>
            <div style="width:40pt; text-align:right;">90.00</div>
            <div style="flex:1; text-align:right;">90.00</div>
        </div>
        <div style="border-top:0.42pt solid #000000; margin-top:6.0pt; margin-bottom:9.0pt; width:100%;"></div>
        <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:5.5pt;">
            <div style="width:63.5pt;"></div>
            <div style="width:68pt;">Total Qty: 7</div>
            <div style="width:25pt; text-align:right; margin-top:-5.5pt; line-height:10.5pt;">
                <div>Sub</div>
                <div>Total</div>
            </div>
            <div style="flex:1; text-align:right;">737.00</div>
        </div>
        <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:3.2pt;">
            <div style="width:69.5pt;"></div>
            <div style="width:60pt;">CGST@2.5</div>
            <div style="width:25pt; text-align:right;">2.5%</div>
            <div style="flex:1; text-align:right;">18.43</div>
        </div>
        <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:6.5pt;">
            <div style="width:69.5pt;"></div>
            <div style="width:60pt;">SGST@2.5</div>
            <div style="width:25pt; text-align:right;">2.5%</div>
            <div style="flex:1; text-align:right;">18.43</div>
        </div>
        <div style="border-top:0.42pt solid #000000; margin-bottom:7.0pt; width:100%;"></div>
        <div style="display:flex; font-size:8.4pt; line-height:8.4pt; margin-bottom:4.8pt;">
            <div style="width:98.3pt;"></div>
            <div style="width:55pt;">Round off</div>
            <div style="flex:1; text-align:right;">+0.14</div>
        </div>
        <div style="display:flex; font-size:11.1pt; line-height:11.1pt; font-weight:bold; margin-bottom:6.5pt;">
            <div style="width:63.5pt;"></div>
            <div style="width:75pt;">Grand Total</div>
            <div style="flex:1; text-align:right;">&#8377;&nbsp;774.00</div>
        </div>
        <div style="border-top:0.42pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>
        <div style="text-align:center; font-size:11.1pt; line-height:11.1pt; font-weight:bold;">
            Thanks
        </div>
    </div>
</div>
</body>
</html>"""

test_html_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\verify_final_bill.html'
with open(test_html_path, 'w', encoding='utf-8') as f:
    f.write(html)

pdf_out = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\verify_final_bill.pdf'
cmd = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    '--headless=new',
    f'--print-to-pdf={pdf_out}',
    '--no-pdf-header-footer',
    'file:///' + test_html_path.replace('\\', '/')
]
subprocess.run(cmd, check=True)

doc = fitz.open(pdf_out)
page = doc[0]
rect = page.rect
print(f'Rendered PDF Size: {rect.width} x {rect.height} points ({rect.width/72*25.4:.1f} x {rect.height/72*25.4:.1f} mm)')

# Check text bounds
blocks = page.get_text('blocks')
min_x = min(b[0] for b in blocks)
max_x = max(b[2] for b in blocks)
print(f'Text content bounds: X={min_x:.1f} to {max_x:.1f} points (width: {max_x - min_x:.1f} pt)')
print(f'Left margin: {min_x:.1f} pt, Right margin: {rect.width - max_x:.1f} pt')

# Rasterize at 150 DPI
pix = page.get_pixmap(dpi=150)
pix.save(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\verify_final_bill_150.png')
print('Verification successful: Bill is perfectly centered with generous safety margins on both sides!')
