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

html_test = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        @page {{ margin: 0; size: 80mm 297mm; }}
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
    <div class="exact-bill-wrap" style="width:226.77pt; max-width:226.77pt; margin:0 auto; padding-top:24pt; padding-bottom:20pt; background:#ffffff; color:#000000; font-family:'ReceiptDejaVu', 'Liberation Sans', Arial, Helvetica, sans-serif; box-sizing:border-box;">

            <!-- 1. Restaurant Name: 14.4pt, font-weight 600, stroke 0.15px -->
            <div style="text-align:center; font-size:14.4pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; margin-bottom:8.5pt; width:100%;">
                Crafty Bean
            </div>

            <!-- 2. GSTIN: Decreased size by 10% (13.5pt -> 12.15pt), same weight (600, stroke 0.15px) -->
            <div style="text-align:center; font-size:12.15pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; letter-spacing:0.5px; margin-bottom:9.0pt; width:100%;">
                SHAHKOT 03ILYPS9916L1ZU
            </div>

            <div style="width:206.77pt; margin-left:10.0pt; margin-right:10.0pt; -webkit-text-stroke:0.20px #000000;">
                <!-- Divider 1 -->
                <div style="border-top:0.40pt solid #000000; margin-bottom:8.0pt; width:100%;"></div>
                <div style="font-size:12.65pt; line-height:15.0pt; font-weight:500; padding:1.0pt 0 8.0pt 0;">Name: </div>
                <div style="border-top:0.40pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>
                <div style="display:flex; justify-content:space-between; font-size:12.65pt; line-height:15.0pt; font-weight:500;">
                    <div>Date: 24/09/24</div>
                    <div style="width:95pt; text-align:left;">Dine In: 1</div>
                </div>
            </div>
    </div>
</body>
</html>"""

fn = os.path.join(cur, 'gstin_size_test.html')
pdf = os.path.join(cur, 'gstin_size_test.pdf')
with open(fn, 'w', encoding='utf-8') as f:
    f.write(html_test)

subprocess.run([chrome, '--headless=new', '--disable-gpu', f'--print-to-pdf={pdf}', fn], check=True)
doc = fitz.open(pdf)
pix = doc[0].get_pixmap(dpi=150)
pix.save(os.path.join(cur, 'gstin_size_test.png'))

doc_ref = fitz.open(ref_pdf)
pix_ref = doc_ref[0].get_pixmap(dpi=150)
ref_img = Image.frombytes('RGB', [pix_ref.width, pix_ref.height], pix_ref.samples)
test_img = Image.open(os.path.join(cur, 'gstin_size_test.png'))

h = 350
w = min(ref_img.width, test_img.width)

c_ref = ref_img.crop((0, 0, w, h))
c_test = test_img.crop((0, 0, w, h))

comp = Image.new('RGB', (w * 2 + 20, h), (240, 240, 240))
comp.paste(c_ref, (0, 0))
comp.paste(c_test, (w + 20, 0))

out_path = os.path.join(art_dir, 'gstin_size_comparison.png')
comp.save(out_path)
print('Saved', out_path)
