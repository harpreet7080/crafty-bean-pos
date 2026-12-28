import re

# 1. Update app.js
app_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js'
with open(app_path, 'r', encoding='utf-8') as f:
    app_code = f.read()

# Update wrapPrintHtml @page block
old_wrap_style = """    <style>
        @page {
            margin: 0;
            size: 80mm 297mm;
            margin: 0 !important;
        }"""

new_wrap_style = """    <style>
        @page {
            margin: 0;
            size: auto;
        }
        @media print {
            @page {
                margin: 0mm;
                size: 80mm auto;
            }
            html, body {
                margin: 0 !important;
                padding: 0 !important;
            }
        }"""

if old_wrap_style in app_code:
    app_code = app_code.replace(old_wrap_style, new_wrap_style)
    print("Replaced wrapPrintHtml @page style")
else:
    print("WARNING: old_wrap_style not found directly, checking regex")
    app_code = re.sub(
        r'<style>\s*@page\s*\{\s*margin:\s*0;\s*size:\s*80mm\s*297mm;\s*margin:\s*0\s*!important;\s*\}',
        new_wrap_style,
        app_code
    )

# Update iframe printing in app.js: temporarily clear document.title
old_iframe_block = """                    const doc = iframe.contentWindow.document;
                    doc.open();
                    doc.write(wrapPrintHtml(task.html));
                    doc.close();

                    let finished = false;
                    const cleanup = () => {
                        if (finished) return;
                        finished = true;
                        setTimeout(() => {
                            try { iframe.remove(); } catch (_) {}
                            resolveIframe();
                        }, 500);
                    };"""

new_iframe_block = """                    const prevTitle = document.title;
                    document.title = " ";
                    const doc = iframe.contentWindow.document;
                    doc.open();
                    doc.write(wrapPrintHtml(task.html));
                    doc.close();
                    try { if (iframe.contentDocument) iframe.contentDocument.title = " "; } catch (_) {}

                    let finished = false;
                    const cleanup = () => {
                        if (finished) return;
                        finished = true;
                        try { document.title = prevTitle; } catch (_) {}
                        setTimeout(() => {
                            try { iframe.remove(); } catch (_) {}
                            resolveIframe();
                        }, 500);
                    };"""

if old_iframe_block in app_code:
    app_code = app_code.replace(old_iframe_block, new_iframe_block)
    print("Updated iframe print title clearing")
else:
    print("WARNING: old_iframe_block not found directly")

# Update generateBillHtml weights:
# Store name: 13.7pt font-weight 700, stroke 0.25px
# GSTIN: 11.5pt font-weight 700, stroke 0.35px (matched weight with Crafty Bean)
# Other text: stroke 0.06px, font-weight 450 (10% lighter)

old_bill_start = """                    <!-- 1. Restaurant Name: 13.7pt (-5%), font-weight 600, stroke 0.15px -->
                    <div style="text-align:center; font-size:13.7pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; margin-bottom:8.0pt; width:100%;">
                        ${storeName}
                    </div>

                    <!-- 2. GSTIN: 11.5pt (-5%), font-weight 600, stroke 0.15px -->
                    <div style="text-align:center; font-size:11.5pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; letter-spacing:0.5px; margin-bottom:8.5pt; width:100%;">
                        ${cityGstin}
                    </div>

                    <!-- Safe Printable Width: 195pt (with 12pt left margin, 19.77pt right safety margin preventing right edge cutting) -->
                    <div style="width:195pt; margin-left:12pt; -webkit-text-stroke:0.20px #000000;">"""

new_bill_start = """                    <!-- 1. Restaurant Name: 13.7pt, font-weight 700, stroke 0.25px -->
                    <div style="text-align:center; font-size:13.7pt; line-height:1.2; font-weight:700; -webkit-text-stroke:0.25px #000000; margin-bottom:8.0pt; width:100%;">
                        ${storeName}
                    </div>

                    <!-- 2. GSTIN: 11.5pt, font-weight 700, stroke 0.35px matched to Crafty Bean weight -->
                    <div style="text-align:center; font-size:11.5pt; line-height:1.2; font-weight:700; -webkit-text-stroke:0.35px #000000; letter-spacing:0.5px; margin-bottom:8.5pt; width:100%;">
                        ${cityGstin}
                    </div>

                    <!-- Safe Printable Width: 195pt (with 12pt left margin, 19.77pt right safety margin preventing right edge cutting) -->
                    <!-- Decreased weight of other text by 10%: stroke reduced to 0.06px, font-weight 450 -->
                    <div style="width:195pt; margin-left:12pt; -webkit-text-stroke:0.06px #000000;">"""

if old_bill_start in app_code:
    app_code = app_code.replace(old_bill_start, new_bill_start)
    print("Replaced bill header weights")
else:
    print("WARNING: old_bill_start not found directly")

# In items rendering inside generateBillHtml, change font-weight from 500 to 450:
app_code = app_code.replace(
    '<div style="display:flex; align-items:flex-start; margin-bottom:6.0pt; font-size:12.0pt; line-height:14.2pt; font-weight:500;">',
    '<div style="display:flex; align-items:flex-start; margin-bottom:6.0pt; font-size:12.0pt; line-height:14.2pt; font-weight:450;">'
)

# In order details, table headers, subtotal, taxes: change font-weight from 500 to 450
app_code = app_code.replace(
    'font-size:12.0pt; line-height:14.2pt; font-weight:500;',
    'font-size:12.0pt; line-height:14.2pt; font-weight:450;'
)
app_code = app_code.replace(
    'font-size:11.4pt; line-height:11.4pt; font-weight:500;',
    'font-size:11.4pt; line-height:11.4pt; font-weight:450;'
)
app_code = app_code.replace(
    'font-size:10.5pt; line-height:10.5pt; font-weight:500;',
    'font-size:10.5pt; line-height:10.5pt; font-weight:450;'
)

with open(app_path, 'w', encoding='utf-8') as f:
    f.write(app_code)
print("Updated app.js successfully")

# 2. Update index.html
index_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\index.html'
with open(index_path, 'r', encoding='utf-8') as f:
    index_code = f.read()

index_code = index_code.replace('<title>Spotify</title>', '<title> </title>')
index_code = re.sub(r'app\.js\?v=[\d\.]+', 'app.js?v=6.4', index_code)

with open(index_path, 'w', encoding='utf-8') as f:
    f.write(index_code)
print("Updated index.html successfully")
