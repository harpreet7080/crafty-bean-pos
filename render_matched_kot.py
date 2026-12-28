import fitz
from PIL import Image
import subprocess
import os
import re

chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
cur = os.path.abspath(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos')
art_dir = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d'
ref_kot_img_path = os.path.join(art_dir, '.user_uploaded', 'media_1794406953775_025fcd64.jpg')

with open(os.path.join(cur, 'app.js'), 'r', encoding='utf-8') as f:
    code = f.read()

m = re.search(r'const RECEIPT_DEJAVU_B64\s*=\s*[\x27\x22]([^\x27\x22]+)[\x27\x22]', code)
font_b64 = m.group(1)

kot_matched_html = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title></title>
    <style>
        @page {{ margin: 0 !important; size: 80mm auto; }}
        @media print {{ @page {{ margin: 0 !important; size: 80mm auto; }} }}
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
    <div class="kot-ticket" style="background:#ffffff; font-family:'ReceiptDejaVu', Arial, sans-serif; color:#000000; width:226.77pt; max-width:226.77pt; margin:0 auto; padding:16pt 0 12pt 0; box-sizing:border-box;">
        <div style="width:195pt; margin-left:12pt;">
            <!-- Centered Header matching photo -->
            <div style="text-align:center; line-height:1.25; margin-bottom:6pt;">
                <div style="font-size:11.5pt; font-weight:400; color:#000000; margin-bottom:2pt; letter-spacing:0.3px;">07/11/26 12:25</div>
                <div style="font-size:12.5pt; font-weight:600; color:#000000; margin-bottom:2pt; letter-spacing:0.3px;">KOT - 3</div>
                <div style="font-size:13.5pt; font-weight:700; color:#000000; margin-bottom:1.5pt;">Dine In</div>
                <div style="font-size:13.5pt; font-weight:700; color:#000000;">Table No: 1</div>
            </div>

            <!-- Dashed Divider matching photo -->
            <div style="border-top:1.2pt dashed #000000; margin:6pt 0 6pt 0;"></div>

            <!-- Items Table matching photo -->
            <table style="width:100%; border-collapse:collapse; table-layout:fixed; color:#000000;">
                <thead>
                    <tr>
                        <th style="text-align:left; vertical-align:bottom; width:102pt; font-size:11.0pt; font-weight:400; padding-bottom:5pt; color:#000000;">
                            Item
                        </th>
                        <th style="text-align:left; vertical-align:bottom; width:53pt; font-size:10.5pt; font-weight:400; line-height:1.15; padding-bottom:5pt; color:#000000;">
                            Special<br>Note
                        </th>
                        <th style="text-align:center; vertical-align:bottom; width:40pt; font-size:11.0pt; font-weight:400; padding-bottom:5pt; color:#000000;">
                            Qty.
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="text-align:left; vertical-align:top; width:102pt; padding:3.5pt 0; font-size:11.8pt; font-weight:700; color:#000000; line-height:1.25; word-break:break-word;">
                            Mexican Sandwich
                        </td>
                        <td style="text-align:left; vertical-align:top; width:53pt; padding:3.5pt 0; font-size:11.0pt; font-weight:400; color:#000000;">
                            --
                        </td>
                        <td style="text-align:center; vertical-align:top; width:40pt; padding:3.5pt 0; font-size:12.5pt; font-weight:600; color:#000000;">
                            2
                        </td>
                    </tr>
                    <tr>
                        <td style="text-align:left; vertical-align:top; width:102pt; padding:3.5pt 0; font-size:11.8pt; font-weight:700; color:#000000; line-height:1.25; word-break:break-word;">
                            Paneer Tikka Sandwich
                        </td>
                        <td style="text-align:left; vertical-align:top; width:53pt; padding:3.5pt 0; font-size:11.0pt; font-weight:400; color:#000000;">
                            --
                        </td>
                        <td style="text-align:center; vertical-align:top; width:40pt; padding:3.5pt 0; font-size:12.5pt; font-weight:600; color:#000000;">
                            2
                        </td>
                    </tr>
                </tbody>
            </table>

            <!-- Bottom cut spacer -->
            <div style="height:20pt; width:100%; display:block;"></div>
        </div>
    </div>
</body>
</html>"""

fn = os.path.join(cur, "kot_matched_test.html")
pdf = os.path.join(cur, "kot_matched_test.pdf")
with open(fn, 'w', encoding='utf-8') as f:
    f.write(kot_matched_html)

subprocess.run([chrome, '--headless=new', '--disable-gpu', f'--print-to-pdf={pdf}', fn], check=True)
doc = fitz.open(pdf)
pix = doc[0].get_pixmap(dpi=150)
pix.save(os.path.join(art_dir, "kot_matched_preview.png"))

ref_img = Image.open(ref_kot_img_path)
test_img = Image.open(os.path.join(art_dir, "kot_matched_preview.png"))

# Side by side comparison
h = min(ref_img.height, 600)
w_ref = int(ref_img.width * (h / ref_img.height))
r_resized = ref_img.resize((w_ref, h))
t_crop = test_img.crop((0, 0, min(test_img.width, 350), h))

comp = Image.new('RGB', (w_ref + t_crop.width + 20, h), (240, 240, 240))
comp.paste(r_resized, (0, 0))
comp.paste(t_crop, (w_ref + 20, 0))

comp_path = os.path.join(art_dir, "kot_photo_vs_matched.png")
comp.save(comp_path)
print("Saved", comp_path)
