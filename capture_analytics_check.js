const { app, BrowserWindow } = require('electron');
const fs = require('fs');

app.whenReady().then(async () => {
    const win = new BrowserWindow({
        width: 1024,
        height: 768,
        show: false,
        webPreferences: { nodeIntegration: true, contextIsolation: false }
    });
    await win.loadFile('index.html');
    await new Promise(r => setTimeout(r, 800));
    
    await win.webContents.executeJavaScript(`
        const s = document.getElementById('stealth-blank-screen');
        if (s) { s.style.display = 'none'; s.classList.add('hidden'); }

        const btn = document.getElementById('btn-nav-analytics');
        if (btn) btn.click();
    `);
    await new Promise(r => setTimeout(r, 800));

    const img = await win.capturePage();
    fs.writeFileSync('C:/Users/PC/.gemini/antigravity/brain/71c18a57-7ef6-4922-a67e-da7aabbd455d/analytics_1024_check.png', img.toPNG());
    console.log('CAPTURED_1024');
    app.quit();
});
