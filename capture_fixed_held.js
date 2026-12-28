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

    await win.webContents.executeJavaScript(`
        (() => {
            const s = document.getElementById('stealth-blank-screen');
            if (s) { s.style.display = 'none'; s.classList.add('hidden'); }

            state.heldBills = [{
                id: 'HELD-TEST-1',
                token: 'H-01',
                holdName: 'Hold #1',
                items: [
                    { id: '1', name: 'Chicken Pop Corn', price: 190, qty: 1 },
                    { id: '2', name: 'Mexican Spicy Pizza', price: 199, qty: 1 },
                    { id: '3', name: 'Red Wine Mojito', price: 90, qty: 2 },
                    { id: '4', name: 'Cappucino', price: 133, qty: 1 }
                ],
                total: 957,
                timestamp: Date.now()
            }];
            document.getElementById('btn-nav-hold').click();
        })()
    `);

    await new Promise(r => setTimeout(r, 600));
    await win.webContents.capturePage().then(img => {
        require('fs').writeFileSync('held_orders_modal_verified_fixed.png', img.toPNG());
    });

    console.log('Saved held_orders_modal_verified_fixed.png');
    app.quit();
});
