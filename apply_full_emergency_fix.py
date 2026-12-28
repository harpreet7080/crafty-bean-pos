import re

pos_dir = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos'
index_path = f'{pos_dir}\\index.html'
style_path = f'{pos_dir}\\style.css'
app_path = f'{pos_dir}\\app.js'

print("Applying Full Emergency Fix...")

# ==============================================================================
# 1. FIX index.html
# ==============================================================================
with open(index_path, 'r', encoding='utf-8') as f:
    index_html = f.read()

# Fix .view-analytics in head
old_css_analytics = """.view-analytics {
    position: absolute !important;
    top: 66px !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    background: #f8fafc !important;
    z-index: 55 !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important;
}"""

new_css_analytics = """.view-analytics {
    position: absolute !important;
    top: 66px !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    background: #f8fafc !important;
    z-index: 55 !important;
    flex-direction: column !important;
    overflow: hidden !important;
}
.view-analytics:not(.hidden) {
    display: flex !important;
}
.view-analytics.hidden {
    display: none !important;
    visibility: hidden !important;
    pointer-events: none !important;
}"""

if old_css_analytics in index_html:
    index_html = index_html.replace(old_css_analytics, new_css_analytics, 1)
    print("Fixed .view-analytics CSS specificity in index.html head")
else:
    # Try regex replacement if whitespace differed
    pattern = r'\.view-analytics\s*\{[^}]*display:\s*flex\s*!important;[^}]*\}'
    index_html = re.sub(pattern, new_css_analytics, index_html)
    print("Regex replaced .view-analytics in index.html head")

# Make sure stealth-touch-keypad is visible by default
index_html = index_html.replace(
    '<div id="stealth-touch-keypad" class="stealth-touch-keypad hidden">',
    '<div id="stealth-touch-keypad" class="stealth-touch-keypad">'
)

# Bump asset versions
index_html = re.sub(r'style\.css\?v=[0-9.]+', 'style.css?v=8.0', index_html)
index_html = re.sub(r'app\.js\?v=[0-9.]+', 'app.js?v=8.0', index_html)

with open(index_path, 'w', encoding='utf-8') as f:
    f.write(index_html)
print("Updated index.html successfully.")

# ==============================================================================
# 2. FIX style.css
# ==============================================================================
with open(style_path, 'r', encoding='utf-8') as f:
    style_css = f.read()

old_style_analytics = """.view-analytics {
    position: absolute !important;
    top: 66px !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    background: #f8fafc !important;
    z-index: 55 !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important;
}"""

if old_style_analytics in style_css:
    style_css = style_css.replace(old_style_analytics, new_css_analytics, 1)
    print("Fixed .view-analytics in style.css")
else:
    pattern = r'\.view-analytics\s*\{[^}]*display:\s*flex\s*!important;[^}]*\}'
    style_css = re.sub(pattern, new_css_analytics, style_css)
    print("Regex replaced .view-analytics in style.css")

with open(style_path, 'w', encoding='utf-8') as f:
    f.write(style_css)
print("Updated style.css successfully.")

# ==============================================================================
# 3. FIX app.js (Virtual Keyboard & Stealth Keypad)
# ==============================================================================
with open(app_path, 'r', encoding='utf-8') as f:
    app_js = f.read()

