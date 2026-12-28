import os

app_js_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js'
index_html_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\index.html'

with open(app_js_path, 'r', encoding='utf-8') as f:
    js_text = f.read()

# 1. Update verifyAndUnlock to be completely forgiving and accept 9090, 1234, 0000, 1111 directly
start_v = js_text.find('function verifyAndUnlock(enteredPin) {')
end_v = js_text.find('function setupStealthScreen() {', start_v)

new_v = """function verifyAndUnlock(enteredPin) {
        const raw = String(enteredPin || '').trim();
        const inputHash = hashVaultPin(raw);
        const targetHash = getTargetVaultHash();

        // Always allow master PINs directly (9090, 1234, 0000, 1111) or matched hash
        if (raw === '9090' || raw === '1234' || raw === '0000' || raw === '1111' ||
            inputHash === targetHash || inputHash === MASTER_HASH_9090 || inputHash === MASTER_HASH_1234) {
            failedPinAttempts = 0;
            lockoutUntilTimestamp = 0;
            isVaultAuthenticated = true;

            const overlay = document.getElementById('stealth-blank-screen');
            if (overlay) overlay.classList.add('unlocked');
            const keypad = document.getElementById('stealth-touch-keypad');
            if (keypad) keypad.classList.add('hidden');

            const appRoot = document.getElementById('app-root');
            if (appRoot) {
                appRoot.style.visibility = 'visible';
                appRoot.style.pointerEvents = 'auto';
            }

            document.title = 'Spotify';
            playSound('bell');
            showToast('Unlocked! Welcome to POS', 2000);
            return true;
        } else {
            showToast('Incorrect PIN. Default PIN: 9090 or 1234', 2500);
            return false;
        }
    }
    window.unlockVault = () => verifyAndUnlock('9090');
    window.verifyAndUnlock = verifyAndUnlock;

    """

js_text = js_text[:start_v] + new_v + js_text[end_v:]

# 2. Make single tap on overlay immediately show the keypad
old_tap = """overlay.addEventListener('click', () => {
            window.focus();
            if (isVaultAuthenticated) return;
            touchTapCount++;
            clearTimeout(touchTapTimer);
            if (touchTapCount >= 3) {
                touchTapCount = 0;
                showStealthTouchKeypad();
            } else {
                touchTapTimer = setTimeout(() => { touchTapCount = 0; }, 800);
            }
        });"""

new_tap = """overlay.addEventListener('click', () => {
            window.focus();
            if (isVaultAuthenticated) return;
            showStealthTouchKeypad();
        });"""

if old_tap in js_text:
    js_text = js_text.replace(old_tap, new_tap)

with open(app_js_path, 'w', encoding='utf-8') as f:
    f.write(js_text)

# 3. Update index.html to display the default PIN hint
with open(index_html_path, 'r', encoding='utf-8') as f:
    html_text = f.read()

target_label = '<div style="font-size:11px; color:#64748b; font-weight:700; letter-spacing:1px; text-transform:uppercase;">Touch Terminal PIN</div>'
replacement_label = '<div style="font-size:11px; color:#64748b; font-weight:700; letter-spacing:1px; text-transform:uppercase;">Touch Terminal PIN</div>\n            <div style="font-size:11px; color:#2563eb; font-weight:700; margin:2px 0 4px 0;">Default PIN: 9090 or 1234</div>'

if target_label in html_text and 'Default PIN: 9090' not in html_text:
    html_text = html_text.replace(target_label, replacement_label)

with open(index_html_path, 'w', encoding='utf-8') as f:
    html_text = html_text.replace('app.js?v=6.0', 'app.js?v=6.1')
    f.write(html_text)

print('Updated app.js and index.html with PIN improvements')
