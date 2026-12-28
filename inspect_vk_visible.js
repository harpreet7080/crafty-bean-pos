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
    await new Promise(r => setTimeout(r, 500));

    const kbInfo = await win.webContents.executeJavaScript(`
        (() => {
            const search = document.getElementById('input-item-search');
            window.openVirtualKeyboard(search);
            
            const panel = document.getElementById('pos-virtual-keyboard');
            const row1 = document.querySelector('.vk-row');
            const keys = Array.from(document.querySelectorAll('.vk-key')).slice(0, 5).map(k => ({
                text: k.textContent.trim(),
                rect: k.getBoundingClientRect()
            }));

            return {
                panelClass: panel ? panel.className : 'null',
                panelRect: panel ? panel.getBoundingClientRect() : null,
                keys
            };
        })()
    `);

    console.log('KB Info:', JSON.stringify(kbInfo, null, 2));

    await new Promise(r => setTimeout(r, 600));
    const img = await win.capturePage();
    fs.writeFileSync('C:/Users/PC/.gemini/antigravity/brain/71c18a57-7ef6-4922-a67e-da7aabbd455d/kb_open_verified.png', img.toPNG());
    console.log('Captured kb_open_verified.png');

    app.quit();
});