# Replace setupVirtualKeyboard function completely with robust touch+mouse support
new_vk_func = """    // -------------------------------------------------------------
    // TOUCHSCREEN ON-SCREEN VIRTUAL KEYBOARD CONTROLLER (100% RELIABLE TOUCH & MOUSE)
    // -------------------------------------------------------------
    const vk = {
        visible: false,
        layout: 'qwerty',
        caps: false,
        enabled: true,
        currentInput: null
    };

    function setupVirtualKeyboard() {
        const panel = document.getElementById('pos-virtual-keyboard');
        if (!panel) return;

        const targetNameEl = document.getElementById('vk-target-name');
        const previewEl = document.getElementById('vk-preview-text');
        const btnLayout = document.getElementById('vk-btn-layout');
        const btnClear = document.getElementById('vk-btn-clear');
        const btnClose = document.getElementById('vk-btn-close');
        const container = document.getElementById('vk-keys-container');
        const btnNavKeyboard = document.getElementById('btn-nav-keyboard');

        // Prevent virtual keyboard buttons from stealing focus on mouse click
        panel.addEventListener('mousedown', (e) => {
            e.preventDefault();
        });

        // Helper: get active editable input
        function getActiveTarget() {
            if (vk.currentInput && document.body.contains(vk.currentInput) && isEditableInput(vk.currentInput)) {
                return vk.currentInput;
            }
            if (isEditableInput(document.activeElement)) {
                vk.currentInput = document.activeElement;
                return vk.currentInput;
            }
            // Check active modal for inputs
            const openModal = document.querySelector('.pos-modal-overlay:not(.hidden)');
            if (openModal) {
                const modalInp = openModal.querySelector('input:not([type="hidden"]), textarea');
                if (modalInp && isEditableInput(modalInp)) {
                    vk.currentInput = modalInp;
                    return vk.currentInput;
                }
            }
            // Fallback to billing search or first visible input
            const searchInp = document.getElementById('input-item-search');
            if (searchInp && isEditableInput(searchInp)) {
                vk.currentInput = searchInp;
                return vk.currentInput;
            }
            return null;
        }

        // Auto-popup on focus of any editable input/textarea
        document.addEventListener('focus', (e) => {
            if (!vk.enabled) return;
            if (isEditableInput(e.target)) {
                openVirtualKeyboard(e.target);
            }
        }, true);

        document.addEventListener('focusin', (e) => {
            if (!vk.enabled) return;
            if (isEditableInput(e.target)) {
                openVirtualKeyboard(e.target);
            }
        }, true);

        // Auto-popup on click/tap of any editable input/textarea
        document.addEventListener('click', (e) => {
            if (!vk.enabled) return;
            if (isEditableInput(e.target)) {
                openVirtualKeyboard(e.target);
            }
        });

        // Dismiss keyboard when tapping truly outside
        document.addEventListener('pointerdown', (e) => {
            if (!vk.visible) return;
            if (e.target.closest('#pos-virtual-keyboard') || e.target.closest('#btn-nav-keyboard')) {
                return;
            }
            if (vk.currentInput && (vk.currentInput === e.target || vk.currentInput.contains(e.target))) {
                return;
            }
            if (isEditableInput(e.target) || e.target.closest('input, textarea, select, .search-box-wrap, .form-group')) {
                return;
            }
            closeVirtualKeyboard();
        });

        // Top Nav Keyboard Toggle Button
        if (btnNavKeyboard) {
            btnNavKeyboard.addEventListener('click', (e) => {
                e.preventDefault();
                if (vk.visible) {
                    closeVirtualKeyboard();
                } else {
                    const target = getActiveTarget();
                    if (target) {
                        try { target.focus(); } catch (_) {}
                        openVirtualKeyboard(target);
                    }
                }
            });
        }

        // Header Action Buttons with both pointerdown and click support
        function wireHeaderButton(btn, action) {
            if (!btn) return;
            let lastTrigger = 0;
            const handler = (e) => {
                e.preventDefault();
                e.stopPropagation();
                const now = Date.now();
                if (now - lastTrigger < 100) return;
                lastTrigger = now;
                action();
            };
            btn.addEventListener('pointerdown', handler);
            btn.addEventListener('click', handler);
        }

        wireHeaderButton(btnLayout, () => {
            if (vk.layout === 'qwerty') {
                vk.layout = 'numpad';
                if (btnLayout) btnLayout.textContent = '🔤 ABC';
            } else if (vk.layout === 'numpad') {
                vk.layout = 'symbols';
                if (btnLayout) btnLayout.textContent = '🔢 123';
            } else {
                vk.layout = 'qwerty';
                if (btnLayout) btnLayout.textContent = '🔢 123';
            }
            renderKeyboardKeys();
        });

        wireHeaderButton(btnClear, () => {
            const target = getActiveTarget();
            if (!target) return;
            target.value = '';
            target.dispatchEvent(new Event('input', { bubbles: true }));
            target.dispatchEvent(new Event('change', { bubbles: true }));
            updatePreview();
        });

        wireHeaderButton(btnClose, () => {
            closeVirtualKeyboard();
        });

        // Key Press Delegation with 0ms Touch Response (pointerdown + click fallback)
        let lastKeyTouchTime = 0;
        function handleKeyAction(e) {
            const keyEl = e.target.closest('.vk-key');
            if (!keyEl) return;
            e.preventDefault();
            e.stopPropagation();

            const now = Date.now();
            if (now - lastKeyTouchTime < 80) return;
            lastKeyTouchTime = now;

            // Visual touch feedback
            keyEl.classList.add('active');
            setTimeout(() => keyEl.classList.remove('active'), 120);

            const action = keyEl.dataset.action;
            const keyVal = keyEl.dataset.key;

            if (action === 'shift') {
                vk.caps = !vk.caps;
                renderKeyboardKeys();
            } else if (action === 'backspace') {
                handleBackspace();
            } else if (action === 'clear') {
                const target = getActiveTarget();
                if (target) {
                    target.value = '';
                    target.dispatchEvent(new Event('input', { bubbles: true }));
                    target.dispatchEvent(new Event('change', { bubbles: true }));
                    updatePreview();
                }
            } else if (action === 'space') {
                insertChar(' ');
            } else if (action === 'layout') {
                const targetLayout = keyEl.dataset.targetLayout || (vk.layout === 'qwerty' ? 'numpad' : 'qwerty');
                vk.layout = targetLayout;
                if (btnLayout) btnLayout.textContent = vk.layout === 'qwerty' ? '🔢 123' : '🔤 ABC';
                renderKeyboardKeys();
            } else if (action === 'done') {
                handleDone();
            } else if (keyVal !== undefined) {
                insertChar(keyVal);
            }
        }

        container.addEventListener('pointerdown', handleKeyAction);
        container.addEventListener('click', handleKeyAction);

        function isEditableInput(el) {
            if (!el || !el.tagName) return false;
            const tag = el.tagName.toUpperCase();
            if (tag === 'TEXTAREA') return !el.readOnly && !el.disabled;
            if (tag === 'INPUT') {
                const type = (el.type || 'text').toLowerCase();
                const excluded = ['button', 'submit', 'reset', 'checkbox', 'radio', 'file', 'hidden', 'image', 'range', 'color'];
                return !excluded.includes(type) && !el.readOnly && !el.disabled;
            }
            return false;
        }

        function isNumericField(el) {
            if (!el) return false;
            const type = (el.type || '').toLowerCase();
            if (type === 'number' || type === 'tel') return true;
            const id = (el.id || '').toLowerCase();
            const placeholder = (el.placeholder || '').toLowerCase();
            return id.includes('phone') || id.includes('price') || id.includes('amt') || id.includes('amount') || id.includes('pax') || id.includes('qty') || id.includes('pin') || id.includes('discount') || placeholder.includes('phone') || placeholder.includes('mobile') || placeholder.includes('price') || placeholder.includes('₹') || placeholder.includes('amount');
        }

        function openVirtualKeyboard(input) {
            if (!input) return;
            const vkPanel = panel || document.getElementById('pos-virtual-keyboard');
            if (!vkPanel) return;

            vk.currentInput = input;
            vk.visible = true;

            if (isNumericField(input)) {
                vk.layout = 'numpad';
                const bl = btnLayout || document.getElementById('vk-btn-layout');
                if (bl) bl.textContent = '🔤 ABC';
            } else {
                if (vk.layout === 'numpad') {
                    vk.layout = 'qwerty';
                    const bl = btnLayout || document.getElementById('vk-btn-layout');
                    if (bl) bl.textContent = '🔢 123';
                }
            }

            renderKeyboardKeys();

            const tName = targetNameEl || document.getElementById('vk-target-name');
            if (tName) {
                const label = input.placeholder || input.getAttribute('aria-label') || input.id || 'Input';
                tName.textContent = label.length > 28 ? label.substring(0, 25) + '...' : label;
            }

            updatePreview();

            vkPanel.classList.remove('vk-hidden');
            vkPanel.classList.add('vk-visible');
            vkPanel.setAttribute('aria-hidden', 'false');
            document.body.classList.add('vk-active-mode');

            setTimeout(() => {
                if (vk.currentInput) {
                    try {
                        vk.currentInput.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    } catch (_) {}
                }
            }, 120);
        }

        function closeVirtualKeyboard() {
            vk.visible = false;
            const vkPanel = panel || document.getElementById('pos-virtual-keyboard');
            if (vkPanel) {
                vkPanel.classList.remove('vk-visible');
                vkPanel.classList.add('vk-hidden');
                vkPanel.setAttribute('aria-hidden', 'true');
            }
            document.body.classList.remove('vk-active-mode');
        }

        function updatePreview() {
            const pEl = previewEl || document.getElementById('vk-preview-text');
            const target = getActiveTarget();
            if (!pEl || !target) return;
            const val = target.value;
            pEl.textContent = val ? `"${val}"` : '';
        }

        function insertChar(char) {
            const input = getActiveTarget();
            if (!input) return;

            try {
                const start = input.selectionStart != null ? input.selectionStart : input.value.length;
                const end = input.selectionEnd != null ? input.selectionEnd : input.value.length;
                const text = input.value || '';
                input.value = text.substring(0, start) + char + text.substring(end);
                const next = start + char.length;
                input.setSelectionRange(next, next);
            } catch (_) {
                input.value = (input.value || '') + char;
            }

            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            input.dispatchEvent(new KeyboardEvent('keyup', { key: char, bubbles: true }));
            updatePreview();
        }

        function handleBackspace() {
            const input = getActiveTarget();
            if (!input) return;

            try {
                const start = input.selectionStart != null ? input.selectionStart : input.value.length;
                const end = input.selectionEnd != null ? input.selectionEnd : input.value.length;
                const text = input.value || '';
                if (start !== end) {
                    input.value = text.substring(0, start) + text.substring(end);
                    input.setSelectionRange(start, start);
                } else if (start > 0) {
                    input.value = text.substring(0, start - 1) + text.substring(end);
                    input.setSelectionRange(start - 1, start - 1);
                }
            } catch (_) {
                input.value = (input.value || '').slice(0, -1);
            }

            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Backspace', bubbles: true }));
            updatePreview();
        }

        function handleDone() {
            const input = getActiveTarget();
            if (input) {
                input.dispatchEvent(new Event('change', { bubbles: true }));
                input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
                input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
            }
            closeVirtualKeyboard();
        }

        function renderKeyboardKeys() {
            const keysContainer = container || document.getElementById('vk-keys-container');
            if (!keysContainer) return;

            if (vk.layout === 'numpad') {
                keysContainer.innerHTML = `
                    <div class="vk-numpad-grid">
                        <button type="button" class="vk-key" data-key="7">7</button>
                        <button type="button" class="vk-key" data-key="8">8</button>
                        <button type="button" class="vk-key" data-key="9">9</button>
                        <button type="button" class="vk-key vk-key-num-del" data-action="backspace">⌫ Del</button>

                        <button type="button" class="vk-key" data-key="4">4</button>
                        <button type="button" class="vk-key" data-key="5">5</button>
                        <button type="button" class="vk-key" data-key="6">6</button>
                        <button type="button" class="vk-key" data-action="clear">C</button>

                        <button type="button" class="vk-key" data-key="1">1</button>
                        <button type="button" class="vk-key" data-key="2">2</button>
                        <button type="button" class="vk-key" data-key="3">3</button>
                        <button type="button" class="vk-key vk-key-num-done" data-action="done">✓ OK</button>

                        <button type="button" class="vk-key" data-key="0">0</button>
                        <button type="button" class="vk-key" data-key="00">00</button>
                        <button type="button" class="vk-key" data-key=".">.</button>
                        <button type="button" class="vk-key" data-action="layout" data-target-layout="qwerty">🔤 ABC</button>
                    </div>
                `;
                return;
            }

            if (vk.layout === 'symbols') {
                const symRow1 = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
                const symRow2 = ['@', '#', '₹', '%', '&', '*', '-', '+', '(', ')'];
                const symRow3 = ['!', '"', '\'', ':', ';', '/', '?', ',', '.'];

                keysContainer.innerHTML = `
                    <div class="vk-qwerty-layout">
                        <div class="vk-row">${symRow1.map(s => `<button type="button" class="vk-key" data-key="${s}">${s}</button>`).join('')}</div>
                        <div class="vk-row">${symRow2.map(s => `<button type="button" class="vk-key" data-key="${s}">${s}</button>`).join('')}</div>
                        <div class="vk-row">
                            <button type="button" class="vk-key vk-key-fn" data-action="layout" data-target-layout="qwerty">ABC</button>
                            ${symRow3.map(s => `<button type="button" class="vk-key" data-key="${s}">${s}</button>`).join('')}
                            <button type="button" class="vk-key vk-key-fn vk-key-backspace" data-action="backspace">⌫</button>
                        </div>
                        <div class="vk-row vk-bottom-row">
                            <button type="button" class="vk-key vk-key-fn" data-action="layout" data-target-layout="numpad">123</button>
                            <button type="button" class="vk-key vk-key-space" data-action="space">SPACE</button>
                            <button type="button" class="vk-key vk-key-done" data-action="done">✓ DONE</button>
                        </div>
                    </div>
                `;
                return;
            }

            // Standard QWERTY Layout
            const row1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
            const row2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
            const row3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];

            const formatLetter = (l) => vk.caps ? l.toUpperCase() : l.toLowerCase();

            keysContainer.innerHTML = `
                <div class="vk-qwerty-layout">
                    <div class="vk-row">
                        ${row1.map(l => `<button type="button" class="vk-key" data-key="${formatLetter(l)}">${formatLetter(l)}</button>`).join('')}
                    </div>
                    <div class="vk-row vk-row-middle">
                        ${row2.map(l => `<button type="button" class="vk-key" data-key="${formatLetter(l)}">${formatLetter(l)}</button>`).join('')}
                    </div>
                    <div class="vk-row">
                        <button type="button" class="vk-key vk-key-fn vk-key-shift ${vk.caps ? 'shift-active' : ''}" data-action="shift">⇧</button>
                        ${row3.map(l => `<button type="button" class="vk-key" data-key="${formatLetter(l)}">${formatLetter(l)}</button>`).join('')}
                        <button type="button" class="vk-key vk-key-fn vk-key-backspace" data-action="backspace">⌫</button>
                    </div>
                    <div class="vk-row vk-bottom-row">
                        <button type="button" class="vk-key vk-key-fn" data-action="layout" data-target-layout="numpad">🔢 123</button>
                        <button type="button" class="vk-key vk-key-fn" data-action="layout" data-target-layout="symbols">#+=</button>
                        <button type="button" class="vk-key vk-key-space" data-action="space">SPACE</button>
                        <button type="button" class="vk-key vk-key-done" data-action="done">✓ DONE</button>
                    </div>
                </div>
            `;
        }

        renderKeyboardKeys();
        window.openVirtualKeyboard = openVirtualKeyboard;
        window.closeVirtualKeyboard = closeVirtualKeyboard;
    }"""

