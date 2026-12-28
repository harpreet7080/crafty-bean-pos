import subprocess
import os
import fitz
import re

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
        @media print {{ @page {{ margin: 0mm; size: 80mm auto; }} html, body {{ margin: 0 !important; padding: 0 !important; }} }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{b64}') format('truetype');
            font-weight: normal;
        }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{b64}') format('truetype');
            font-weight: 600;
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
    <div class="kot-ticket" style="background:#ffffff; font-family:'ReceiptDejaVu', Arial, sans-serif; color:#000000; width:226.77pt; max-width:226.77pt; margin:0 auto; padding:12pt 0 10pt 0; box-sizing:border-box;">
        <div style="width:195pt; margin-left:12pt;">
            <!-- Centered Header with decreased vertical space -->
            <div style="text-align:center; line-height:1.15; margin-bottom:3pt;">
                <div style="font-size:11.5pt; font-weight:400; color:#000000; margin-bottom:0.5pt; letter-spacing:0.3px;">11/11/26 20:33</div>
                <div style="font-size:12.0pt; font-weight:500; color:#000000; margin-bottom:0.5pt; letter-spacing:0.3px;">KOT - 4</div>
                <div style="font-size:13.0pt; font-weight:700; color:#000000; margin-bottom:0.5pt;">Dine In</div>
                <div style="font-size:13.0pt; font-weight:700; color:#000000;">Table No: 1</div>
            </div>

            <!-- Dashed Divider -->
            <div style="border-top:1.2pt dashed #000000; margin:4pt 0 3pt 0;"></div>

            <!-- Items Table with decreased vertical space -->
            <table style="width:100%; border-collapse:collapse; table-layout:fixed; color:#000000;">
                <thead>
                    <tr>
                        <th style="text-align:left; vertical-align:bottom; width:115pt; font-size:11.0pt; font-weight:400; padding-bottom:2pt; color:#000000;">
                            Item
                        </th>
                        <th style="text-align:left; vertical-align:bottom; width:45pt; font-size:10.5pt; font-weight:400; line-height:1.1; padding-bottom:2pt; color:#000000;">
                            Special<br>Note
                        </th>
                        <th style="text-align:right; vertical-align:bottom; width:35pt; font-size:11.0pt; font-weight:400; padding-bottom:2pt; padding-right:8pt; color:#000000;">
                            Qty.
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="text-align:left; vertical-align:top; width:115pt; padding:1.2pt 0; font-size:11.5pt; font-weight:700; color:#000000; line-height:1.15; word-break:break-word;">
                            Mexican Sandwich
                        </td>
                        <td style="text-align:left; vertical-align:top; width:45pt; padding:1.2pt 0; font-size:11.0pt; font-weight:400; color:#000000;">
                            --
                        </td>
                        <td style="text-align:right; vertical-align:top; width:35pt; padding:1.2pt 0; padding-right:8pt; font-size:12.0pt; font-weight:600; color:#000000;">
                            2
                        </td>
                    </tr>
                    <tr>
                        <td style="text-align:left; vertical-align:top; width:115pt; padding:1.2pt 0; font-size:11.5pt; font-weight:700; color:#000000; line-height:1.15; word-break:break-word;">
                            Paneer Tikka Sandwich
                        </td>
                        <td style="text-align:left; vertical-align:top; width:45pt; padding:1.2pt 0; font-size:11.0pt; font-weight:400; color:#000000;">
                            --
                        </td>
                        <td style="text-align:right; vertical-align:top; width:35pt; padding:1.2pt 0; padding-right:8pt; font-size:12.0pt; font-weight:600; color:#000000;">
                            2
                        </td>
                    </tr>
                </tbody>
            </table>

            <!-- Dashed Divider -->
            <div style="border-top:1.2pt dashed #000000; margin:5pt 0;"></div>
            <div style="height:15pt; width:100%; display:block;"></div>
        </div>
    </div>
</body>
</html>
"""

temp_html = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\test_compact_kot.html'
with open(temp_html, 'w', encoding='utf-8') as f:
    f.write(html)

chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
pdf_out = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\test_compact_kot.pdf'
subprocess.run([chrome, '--headless=new', f'--print-to-pdf={pdf_out}', '--no-pdf-header-footer', temp_html], check=True)

doc = fitz.open(pdf_out)
pix = doc[0].get_pixmap(dpi=200)
out_png = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\kot_compact_preview.png'
pix.save(out_png)
print("Saved compact KOT preview to", out_png)
