import re

app_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js'
with open(app_path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Update generateReceiptHtml return statement to remove extra print-ticket-container
old_bill_start = '<div class="print-ticket-container" style="width:226.77pt; max-width:226.77pt; margin:0 auto; padding:0; display:flex; justify-content:center;">\n                <div class="exact-bill-wrap"'
new_bill_start = '<div class="exact-bill-wrap"'

if old_bill_start in text:
    text = text.replace(old_bill_start, new_bill_start)
    # Also remove the closing </div> for print-ticket-container
    old_bill_end = '<!-- Clean bottom feed spacer for printer cutter -->\n                    <div style="height:25pt; width:100%; display:block;"></div>\n                </div>\n            </div>\n        `;'
    new_bill_end = '<!-- Clean bottom feed spacer for printer cutter -->\n                <div style="height:25pt; width:100%; display:block;"></div>\n            </div>\n        `;'
    if old_bill_end in text:
        text = text.replace(old_bill_end, new_bill_end)
    print('Updated generateReceiptHtml return wrapper!')
else:
    print('Could not find old_bill_start in generateReceiptHtml')

# 2. Update wrapPrintHtml CSS
css_target = '''.print-ticket-container {
            width: 226.77pt;
            max-width: 226.77pt;
            margin: 0 auto;
            padding: 0;
            display: flex;
            justify-content: center;
        }
        .print-kot-page,
        .print-bill-page {
            page-break-after: avoid;
            break-after: avoid;
            page-break-inside: avoid;
            break-inside: avoid;
        }
        .print-kot-page.page-break {
            page-break-after: always !important;
            break-after: page !important;
        }
        .print-bill-page.page-break {
            page-break-before: always !important;
            break-before: page !important;
        }'''

new_css = '''.print-ticket-container {
            width: 100%;
            margin: 0 auto;
            padding: 0;
            display: block;
        }
        .print-kot-page {
            display: block;
            width: 226.77pt;
            max-width: 226.77pt;
            margin: 0 auto;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid;
            break-inside: avoid;
        }
        .print-bill-page {
            display: block;
            width: 226.77pt;
            max-width: 226.77pt;
            margin: 0 auto;
            page-break-before: always !important;
            break-before: page !important;
            page-break-inside: avoid;
            break-inside: avoid;
        }'''

if css_target in text:
    text = text.replace(css_target, new_css)
    print('Updated wrapPrintHtml CSS!')
else:
    print('Could not find exact css_target in wrapPrintHtml')

# 3. Update directPrintKotAndBill combinedWrap
kot_bill_target = '''        const combinedWrap = `
            <div class="print-kot-page page-break" style="page-break-after: always !important; break-after: page !important;">
                ${kotHtml}
            </div>
            <div class="print-bill-page page-break" style="page-break-before: always !important; break-before: page !important;">
                ${billHtml}
            </div>
        `;'''

kot_bill_new = '''        const combinedWrap = `
            <div class="print-kot-page">
                ${kotHtml}
            </div>
            <div class="print-bill-page">
                ${billHtml}
            </div>
        `;'''

if kot_bill_target in text:
    text = text.replace(kot_bill_target, kot_bill_new)
    print('Updated directPrintKotAndBill combinedWrap!')
else:
    print('Could not find exact kot_bill_target')

# 4. In generateKotHtml, ensure .kot-ticket width is 201.4pt centered
text = text.replace('width:226.77pt; max-width:226.77pt; max-width:280px; margin:0 auto;', 'width:201.4pt; max-width:201.4pt; margin:0 auto;')

with open(app_path, 'w', encoding='utf-8') as f:
    f.write(text)

print('app.js saved!')
