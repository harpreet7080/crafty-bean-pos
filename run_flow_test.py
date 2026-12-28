import base64
import subprocess
from PIL import Image

with open('dejavu_embedded.ttf', 'rb') as f:
    font_b64 = base64.b64encode(f.read()).decode('ascii')

html = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
@page {{
    size: 226.77pt 408.19pt;
    margin: 0;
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
    width: 226.77pt;
    background: #ffffff;
    font-family: 'ReceiptDejaVu', sans-serif;
    color: #000000;
    -webkit-font-smoothing: antialiased;
    -webkit-text-stroke: 0.28px #000000;
}}
.bill-wrap {{
    width: 226.77pt;
    padding-left: 15.87pt;
    padding-right: 9.45pt;
    padding-top: 29.5pt;
    padding-bottom: 10pt;
}}
.title {{
    text-align: center;
    font-size: 11.06pt;
    line-height: 11.06pt;
    font-weight: bold;
    -webkit-text-stroke: 0.35px #000000;
    margin-bottom: 2.9pt;
}}
.subtitle {{
    text-align: center;
    font-size: 9.73pt;
    line-height: 9.73pt;
    letter-spacing: 0.45pt;
    margin-bottom: 5.5pt;
}}
.d1 {{
    border-top: 0.34pt solid #000000;
    margin-bottom: 7.2pt;
}}
.cust-name {{
    font-size: 9.73pt;
    line-height: 9.73pt;
    margin-bottom: 6.2pt;
}}
.d2 {{
    border-top: 0.28pt solid #000000;
    margin-bottom: 7.8pt;
}}
.meta-row {{
    display: flex;
    font-size: 9.73pt;
    line-height: 9.73pt;
    margin-bottom: 1.61pt;
}}
.time-row {{
    font-size: 9.73pt;
    line-height: 9.73pt;
    margin-bottom: 1.98pt;
}}
.d3 {{
    border-top: 0.34pt solid #000000;
    margin-top: 6.5pt;
    margin-bottom: 6.2pt;
}}
.header-row {{
    display: flex;
    font-size: 9.29pt;
    line-height: 9.29pt;
    margin-bottom: 7.5pt;
}}
.d4 {{
    border-top: 0.34pt solid #000000;
    margin-bottom: 9.5pt;
}}
.item-row {{
    display: flex;
    font-size: 9.73pt;
    line-height: 10.59pt;
    margin-bottom: 1.8pt;
}}
.d5 {{
    border-top: 0.41pt solid #000000;
    margin-top: 6.0pt;
    margin-bottom: 8.5pt;
}}
.subtotal-row {{
    display: flex;
    font-size: 9.73pt;
    line-height: 9.73pt;
    margin-bottom: 5.3pt;
}}
.cgst-row {{
    display: flex;
    font-size: 9.73pt;
    line-height: 9.73pt;
    margin-bottom: 3.12pt;
}}
.sgst-row {{
    display: flex;
    font-size: 9.73pt;
    line-height: 9.73pt;
    margin-bottom: 6.0pt;
}}
.d6 {{
    border-top: 0.41pt solid #000000;
    margin-left: -5.29pt;
    width: calc(100% + 5.29pt);
    margin-bottom: 6.5pt;
}}
.roundoff-row {{
    display: flex;
    font-size: 8.40pt;
    line-height: 8.40pt;
    margin-bottom: 4.5pt;
}}
.grandtotal-row {{
    display: flex;
    font-size: 11.06pt;
    line-height: 11.06pt;
    font-weight: bold;
    -webkit-text-stroke: 0.35px #000000;
    margin-bottom: 6.0pt;
}}
.d7 {{
    border-top: 0.41pt solid #000000;
    margin-left: -5.29pt;
    width: calc(100% + 5.29pt);
    margin-bottom: 8.0pt;
}}
.thanks {{
    text-align: center;
    font-size: 11.06pt;
    line-height: 11.06pt;
    font-weight: bold;
    -webkit-text-stroke: 0.35px #000000;
}}
</style>
</head>
<body>
<div class="bill-wrap">
    <div class="title">Crafty Bean</div>
    <div class="subtitle">SHAHKOT 03ILYPS9916L1ZU</div>
    <div class="d1"></div>
    <div class="cust-name">Name:</div>
    <div class="d2"></div>
    <div class="meta-row">
        <div style="width:99.4pt;">Date: 24/09/26</div>
        <div>Dine In: 1</div>
    </div>
    <div class="time-row">13:26</div>
    <div class="meta-row">
        <div style="width:99.4pt;">Cashier: biller</div>
        <div>Bill No.: 6606</div>
    </div>
    <div class="d3"></div>
    <div class="header-row">
        <div style="width:99pt; font-size:9.73pt;">Item</div>
        <div style="width:20pt; text-align:center;">Qty.</div>
        <div style="width:40pt; text-align:right;">Price</div>
        <div style="flex:1; text-align:right;">Amount</div>
    </div>
    <div class="d4"></div>

    <div class="item-row">
        <div style="width:99pt;">Crafty Bean<br>Special Burger</div>
        <div style="width:20pt; text-align:center;">2</div>
        <div style="width:40pt; text-align:right;">125.00</div>
        <div style="flex:1; text-align:right;">250.00</div>
    </div>
    <div class="item-row">
        <div style="width:99pt;">Makhni Pizza<br>(Medium)</div>
        <div style="width:20pt; text-align:center;">1</div>
        <div style="width:40pt; text-align:right;">320.00</div>
        <div style="flex:1; text-align:right;">320.00</div>
    </div>
    <div class="item-row">
        <div style="width:99pt;">HOT PAPER<br>PESSION</div>
        <div style="width:20pt; text-align:center;">1</div>
        <div style="width:40pt; text-align:right;">1.00</div>
        <div style="flex:1; text-align:right;">1.00</div>
    </div>
    <div class="item-row">
        <div style="width:99pt;">Coke Can</div>
        <div style="width:20pt; text-align:center;">2</div>
        <div style="width:40pt; text-align:right;">38.00</div>
        <div style="flex:1; text-align:right;">76.00</div>
    </div>
    <div class="item-row">
        <div style="width:99pt;">Peri-Peri Fries</div>
        <div style="width:20pt; text-align:center;">1</div>
        <div style="width:40pt; text-align:right;">90.00</div>
        <div style="flex:1; text-align:right;">90.00</div>
    </div>

    <div class="d5"></div>

    <div class="subtotal-row">
        <div style="width:63.5pt;"></div>
        <div style="width:68pt;">Total Qty: 7</div>
        <div style="width:25pt; text-align:right; margin-top:-5.5pt; line-height:10.5pt;">
            <div>Sub</div>
            <div>Total</div>
        </div>
        <div style="flex:1; text-align:right;">737.00</div>
    </div>
    <div class="cgst-row">
        <div style="width:69.5pt;"></div>
        <div style="width:60pt;">CGST@2.5</div>
        <div style="width:25pt; text-align:right;">2.5%</div>
        <div style="flex:1; text-align:right;">18.43</div>
    </div>
    <div class="sgst-row">
        <div style="width:69.5pt;"></div>
        <div style="width:60pt;">SGST@2.5</div>
        <div style="width:25pt; text-align:right;">2.5%</div>
        <div style="flex:1; text-align:right;">18.43</div>
    </div>

    <div class="d6"></div>

    <div class="roundoff-row">
        <div style="width:98.3pt;"></div>
        <div style="width:55pt;">Round off</div>
        <div style="flex:1; text-align:right;">+0.14</div>
    </div>

    <div class="grandtotal-row">
        <div style="width:63.5pt;"></div>
        <div style="width:75pt;">Grand Total</div>
        <div style="flex:1; text-align:right;">&#8377;&nbsp;774.00</div>
    </div>

    <div class="d7"></div>

    <div class="thanks">Thanks</div>
</div>
</body>
</html>"""

with open('test_exact_flow.html', 'w', encoding='utf-8') as f:
    f.write(html)

chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
cmd = [chrome, '--headless=new', '--disable-gpu', '--force-device-scale-factor=1', '--window-size=303,545', f'--screenshot=test_exact_flow.png', 'test_exact_flow.html']
subprocess.run(cmd, check=True)

ref = Image.open('ref_96dpi.png').convert('RGB')
rend = Image.open('test_exact_flow.png').convert('RGB').crop((0, 0, 303, 545))

combo = Image.new('RGB', (303 * 2 + 20, 545), (220, 220, 220))
combo.paste(ref, (0, 0))
combo.paste(rend, (303 + 20, 0))
combo.save(r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\flow_side_by_side_96dpi.png')
print('Saved flow_side_by_side_96dpi.png')
