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
            const priceInp = document.getElementById('open-item-price');
            priceInp.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

            const vk = document.getElementById('pos-virtual-keyboard');
            function r2o(r) { return r ? { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height } : null; }

            const vkRect = r2o(vk.getBoundingClientRect());
            const doneBtn = vk.querySelector('[data-action="done"]');
            const doneRect = r2o(doneBtn ? doneBtn.getBoundingClientRect() : null);

            return { windowH: window.innerHeight, windowW: window.innerWidth, vkRect, doneRect };
        })()
    `);

    console.log('VK_BOUNDS:', JSON.stringify(result, null, 2));
    app.quit();
});
