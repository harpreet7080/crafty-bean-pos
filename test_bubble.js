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
            const modal = document.getElementById('modal-open-item');
            const nameInp = document.getElementById('open-item-name');

            let nameInpHerd = false;
            let parentHerd = false;
            let modalHerd = false;

            nameInp.addEventListener('keydown', () => nameInpHerd = true);
            nameInp.parentElement.addEventListener('keydown', () => parentHerd = true);
            modal.addEventListener('keydown', () => modalHerd = true);

            const evt = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
            nameInp.dispatchEvent(evt);

            return { nameInpHerd, parentHerd, modalHerd };
        })()
    `);

    console.log('EVENT_BUBBLE_TEST:', JSON.stringify(result, null, 2));
    app.quit();
});
