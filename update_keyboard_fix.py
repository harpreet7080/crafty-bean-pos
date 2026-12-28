import re

pos_dir = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos'
index_path = f'{pos_dir}\\index.html'
app_path = f'{pos_dir}\\app.js'

# 1. Update index.html: make stealth-touch-keypad visible by default on lock screen
with open(index_path, 'r', encoding='utf-8') as f:
    index_html = f.read()

index_html = index_html.replace(
    '<div id="stealth-touch-keypad" class="stealth-touch-keypad hidden">',
    '<div id="stealth-touch-keypad" class="stealth-touch-keypad">'
)

with open(index_path, 'w', encoding='utf-8') as f:
    f.write(index_html)
print("Updated index.html: stealth-touch-keypad made visible by default.")

# 2. Update app.js
with open(app_path, 'r', encoding='utf-8') as f:
    app_js = f.read()

# Replace setupVirtualKeyboard implementation
old_vk_start = "// TOUCHSCREEN ON-SCREEN VIRTUAL KEYBOARD CONTROLLER"
old_vk_end = "// End of setupVirtualKeyboard"

# Let's inspect where setupVirtualKeyboard ends in app.js
