import base64
from PIL import Image

font_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\dejavu_embedded.ttf'
with open(font_path, 'rb') as f:
    font_b64 = base64.b64encode(f.read()).decode('ascii')

def build_flex_html(order):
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
        
        # Word wrap matching reference:
        name_lines = [name]
        if variant:
            name_lines.append(f"({variant})")
        elif len(name) > 13 and ' ' in name:
            parts = name.rsplit(' ', 1)
            name_lines = [parts[0], parts[1]]
        name_rendered = "<br>".join(name_lines)
        
        items_html.append(f"""
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:14px; font-size:13px; line-height:1.38;">
            <div style="width:48%; word-break:break-word;">{name_rendered}</div>
            <div style="width:14%; text-align:center;">{qty}</div>
            <div style="width:19%; text-align:right;">{price:.2f}</div>
            <div style="width:19%; text-align:right;">{amt:.2f}</div>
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
    
    html = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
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
    background: #ffffff;
    font-family: 'ReceiptDejaVu', sans-serif;
    color: #000000;
    -webkit-font-smoothing: antialiased;
    -webkit-text-stroke: 0.3px #000000;
}}

.receipt-paper {{
    width: 280px;
    max-width: 280px;
    padding: 24px 12px 20px 18px;
    background: #ffffff;
    margin: 0 auto;
}}

.divider {{
    border-top: 1px solid #000000;
}}

.wide-divider {{
    border-top: 1px solid #000000;
    margin-left: -7px;
    width: calc(100% + 7px);
}}
</style>
</head>
<body>
<div class="receipt-paper">
    <!-- Header -->
    <div style="text-align:center; font-size:14.5px; font-weight:bold; line-height:1.2; margin-bottom:7px; -webkit-text-stroke:0.45px #000;">
        {store_name}
    </div>
    <div style="text-align:center; font-size:13px; font-weight:500; letter-spacing:0.5px; line-height:1.2; margin-bottom:9px;">
        {city_gstin}
    </div>

    <!-- Divider 1 -->
    <div class="divider" style="margin-bottom:15px;"></div>

    <!-- Customer Name -->
    <div style="font-size:13px; line-height:1.2; margin-bottom:12px;">
        Name:{' ' + customer_display if customer_display else ''}
    </div>

    <!-- Divider 2 -->
    <div class="divider" style="margin-bottom:15px;"></div>

    <!-- Metadata Section -->
    <div style="font-size:13px; line-height:1.2; margin-bottom:12px;">
        <div style="display:flex; margin-bottom:14px;">
            <div style="width:50%;">Date: {date_str}</div>
            <div style="width:50%;">{dine_in_str}</div>
        </div>
        <div style="margin-bottom:14px;">
            {time_str}
        </div>
        <div style="display:flex;">
            <div style="width:50%;">{cashier_str}</div>
            <div style="width:50%;">{bill_no_str}</div>
        </div>
    </div>

    <!-- Divider 3 -->
    <div class="divider" style="margin-bottom:14px;"></div>

    <!-- Items Header -->
    <div style="display:flex; font-size:12.5px; line-height:1.2; margin-bottom:12px;">
        <div style="width:48%; font-size:13px;">Item</div>
        <div style="width:14%; text-align:center;">Qty.</div>
        <div style="width:19%; text-align:right;">Price</div>
        <div style="width:19%; text-align:right;">Amount</div>
    </div>

    <!-- Divider 4 -->
    <div class="divider" style="margin-bottom:15px;"></div>

    <!-- Items List -->
    <div style="margin-bottom:8px;">
        {items_block}
    </div>

    <!-- Divider 5 -->
    <div class="divider" style="margin-bottom:16px;"></div>

    <!-- Totals Table -->
    <div style="font-size:13px; line-height:1.2; margin-bottom:14px;">
        <!-- Sub Total Row (Sub above Total, Total Qty & Amount aligned) -->
        <div style="display:flex; align-items:flex-end; margin-bottom:13px;">
            <div style="width:31%;"></div>
            <div style="width:34%; padding-bottom:1px;">Total Qty: {total_qty}</div>
            <div style="width:13%; text-align:right; line-height:14px; margin-top:-14px;">
                <div>Sub</div>
                <div>Total</div>
            </div>
            <div style="width:22%; text-align:right; padding-bottom:1px;">{subtotal:.2f}</div>
        </div>
        
        <!-- CGST Row -->
        <div style="display:flex; align-items:center; margin-bottom:13px;">
            <div style="width:34%;"></div>
            <div style="width:30%;">CGST@{cgst_rate}</div>
            <div style="width:14%; text-align:right;">{cgst_rate}%</div>
            <div style="width:22%; text-align:right;">{cgst:.2f}</div>
        </div>

        <!-- SGST Row -->
        <div style="display:flex; align-items:center;">
            <div style="width:34%;"></div>
            <div style="width:30%;">SGST@{sgst_rate}</div>
            <div style="width:14%; text-align:right;">{sgst_rate}%</div>
            <div style="width:22%; text-align:right;">{sgst:.2f}</div>
        </div>
    </div>

    <!-- Divider 6 (Wider line) -->
    <div class="wide-divider" style="margin-bottom:15px;"></div>

    <!-- Round Off Row -->
    <div style="display:flex; align-items:center; font-size:11.5px; line-height:1.2; margin-bottom:13px;">
        <div style="width:51%;"></div>
        <div style="width:27%;">Round off</div>
        <div style="width:22%; text-align:right;">{round_off_str}</div>
    </div>

    <!-- Grand Total Row -->
    <div style="display:flex; align-items:center; font-size:14.5px; font-weight:bold; line-height:1.2; margin-bottom:14px; -webkit-text-stroke:0.45px #000;">
        <div style="width:34%;"></div>
        <div style="width:42%;">Grand Total</div>
        <div style="width:24%; text-align:right;">&#8377;&nbsp;{grand_total:.2f}</div>
    </div>

    <!-- Divider 7 (Wider line) -->
    <div class="wide-divider" style="margin-bottom:16px;"></div>

    <!-- Thanks -->
    <div style="text-align:center; font-size:14.5px; font-weight:bold; line-height:1.2; -webkit-text-stroke:0.45px #000;">
        Thanks
    </div>
</div>
</body>
</html>
"""
    return html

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

html_code = build_flex_html(sample_order)
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\test_flex_render.html', 'w', encoding='utf-8') as f:
    f.write(html_code)

print("Saved test_flex_render.html")
