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

    const res = await win.webContents.executeJavaScript(`
        (() => {
            const s = document.getElementById('stealth-blank-screen');
            if (s) { s.style.display = 'none'; s.classList.add('hidden'); }

            window.openOpenItemModal();
            const priceInp = document.getElementById('open-item-price');
            priceInp.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

            // What is vk.currentInput?
            const curInput = vk.currentInput ? { id: vk.currentInput.id, type: vk.currentInput.type } : null;

            // What does getActiveTarget() return?
            const target = window.posVirtualKeyboard ? getActiveTarget() : null;

            return { curInput, target: target ? target.id : null };
        })()
    `);

    console.log('VK_TARGET_CHECK:', JSON.stringify(res, null, 2));
    app.quit();
});
