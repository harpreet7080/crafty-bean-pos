import fitz, subprocess, os, re

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'r', encoding='utf-8') as f:
    content = f.read()

m = re.search(r'const RECEIPT_DEJAVU_B64 = "([^"]+)"', content)
b64 = m.group(1) if m else ''

html = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title> </title>
    <style>
        @page {{ margin: 0; size: auto; }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{b64}') format('truetype');
            font-weight: normal;
        }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{b64}') format('truetype');
            font-weight: bold;
        }}
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        body {{ background: #ffffff; color: #000000; font-family: 'ReceiptDejaVu', Arial, sans-serif; }}
    </style>
</head>
<body>
    <div style="width:226.77pt; max-width:226.77pt; margin:0 auto; padding-top:20pt; padding-bottom:20pt;">
        <div style="text-align:center; font-size:13.7pt; font-weight:700; -webkit-text-stroke:0.25px #000000;">Crafty Bean</div>
        <div style="text-align:center; font-size:11.5pt; font-weight:700; -webkit-text-stroke:0.35px #000000; margin-bottom:8.5pt;">SHAHKOT 03ILYPS9916L1ZU</div>

        <div style="width:195pt; margin-left:12pt; -webkit-text-stroke:0.06px #000000;">
            <div style="border-top:0.80pt solid #000000; margin-bottom:7.5pt;"></div>
            <div style="font-size:12.0pt; line-height:14.2pt; font-weight:450; padding:1.0pt 0 7.5pt 0;">Name: biller</div>
            <div style="border-top:0.80pt solid #000000; margin-bottom:8.5pt;"></div>

            <!-- Date and bold Dine In -->
            <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:2.5pt;">
                <div>Date: 11/11/26</div>
                <div style="width:85pt; text-align:left; font-size:12.5pt; font-weight:700; -webkit-text-stroke:0.25px #000000;">Dine In: 1</div>
            </div>

            <!-- Bare time with no label -->
            <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:2.5pt;">
                <div>22:38</div>
                <div style="width:85pt; text-align:left;"></div>
            </div>

            <!-- Cashier and Bill No -->
            <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450;">
                <div>Cashier: biller</div>
                <div style="width:85pt; text-align:left;">Bill No.: 6642</div>
            </div>

            <div style="border-top:0.80pt solid #000000; margin-top:7.5pt; margin-bottom:7.0pt;"></div>
        </div>
    </div>
</body>
</html>"""

temp_html = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\test_bill_bare_time.html'
with open(temp_html, 'w', encoding='utf-8') as f:
    f.write(html)

chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
pdf_out = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\test_bill_bare_time.pdf'
subprocess.run([chrome, '--headless=new', f'--print-to-pdf={pdf_out}', '--no-pdf-header-footer', temp_html], check=True)

doc = fitz.open(pdf_out)
pix = doc[0].get_pixmap(dpi=200)
out_png = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\bill_bare_time_preview.png'
pix.save(out_png)
print('Saved bare time bill preview to', out_png)
