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
            return {
                modalFound: !!modal,
                nameInpFound: !!nameInp,
                nameInpParent: nameInp ? nameInp.parentElement?.className : null,
                contains: modal ? modal.contains(nameInp) : false
            };
        })()
    `);

    console.log('TREE_CHECK:', JSON.stringify(result, null, 2));
    app.quit();
});
