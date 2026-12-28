const { app, BrowserWindow } = require('electron');
const fs = require('fs');

app.whenReady().then(async () => {
    const win = new BrowserWindow({
        width: 1200,
        height: 700,
        show: false,
        webPreferences: { nodeIntegration: true, contextIsolation: false }
    });
    await win.loadFile('index.html');
    await new Promise(r => setTimeout(r, 600));

    // Test 1: Check homescreen is 100% blank white and keypad is hidden
    const initialScreen = await win.webContents.executeJavaScript(`
        (() => {
            const overlay = document.getElementById('stealth-blank-screen');
            const keypad = document.getElementById('stealth-touch-keypad');
            const appRoot = document.getElementById('app-root');

            const keypadVisible = keypad ? (window.getComputedStyle(keypad).display !== 'none') : false;
            const overlayVisible = overlay ? (window.getComputedStyle(overlay).display !== 'none') : false;
            const appRootVisible = appRoot ? (window.getComputedStyle(appRoot).visibility !== 'hidden') : false;

            return {
                overlayVisible,
                keypadVisible,
                appRootVisible,
                keypadText: keypad ? keypad.innerText.trim() : ''
            };
        })()
    `);
    console.log('TEST 1 (Blank Screen State):', initialScreen);

    // Take screenshot of blank screen to verify visually
    const imgBlank = await win.capturePage();
    fs.writeFileSync('C:/Users/PC/.gemini/antigravity/brain/71c18a57-7ef6-4922-a67e-da7aabbd455d/stealth_screen_verified_blank.png', imgBlank.toPNG());

    // Test 2: Try wrong pin 1234
    const wrongPinResult = await win.webContents.executeJavaScript(`
        window.verifyAndUnlock('1234');
    `);
    console.log('TEST 2 (Wrong PIN 1234 Rejected):', wrongPinResult === false ? 'PASS' : 'FAIL');

    // Test 3: Unlock with 9090
    const correctPinResult = await win.webContents.executeJavaScript(`
        window.verifyAndUnlock('9090');
    `);
    console.log('TEST 3 (Correct PIN 9090 Accepted):', correctPinResult === true ? 'PASS' : 'FAIL');

    // Verify unlocked state
    const unlockedState = await win.webContents.executeJavaScript(`
        (() => {
            const overlay = document.getElementById('stealth-blank-screen');
            const appRoot = document.getElementById('app-root');
            return {
                overlayUnlocked: overlay ? overlay.classList.contains('unlocked') : false,
                appRootVisible: appRoot ? (window.getComputedStyle(appRoot).visibility === 'visible') : false
            };
        })()
    `);
    console.log('TEST 3.1 (Unlocked UI Visibility):', unlockedState);

    // Test 4: Order Creation, Deletion, and Analytics Independence
    const ledgerTest = await win.webContents.executeJavaScript(`
        (() => {
            // Clear test environment
            window.clearAllOrders();
            localStorage.removeItem('spotify_analytics_ledger');

            const order1 = { id: 'TEST-1', billNo: '9901', total: 150, items: [{ name: 'Pizza', price: 150, qty: 1 }], createdAt: new Date().toISOString() };
            const order2 = { id: 'TEST-2', billNo: '9902', total: 250, items: [{ name: 'Burger', price: 250, qty: 1 }], createdAt: new Date().toISOString() };

            window.recordOrderToLedger(order1);
            window.recordOrderToLedger(order2);

            const totalRev1 = (JSON.parse(localStorage.getItem('spotify_analytics_ledger') || '[]')).reduce((s, o) => s + o.total, 0);

            // Delete single order TEST-1
            window.removeOrderFromLedger('9901');
            const ledgerAfterDelete = JSON.parse(localStorage.getItem('spotify_analytics_ledger') || '[]');
            const totalRev2 = ledgerAfterDelete.reduce((s, o) => s + o.total, 0);

            return {
                initialRev: totalRev1, // expected 400
                revAfterSingleDelete: totalRev2, // expected 250 (order 9901 voided/excluded)
                remainingOrder: ledgerAfterDelete[0] ? ledgerAfterDelete[0].billNo : null
            };
        })()
    `);
    console.log('TEST 4 (Order & Analytics Ledger Test):', ledgerTest);

    // Clean up test data
    await win.webContents.executeJavaScript(`
        window.clearAllOrders();
        localStorage.removeItem('spotify_analytics_ledger');
    `);

    app.quit();
});
