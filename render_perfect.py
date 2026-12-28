import fitz
from PIL import Image
import subprocess
import os
import re

chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
cur = os.path.abspath(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos')
art_dir = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d'
ref_pdf = os.path.join(art_dir, '.user_uploaded', 'media_1794396731409_2621ca01.pdf')

with open(os.path.join(cur, 'app.js'), 'r', encoding='utf-8') as f:
    code = f.read()

m = re.search(r'const RECEIPT_DEJAVU_B64\s*=\s*[\x27\x22]([^\x27\x22]+)[\x27\x22]', code)
font_b64 = m.group(1)

html_final = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        @page {{ margin: 0; size: 80mm 297mm; }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
            font-weight: normal;
        }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
            font-weight: 500;
        }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
            font-weight: 600;
        }}
        @font-face {{
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
            font-weight: 700;
        }}
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        html, body {{ margin: 0 !important; padding: 0 !important; background: #fff; color: #000; font-family: 'ReceiptDejaVu', Arial, sans-serif !important; }}
    </style>
</head>
<body>
    <div class="exact-bill-wrap" style="width:226.77pt; max-width:226.77pt; margin:0 auto; padding-top:24pt; padding-bottom:20pt; background:#ffffff; color:#000000; font-family:'ReceiptDejaVu', 'Liberation Sans', Arial, Helvetica, sans-serif; box-sizing:border-box;">

            <!-- 1. Restaurant Name: Weight reduced by 20% (Medium 500, clean stroke) -->
            <div style="text-align:center; font-size:14.4pt; line-height:1.2; font-weight:500; -webkit-text-stroke:0.04px #000000; margin-bottom:8.5pt; width:100%;">
                Crafty Bean
            </div>

            <!-- 2. GSTIN: Weight reduced by 20% (Medium 500, clean stroke) -->
            <div style="text-align:center; font-size:13.5pt; line-height:1.2; font-weight:500; -webkit-text-stroke:0.04px #000000; letter-spacing:0.5px; margin-bottom:9.0pt; width:100%;">
                SHAHKOT 03ILYPS9916L1ZU
            </div>

            <div style="width:206.77pt; margin-left:10.0pt; margin-right:10.0pt; -webkit-text-stroke:0.20px #000000;">
                <!-- Divider 1 -->
                <div style="border-top:0.40pt solid #000000; margin-bottom:8.0pt; width:100%;"></div>

                <!-- 3. Name label: Weight increased by +10% -->
                <div style="font-size:12.65pt; line-height:15.0pt; font-weight:500; padding:1.0pt 0 8.0pt 0;">
                    Name: 
                </div>

                <!-- Divider 2 -->
                <div style="border-top:0.40pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>

                <!-- 4. Order Details: Weight increased by +10% -->
                <div style="display:flex; justify-content:space-between; font-size:12.65pt; line-height:15.0pt; font-weight:500; margin-bottom:2.0pt;">
                    <div>Date: 24/09/24</div>
                    <div style="width:95pt; text-align:left;">Dine In: 1</div>
                </div>

                <div style="font-size:12.65pt; line-height:15.0pt; font-weight:500; margin-bottom:2.0pt;">
                    13:26
                </div>

                <div style="display:flex; justify-content:space-between; font-size:12.65pt; line-height:15.0pt; font-weight:500;">
                    <div>Cashier: biller</div>
                    <div style="width:95pt; text-align:left;">Bill No.: 6606</div>
                </div>

                <!-- Divider 3 -->
                <div style="border-top:0.40pt solid #000000; margin-top:8.0pt; margin-bottom:7.5pt; width:100%;"></div>

                <!-- 5. Table Header: Weight increased by +10% -->
                <div style="display:flex; font-size:12.0pt; line-height:12.0pt; font-weight:500; margin-bottom:8.0pt;">
                    <div style="width:96pt; font-size:12.65pt; text-align:left;">Item</div>
                    <div style="width:25pt; text-align:center;">Qty.</div>
                    <div style="width:38pt; text-align:right;">Price</div>
                    <div style="flex:1; text-align:right;">Amount</div>
                </div>

                <!-- Divider 4 -->
                <div style="border-top:0.40pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>

                <!-- 6. Items: Weight increased by +10% -->
                <div style="display:flex; align-items:flex-start; margin-bottom:6.5pt; font-size:12.65pt; line-height:15.0pt; font-weight:500;">
                    <div style="width:96pt; word-break:break-word; text-align:left;">HOT PAPER PESSION</div>
                    <div style="width:25pt; text-align:center;">1</div>
                    <div style="width:38pt; text-align:right;">1.00</div>
                    <div style="flex:1; text-align:right;">1.00</div>
                </div>

                <!-- Divider 5 (Thick) -->
                <div style="border-top:0.55pt solid #000000; margin-bottom:7.0pt; width:100%;"></div>

                <!-- 7. Sub / Total Row: Weight increased by +10% -->
                <div style="display:flex; align-items:center; font-size:12.65pt; line-height:15.0pt; font-weight:500; margin-bottom:4.0pt;">
                    <div style="flex:1;"></div>
                    <div style="width:78pt;">Total Qty: 1</div>
                    <div style="width:34pt; text-align:right; line-height:1.1; margin-top:-3pt;">
                        <div style="font-size:11.0pt;">Sub</div>
                        <div style="font-size:11.0pt;">Total</div>
                    </div>
                    <div style="width:52pt; text-align:right;">1.00</div>
                </div>

                <!-- CGST -->
                <div style="display:flex; align-items:center; font-size:12.65pt; line-height:15.0pt; font-weight:500; margin-bottom:3.5pt;">
                    <div style="flex:1;"></div>
                    <div style="width:68pt;">CGST@2.5</div>
                    <div style="width:34pt; text-align:right;">2.5%</div>
                    <div style="width:52pt; text-align:right;">0.03</div>
                </div>

                <!-- SGST -->
                <div style="display:flex; align-items:center; font-size:12.65pt; line-height:15.0pt; font-weight:500; margin-bottom:8.0pt;">
                    <div style="flex:1;"></div>
                    <div style="width:68pt;">SGST@2.5</div>
                    <div style="width:34pt; text-align:right;">2.5%</div>
                    <div style="width:52pt; text-align:right;">0.03</div>
                </div>

                <!-- Divider 6 (Thick) -->
                <div style="border-top:0.55pt solid #000000; margin-bottom:8.0pt; width:100%;"></div>

                <!-- Round Off -->
                <div style="display:flex; justify-content:space-between; font-size:11.0pt; line-height:11.0pt; font-weight:500; margin-bottom:4.0pt;">
                    <div style="flex:1;"></div>
                    <div style="width:70pt; text-align:right; padding-right:12pt;">Round off</div>
                    <div style="width:42pt; text-align:right;">-0.06</div>
                </div>

                <!-- 8. Grand Total: Medium-bold 600, stroke 0.08px -->
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:14.4pt; line-height:14.4pt; font-weight:600; -webkit-text-stroke:0.08px #000000; margin-bottom:8.0pt;">
                    <div style="flex:1;"></div>
                    <div style="width:90pt;">Grand Total</div>
                    <div style="flex:1; text-align:right;">&#8377; 1.00</div>
                </div>

                <!-- Divider 7 (Thick) -->
                <div style="border-top:0.55pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>
            </div>

            <!-- 9. Thanks: Medium-bold 600, stroke 0.08px -->
            <div style="text-align:center; font-size:14.4pt; line-height:14.4pt; font-weight:600; -webkit-text-stroke:0.08px #000000; width:100%;">
                Thanks
            </div>
    </div>
</body>
</html>"""

fn = os.path.join(cur, "perfect_tuned.html")
pdf = os.path.join(cur, "perfect_tuned.pdf")
with open(fn, 'w', encoding='utf-8') as f:
    f.write(html_final)
subprocess.run([chrome, '--headless=new', '--disable-gpu', f'--print-to-pdf={pdf}', fn], check=True)
doc = fitz.open(pdf)
pix = doc[0].get_pixmap(dpi=150)
tuned_img = Image.frombytes('RGB', [pix.width, pix.height], pix.samples)

doc_ref = fitz.open(ref_pdf)
pix_ref = doc_ref[0].get_pixmap(dpi=150)
ref_img = Image.frombytes('RGB', [pix_ref.width, pix_ref.height], pix_ref.samples)

h = 860
w = min(ref_img.width, tuned_img.width)

c_ref = ref_img.crop((0, 0, w, h))
c_tun = tuned_img.crop((0, 0, w, h))

comp = Image.new('RGB', (w * 2 + 20, h), (240, 240, 240))
comp.paste(c_ref, (0, 0))
comp.paste(c_tun, (w + 20, 0))

out_path = os.path.join(art_dir, 'perfect_tuned_vs_ref.png')
comp.save(out_path)
print('Saved', out_path)
