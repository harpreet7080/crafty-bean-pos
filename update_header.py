app_js_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js'

with open(app_js_path, 'r', encoding='utf-8') as f:
    text = f.read()

# Replace header lines in generateReceiptHtml
target1 = """<!-- 1. Restaurant Name: Reduced weight by 20% (Medium 500), centred, 14.4pt -->
                    <div style="text-align:center; font-size:14.4pt; line-height:1.2; font-weight:500; -webkit-text-stroke:0.04px #000000; margin-bottom:8.5pt; width:100%;">
                        ${storeName}
                    </div>"""

replacement1 = """<!-- 1. Restaurant Name: Header increased back by 20% (font-weight 600, stroke 0.15px), centred, 14.4pt -->
                    <div style="text-align:center; font-size:14.4pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; margin-bottom:8.5pt; width:100%;">
                        ${storeName}
                    </div>"""

target2 = """<!-- 2. GSTIN: Reduced weight by 20% (Medium 500), centred, 13.5pt, slightly extended horizontally -->
                    <div style="text-align:center; font-size:13.5pt; line-height:1.2; font-weight:500; -webkit-text-stroke:0.04px #000000; letter-spacing:0.5px; margin-bottom:9.0pt; width:100%;">
                        ${cityGstin}
                    </div>"""

replacement2 = """<!-- 2. GSTIN: Header increased back by 20% (font-weight 600, stroke 0.15px), centred, 13.5pt, slightly extended horizontally -->
                    <div style="text-align:center; font-size:13.5pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; letter-spacing:0.5px; margin-bottom:9.0pt; width:100%;">
                        ${cityGstin}
                    </div>"""

assert target1 in text, 'target1 not found'
assert target2 in text, 'target2 not found'

text = text.replace(target1, replacement1)
text = text.replace(target2, replacement2)

with open(app_js_path, 'w', encoding='utf-8') as f:
    f.write(text)

print('app.js header updated successfully!')
