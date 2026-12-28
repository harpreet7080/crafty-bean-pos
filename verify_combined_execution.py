import subprocess
import os
import fitz

# Read app.js
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Extract DejaVu font
start_b64 = text.find("const RECEIPT_DEJAVU_B64 = '") + len("const RECEIPT_DEJAVU_B64 = '")
end_b64 = text.find("';", start_b64)
font_b64 = text[start_b64:end_b64]

# Extract wrapPrintHtml body
start_wrap = text.find("function wrapPrintHtml(bodyContent) {")
end_wrap = text.find("async function processPrintQueue() {")
wrap_code = text[start_wrap:end_wrap]

# Let's extract the actual HTML returned by wrapPrintHtml by simulating it
css_part = wrap_code[wrap_code.find("<style>"):wrap_code.find("</style>") + len("</style>")]

# Build full test HTML
kot_content = """
<div class="kot-ticket" style="background:#ffffff; font-family:'ReceiptDejaVu', Arial, sans-serif; color:#000000; width:201.4pt; max-width:201.4pt; margin:0 auto; padding:0 0 14px 0; border:none; box-shadow:none;">
    <div style="height:20px; width:100%; display:block;"></div>
    <div style="text-align:center; line-height:1.45; margin-bottom:8px;">
        <div style="font-size:14px; margin-bottom:3px;">11/11/26 16:24</div>
        <div style="font-size:16.5px; font-weight:700; margin-bottom:3px;">KOT - 7</div>
        <div style="font-size:18px; font-weight:700; margin-bottom:2px;">Dine In</div>
        <div style="font-size:18px; font-weight:700;">Table No: 1</div>
    </div>
    <table style="width:100%; border-collapse:collapse; color:#000000; font-size:14px;">
        <thead>
            <tr>
                <th style="text-align:left; width:54%; padding-bottom:6px;">Item</th>
                <th style="text-align:left; width:30%; padding-bottom:6px;">Special Note</th>
                <th style="text-align:right; width:16%; padding-bottom:6px;">Qty.</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td style="text-align:left; font-weight:700; padding:4px 0;">Stuffed Garlic Breads</td>
                <td style="text-align:left; padding:4px 0;">--</td>
                <td style="text-align:right; font-weight:700; padding:4px 0;">1</td>
            </tr>
            <tr>
                <td style="text-align:left; font-weight:700; padding:4px 0;">Exotic Garlic Breads</td>
                <td style="text-align:left; padding:4px 0;">--</td>
                <td style="text-align:right; font-weight:700; padding:4px 0;">1</td>
            </tr>
        </tbody>
    </table>
    <div style="height:36px; width:100%; display:block;"></div>
</div>
"""

bill_content = """
<div class="exact-bill-wrap" style="width:201.4pt; max-width:201.4pt; margin:0 auto; padding-top:20pt; padding-bottom:15pt; background:#ffffff; color:#000000; font-family:'ReceiptDejaVu', Arial, sans-serif; box-sizing:border-box; text-rendering:geometricPrecision;">
    <div style="text-align:center; font-size:11.1pt; line-height:11.1pt; font-weight:bold; margin-bottom:3.8pt;">Crafty Bean</div>
    <div style="text-align:center; font-size:10.4pt; line-height:10.4pt; margin-bottom:7.5pt;">SHAHKOT 03ILYPS9916L1ZU</div>
    <div style="border-top:0.35pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>
    <div style="font-size:9.7pt; line-height:9.7pt; margin-bottom:7.8pt;">Name:</div>
    <div style="border-top:0.28pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>
    <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:2.0pt;">
        <div style="width:99.4pt;">Date: 11/11/26</div>
        <div>Dine In: 1</div>
    </div>
    <div style="font-size:9.7pt; line-height:9.7pt; margin-bottom:2.0pt;">16:24</div>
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
    <div style="text-align:center; font-size:11.1pt; line-height:11.1pt; font-weight:bold;">Thanks</div>
    <div style="height:25pt; width:100%; display:block;"></div>
</div>
"""

combined_body = f"""
    <div class="print-ticket-container">
        <div class="print-kot-page">
            {kot_content}
        </div>
        <div class="print-bill-page">
            {bill_content}
        </div>
    </div>
"""

full_html = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Receipt Print</title>
    {css_part}
</head>
<body>
    {combined_body}
</body>
</html>"""

test_file = os.path.abspath('verify_combined_output.html')
with open(test_file, 'w', encoding='utf-8') as f:
    f.write(full_html)

pdf_out = os.path.abspath('verify_combined_output.pdf')
cmd = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    '--headless=new',
    f'--print-to-pdf={pdf_out}',
    '--no-pdf-header-footer',
    'file:///' + test_file.replace('\\', '/')
]
subprocess.run(cmd, check=True)

doc = fitz.open(pdf_out)
print(f'Verification Results: Total Pages = {len(doc)}')
for i, page in enumerate(doc):
    text_content = page.get_text().strip()
    first_line = text_content.split('\n')[0] if text_content else ''
    last_line = text_content.split('\n')[-1] if text_content else ''
    print(f'  Page {i+1}: Starts with "{first_line}" | Ends with "{last_line}" | Box: {page.rect.width}x{page.rect.height}')

