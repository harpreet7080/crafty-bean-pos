import base64
import os
import subprocess
from PIL import Image, ImageChops

font_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\dejavu_embedded.ttf'
with open(font_path, 'rb') as f:
    font_b64 = base64.b64encode(f.read()).decode('ascii')

# Scale: 473 / 226.7717 = 2.085802 px per pt
# In CSS, if width is 473px:
# 1 pt in PDF = 2.0858 px in 473px viewport
S = 473.0 / 226.7717

def pt(p):
    return f"{p * S:.2f}px"

html_content = f"""<!DOCTYPE html>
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
    -webkit-text-stroke: 0.35px #000000;
}}

.bill-page {{
    width: 473px;
    height: 851px;
    position: relative;
    background: #ffffff;
    overflow: hidden;
}}

.text-span {{
    position: absolute;
    white-space: nowrap;
    line-height: 1;
}}

.divider {{
    position: absolute;
    height: 0;
    border-top: 1px solid #000000;
}}
</style>
</head>
<body>
<div class="bill-page">
    <!-- Title -->
    <div class="text-span" style="left: {pt(80.64)}; top: {pt(30.91)}; font-size: {pt(11.06)}; -webkit-text-stroke: 0.45px #000;">
        Crafty Bean
    </div>
    
    <!-- Subtitle -->
    <div class="text-span" style="left: {pt(33.96)}; top: {pt(45.90)}; font-size: {pt(10.39)}; letter-spacing: {pt(0.5)};">
        SHAHKOT 03ILYPS9916L1ZU
    </div>

    <!-- Line 1 -->
    <div class="divider" style="left: {pt(16.25)}; top: {pt(60.47)}; width: {pt(217.32 - 16.25)}; border-top-width: {pt(0.34)};"></div>

    <!-- Name -->
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(68.96)}; font-size: {pt(9.73)};">
        Name:
    </div>

    <!-- Line 2 -->
    <div class="divider" style="left: {pt(15.87)}; top: {pt(85.42)}; width: {pt(217.32 - 15.87)}; border-top-width: {pt(0.28)};"></div>

    <!-- Date & Dine In -->
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(94.66)}; font-size: {pt(9.73)};">
        Date: 24/09/26
    </div>
    <div class="text-span" style="left: {pt(115.28)}; top: {pt(94.66)}; font-size: {pt(9.73)};">
        Dine In: 1
    </div>

    <!-- Time -->
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(105.99)}; font-size: {pt(9.73)};">
        13:26
    </div>

    <!-- Cashier & Bill No -->
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(117.71)}; font-size: {pt(9.73)};">
        Cashier: biller
    </div>
    <div class="text-span" style="left: {pt(115.28)}; top: {pt(117.71)}; font-size: {pt(9.73)};">
        Bill No.: 6606
    </div>

    <!-- Line 3 -->
    <div class="divider" style="left: {pt(15.87)}; top: {pt(134.17)}; width: {pt(217.32 - 15.87)}; border-top-width: {pt(0.34)};"></div>

    <!-- Items Header -->
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(140.39)}; font-size: {pt(9.73)};">
        Item
    </div>
    <div class="text-span" style="left: {pt(114.90)}; top: {pt(142.24)}; font-size: {pt(9.29)};">
        Qty.
    </div>
    <div class="text-span" style="left: {pt(145.89)}; top: {pt(142.24)}; font-size: {pt(9.29)};">
        Price
    </div>
    <div class="text-span" style="left: {pt(180.28)}; top: {pt(142.24)}; font-size: {pt(9.29)};">
        Amount
    </div>

    <!-- Line 4 -->
    <div class="divider" style="left: {pt(15.87)}; top: {pt(159.12)}; width: {pt(217.32 - 15.87)}; border-top-width: {pt(0.34)};"></div>

    <!-- Items -->
    <!-- Item 1 -->
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(169.49)}; font-size: {pt(9.73)};">
        Crafty Bean
    </div>
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(180.07)}; font-size: {pt(9.73)};">
        Special Burger
    </div>
    <div class="text-span" style="left: {pt(120.42)}; top: {pt(170.25)}; font-size: {pt(9.73)};">
        2
    </div>
    <div class="text-span" style="left: {pt(135.66)}; top: {pt(170.25)}; font-size: {pt(9.73)};">
        125.00
    </div>
    <div class="text-span" style="left: {pt(182.53)}; top: {pt(170.25)}; font-size: {pt(9.73)};">
        250.00
    </div>

    <!-- Item 2 -->
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(195.95)}; font-size: {pt(9.73)};">
        Makhni Pizza
    </div>
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(207.29)}; font-size: {pt(9.73)};">
        (Medium)
    </div>
    <div class="text-span" style="left: {pt(120.42)}; top: {pt(197.08)}; font-size: {pt(9.73)};">
        1
    </div>
    <div class="text-span" style="left: {pt(135.66)}; top: {pt(197.08)}; font-size: {pt(9.73)};">
        320.00
    </div>
    <div class="text-span" style="left: {pt(182.53)}; top: {pt(197.08)}; font-size: {pt(9.73)};">
        320.00
    </div>

    <!-- Item 3 -->
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(223.16)}; font-size: {pt(9.73)};">
        HOT PAPER
    </div>
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(234.50)}; font-size: {pt(9.73)};">
        PESSION
    </div>
    <div class="text-span" style="left: {pt(120.42)}; top: {pt(224.29)}; font-size: {pt(9.73)};">
        1
    </div>
    <div class="text-span" style="left: {pt(148.04)}; top: {pt(224.29)}; font-size: {pt(9.73)};">
        1.00
    </div>
    <div class="text-span" style="left: {pt(194.91)}; top: {pt(224.29)}; font-size: {pt(9.73)};">
        1.00
    </div>

    <!-- Item 4 -->
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(249.99)}; font-size: {pt(9.73)};">
        Coke Can
    </div>
    <div class="text-span" style="left: {pt(120.42)}; top: {pt(249.99)}; font-size: {pt(9.73)};">
        2
    </div>
    <div class="text-span" style="left: {pt(141.85)}; top: {pt(249.99)}; font-size: {pt(9.73)};">
        38.00
    </div>
    <div class="text-span" style="left: {pt(188.72)}; top: {pt(249.99)}; font-size: {pt(9.73)};">
        76.00
    </div>

    <!-- Item 5 -->
    <div class="text-span" style="left: {pt(15.87)}; top: {pt(265.49)}; font-size: {pt(9.73)};">
        Peri-Peri Fries
    </div>
    <div class="text-span" style="left: {pt(120.42)}; top: {pt(265.49)}; font-size: {pt(9.73)};">
        1
    </div>
    <div class="text-span" style="left: {pt(141.85)}; top: {pt(265.49)}; font-size: {pt(9.73)};">
        90.00
    </div>
    <div class="text-span" style="left: {pt(188.72)}; top: {pt(265.49)}; font-size: {pt(9.73)};">
        90.00
    </div>

    <!-- Line 5 -->
    <div class="divider" style="left: {pt(15.87)}; top: {pt(284.22)}; width: {pt(217.32 - 15.87)}; border-top-width: {pt(0.41)};"></div>

    <!-- Totals -->
    <div class="text-span" style="left: {pt(79.37)}; top: {pt(295.35)}; font-size: {pt(9.73)};">
        Total Qty: 7
    </div>
    <div class="text-span" style="left: {pt(153.07)}; top: {pt(287.41)}; font-size: {pt(9.73)};">
        Sub
    </div>
    <div class="text-span" style="left: {pt(147.40)}; top: {pt(298.75)}; font-size: {pt(9.73)};">
        Total
    </div>
    <div class="text-span" style="left: {pt(182.53)}; top: {pt(295.35)}; font-size: {pt(9.73)};">
        737.00
    </div>

    <!-- CGST -->
    <div class="text-span" style="left: {pt(85.42)}; top: {pt(311.98)}; font-size: {pt(9.73)};">
        CGST@2.5
    </div>
    <div class="text-span" style="left: {pt(145.51)}; top: {pt(311.98)}; font-size: {pt(9.73)};">
        2.5%
    </div>
    <div class="text-span" style="left: {pt(188.72)}; top: {pt(311.98)}; font-size: {pt(9.73)};">
        18.43
    </div>

    <!-- SGST -->
    <div class="text-span" style="left: {pt(85.42)}; top: {pt(324.83)}; font-size: {pt(9.73)};">
        SGST@2.5
    </div>
    <div class="text-span" style="left: {pt(145.51)}; top: {pt(324.83)}; font-size: {pt(9.73)};">
        2.5%
    </div>
    <div class="text-span" style="left: {pt(188.72)}; top: {pt(324.83)}; font-size: {pt(9.73)};">
        18.43
    </div>

    <!-- Line 6 -->
    <div class="divider" style="left: {pt(10.58)}; top: {pt(343.56)}; width: {pt(217.32 - 10.58)}; border-top-width: {pt(0.41)};"></div>

    <!-- Round off -->
    <div class="text-span" style="left: {pt(114.14)}; top: {pt(353.05)}; font-size: {pt(8.40)};">
        Round off
    </div>
    <div class="text-span" style="left: {pt(191.58)}; top: {pt(353.05)}; font-size: {pt(8.40)};">
        +0.14
    </div>

    <!-- Grand Total -->
    <div class="text-span" style="left: {pt(79.37)}; top: {pt(363.88)}; font-size: {pt(11.06)}; -webkit-text-stroke: 0.45px #000;">
        Grand Total
    </div>
    <div class="text-span" style="left: {pt(168.09)}; top: {pt(363.88)}; font-size: {pt(11.06)}; -webkit-text-stroke: 0.45px #000;">
        &#8377;&nbsp;774.00
    </div>

    <!-- Line 7 -->
    <div class="divider" style="left: {pt(10.58)}; top: {pt(383.62)}; width: {pt(217.32 - 10.58)}; border-top-width: {pt(0.41)};"></div>

    <!-- Thanks -->
    <div class="text-span" style="left: {pt(93.53)}; top: {pt(390.34)}; font-size: {pt(11.06)}; -webkit-text-stroke: 0.45px #000;">
        Thanks
    </div>
</div>
</body>
</html>
"""

html_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\test_exact_overlay.html'
with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html_content)

print("Saved test_exact_overlay.html")
