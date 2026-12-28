import fitz
import subprocess
import os
from PIL import Image

# Exact base64 font from app.js
with open('app.js', 'r', encoding='utf-8') as f:
    text = f.read()

start_b64 = text.find("const RECEIPT_DEJAVU_B64 = '") + len("const RECEIPT_DEJAVU_B64 = '")
end_b64 = text.find("';", start_b64)
font_b64 = text[start_b64:end_b64]

html_content = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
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
        margin: 0 auto;
        padding-top: 30pt;
        padding-bottom: 20pt;
        background: #ffffff;
        color: #000000;
        font-family: 'ReceiptDejaVu', Arial, sans-serif;
    }}
    .divider {{
        border-top: 0.35pt solid #000000;
        margin: 0;
        width: 100%;
    }}
    .divider-thick {{
        border-top: 0.42pt solid #000000;
        margin: 0;
        width: 100%;
    }}
</style>
</head>
<body>
<div class="print-ticket-container">
    <div class="exact-bill-wrap">
        <!-- Store Name: 11.1pt, centered, bold -->
        <div style="text-align:center; font-size:11.1pt; line-height:11.1pt; font-weight:bold; margin-bottom:3.8pt;">
            Crafty Bean
        </div>

        <!-- Store Subtitle: 10.4pt, centered, normal -->
        <div style="text-align:center; font-size:10.4pt; line-height:10.4pt; margin-bottom:7.5pt;">
            SHAHKOT 03ILYPS9916L1ZU
        </div>

        <!-- Divider 1 -->
        <div class="divider" style="margin-bottom:7.5pt;"></div>

        <!-- Customer Name -->
        <div style="font-size:9.7pt; line-height:9.7pt; margin-bottom:7.8pt;">
            Name:
        </div>

        <!-- Divider 2 -->
        <div class="divider" style="border-top-width:0.28pt; margin-bottom:9.0pt;"></div>

        <!-- Meta Row 1: Date & Dine In -->
        <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:2.0pt;">
            <div style="width:99.4pt;">Date: 24/09/26</div>
            <div>Dine In: 1</div>
        </div>

        <!-- Meta Row 2: Time -->
        <div style="font-size:9.7pt; line-height:9.7pt; margin-bottom:2.0pt;">
            13:26
        </div>

        <!-- Meta Row 3: Cashier & Bill No -->
        <div style="display:flex; font-size:9.7pt; line-height:9.7pt;">
            <div style="width:99.4pt;">Cashier: biller</div>
            <div>Bill No.: 6606</div>
        </div>

        <!-- Divider 3 -->
        <div class="divider" style="margin-top:7.5pt; margin-bottom:8.0pt;"></div>

        <!-- Table Header -->
        <div style="display:flex; font-size:9.3pt; line-height:9.3pt; margin-bottom:8.0pt;">
            <div style="width:99pt; font-size:9.7pt;">Item</div>
            <div style="width:20pt; text-align:center;">Qty.</div>
            <div style="width:40pt; text-align:right;">Price</div>
            <div style="flex:1; text-align:right;">Amount</div>
        </div>

        <!-- Divider 4 -->
        <div class="divider" style="margin-bottom:9.0pt;"></div>

        <!-- Items -->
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

        <!-- Divider 5 -->
        <div class="divider-thick" style="margin-top:6.0pt; margin-bottom:9.0pt;"></div>

        <!-- Totals Block -->
        <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:5.5pt;">
            <div style="width:63.5pt;"></div>
            <div style="width:68pt;">Total Qty: 7</div>
            <div style="width:25pt; text-align:right; margin-top:-5.5pt; line-height:10.5pt;">
                <div>Sub</div>
                <div>Total</div>
            </div>
            <div style="flex:1; text-align:right;">737.00</div>
        </div>

        <!-- CGST -->
        <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:3.2pt;">
            <div style="width:69.5pt;"></div>
            <div style="width:60pt;">CGST@2.5</div>
            <div style="width:25pt; text-align:right;">2.5%</div>
            <div style="flex:1; text-align:right;">18.43</div>
        </div>

        <!-- SGST -->
        <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:6.5pt;">
            <div style="width:69.5pt;"></div>
            <div style="width:60pt;">SGST@2.5</div>
            <div style="width:25pt; text-align:right;">2.5%</div>
            <div style="flex:1; text-align:right;">18.43</div>
        </div>

        <!-- Divider 6 -->
        <div class="divider-thick" style="margin-bottom:7.0pt;"></div>

        <!-- Round Off -->
        <div style="display:flex; font-size:8.4pt; line-height:8.4pt; margin-bottom:4.8pt;">
            <div style="width:98.3pt;"></div>
            <div style="width:55pt;">Round off</div>
            <div style="flex:1; text-align:right;">+0.14</div>
        </div>

        <!-- Grand Total: 11.1pt, bold -->
        <div style="display:flex; font-size:11.1pt; line-height:11.1pt; font-weight:bold; margin-bottom:6.5pt;">
            <div style="width:63.5pt;"></div>
            <div style="width:75pt;">Grand Total</div>
            <div style="flex:1; text-align:right;">&#8377;&nbsp;774.00</div>
        </div>

        <!-- Divider 7 -->
        <div class="divider-thick" style="margin-bottom:8.5pt;"></div>

        <!-- Thanks: 11.1pt, centered, bold -->
        <div style="text-align:center; font-size:11.1pt; line-height:11.1pt; font-weight:bold;">
            Thanks
        </div>
    </div>
</div>
</body>
</html>"""

with open('perfect_bill_preview.html', 'w', encoding='utf-8') as f:
    f.write(html_content)

# Render to PDF and image
pdf_out = os.path.abspath('perfect_bill.pdf')
html_path = 'file:///' + os.path.abspath('perfect_bill_preview.html').replace('\\\\', '/')
cmd = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    '--headless=new',
    f'--print-to-pdf={pdf_out}',
    '--no-pdf-header-footer',
    html_path
]
subprocess.run(cmd, check=True)

doc_p = fitz.open(pdf_out)
pix_p = doc_p[0].get_pixmap(dpi=150)
pix_p.save('perfect_bill_150.png')

# Side by side
ref = Image.open('ref_pdf_150.png')
rend = Image.open('perfect_bill_150.png')

h = max(ref.height, rend.height)
w = ref.width + rend.width + 30
sbs = Image.new('RGB', (w, h), (240, 240, 240))
sbs.paste(ref, (0, 0))
sbs.paste(rend, (ref.width + 30, 0))
sbs.save('side_by_side_verified.png')

# Also copy to artifacts dir
art_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\side_by_side_verified.png'
sbs.save(art_path)
print('Successfully saved comparison to artifact and working dir!')
