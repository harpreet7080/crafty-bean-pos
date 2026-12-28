import base64
import os
import subprocess
from PIL import Image, ImageChops

with open('dejavu_embedded.ttf', 'rb') as f:
    font_b64 = base64.b64encode(f.read()).decode('ascii')

def generate_bill_html(order):
    store_name = order.get('storeName', 'Crafty Bean')
    city_gstin = order.get('cityGstin', 'SHAHKOT 03ILYPS9916L1ZU')
    customer_display = order.get('customerDisplay', '')
    date_str = order.get('dateStr', '24/09/26')
    dine_in_str = order.get('dineInStr', 'Dine In: 1')
    time_str = order.get('timeStr', '13:26')
    cashier_str = order.get('cashierStr', 'Cashier: biller')
    bill_no_str = order.get('billNoStr', 'Bill No.: 6606')
    
    items = order.get('items', [])
    items_html = []
    total_qty = 0
    subtotal = 0.0
    
    for it in items:
        name = it.get('name', '')
        variant = it.get('variant', '')
        qty = it.get('qty', 1)
        price = it.get('price', 0.0)
        amt = it.get('amt', qty * price)
        total_qty += qty
        subtotal += amt
        
        name_lines = [name]
        if variant:
            name_lines.append(f"({variant})")
        elif len(name) > 13 and ' ' in name:
            parts = name.rsplit(' ', 1)
            name_lines = [parts[0], parts[1]]
        name_rendered = "<br>".join(name_lines)
        
        # In PDF: line-height is 10.59pt (or 11.34pt between items)
        # Margin between items: 4.8pt if multi-line, 4.2pt if single-line
        items_html.append(f"""
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4.1pt; font-size:9.73pt; line-height:10.59pt;">
            <div style="width:98pt; word-break:break-word;">{name_rendered}</div>
            <div style="width:20pt; text-align:center;">{qty}</div>
            <div style="width:40pt; text-align:right;">{price:.2f}</div>
            <div style="flex:1; text-align:right;">{amt:.2f}</div>
        </div>
        """)
        
    items_block = "".join(items_html)
    cgst_rate = order.get('cgstRate', 2.5)
    sgst_rate = order.get('sgstRate', 2.5)
    cgst = order.get('cgst', subtotal * cgst_rate / 100)
    sgst = order.get('sgst', subtotal * sgst_rate / 100)
    round_off = order.get('roundOff', 0.14)
    round_off_str = f"{round_off:+.2f}"
    grand_total = order.get('grandTotal', 774.00)

    return f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