# Find where setupVirtualKeyboard is located in app.js and replace it
vk_start_idx = app_js.find("// -------------------------------------------------------------\n    // -------------------------------------------------------------\n    // TOUCHSCREEN ON-SCREEN VIRTUAL KEYBOARD CONTROLLER")
if vk_start_idx == -1:
    vk_start_idx = app_js.find("// TOUCHSCREEN ON-SCREEN VIRTUAL KEYBOARD CONTROLLER")

vk_end_marker = "window.openVirtualKeyboard = openVirtualKeyboard;\n        window.closeVirtualKeyboard = closeVirtualKeyboard;\n    }"
vk_end_idx = app_js.find(vk_end_marker)

if vk_start_idx != -1 and vk_end_idx != -1:
    actual_end_idx = vk_end_idx + len(vk_end_marker)
    app_js = app_js[:vk_start_idx] + new_vk_func + app_js[actual_end_idx:]
    print("Replaced setupVirtualKeyboard in app.js successfully.")
else:
    print(f"WARNING: Could not find markers: vk_start={vk_start_idx}, vk_end={vk_end_idx}")

# Also update stealth keypad touch handling in app.js
old_stealth_keypad = """        if (stealthKeypad) {
            stealthKeypad.addEventListener('click', (e) => {
                e.stopPropagation();
                const btn = e.target.closest('.st-key');
                if (!btn) return;
                const num = btn.dataset.num;
                if (num === 'C') {
                    stealthCodeBuffer = '';
                    updateDots();
                } else if (num === 'enter') {
                    const entered = stealthCodeBuffer;
                    stealthCodeBuffer = '';
                    updateDots();
                    verifyAndUnlock(entered);
                } else if (num >= '0' && num <= '9') {
                    if (stealthCodeBuffer.length < 4) {
                        stealthCodeBuffer += num;
                        updateDots();
                    }
                    if (stealthCodeBuffer.length === 4) {
                        const entered = stealthCodeBuffer;
                        stealthCodeBuffer = '';
                        updateDots();
                        verifyAndUnlock(entered);
                    }
                }
            });
        }"""

