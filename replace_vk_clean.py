with open('app.js', 'r', encoding='utf-8') as f:
    code = f.read()

start_marker = "// -------------------------------------------------------------\n    // -------------------------------------------------------------\n    // TOUCHSCREEN ON-SCREEN VIRTUAL KEYBOARD CONTROLLER"
if start_marker not in code:
    start_marker = "// TOUCHSCREEN ON-SCREEN VIRTUAL KEYBOARD CONTROLLER"

end_marker = "    // -------------------------------------------------------------\n    // VAULT SECURITY & CRYPTOGRAPHIC PIN ENGINE (SALTED SHA-256)"

start_idx = code.find(start_marker)
end_idx = code.find(end_marker)

print(f"Indices: start={start_idx}, end={end_idx}")

new_vk = """    // -------------------------------------------------------------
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

        // Prevent virtual keyboard from stealing focus on desktop mouse click
        panel.addEventListener('mousedown', (e) => {
            e.preventDefault();
        });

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
            const searchInp = document.getElementById('input-item-search');
            if (searchInp && isEditableInput(searchInp)) {
                vk.currentInput = searchInp;
                return vk.currentInput;
            }
            return null;
        }

        // Auto-popup immediately on pointerdown/touch or click of any editable input/textarea
        document.addEventListener('pointerdown', (e) => {
            if (e.target.closest('#pos-virtual-keyboard') || e.target.closest('#btn-nav-keyboard')) {
                return;
            }
            const editable = isEditableInput(e.target) ? e.target : e.target.closest('input, textarea');
            if (editable && isEditableInput(editable)) {
                openVirtualKeyboard(editable);
                return;
            }
            if (vk.visible) {
                closeVirtualKeyboard();
            }
        });

        document.addEventListener('focus', (e) => {
            if (!vk.enabled) return;
            if (isEditableInput(e.target)) {
                openVirtualKeyboard(e.target);
            }
        }, true);

        document.addEventListener('click', (e) => {
            if (!vk.enabled) return;
            const editable = isEditableInput(e.target) ? e.target : e.target.closest('input, textarea');
            if (editable && isEditableInput(editable)) {
                openVirtualKeyboard(editable);
            }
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
                const symRow3 = ['!', '"', String.fromCharCode(39), ':', ';', '/', '?', ',', '.'];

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
        window.posVirtualKeyboard = {
            show: openVirtualKeyboard,
            hide: closeVirtualKeyboard,
            getState: () => ({ ...vk }),
            insert: insertChar,
            backspace: handleBackspace,
            clear: () => {
                const target = getActiveTarget();
                if (target) {
                    target.value = '';
                    target.dispatchEvent(new Event('input', { bubbles: true }));
                    updatePreview();
                }
            },
            done: handleDone,
            setLayout: (l) => {
                vk.layout = l;
                if (btnLayout) btnLayout.textContent = l === 'qwerty' ? '🔢 123' : '🔤 ABC';
                renderKeyboardKeys();
            }
        };
    }

"""

if start_idx != -1 and end_idx != -1:
    code = code[:start_idx] + new_vk + code[end_idx:]
    with open('app.js', 'w', encoding='utf-8') as f:
        f.write(code)
    print("SUCCESS: setupVirtualKeyboard completely replaced with robust touch+mouse version.")
else:
    print(f"FAILED: start_idx={start_idx}, end_idx={end_idx}")
