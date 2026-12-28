const fs = require('fs');
let code = fs.readFileSync('app.js', 'utf8');
const isCRLF = code.includes('\r\n');
if (isCRLF) {
    code = code.replace(/\r\n/g, '\n');
}

const oldInsertChar = `        function insertChar(char) {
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
        }`;

const newInsertChar = `        function insertChar(char) {
            const input = getActiveTarget();
            if (!input) return;

            const isNumber = (input.type || '').toLowerCase() === 'number';
            if (isNumber) {
                input.value = (input.value || '') + char;
            } else {
                try {
                    const start = input.selectionStart != null ? input.selectionStart : input.value.length;
                    const end = input.selectionEnd != null ? input.selectionEnd : input.value.length;
                    const text = input.value || '';
                    input.value = text.substring(0, start) + char + text.substring(end);
                    const next = start + char.length;
                    if (typeof input.setSelectionRange === 'function') {
                        try { input.setSelectionRange(next, next); } catch (_) {}
                    }
                } catch (_) {
                    input.value = (input.value || '') + char;
                }
            }

            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            input.dispatchEvent(new KeyboardEvent('keyup', { key: char, bubbles: true }));
            updatePreview();
        }`;

const oldHandleBackspace = `        function handleBackspace() {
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
        }`;

const newHandleBackspace = `        function handleBackspace() {
            const input = getActiveTarget();
            if (!input) return;

            const isNumber = (input.type || '').toLowerCase() === 'number';
            if (isNumber) {
                input.value = (input.value || '').slice(0, -1);
            } else {
                try {
                    const start = input.selectionStart != null ? input.selectionStart : input.value.length;
                    const end = input.selectionEnd != null ? input.selectionEnd : input.value.length;
                    const text = input.value || '';
                    if (start !== end) {
                        input.value = text.substring(0, start) + text.substring(end);
                        if (typeof input.setSelectionRange === 'function') {
                            try { input.setSelectionRange(start, start); } catch (_) {}
                        }
                    } else if (start > 0) {
                        input.value = text.substring(0, start - 1) + text.substring(end);
                        if (typeof input.setSelectionRange === 'function') {
                            try { input.setSelectionRange(start - 1, start - 1); } catch (_) {}
                        }
                    }
                } catch (_) {
                    input.value = (input.value || '').slice(0, -1);
                }
            }

            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Backspace', bubbles: true }));
            updatePreview();
        }`;

if (!code.includes(oldInsertChar)) {
    console.error('oldInsertChar not found in app.js!');
    process.exit(1);
}
if (!code.includes(oldHandleBackspace)) {
    console.error('oldHandleBackspace not found in app.js!');
    process.exit(1);
}

code = code.replace(oldInsertChar, newInsertChar);
code = code.replace(oldHandleBackspace, newHandleBackspace);
code = code.replace('now - lastKeyExecutionTime < 130', 'now - lastKeyExecutionTime < 180');
code = code.replace('Date.now() - lastKeyPointerTime < 600', 'Date.now() - lastKeyPointerTime < 800');

if (isCRLF) {
    code = code.replace(/\n/g, '\r\n');
}

fs.writeFileSync('app.js', code, 'utf8');
fs.writeFileSync('js/app.js', code, 'utf8');
console.log('Successfully updated app.js and js/app.js with single-input safe logic!');