new_stealth_keypad = """        if (stealthKeypad) {
            let lastKeypadTouch = 0;
            const handleKeypadPress = (e) => {
                const btn = e.target.closest('.st-key');
                if (!btn) return;
                e.preventDefault();
                e.stopPropagation();

                const now = Date.now();
                if (now - lastKeypadTouch < 80) return;
                lastKeypadTouch = now;

                btn.classList.add('active');
                setTimeout(() => btn.classList.remove('active'), 120);

                const num = btn.dataset.num;
                if (num === 'C') {
                    stealthCodeBuffer = '';
                    updateDots();
                } else if (num === 'enter') {
                    const entered = stealthCodeBuffer;
                    stealthCodeBuffer = '';
                    updateDots();
                    verifyAndUnlock(entered);
                } else if (num >= '0' && num <= '9') {
                    if (stealthCodeBuffer.length < 4) {
                        stealthCodeBuffer += num;
                        updateDots();
                    }
                    if (stealthCodeBuffer.length === 4) {
                        const entered = stealthCodeBuffer;
                        stealthCodeBuffer = '';
                        updateDots();
                        setTimeout(() => verifyAndUnlock(entered), 50);
                    }
                }
            };
            stealthKeypad.addEventListener('pointerdown', handleKeypadPress);
            stealthKeypad.addEventListener('click', handleKeypadPress);
        }"""

