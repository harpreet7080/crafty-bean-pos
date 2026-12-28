const { app, BrowserWindow } = require('electron');
const path = require('path');

app.whenReady().then(async () => {
    const win = new BrowserWindow({ show: false });
    win.webContents.on('console-message', (e, level, message) => {
        console.log('[BROWSER CONSOLE]:', message);
    });
    await win.loadFile(path.join(__dirname, 'test_print_queue.html'));
    setTimeout(() => {
        app.quit();
    }, 6000);
});
