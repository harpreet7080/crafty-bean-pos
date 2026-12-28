import re

pos_dir = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos'
index_path = f'{pos_dir}\\index.html'
style_path = f'{pos_dir}\\style.css'

# Enhanced keyboard CSS with distinct separated buttons, 3D tactile elevation, and clean gaps
vk_css = """
/* ================= TOUCHSCREEN VIRTUAL KEYBOARD SEPARATED BUTTONS ================= */
.virtual-keyboard-panel {
    background: #0b1120 !important;
    border-top: 2px solid #1e293b !important;
    padding: 10px 14px 16px 14px !important;
}

.vk-keys-container,
.vk-qwerty-layout {
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    max-width: 1020px !important;
    width: 100% !important;
    margin: 0 auto !important;
}

.vk-row {
    display: flex !important;
    gap: 8px !important;
    justify-content: center !important;
    width: 100% !important;
}

.vk-key {
    flex: 1 !important;
    min-width: 34px !important;
    height: 48px !important;
    background: #334155 !important;
    color: #ffffff !important;
    border: 1.5px solid #475569 !important;
    border-radius: 8px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    font-size: 17px !important;
    font-weight: 700 !important;
    cursor: pointer !important;
    touch-action: manipulation !important;
    user-select: none !important;
    -webkit-user-select: none !important;
    box-shadow: 0 3px 0 #1e293b, 0 3px 6px rgba(0, 0, 0, 0.35) !important;
    transition: background 0.08s, transform 0.06s, box-shadow 0.06s !important;
}

.vk-key:hover {
    background: #475569 !important;
    border-color: #64748b !important;
}

.vk-key:active,
.vk-key.active,
.vk-key.vk-pressed {
    background: #2563eb !important;
    border-color: #1d4ed8 !important;
    transform: translateY(2px) !important;
    box-shadow: 0 1px 0 #1e293b !important;
}

/* Functional Keys */
.vk-key-fn {
    background: #475569 !important;
    color: #e2e8f0 !important;
    border-color: #64748b !important;
}

.vk-key-shift {
    flex: 1.4 !important;
}

.vk-key-shift.shift-active {
    background: #2563eb !important;
    border-color: #1d4ed8 !important;
    color: #ffffff !important;
}

.vk-key-backspace {
    flex: 1.6 !important;
    background: #dc2626 !important;
    border-color: #b91c1c !important;
    color: #ffffff !important;
    box-shadow: 0 3px 0 #991b1b, 0 3px 6px rgba(0, 0, 0, 0.35) !important;
}

.vk-key-space {
    flex: 4.8 !important;
    background: #334155 !important;
    border-color: #475569 !important;
    color: #94a3b8 !important;
    font-size: 13px !important;
    letter-spacing: 1.5px !important;
}

.vk-key-done {
    flex: 2 !important;
    background: linear-gradient(135deg, #0284c7, #0369a1) !important;
    border-color: #0284c7 !important;
    color: #ffffff !important;
    font-weight: 800 !important;
    font-size: 15px !important;
    box-shadow: 0 3px 0 #075985, 0 3px 6px rgba(0, 0, 0, 0.35) !important;
}

.vk-numpad-grid {
    display: grid !important;
    grid-template-columns: repeat(4, 1fr) !important;
    gap: 10px !important;
    max-width: 480px !important;
    width: 100% !important;
    margin: 0 auto !important;
}

.vk-numpad-grid .vk-key {
    height: 54px !important;
    font-size: 21px !important;
}
"""

# 1. Update style.css
with open(style_path, 'r', encoding='utf-8') as f:
    style_content = f.read()

# Replace or append
style_content += "\n\n" + vk_css
with open(style_path, 'w', encoding='utf-8') as f:
    f.write(style_content)
print("Appended separated button styles to style.css")

# 2. Update index.html
with open(index_path, 'r', encoding='utf-8') as f:
    index_content = f.read()

# Inject into head style block so it applies instantly even with cached CSS
style_close_tag = '</style>'
index_content = index_content.replace(style_close_tag, vk_css + '\n' + style_close_tag, 1)

# Bump version to v9.0
index_content = re.sub(r'style\.css\?v=[0-9.]+', 'style.css?v=9.0', index_content)
index_content = re.sub(r'app\.js\?v=[0-9.]+', 'app.js?v=9.0', index_content)

with open(index_path, 'w', encoding='utf-8') as f:
    f.write(index_content)
print("Injected separated button styles and bumped to v9.0 in index.html")