@page {{
    size: 226.77pt auto;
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
    padding: 29.5pt 9.45pt 15pt 15.87pt;
    background: #ffffff;
}}
.title {{
    text-align: center;
    font-size: 11.06pt;
    line-height: 11.06pt;
    font-weight: bold;
    -webkit-text-stroke: 0.35px #000000;
    margin-bottom: 3.5pt;
}}
.subtitle {{
    text-align: center;
    font-size: 10.39pt;
    line-height: 10.39pt;
    letter-spacing: 0.45pt;
    margin-bottom: 7.2pt;
}}
.d1 {{
    border-top: 0.34pt solid #000000;
    margin-bottom: 7.2pt;
}}
.cust-name {{
    font-size: 9.73pt;
    line-height: 9.73pt;
    margin-bottom: 7.8pt;
}}
.d2 {{
    border-top: 0.28pt solid #000000;
    margin-bottom: 8.8pt;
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
    margin-top: 7.2pt;
    margin-bottom: 7.5pt;
}}
.header-row {{
    display: flex;
    font-size: 9.29pt;
    line-height: 9.29pt;
    margin-bottom: 7.5pt;
}}
.d4 {{
    border-top: 0.34pt solid #000000;
    margin-bottom: 8.5pt;
}}
.d5 {{
    border-top: 0.41pt solid #000000;
    margin-top: 5.0pt;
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
    <div class="title">{store_name}</div>
    <div class="subtitle">{city_gstin}</div>
    <div class="d1"></div>
    <div class="cust-name">Name:{' ' + customer_display if customer_display else ''}</div>
    <div class="d2"></div>
    <div class="meta-row">
        <div style="width:99.4pt;">Date: {date_str}</div>
        <div>{dine_in_str}</div>
    </div>
    <div class="time-row">{time_str}</div>
    <div class="meta-row">
        <div style="width:99.4pt;">{cashier_str}</div>
        <div>{bill_no_str}</div>
    </div>
    <div class="d3"></div>
    <div class="header-row">
        <div style="width:99pt; font-size:9.73pt;">Item</div>
        <div style="width:20pt; text-align:center;">Qty.</div>
        <div style="width:40pt; text-align:right;">Price</div>
        <div style="flex:1; text-align:right;">Amount</div>
    </div>
    <div class="d4"></div>

    <div style="margin-bottom:2pt;">
        {items_block}
    </div>

    <div class="d5"></div>

    <div class="subtotal-row">
        <div style="width:63.5pt;"></div>
        <div style="width:68pt;">Total Qty: {total_qty}</div>
        <div style="width:25pt; text-align:right; margin-top:-5.5pt; line-height:10.5pt;">
            <div>Sub</div>
            <div>Total</div>
        </div>
        <div style="flex:1; text-align:right;">{subtotal:.2f}</div>
    </div>
    <div class="cgst-row">
        <div style="width:69.5pt;"></div>
        <div style="width:60pt;">CGST@{cgst_rate}</div>
        <div style="width:25pt; text-align:right;">{cgst_rate}%</div>
        <div style="flex:1; text-align:right;">{cgst:.2f}</div>
    </div>
    <div class="sgst-row">
        <div style="width:69.5pt;"></div>
        <div style="width:60pt;">SGST@{sgst_rate}</div>
        <div style="width:25pt; text-align:right;">{sgst_rate}%</div>
        <div style="flex:1; text-align:right;">{sgst:.2f}</div>
    </div>

    <div class="d6"></div>

    <div class="roundoff-row">
        <div style="width:98.3pt;"></div>
        <div style="width:55pt;">Round off</div>
        <div style="flex:1; text-align:right;">{round_off_str}</div>
    </div>

    <div class="grandtotal-row">
        <div style="width:63.5pt;"></div>
        <div style="width:75pt;">Grand Total</div>
        <div style="flex:1; text-align:right;">&#8377;&nbsp;{grand_total:.2f}</div>
    </div>

    <div class="d7"></div>

    <div class="thanks">Thanks</div>
    <div style="height:25pt; width:100%;"></div>
</div>
</body>
</html>"""

sample_order = {
    'storeName': 'Crafty Bean',
    'cityGstin': 'SHAHKOT 03ILYPS9916L1ZU',
    'customerDisplay': '',
    'dateStr': '24/09/26',
    'dineInStr': 'Dine In: 1',
    'timeStr': '13:26',
    'cashierStr': 'Cashier: biller',
    'billNoStr': 'Bill No.: 6606',
    'items': [
        { 'name': 'Crafty Bean Special Burger', 'qty': 2, 'price': 125.00, 'amt': 250.00 },
        { 'name': 'Makhni Pizza', 'variant': 'Medium', 'qty': 1, 'price': 320.00, 'amt': 320.00 },
        { 'name': 'HOT PAPER PESSION', 'qty': 1, 'price': 1.00, 'amt': 1.00 },
        { 'name': 'Coke Can', 'qty': 2, 'price': 38.00, 'amt': 76.00 },
        { 'name': 'Peri-Peri Fries', 'qty': 1, 'price': 90.00, 'amt': 90.00 }
    ],
    'cgstRate': 2.5,
    'sgstRate': 2.5,
    'cgst': 18.43,
    'sgst': 18.43,
    'roundOff': 0.14,
    'grandTotal': 774.00
}

html_str = generate_bill_html(sample_order)
html_file = os.path.abspath('tuned_bill.html')
png_file = os.path.abspath('tuned_bill.png')

with open(html_file, 'w', encoding='utf-8') as f:
    f.write(html_str)

chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
cmd = [chrome, '--headless=new', '--disable-gpu', '--force-device-scale-factor=1', '--window-size=303,545', f'--screenshot={png_file}', html_file]
subprocess.run(cmd, check=True)

ref = Image.open('ref_96dpi.png').convert('RGB')
rend = Image.open(png_file).convert('RGB').crop((0, 0, 303, 545))

combo = Image.new('RGB', (303 * 2 + 20, 545), (220, 220, 220))
combo.paste(ref, (0, 0))
combo.paste(rend, (303 + 20, 0))
combo_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\perfect_side_by_side.png'
combo.save(combo_path)
print("Saved perfect_side_by_side.png!")
