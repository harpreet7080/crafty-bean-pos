import base64
import os
import subprocess

font_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\dejavu_embedded.ttf'
with open(font_path, 'rb') as f:
    font_b64 = base64.b64encode(f.read()).decode('ascii')

def generate_exact_pt_bill(order):
    store_name = order.get('storeName', 'Crafty Bean')
    city_gstin = order.get('cityGstin', 'SHAHKOT 03ILYPS9916L1ZU')
    customer_display = order.get('customerDisplay', '')
    date_str = order.get('dateStr', '24/09/26')
    dine_in_str = order.get('dineInStr', 'Dine In: 1')
    time_str = order.get('timeStr', '13:26')
    cashier_str = order.get('cashierStr', 'Cashier: biller')
    bill_no_str = order.get('billNoStr', 'Bill No.: 6606')
    
    items = order.get('items', [])
    items_rows = []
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
        name_html = "<br>".join(name_lines)
        
        items_rows.append(f"""
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:7pt; font-size:9.73pt; line-height:10.6pt;">
            <div style="width:98pt; word-break:break-word;">{name_html}</div>
            <div style="width:20pt; text-align:center;">{qty}</div>
            <div style="width:40pt; text-align:right;">{price:.2f}</div>
            <div style="width:43pt; text-align:right;">{amt:.2f}</div>
        </div>
        """)
        
    items_block = "".join(items_rows)
    cgst_rate = order.get('cgstRate', 2.5)
    sgst_rate = order.get('sgstRate', 2.5)
    cgst = order.get('cgst', subtotal * cgst_rate / 100)
    sgst = order.get('sgst', subtotal * sgst_rate / 100)
    round_off = order.get('roundOff', 0.14)
    round_off_str = f"{round_off:+.2f}"
    grand_total = order.get('grandTotal', 774.00)
    
    return f"""
    <style>
    @font-face {{
        font-family: 'ReceiptDejaVu';
        src: url('data:font/truetype;charset=utf-8;base64,{font_b64}') format('truetype');
        font-weight: normal;
        font-style: normal;
    }}
    .exact-bill-paper {{
        width: 226.77pt;
        max-width: 226.77pt;
        padding: 31pt 9.45pt 16pt 15.87pt;
        background: #ffffff;
        color: #000000;
        font-family: 'ReceiptDejaVu', 'DejaVu Sans', Arial, sans-serif;
        -webkit-font-smoothing: antialiased;
        -webkit-text-stroke: 0.25px #000000;
        margin: 0 auto;
        box-sizing: border-box;
    }}
    .exact-bill-paper * {{
        box-sizing: border-box;
    }}
    </style>
    <div class="exact-bill-paper">
        <!-- Title -->
        <div style="text-align:center; font-size:11.06pt; font-weight:bold; line-height:1; margin-bottom:5.5pt; -webkit-text-stroke:0.35px #000;">
            {store_name}
        </div>
        
        <!-- Subtitle -->
        <div style="text-align:center; font-size:10.39pt; letter-spacing:0.5pt; line-height:1; margin-bottom:7.2pt;">
            {city_gstin}
        </div>

        <!-- Divider 1 -->
        <div style="border-top:0.34pt solid #000000; margin-bottom:15.9pt;"></div>

        <!-- Customer Name -->
        <div style="font-size:9.73pt; line-height:1; margin-bottom:9.1pt;">
            Name:{' ' + customer_display if customer_display else ''}
        </div>

        <!-- Divider 2 -->
        <div style="border-top:0.28pt solid #000000; margin-bottom:16.6pt;"></div>

        <!-- Metadata Section -->
        <div style="font-size:9.73pt; line-height:1; margin-bottom:9.07pt;">
            <div style="display:flex; margin-bottom:11.34pt;">
                <div style="width:99.4pt;">Date: {date_str}</div>
                <div style="flex:1;">{dine_in_str}</div>
            </div>
            <div style="margin-bottom:11.71pt;">
                {time_str}
            </div>
            <div style="display:flex;">
                <div style="width:99.4pt;">{cashier_str}</div>
                <div style="flex:1;">{bill_no_str}</div>
            </div>
        </div>

        <!-- Divider 3 -->
        <div style="border-top:0.34pt solid #000000; margin-bottom:13.6pt;"></div>

        <!-- Items Header -->
        <div style="display:flex; justify-content:space-between; align-items:flex-end; font-size:9.29pt; line-height:1; margin-bottom:9.83pt;">
            <div style="width:98pt; font-size:9.73pt;">Item</div>
            <div style="width:20pt; text-align:center;">Qty.</div>
            <div style="width:40pt; text-align:right;">Price</div>
            <div style="width:43pt; text-align:right;">Amount</div>
        </div>

        <!-- Divider 4 -->
        <div style="border-top:0.34pt solid #000000; margin-bottom:17.7pt;"></div>

        <!-- Items List -->
        <div style="margin-bottom:4pt;">
            {items_block}
        </div>

        <!-- Divider 5 -->
        <div style="border-top:0.41pt solid #000000; margin-bottom:18.5pt;"></div>

        <!-- Totals Block -->
        <div style="font-size:9.73pt; line-height:1; margin-bottom:11.34pt;">
            <!-- Sub Total Row (Sub above Total, Total Qty on left, Amount on right) -->
            <div style="display:flex; align-items:flex-end; margin-bottom:13.3pt;">
                <div style="width:63.5pt;"></div>
                <div style="width:68pt; padding-bottom:1pt;">Total Qty: {total_qty}</div>
                <div style="width:25pt; text-align:right; line-height:11.34pt; margin-top:-11.34pt;">
                    <div>Sub</div>
                    <div>Total</div>
                </div>
                <div style="flex:1; text-align:right; padding-bottom:1pt;">{subtotal:.2f}</div>
            </div>
            
            <!-- CGST Row -->
            <div style="display:flex; align-items:center; margin-bottom:12.85pt;">
                <div style="width:69.5pt;"></div>
                <div style="width:60pt;">CGST@{cgst_rate}</div>
                <div style="width:25pt; text-align:right;">{cgst_rate}%</div>
                <div style="flex:1; text-align:right;">{cgst:.2f}</div>
            </div>

            <!-- SGST Row -->
            <div style="display:flex; align-items:center;">
                <div style="width:69.5pt;"></div>
                <div style="width:60pt;">SGST@{sgst_rate}</div>
                <div style="width:25pt; text-align:right;">{sgst_rate}%</div>
                <div style="flex:1; text-align:right;">{sgst:.2f}</div>
            </div>
        </div>

        <!-- Divider 6 (Wider line) -->
        <div style="border-top:0.41pt solid #000000; margin-left:-5.29pt; width:calc(100% + 5.29pt); margin-bottom:15.87pt;"></div>

        <!-- Round Off Row -->
        <div style="display:flex; align-items:center; font-size:8.40pt; line-height:1; margin-bottom:12.85pt;">
            <div style="width:103.5pt;"></div>
            <div style="width:55pt;">Round off</div>
            <div style="flex:1; text-align:right;">{round_off_str}</div>
        </div>

        <!-- Grand Total Row -->
        <div style="display:flex; align-items:center; font-size:11.06pt; font-weight:bold; line-height:1; margin-bottom:11.34pt; -webkit-text-stroke:0.35px #000;">
            <div style="width:68.8pt;"></div>
            <div style="width:85pt;">Grand Total</div>
            <div style="flex:1; text-align:right;">&#8377;&nbsp;{grand_total:.2f}</div>
        </div>

        <!-- Divider 7 (Wider line) -->
        <div style="border-top:0.41pt solid #000000; margin-left:-5.29pt; width:calc(100% + 5.29pt); margin-bottom:15.12pt;"></div>

        <!-- Thanks -->
        <div style="text-align:center; font-size:11.06pt; font-weight:bold; line-height:1; -webkit-text-stroke:0.35px #000;">
            Thanks
        </div>
        
        <!-- Bottom feed spacer -->
        <div style="height:25pt; width:100%; display:block;"></div>
    </div>
    """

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

html = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
@page {{
    size: 80mm auto;
    margin: 0;
}}
html, body {{
    margin: 0;
    padding: 0;
    background: #ffffff;
}}
</style>
</head>
<body>
{generate_exact_pt_bill(sample_order)}
</body>
</html>"""

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\test_pt_bill.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Saved test_pt_bill.html")
