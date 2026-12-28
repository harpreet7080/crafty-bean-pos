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

            // Hook state.cart reset
            const origNewOrder = window.handleNewOrder;
            if (origNewOrder) {
                window.handleNewOrder = function(...args) {
                    log.push({ fn: 'handleNewOrder called', args, stack: new Error().stack });
                    return origNewOrder.apply(this, args);
                };
            }

            // Click a regular menu card
            const firstCard = document.querySelector('.pos-item-card, .menu-item-card');
            if (firstCard) firstCard.click();
            await new Promise(r => setTimeout(r, 300));
            log.push({ step: 'Cart after 1st card', cart: state.cart.map(c => c.name) });

            // 2. Open Open Item Modal
            const openItem = state.items.find(i => i.id === 'ext_6');
            window.openOpenItemModal(openItem);
            await new Promise(r => setTimeout(r, 200));

            const priceInp = document.getElementById('open-item-price');
            priceInp.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
            priceInp.focus();
            await new Promise(r => setTimeout(r, 200));

            const vk = document.getElementById('pos-virtual-keyboard');
            log.push({ step: 'VK visible', visible: vk ? vk.classList.contains('vk-visible') : false });

            // 3. User clicks Done on the virtual keyboard!
            const vkDone = document.querySelector('.vk-key[data-action="done"]') || document.querySelector('.vk-key-num-done');
            log.push({ step: 'Clicking Done key', found: !!vkDone });
            if (vkDone) {
                vkDone.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
                vkDone.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            }
            await new Promise(r => setTimeout(r, 400));

            log.push({
                step: 'Cart after Done key',
                cartCount: state.cart.length,
                cart: state.cart.map(c => c.name),
                ordersCount: state.orders.length
            });

            return log;
        })()
    `);

    console.log('VANISH_INVESTIGATION:', JSON.stringify(result, null, 2));
    app.quit();
});
