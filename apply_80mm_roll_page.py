app_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js'
with open(app_path, 'r', encoding='utf-8') as f:
    text = f.read()

# Replace size: 80mm auto; with size: 80mm 297mm;
text = text.replace('size: 80mm auto;', 'size: 80mm 297mm;')

with open(app_path, 'w', encoding='utf-8') as f:
    f.write(text)
print('Updated app.js @page size to 80mm 297mm')

css_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\style.css'
with open(css_path, 'r', encoding='utf-8') as f:
    css_text = f.read()

css_text = css_text.replace('@page {\n        margin: 0;\n        size: auto;\n    }', '@page {\n        margin: 0;\n        size: 80mm 297mm;\n    }')
css_text = css_text.replace('size: auto;', 'size: 80mm 297mm;')

with open(css_path, 'w', encoding='utf-8') as f:
    f.write(css_text)
print('Updated style.css @page size to 80mm 297mm')