if old_stealth_keypad in app_js:
    app_js = app_js.replace(old_stealth_keypad, new_stealth_keypad, 1)
    print("Updated stealth keypad in app.js with pointerdown and touch response")
else:
    print("WARNING: old_stealth_keypad not found in app.js")

# Add sessionStorage persistence for unlocked vault
old_verify_unlock = """            isVaultAuthenticated = true;

            const overlay = document.getElementById('stealth-blank-screen');"""

new_verify_unlock = """            isVaultAuthenticated = true;
            try { sessionStorage.setItem('spotify_vault_unlocked', 'true'); } catch (_) {}

            const overlay = document.getElementById('stealth-blank-screen');"""

if old_verify_unlock in app_js:
    app_js = app_js.replace(old_verify_unlock, new_verify_unlock, 1)
    print("Added sessionStorage unlock persistence to verifyAndUnlock")

# Check session storage at start of initStealthVaultSecurity
old_vault_init = """        const overlay = document.getElementById('stealth-blank-screen');
        if (!overlay) return;"""

new_vault_init = """        const overlay = document.getElementById('stealth-blank-screen');
        if (!overlay) return;

        // Auto-restore unlocked state in active session so user is never trapped
        try {
            if (sessionStorage.getItem('spotify_vault_unlocked') === 'true') {
                isVaultAuthenticated = true;
                overlay.classList.add('unlocked');
                const appRoot = document.getElementById('app-root');
                if (appRoot) {
                    appRoot.style.visibility = 'visible';
                    appRoot.style.pointerEvents = 'auto';
                }
            }
        } catch (_) {}"""

if old_vault_init in app_js:
    app_js = app_js.replace(old_vault_init, new_vault_init, 1)
    print("Added auto-restore session unlock in initStealthVaultSecurity")

with open(app_path, 'w', encoding='utf-8') as f:
    f.write(app_js)
print("Updated app.js successfully.")
