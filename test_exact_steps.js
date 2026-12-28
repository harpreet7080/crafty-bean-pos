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

    const result = await win.webContents.executeJavaScript(`
        (async () => {
            const s = document.getElementById('stealth-blank-screen');
            if (s) { s.style.display = 'none'; s.classList.add('hidden'); }

            const log = [];

            // Add standard item first (e.g. Garlic Bread)
            const cards = Array.from(document.querySelectorAll('.pos-item-card, .menu-item-card'));
            const garlicCard = cards.find(c => c.textContent.includes('Garlic'));
            if (garlicCard) garlicCard.click();
            await new Promise(r => setTimeout(r, 200));
            log.push({ step: 'Initial Cart', cart: state.cart.map(c => ({ name: c.name, price: c.price, qty: c.qty })) });

            const openCard = cards.find(c => c.textContent.toLowerCase().includes('open item'));

            // 1. First Open Item
            if (openCard) openCard.click();
            else {
                const openItem = state.items.find(i => i.id === 'ext_6');
                window.openOpenItemModal(openItem);
            }
            await new Promise(r => setTimeout(r, 200));

            // Set price to 50
            const priceInp = document.getElementById('open-item-price');
            priceInp.value = '50';
            priceInp.dispatchEvent(new Event('input', { bubbles: true }));

            // User clicks Done on keyboard
            const vkDone = document.querySelector('.vk-key[data-action="done"]') || document.querySelector('.vk-key-num-done');
            log.push({ step: 'Clicking Done 1', found: !!vkDone });
            if (vkDone) {
                vkDone.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
                vkDone.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            }
            await new Promise(r => setTimeout(r, 400));
            log.push({ step: 'Cart after 1st Open Item Done', cart: state.cart.map(c => ({ name: c.name, price: c.price, qty: c.qty })) });

            // 2. Second Open Item
            if (openCard) openCard.click();
            else {
                const openItem = state.items.find(i => i.id === 'ext_6');
                window.openOpenItemModal(openItem);
            }
            await new Promise(r => setTimeout(r, 200));

            // Set price to 100
            priceInp.value = '100';
            priceInp.dispatchEvent(new Event('input', { bubbles: true }));

            // User clicks Done on keyboard
            log.push({ step: 'Clicking Done 2', found: !!vkDone });
            if (vkDone) {
                vkDone.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
                vkDone.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            }
            await new Promise(r => setTimeout(r, 400));
            log.push({ step: 'Cart after 2nd Open Item Done', cart: state.cart.map(c => ({ name: c.name, price: c.price, qty: c.qty })) });

            return log;
        })()
    `);

    console.log('TEST_EXACT_STEPS:', JSON.stringify(result, null, 2));
    app.quit();
});
