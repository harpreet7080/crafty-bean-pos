const { app, BrowserWindow } = require('electron');
const path = require('path');

app.disableHardwareAcceleration();

app.whenReady().then(async () => {
    console.log('--- STARTING ELECTRON BUTTON & CLICK DEBUGGING ---');
    const win = new BrowserWindow({
        width: 1400,
        height: 800,
        show: false,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: false
        }
    });

    win.webContents.on('console-message', (event, level, message, line, sourceId) => {
        console.log(`[BROWSER CONSOLE ${level}]: ${message} (line ${line})`);
    });

    await win.loadFile(path.join(__dirname, 'index.html'));
    console.log('Loaded index.html');

    // 1. Try to unlock with 9090
    const unlockRes = await win.webContents.executeJavaScript(`
        (() => {
            try {
                if (typeof verifyAndUnlock === 'function') {
                    return verifyAndUnlock('9090');
                }
                return 'verifyAndUnlock not defined';
            } catch (err) {
                return 'Error: ' + err.message;
            }
        })()
    `);
    console.log('Unlock result:', unlockRes);

    await new Promise(r => setTimeout(r, 600));

    // 2. Check if stealth blank screen is still blocking
    const overlayStatus = await win.webContents.executeJavaScript(`
        (() => {
            const overlay = document.getElementById('stealth-blank-screen');
            const appRoot = document.getElementById('app-root');
            const vkPanel = document.getElementById('pos-virtual-keyboard');
            
            // Find top element under center of screen
            const elCenter = document.elementFromPoint(700, 400);
            const elNavHold = document.getElementById('btn-nav-hold');
            const rectHold = elNavHold ? elNavHold.getBoundingClientRect() : null;
            const topAtHold = rectHold ? document.elementFromPoint(rectHold.left + 5, rectHold.top + 5) : null;

            return {
                overlayUnlocked: overlay ? overlay.classList.contains('unlocked') : 'no overlay',
                overlayDisplay: overlay ? window.getComputedStyle(overlay).display : '',
                overlayVisibility: overlay ? window.getComputedStyle(overlay).visibility : '',
                overlayPointerEvents: overlay ? window.getComputedStyle(overlay).pointerEvents : '',
                appRootVisibility: appRoot ? window.getComputedStyle(appRoot).visibility : '',
                appRootPointerEvents: appRoot ? window.getComputedStyle(appRoot).pointerEvents : '',
                centerElement: elCenter ? elCenter.tagName + '#' + elCenter.id + '.' + elCenter.className : 'null',
                topAtHold: topAtHold ? topAtHold.tagName + '#' + topAtHold.id + '.' + topAtHold.className : 'null',
                vkVisible: vkPanel ? vkPanel.classList.contains('vk-visible') : 'null',
                vkPointerEvents: vkPanel ? window.getComputedStyle(vkPanel).pointerEvents : 'null'
            };
        })()
    `);
    console.log('Page element inspection:', JSON.stringify(overlayStatus, null, 2));

    // 3. Test clicking btnNavHold
    const clickHoldRes = await win.webContents.executeJavaScript(`
        (() => {
            try {
                const btn = document.getElementById('btn-nav-hold');
                if (!btn) return 'btn-nav-hold not found';
                btn.click();
                const modal = document.getElementById('modal-held-bills');
                return {
                    clicked: true,
                    modalHidden: modal ? modal.classList.contains('hidden') : 'no modal',
                    modalDisplay: modal ? window.getComputedStyle(modal).display : ''
                };
            } catch (err) {
                return 'Click error: ' + err.message;
            }
        })()
    `);
    console.log('Click Hold result:', JSON.stringify(clickHoldRes, null, 2));

    // 4. Test clicking an item to add to cart
    const clickItemRes = await win.webContents.executeJavaScript(`
        (() => {
            try {
                const item = document.querySelector('.pos-item-card');
                if (!item) return 'No pos-item-card found';
                item.click();
                return {
                    clickedItem: true,
                    itemId: item.dataset.id,
                    cartCount: state ? state.cart.length : 'no state'
                };
            } catch (err) {
                return 'Item click error: ' + err.message;
            }
        })()
    `);
    console.log('Click Item result:', JSON.stringify(clickItemRes, null, 2));

    app.quit();
});
