const { app, BrowserWindow } = require('electron');

app.whenReady().then(async () => {
    const win = new BrowserWindow({
        width: 1280,
        height: 720,
        show: false,
        webPreferences: { nodeIntegration: true, contextIsolation: false }
    });
    await win.loadFile('index.html');
    await new Promise(r => setTimeout(r, 1200));

    const result = await win.webContents.executeJavaScript(`
        (() => {
            const s = document.getElementById('stealth-blank-screen');
            if (s) { s.style.display = 'none'; s.classList.add('hidden'); }

            window.openOpenItemModal();
            const nameInp = document.getElementById('open-item-name');
            nameInp.value = 'My Custom Burger';

            let called = false;
            const origConfirm = window.confirmOpenItemToCart;
            window.confirmOpenItemToCart = function(e) {
                called = true;
                return origConfirm(e);
            };

            const evt = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true });
            nameInp.dispatchEvent(evt);

            return { called, cartLen: state.cart.length, cart: state.cart };
        })()
    `);

    console.log('DISPATCH_TEST:', JSON.stringify(result, null, 2));
    app.quit();
});
