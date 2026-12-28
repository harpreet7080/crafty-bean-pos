import re

def update_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        code = f.read()

    # 1. Update generateReceiptHtml root div
    code = code.replace(
        "-webkit-text-stroke:0.28px #000000; text-rendering:geometricPrecision;",
        "letter-spacing:0.35pt; -webkit-font-smoothing:antialiased; -webkit-text-stroke:0.10px #000000; text-rendering:geometricPrecision;"
    )

    # 2. Update wrapPrintHtml
    old_wrap = """        html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
            font-family: 'ReceiptDejaVu', Arial, sans-serif !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }"""

    new_wrap = """        html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
            font-family: 'ReceiptDejaVu', Arial, sans-serif !important;
            letter-spacing: 0.35pt !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }"""
    code = code.replace(old_wrap, new_wrap)

    # 3. Update generateKotHtml root div to also have letter-spacing: 0.35pt
    code = code.replace(
        '<div class="kot-ticket" style="background:#ffffff; font-family:Arial, \'Helvetica Neue\', Helvetica, sans-serif; color:#000000; width:280px;',
        '<div class="kot-ticket" style="background:#ffffff; font-family:\'ReceiptDejaVu\', Arial, sans-serif; color:#000000; width:226.77pt; max-width:226.77pt; letter-spacing:0.35pt; -webkit-text-stroke:0.10px #000000;'
    )

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(code)
    print('Updated', filepath)

update_file('app.js')
update_file('js/app.js')
update_file(r'dist\Video\resources\app\app.js')
update_file(r'dist\Video\resources\app\js\app.js')
