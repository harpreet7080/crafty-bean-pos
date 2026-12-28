const { app, BrowserWindow } = require('electron');

app.whenReady().then(async () => {
    const win = new BrowserWindow({
        width: 1280,
        height: 720,
        show: false,
        webPreferences: { nodeIntegration: true, contextIsolation: false }
    });
    win.webContents.on('console-message', (evt, level, msg) => {
        console.log('PAGE_LOG:', msg);
    });

    await win.loadFile('index.html');
    await new Promise(r => setTimeout(r, 1200));

    const result = await win.webContents.executeJavaScript(`
        (() => {
            const s = document.getElementById('stealth-blank-screen');
            if (s) { s.style.display = 'none'; s.classList.add('hidden'); }

            window.openOpenItemModal();
            const modal = document.getElementById('modal-open-item');
            const nameInp = document.getElementById('open-item-name');

            let heard = false;
            modal.addEventListener('keydown', (e) => {
                console.log('modal heard keydown:', e.key);
                heard = true;
            });

            const evt = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
            nameInp.dispatchEvent(evt);

            return { heard, cartLen: state.cart.length };
        })()
    `);

    console.log('MODAL_HEARD_TEST:', JSON.stringify(result, null, 2));
    app.quit();
});
