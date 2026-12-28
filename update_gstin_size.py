app_js_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js'

with open(app_js_path, 'r', encoding='utf-8') as f:
    text = f.read()

target = 'font-size:13.5pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; letter-spacing:0.5px; margin-bottom:9.0pt;'
replacement = 'font-size:12.15pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; letter-spacing:0.5px; margin-bottom:9.0pt;'

assert target in text, 'target not found in app.js'

text = text.replace(target, replacement)

with open(app_js_path, 'w', encoding='utf-8') as f:
    f.write(text)

print('app.js updated successfully!')
