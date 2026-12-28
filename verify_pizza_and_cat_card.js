const { app, BrowserWindow } = require('electron');
const fs = require('fs');

app.whenReady().then(async () => {
    const win = new BrowserWindow({
        width: 1366,
        height: 850,
        show: false,
        webPreferences: { nodeIntegration: true, contextIsolation: false }
    });
    win.webContents.on('console-message', (e, level, message, line, sourceId) => {
        console.log(`[RENDERER CONSOLE]:`, message);
    });

    await win.loadFile('index.html');
    await new Promise(r => setTimeout(r, 800));

    // Unlock
    await win.webContents.executeJavaScript(`
        window.verifyAndUnlock('9090');
    `);
    await new Promise(r => setTimeout(r, 400));

    // Test 1: Pizza Size Ordering and Default Selection
    const variantTest = await win.webContents.executeJavaScript(`
        (() => {
            try {
                const pizza = {
                    id: 'test_pizza_1',
                    name: 'Makhni Pizza Fresh Dough',
                    price: 180,
                    variants: [
                        { name: 'Regular', price: 180 },
                        { name: 'Medium', price: 320 }
                    ]
                };

                window.openVariantModal(pizza);

                const sizeBtns = Array.from(document.querySelectorAll('#variant-size-options .size-pill-btn'));
                const names = sizeBtns.map(b => b.querySelector('.variant-name-text').textContent.trim());
                const activeBtn = sizeBtns.find(b => b.classList.contains('active'));
                const activeName = activeBtn ? activeBtn.querySelector('.variant-name-text').textContent.trim() : null;

                const closeBtn = document.querySelector('[data-close="modal-variants"]');
                if (closeBtn) closeBtn.click();

                return {
                    renderedOrder: names,
                    firstOption: names[0],
                    defaultSelected: activeName,
                    isMediumFirst: names[0].toLowerCase().includes('medium'),
                    isMediumSelected: activeName.toLowerCase().includes('medium')
                };
            } catch (err) {
                return { error: err.message, stack: err.stack };
            }
        })()
    `);
    console.log('TEST 1 (Pizza Size Ordering & Default):', variantTest);

    // Test 2: Seed realistic multi-category sales into ledger & verify expanded analytics card
    const analyticsTest = await win.webContents.executeJavaScript(`
        (() => {
            try {
                const testOrders = [
                    {
                        id: 'SEED-1', billNo: '5001', total: 680,
                        items: [
                            { name: 'Makhni Pizza', price: 320, qty: 1, category: 'Simply Veg- Pan Pizza Fresh Dough' },
                            { name: 'Garlic Breadsticks', price: 140, qty: 1, category: 'Garlic Breads Fresh Dough' },
                            { name: 'Cold Coffee Frappe', price: 110, qty: 2, category: 'Coffee & Shakes' }
                        ],
                        orderType: 'dine-in', paymentMode: 'Cash', createdAt: new Date().toISOString()
                    },
                    {
                        id: 'SEED-2', billNo: '5002', total: 450,
                        items: [
                            { name: 'Crispy Veg Burger', price: 110, qty: 2, category: 'Burgers' },
                            { name: 'Peri-Peri Fries', price: 90, qty: 1, category: 'Sides & Fries' },
                            { name: 'Cold Coffee Frappe', price: 110, qty: 1, category: 'Coffee & Shakes' },
                            { name: 'Makhni Pizza', price: 320, qty: 1, category: 'Simply Veg- Pan Pizza Fresh Dough' }
                        ],
                        orderType: 'dine-in', paymentMode: 'UPI', createdAt: new Date().toISOString()
                    }
                ];

                testOrders.forEach(o => window.recordOrderToLedger(o));

                // Open Analytics
                const navBtn = document.getElementById('btn-nav-analytics');
                if (navBtn) navBtn.click();
                if (typeof window.renderAnalyticsDashboard === 'function') {
                    window.renderAnalyticsDashboard();
                }

                const catBars = Array.from(document.querySelectorAll('#category-bars-list .cat-bar-item'));
                const catNames = catBars.map(b => b.querySelector('.cat-bar-title').textContent.trim());

                const topDishes = Array.from(document.querySelectorAll('#top-selling-ranked-list .top-dish-rank-row'));
                const dishNames = topDishes.map(d => d.querySelector('.dish-name-txt').textContent.trim());

                return {
                    catBarsCount: catBars.length,
                    topCats: catNames.slice(0, 4),
                    dishesCount: topDishes.length,
                    rankedDishes: dishNames.slice(0, 4)
                };
            } catch (err) {
                return { error: err.message, stack: err.stack };
            }
        })()
    `);
    console.log('TEST 2 (Expanded Category & Dishes Leaderboard):', analyticsTest);

    await new Promise(r => setTimeout(r, 600));

    const img = await win.capturePage();
    fs.writeFileSync('C:/Users/PC/.gemini/antigravity/brain/71c18a57-7ef6-4922-a67e-da7aabbd455d/expanded_category_analytics_verified.png', img.toPNG());
    console.log('CAPTURED_EXPANDED_ANALYTICS');

    app.quit();
});
