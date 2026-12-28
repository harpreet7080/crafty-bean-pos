const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

app.disableHardwareAcceleration();

app.whenReady().then(async () => {
    const win = new BrowserWindow({
        width: 1366,
        height: 768,
        show: false
    });

    await win.loadFile(path.join(__dirname, 'index.html'));
    await win.webContents.executeJavaScript(`verifyAndUnlock('9090');`);
    await new Promise(r => setTimeout(r, 400));

    // Open keyboard and capture screenshot
    await win.webContents.executeJavaScript(`
        (() => {
            const searchInput = document.getElementById('input-item-search');
            window.openVirtualKeyboard(searchInput);
        })()
    `);

    await new Promise(r => setTimeout(r, 400));

    const img = await win.capturePage();
    const outPath = path.resolve('C:/Users/PC/.gemini/antigravity/brain/71c18a57-7ef6-4922-a67e-da7aabbd455d/keyboard_current_layout.png');
    fs.writeFileSync(outPath, img.toPNG());
    console.log('Saved keyboard_current_layout.png');

    app.quit();
});
