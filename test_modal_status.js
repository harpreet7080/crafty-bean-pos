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
        (async () => {
            const s = document.getElementById('stealth-blank-screen');
            if (s) { s.style.display = 'none'; s.classList.add('hidden'); }

            const openItem = state.items.find(i => i.id === 'ext_6');
            window.openOpenItemModal(openItem);
            await new Promise(r => setTimeout(r, 200));

            const priceInp = document.getElementById('open-item-price');
            priceInp.focus();
            await new Promise(r => setTimeout(r, 200));

            const modalBefore = document.getElementById('modal-open-item').classList.contains('hidden');
            const vkBefore = document.getElementById('pos-virtual-keyboard').classList.contains('vk-visible');

            // Click VK done
            const vkDone = document.querySelector('.vk-key[data-action="done"]');
            if (vkDone) vkDone.click();
            await new Promise(r => setTimeout(r, 300));

            const modalAfter = document.getElementById('modal-open-item').classList.contains('hidden');
            const vkAfter = document.getElementById('pos-virtual-keyboard').classList.contains('vk-visible');

            return { modalBeforeHidden: modalBefore, vkBeforeVisible: vkBefore, modalAfterHidden: modalAfter, vkAfterVisible: vkAfter };
        })()
    `);

    console.log('MODAL_STATUS:', JSON.stringify(result, null, 2));
    app.quit();
});
