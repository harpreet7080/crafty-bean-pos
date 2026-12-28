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

    // Open customer modal and focus customer name input
    await win.webContents.executeJavaScript(`
        (() => {
            const modal = document.getElementById('modal-customer');
            if (modal) modal.classList.remove('hidden');
            const custName = document.getElementById('cust-name-input');
            if (custName) {
                custName.focus();
                window.openVirtualKeyboard(custName);
            }
        })()
    `);

    await new Promise(r => setTimeout(r, 500));

    const img = await win.capturePage();
    const outPath = path.resolve('C:/Users/PC/.gemini/antigravity/brain/71c18a57-7ef6-4922-a67e-da7aabbd455d/keyboard_separated_verified.png');
    fs.writeFileSync(outPath, img.toPNG());
    console.log('Saved keyboard_separated_verified.png');

    app.quit();
});
