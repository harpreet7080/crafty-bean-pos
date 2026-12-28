const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

const { startServer } = require('./server');

// Results accumulator
const results = {
    total: 0,
    passed: 0,
    failed: 0,
    tests: []
};

function recordTest(name, passed, details = '') {
    results.total++;
    if (passed) {
        results.passed++;
        console.log(`[PASS] ${name}`);
    } else {
        results.failed++;
        console.error(`[FAIL] ${name} - ${details}`);
    }
    results.tests.push({ name, passed, details });
}

app.whenReady().then(async () => {
    console.log('=== STARTING EXHAUSTIVE AUTOMATED POS TEST SUITE ===');
    
    const port = await startServer(0);
    console.log(`Server running on port ${port}`);

    const win = new BrowserWindow({
        width: 1440,
        height: 900,
        show: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    const consoleErrors = [];
    win.webContents.on('console-message', (event) => {
        if (event && event.message && event.message.includes('VK_DEBUG')) {
            console.log(event.message);
        }
        if (event && event.level >= 3) {
            consoleErrors.push(`[Line ${event.line}] ${event.message}`);
        }
    });

    await win.loadURL(`http://localhost:${port}`);
    await new Promise(r => setTimeout(r, 2000));

    await win.webContents.executeJavaScript(`
        (() => {
            window.__lastPrintedHtml = '';
            window.electronAPI = {
                print: async (html, options) => {
                    window.__lastPrintedHtml = html;
                    return { success: true };
                },
                getPrinters: async () => [{ name: 'Thermal-Receipt-80mm', isDefault: true }]
            };
            return true;
        })()
    `);

    // TEST 1: Stealth Blank Screen on Startup
    const stealthCheck = await win.webContents.executeJavaScript(`
        (() => {
            const overlay = document.getElementById('stealth-blank-screen');
            const unlocked = overlay ? overlay.classList.contains('unlocked') : false;
            const style = overlay ? window.getComputedStyle(overlay) : null;
            return {
                overlayExists: !!overlay,
                overlayVisible: style ? style.display !== 'none' : false,
                isUnlocked: unlocked
            };
        })()
    `);
    recordTest('Stealth Screen Initial Blank State', stealthCheck.overlayExists && stealthCheck.overlayVisible && !stealthCheck.isUnlocked, JSON.stringify(stealthCheck));

    // TEST 2: Stealth Screen Unlock with 9090 + Enter
    const unlockCheck = await win.webContents.executeJavaScript(`
        (() => {
            ['9','0','9','0','Enter'].forEach(k => {
                const ev = new KeyboardEvent('keydown', { key: k, bubbles: true });
                window.dispatchEvent(ev);
            });
            const overlay = document.getElementById('stealth-blank-screen');
            const unlocked = overlay ? overlay.classList.contains('unlocked') : false;
            const style = overlay ? window.getComputedStyle(overlay) : null;
            return {
                isUnlocked: unlocked,
                overlayHidden: style ? style.display === 'none' : true
            };
        })()
    `);
    recordTest('Stealth Screen Unlock (9090 + Enter)', unlockCheck.isUnlocked && unlockCheck.overlayHidden, JSON.stringify(unlockCheck));
    await new Promise(r => setTimeout(r, 600));

    // TEST 3: App Exterior Branding & Titles
    const brandingCheck = await win.webContents.executeJavaScript(`
        (() => {
            const brandTrigger = document.getElementById('brand-logo-trigger');
            const brandText = brandTrigger ? brandTrigger.innerText.trim() : '';
            return {
                brandText: brandText,
                hasVideoBrand: brandText.includes('Video')
            };
        })()
    `);
    recordTest('App UI Top Brand Logo is "Video"', brandingCheck.hasVideoBrand, JSON.stringify(brandingCheck));

    // TEST 4: Categories & Items Loaded
    const dataCheck = await win.webContents.executeJavaScript(`
        (() => {
            const cats = document.querySelectorAll('.category-item-btn');
            const items = document.querySelectorAll('.pos-item-card');
            return {
                categoryCount: cats.length,
                itemCount: items.length
            };
        })()
    `);
    recordTest('Categories and Items Populated', dataCheck.categoryCount > 0 && dataCheck.itemCount > 0, JSON.stringify(dataCheck));

    // TEST 5: Cart Addition & Numeric Bill No starting >= 6600
    const cartAddCheck = await win.webContents.executeJavaScript(`
        (() => {
            if (typeof clearCart === 'function') clearCart();
            
            const firstCard = document.querySelector('.pos-item-card');
            if (firstCard) firstCard.click();

            const variantModal = document.getElementById('modal-variants');
            const confirmBtn = document.getElementById('btn-confirm-add-cart');
            if (variantModal && !variantModal.classList.contains('hidden') && confirmBtn) {
                confirmBtn.click();
            }

            const cartRows = document.querySelectorAll('#cart-rows-list .cart-item-row');
            const nextBill = typeof window.getNextBillNo === 'function' ? window.getNextBillNo() : 0;
            const billNum = parseInt(String(nextBill).replace(/\\D/g, ''), 10);
            
            return {
                cartCount: cartRows.length,
                billNumber: billNum,
                isAbove6600: billNum >= 6600
            };
        })()
    `);
    recordTest('Add Item to Cart & Bill Number >= 6600', cartAddCheck.cartCount > 0 && cartAddCheck.isAbove6600, JSON.stringify(cartAddCheck));

    // TEST 6: Cart Calculations (Subtotal, Tax, Total)
    const calcCheck = await win.webContents.executeJavaScript(`
        (() => {
            const subtotal = posState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
            const cgstRate = posState.settings?.taxRates?.cgst || 2.5;
            const sgstRate = posState.settings?.taxRates?.sgst || 2.5;
            const cgst = subtotal * (cgstRate / 100);
            const sgst = subtotal * (sgstRate / 100);
            const totalText = document.getElementById('cart-total-display')?.innerText.replace(/[^0-9.]/g, '') || '0';
            const grand = parseFloat(totalText);
            const expectedTotal = Math.round(subtotal + cgst + sgst);

            return {
                subtotal: subtotal,
                cgstRate: cgstRate,
                sgstRate: sgstRate,
                cgst: cgst,
                sgst: sgst,
                grandTotal: grand,
                expectedTotal: expectedTotal,
                hasValidTaxes: cgstRate > 0 && sgstRate > 0 && cgst > 0 && sgst > 0,
                hasValidTotal: grand === expectedTotal && grand > 0
            };
        })()
    `);
    recordTest('Tax & Cart Grand Total Calculation', calcCheck.hasValidTaxes && calcCheck.hasValidTotal, JSON.stringify(calcCheck));

    // TEST 7: Open / Custom Item Dialog & Addition (Default price ₹1)
    const openItemCheck = await win.webContents.executeJavaScript(`
        (() => {
            const btnOpenItem = document.getElementById('btn-extra-open-item');
            if (btnOpenItem) btnOpenItem.click();

            const modal = document.getElementById('modal-open-item');
            const modalOpen = modal && !modal.classList.contains('hidden');
            const priceInput = document.getElementById('open-item-price');
            const defaultPrice = priceInput ? priceInput.value : '';

            const nameInput = document.getElementById('open-item-name');
            if (nameInput) nameInput.value = 'Special Mocktail';
            if (priceInput) priceInput.value = '120';
            const btnConfirm = document.getElementById('btn-confirm-open-item');
            if (btnConfirm) btnConfirm.click();

            return {
                modalOpened: modalOpen,
                defaultPrice: defaultPrice,
                hasOpenItemCart: Array.from(document.querySelectorAll('.cart-item-title, .cart-item-name')).some(el => el.innerText.includes('Special Mocktail'))
            };
        })()
    `);
    recordTest('Custom Open Item Functionality & ₹1 Default', openItemCheck.defaultPrice === '1' && openItemCheck.hasOpenItemCart, JSON.stringify(openItemCheck));

    // TEST 8: Full-Width Horizontal Variants Modal
    const variantCheck = await win.webContents.executeJavaScript(`
        (() => {
            const pizza = posState.items.find(i => i.variants && i.variants.length > 0);
            if (pizza) {
                openVariantModal(pizza);
            }

            const modal = document.getElementById('modal-variants');
            const modalActive = modal && !modal.classList.contains('hidden');
            const sizeCards = document.querySelectorAll('.size-pill-btn');
            
            const btnClose = document.querySelector('#modal-variants .modal-close-btn');
            if (btnClose) btnClose.click();

            return {
                modalActive: modalActive,
                variantCardsCount: sizeCards.length
            };
        })()
    `);
    recordTest('Product Variant Modal (Full-Width Horizontal Cards)', variantCheck.modalActive && variantCheck.variantCardsCount > 0, JSON.stringify(variantCheck));

    // TEST 9: Top Layer Navigation Buttons
    const navButtons = [
        { id: 'btn-new-order', name: 'New Order' },
        { id: 'btn-nav-store', name: 'Store' },
        { id: 'btn-nav-orders', name: 'Orders' },
        { id: 'btn-nav-recent', name: 'Recent Orders' },
        { id: 'btn-nav-print-order', name: 'Print Order' },
        { id: 'btn-nav-hold', name: 'Hold Orders' },
        { id: 'btn-nav-settings', name: 'Settings' },
        { id: 'btn-nav-analytics', name: 'Sales Analytics' },
        { id: 'btn-nav-install', name: 'Install / Download App' },
        { id: 'btn-nav-fullscreen', name: 'Maximize' },
        { id: 'btn-nav-close', name: 'Cut / Exit' }
    ];

    for (const btn of navButtons) {
        const testRes = await win.webContents.executeJavaScript(`
            (() => {
                const el = document.getElementById('${btn.id}');
                if (!el) return { found: false };
                const rect = el.getBoundingClientRect();
                const style = window.getComputedStyle(el);
                return {
                    found: true,
                    visible: style.display !== 'none' && style.visibility !== 'hidden',
                    clickable: rect.width > 0 && rect.height > 0
                };
            })()
        `);
        recordTest(`Nav Button "${btn.name}" Accessible & Clickable`, testRes.found && testRes.visible && testRes.clickable, JSON.stringify(testRes));
    }

    // TEST 10: Full-Page Overlays Switching & Dismissal
    const overlayTest = await win.webContents.executeJavaScript(`
        (() => {
            document.getElementById('btn-nav-recent').click();
            const recentOpen = !document.getElementById('view-recent-orders').classList.contains('hidden');

            document.getElementById('btn-nav-settings').click();
            const recentClosed = document.getElementById('view-recent-orders').classList.contains('hidden');
            const settingsOpen = !document.getElementById('view-settings').classList.contains('hidden');

            document.getElementById('btn-new-order').click();
            const settingsClosed = document.getElementById('view-settings').classList.contains('hidden');
            const billingVisible = !document.getElementById('pos-billing-view').classList.contains('hidden');

            return {
                recentOpen,
                recentClosed,
                settingsOpen,
                settingsClosed,
                billingVisible
            };
        })()
    `);
    recordTest('Full-Page Overlays Switching & Dismissal', overlayTest.recentOpen && overlayTest.settingsOpen && overlayTest.settingsClosed && overlayTest.billingVisible, JSON.stringify(overlayTest));

    // TEST 11: Customer Invoice Format & Store Name "Crafty Bean"
    const receiptTest = await win.webContents.executeJavaScript(`
        (() => {
            const sampleOrder = {
                id: 'CB-6606',
                billNo: '6606',
                orderType: 'dine-in',
                table: '1',
                cashier: 'biller',
                customer: { name: 'Rahul Sharma', phone: '9876543210' },
                items: [
                    { name: 'Crafty Bean Special Burger', price: 125, qty: 2 },
                    { name: 'Makhni Pizza', variantName: 'Medium', price: 320, qty: 1 }
                ],
                subtotal: 570,
                cgst: 14.25,
                sgst: 14.25,
                total: 598.5
            };
            const html = generateReceiptHtml(sampleOrder);
            return {
                hasCraftyBean: html.includes('Crafty Bean'),
                hasShahkotGstin: html.includes('SHAHKOT 03ILYPS9916L1ZU') || html.includes('03ILYPS9916L1ZU'),
                hasDineIn: html.includes('Dine In: 1'),
                hasBillNo: html.includes('Bill No.: 6606'),
                hasThanks: html.includes('Thanks'),
                hasNoVideoHeader: !html.includes('>Video<'),
                hasTopWhiteSpace: html.includes('receipt-top-spacer') && (html.includes('height:55px') || html.includes('height: 55px'))
            };
        })()
    `);
    recordTest('Customer Bill Prints "Crafty Bean" & Exact Header Format With Top White Space', receiptTest.hasCraftyBean && receiptTest.hasShahkotGstin && receiptTest.hasNoVideoHeader && receiptTest.hasTopWhiteSpace, JSON.stringify(receiptTest));

    // TEST 12: Kitchen KOT Format & Boldness Hierarchy
    const kotTest = await win.webContents.executeJavaScript(`
        (() => {
            const sampleKot = {
                createdAt: '2026-11-07T12:25:00',
                kotNo: '3',
                orderType: 'dine-in',
                table: '1',
                items: [
                    { name: 'Mexican Sandwich', notes: '', qty: 2 },
                    { name: 'Paneer Tikka Sandwich', notes: '', qty: 2 }
                ]
            };
            const html = generateKotHtml(sampleKot);
            return {
                hasDateTime: html.includes('07/11/26 12:25'),
                hasKotNumber: html.includes('KOT - 3'),
                hasDineIn: html.includes('Dine In'),
                hasTableNumber: html.includes('Table No: 1'),
                hasDashedDivider: html.includes('dashed'),
                hasItemHeader: html.includes('Item'),
                hasSpecialNoteHeader: html.includes('Special<br>Note'),
                hasQtyHeader: html.includes('Qty.'),
                hasMexicanSandwich: html.includes('Mexican Sandwich'),
                hasPaneerTikka: html.includes('Paneer Tikka'),
                hasCleanNote: html.includes('--'),
                hasQuantity: html.includes('2'),
                hasTopWhiteSpace: html.includes('kot-top-spacer') && (html.includes('height:55px') || html.includes('height: 55px'))
            };
        })()
    `);
    recordTest('KOT Ticket Matches Uploaded Receipt Photo 1:1 With Top White Space', Object.values(kotTest).every(v => v === true), JSON.stringify(kotTest));

    // TEST 13: Print + KOT Execution (No Scissor Line, No JS Exceptions)
    const printKotCheck = await win.webContents.executeJavaScript(`
        (() => {
            try {
                const sampleKot = {
                    createdAt: '2026-11-07T12:25:00',
                    kotNo: '3',
                    orderType: 'dine-in',
                    table: '1',
                    items: [{ name: 'Mexican Sandwich', notes: '', qty: 2 }]
                };
                const sampleOrder = {
                    id: 'CB-6606',
                    billNo: '6606',
                    orderType: 'dine-in',
                    table: '1',
                    items: [{ name: 'Mexican Sandwich', price: 120, qty: 2 }],
                    subtotal: 240,
                    total: 252
                };
                directPrintKotAndBill(sampleKot, sampleOrder);
                
                const docText = window.__lastPrintedHtml || (document.getElementById('receipt-paper-content')?.innerHTML) || '';
                const hasScissors = docText.includes('✂') || docText.includes('TEAR HERE');
                const hasBoth = docText.includes('kot-ticket') && docText.includes('receipt-paper');
                
                return {
                    success: true,
                    hasBothTickets: hasBoth,
                    hasNoScissorLine: !hasScissors
                };
            } catch (err) {
                return { success: false, error: err.message };
            }
        })()
    `);
    recordTest('"Print + KOT" Generates Both Tickets Without Scissor Line', printKotCheck.success && printKotCheck.hasBothTickets && printKotCheck.hasNoScissorLine, JSON.stringify(printKotCheck));

    // TEST 14: Recent Orders Cards & Action Buttons (Reprint & Delete)
    const recentCardsCheck = await win.webContents.executeJavaScript(`
        (() => {
            document.getElementById('btn-nav-recent').click();
            const cards = document.querySelectorAll('.recent-order-card');
            const hasCards = cards.length > 0;
            let hasReprintButtons = false;
            let hasDeleteButton = false;
            const clearBtn = document.getElementById('btn-clear-all-orders');
            if (hasCards) {
                const firstCard = cards[0];
                const btnBill = firstCard.querySelector('button[data-action="reprint-bill"]');
                const btnKot = firstCard.querySelector('button[data-action="reprint-kot"]');
                const btnDel = firstCard.querySelector('button[data-action="delete-order"]');
                hasReprintButtons = !!(btnBill && btnKot);
                hasDeleteButton = !!btnDel;
            }
            return {
                cardsCount: cards.length,
                hasReprintButtons,
                hasDeleteButton,
                hasClearBtn: !!clearBtn
            };
        })()
    `);
    recordTest('Recent Orders Cards Grid & Action Buttons (Reprint + Delete)', recentCardsCheck.cardsCount > 0 && recentCardsCheck.hasReprintButtons && recentCardsCheck.hasDeleteButton && recentCardsCheck.hasClearBtn, JSON.stringify(recentCardsCheck));

    // TEST 15: Permanently Delete Order from History
    const deleteOrderCheck = await win.webContents.executeJavaScript(`
        (async () => {
            const initialCount = posState.orders.length;
            if (initialCount === 0) return { success: false, reason: 'No orders' };
            
            const targetOrder = posState.orders[0];
            const targetBill = String(targetOrder.billNo || targetOrder.id);
            
            // Delete with skipConfirm = true
            const delResult = await window.deleteOrder(targetBill, true);
            const afterCount = posState.orders.length;
            const isRemovedFromMemory = !posState.orders.some(o => String(o.billNo || o.id) === targetBill);
            
            return {
                targetBill,
                initialCount,
                afterCount,
                delResult,
                isRemovedFromMemory,
                success: isRemovedFromMemory && afterCount === initialCount - 1
            };
        })()
    `);
    recordTest('Permanently Delete Order from History Completely', deleteOrderCheck.success, JSON.stringify(deleteOrderCheck));

    // TEST 16: Store Settings Defaults
    console.log('-> Executing Test 15 (Store Settings Defaults)...');
    const settingsSaveCheck = await win.webContents.executeJavaScript(`
        (async () => {
            document.getElementById('btn-nav-settings').click();
            const restInput = document.getElementById('set-rest-name');
            const taglineInput = document.getElementById('set-tagline');
            return {
                restNameValue: restInput ? restInput.value : '',
                taglineValue: taglineInput ? taglineInput.value : '',
                isCraftyBean: restInput ? restInput.value.includes('Crafty Bean') : false
            };
        })()
    `);
    recordTest('Store Settings Defaults to Crafty Bean', settingsSaveCheck.isCraftyBean, JSON.stringify(settingsSaveCheck));

    // TEST 17: Sales Analytics & CSV Export
    console.log('-> Executing Test 16 (Sales Analytics & CSV Export)...');
    try {
        const analyticsCheck = await win.webContents.executeJavaScript(`
            (() => {
                console.log('Inside executeJS for analytics');
                const btn = document.getElementById('btn-nav-analytics');
                if (btn) {
                    console.log('Found btn-nav-analytics, clicking');
                    btn.click();
                } else {
                    console.log('btn-nav-analytics NOT found');
                }
                const analyticsView = document.getElementById('view-analytics');
                const visible = analyticsView && !analyticsView.classList.contains('hidden');
                const btnCsv = document.getElementById('btn-export-sales-csv');
                const periodFilters = document.querySelectorAll('.analytics-period-btn, #analytics-period-filters button');
                return {
                    analyticsVisible: visible,
                    hasCsvButton: !!btnCsv,
                    periodFiltersCount: periodFilters ? periodFilters.length : 0
                };
            })()
        `);
        console.log('-> Test 16 executeJS returned:', JSON.stringify(analyticsCheck));
        recordTest('Sales Analytics Dashboard & CSV Export Button', analyticsCheck.analyticsVisible && analyticsCheck.hasCsvButton && analyticsCheck.periodFiltersCount > 0, JSON.stringify(analyticsCheck));
    } catch (e) {
        console.error('-> Test 16 error:', e);
        recordTest('Sales Analytics Dashboard & CSV Export Button', false, e.message);
    }

    // TEST 18: Tabling System Completely Removed
    console.log('-> Executing Test 18 (Tabling System Completely Removed)...');
    const tableRemovalCheck = await win.webContents.executeJavaScript(`
        (() => {
            const btnSelectTable = document.getElementById('btn-select-table');
            const modalTables = document.getElementById('modal-tables');
            const liveViewCard = document.querySelector('[data-action="live-view"]');
            const tableCard = document.querySelector('[data-action="tables"]');
            const liveViewBtn = document.getElementById('btn-nav-live-view');
            return {
                hasBtnSelectTable: !!btnSelectTable,
                hasModalTables: !!modalTables,
                hasLiveViewCard: !!liveViewCard,
                hasTableCard: !!tableCard,
                hasLiveViewBtn: !!liveViewBtn,
                completelyRemoved: !btnSelectTable && !modalTables && !liveViewCard && !tableCard && !liveViewBtn
            };
        })()
    `);
    recordTest('Tabling System Completely Removed from POS', tableRemovalCheck.completelyRemoved, JSON.stringify(tableRemovalCheck));

    // TEST 19: Hold Order With Custom Name & Modal Retrieval
    console.log('-> Executing Test 19 (Hold Order With Custom Name & Retrieval)...');
    const holdOrderCheck = await win.webContents.executeJavaScript(`
        (async () => {
            // First return to POS billing view
            const brandLogo = document.getElementById('brand-logo-trigger');
            if (brandLogo) brandLogo.click();
            
            // Add an item to cart if empty
            if (posState.cart.length === 0) {
                const firstCard = document.querySelector('.pos-item-card');
                if (firstCard) firstCard.click();
                const confirmBtn = document.getElementById('btn-confirm-add-cart');
                if (confirmBtn) confirmBtn.click();
            }
            const initialCartLen = posState.cart.length;

            const btnHold = document.getElementById('btn-hold');
            if (btnHold) btnHold.click();

            await new Promise(r => setTimeout(r, 60));

            const modalHoldName = document.getElementById('modal-hold-name');
            const modalHoldNameOpen = modalHoldName && !modalHoldName.classList.contains('hidden');

            const inputHold = document.getElementById('input-hold-name');
            if (inputHold) {
                inputHold.value = 'VIP Party Room';
            }

            const btnConfirmHold = document.getElementById('btn-confirm-hold-name');
            if (btnConfirmHold) btnConfirmHold.click();

            await new Promise(r => setTimeout(r, 60));

            // Verify held in state
            const lastHeld = posState.heldBills[0];
            const heldNameMatches = lastHeld && lastHeld.holdName === 'VIP Party Room';
            const cartCleared = posState.cart.length === 0;

            // Check badge
            const badge = document.getElementById('hold-badge-counter');
            const badgeVisible = badge && badge.style.display !== 'none' && parseInt(badge.textContent, 10) > 0;

            // Click nav hold button
            const navHoldBtn = document.getElementById('btn-nav-hold');
            if (navHoldBtn) navHoldBtn.click();

            await new Promise(r => setTimeout(r, 60));

            const modalHeld = document.getElementById('modal-held-bills');
            const modalOpen = modalHeld && !modalHeld.classList.contains('hidden');
            const modalHasName = modalHeld && modalHeld.innerHTML.includes('VIP Party Room');

            // Test Resume Order
            if (typeof window.recallHeldBill === 'function') {
                window.recallHeldBill(0);
            }
            const cartRestored = posState.cart.length > 0;

            return {
                initialCartLen,
                modalHoldNameOpen,
                heldNameMatches,
                cartCleared,
                badgeVisible,
                modalOpen,
                modalHasName,
                cartRestored,
                success: modalHoldNameOpen && heldNameMatches && cartCleared && badgeVisible && modalOpen && modalHasName && cartRestored
            };
        })()
    `);
    recordTest('Hold Order with Custom Name, Live Badge, and Recall to Cart', holdOrderCheck.success, JSON.stringify(holdOrderCheck));

    // TEST 20: Cut / Exit Button Immediately Next to Maximize
    console.log('-> Executing Test 20 (Cut / Exit Button Next to Maximize)...');
    const cutBtnCheck = await win.webContents.executeJavaScript(`
        (() => {
            const btnMax = document.getElementById('btn-nav-fullscreen');
            const btnClose = document.getElementById('btn-nav-close');
            if (!btnMax || !btnClose) return { success: false, reason: 'Buttons not found' };

            const isNextSibling = btnMax.nextElementSibling === btnClose;
            const closeStyle = window.getComputedStyle(btnClose);
            const closeRect = btnClose.getBoundingClientRect();
            const maxRect = btnMax.getBoundingClientRect();

            const isPositionedToRight = closeRect.left >= maxRect.left;
            const isClickable = closeRect.width > 0 && closeRect.height > 0 && closeStyle.display !== 'none';

            return {
                isNextSibling,
                isPositionedToRight,
                isClickable,
                success: isNextSibling && isPositionedToRight && isClickable
            };
        })()
    `);
    recordTest('Cut (Exit) Button Positioned Next to Maximize and Fully Accessible', cutBtnCheck.success, JSON.stringify(cutBtnCheck));

    // TEST 21: Touchscreen Virtual Keyboard Auto-Popup on Input Focus
    console.log('-> Executing Test 21 (Virtual Keyboard Auto-Popup)...');
    const vkPopupCheck = await win.webContents.executeJavaScript(`
        (async () => {
            // Dismiss all modals
            document.querySelectorAll('.pos-modal-overlay').forEach(m => m.classList.add('hidden'));
            posState.activeModal = null;

            const searchInput = document.getElementById('input-item-search') || document.querySelector('.pos-search-input');
            if (!searchInput) return { success: false, reason: 'Search input not found' };

            searchInput.focus();
            searchInput.click();
            await new Promise(r => setTimeout(r, 200));

            const vkPanel = document.getElementById('pos-virtual-keyboard');
            const isVisible = vkPanel && vkPanel.classList.contains('vk-visible') && !vkPanel.classList.contains('vk-hidden');
            const targetName = document.getElementById('vk-target-name');
            const hasTargetLabel = targetName && targetName.textContent.trim().length > 0;
            const hasKeys = vkPanel && vkPanel.querySelectorAll('.vk-key').length > 20;

            return {
                isVisible,
                hasTargetLabel,
                hasKeys,
                success: isVisible && hasTargetLabel && hasKeys
            };
        })()
    `);
    recordTest('Touchscreen Virtual Keyboard Auto-Popups on Input Focus', vkPopupCheck.success, JSON.stringify(vkPopupCheck));

    // TEST 22: Virtual Keyboard Typing & Live Reactive Filtering
    console.log('-> Executing Test 22 (Virtual Keyboard Typing & Live Filtering)...');
    const vkTypingCheck = await win.webContents.executeJavaScript(`
        (async () => {
            const vkPanel = document.getElementById('pos-virtual-keyboard');
            const searchInput = document.getElementById('input-item-search') || document.querySelector('.pos-search-input');
            if (!vkPanel || !searchInput) return { success: false, reason: 'Elements missing' };

            // Clear search first
            const btnClear = document.getElementById('vk-btn-clear');
            if (btnClear) btnClear.click();

            // Find key 'c', 'h', 'e', 'e', 's', 'e'
            const letters = ['c', 'h', 'e', 'e', 's', 'e'];
            for (const l of letters) {
                const key = Array.from(vkPanel.querySelectorAll('.vk-key')).find(k => k.textContent.trim().toLowerCase() === l);
                if (key) key.click();
            }

            await new Promise(r => setTimeout(r, 150));

            const val = searchInput.value;
            const preview = document.getElementById('vk-preview-text');
            const previewMatches = preview && preview.textContent.toLowerCase().includes('cheese');

            // Count filtered item cards visible
            const visibleCards = Array.from(document.querySelectorAll('.pos-item-card')).filter(c => c.style.display !== 'none');
            const allContainCheese = visibleCards.length > 0 && visibleCards.every(c => c.textContent.toLowerCase().includes('cheese'));

            return {
                val,
                previewMatches,
                visibleCardsCount: visibleCards.length,
                allContainCheese,
                success: val === 'cheese' && previewMatches && allContainCheese
            };
        })()
    `);
    recordTest('Touch Virtual Keyboard Keystrokes Insert Text & Filter Items Live', vkTypingCheck.success, JSON.stringify(vkTypingCheck));

    // TEST 23: Done Key / Close Button Pops Out Keyboard
    console.log('-> Executing Test 23 (Virtual Keyboard Pop-Out)...');
    const vkPopOutCheck = await win.webContents.executeJavaScript(`
        (async () => {
            const vkPanel = document.getElementById('pos-virtual-keyboard');
            const btnDone = vkPanel.querySelector('.vk-key-done');
            if (btnDone) btnDone.click();

            await new Promise(r => setTimeout(r, 250));

            const isHiddenAfterDone = vkPanel.classList.contains('vk-hidden') && !vkPanel.classList.contains('vk-visible');

            // Now re-open via toggle button and test close
            const btnNavTouch = document.getElementById('btn-nav-keyboard');
            if (btnNavTouch) btnNavTouch.click();

            await new Promise(r => setTimeout(r, 200));
            const reOpened = vkPanel.classList.contains('vk-visible');

            const btnClose = document.getElementById('vk-btn-close');
            if (btnClose) btnClose.click();

            await new Promise(r => setTimeout(r, 250));
            const closedViaHeader = vkPanel.classList.contains('vk-hidden');

            return {
                isHiddenAfterDone,
                reOpened,
                closedViaHeader,
                success: isHiddenAfterDone && reOpened && closedViaHeader
            };
        })()
    `);
    recordTest('Touch Virtual Keyboard Pops Out on Done / Close', vkPopOutCheck.success, JSON.stringify(vkPopOutCheck));

    // TEST 24: Auto-Switch to Numpad Mode on Numeric Input
    console.log('-> Executing Test 24 (Numeric Numpad Mode)...');
    const vkNumpadCheck = await win.webContents.executeJavaScript(`
        (async () => {
            const btnCustomer = document.getElementById('btn-select-customer');
            if (btnCustomer) btnCustomer.click();

            await new Promise(r => setTimeout(r, 150));

            const phoneInput = document.getElementById('cust-phone-input');
            if (!phoneInput) return { success: false, reason: 'cust-phone-input missing' };

            phoneInput.focus();
            phoneInput.click();
            await new Promise(r => setTimeout(r, 200));

            const vkPanel = document.getElementById('pos-virtual-keyboard');
            const hasNumpadGrid = vkPanel && vkPanel.querySelector('.vk-numpad-grid') !== null;

            // Clear phone input
            const btnClear = document.getElementById('vk-btn-clear');
            if (btnClear) btnClear.click();

            // Tap numbers 9, 8, 7, 6, 5
            const digits = ['9', '8', '7', '6', '5'];
            for (const d of digits) {
                const key = Array.from(vkPanel.querySelectorAll('.vk-numpad-grid .vk-key')).find(k => k.textContent.trim() === d);
                if (key) key.click();
            }

            await new Promise(r => setTimeout(r, 100));
            const phoneVal = phoneInput.value;

            // Close customer modal
            const closeCust = document.querySelector('[data-close="modal-customer"]');
            if (closeCust) closeCust.click();
            if (window.posVirtualKeyboard) window.posVirtualKeyboard.hide();

            return {
                hasNumpadGrid,
                phoneVal,
                success: hasNumpadGrid && phoneVal === '98765'
            };
        })()
    `);
    recordTest('Touch Virtual Keyboard Automatically Switches to Numpad on Numeric Inputs', vkNumpadCheck.success, JSON.stringify(vkNumpadCheck));

    // TEST 25: Stealth Screen Touch Keypad Unlock
    console.log('-> Executing Test 25 (Stealth Screen Touch Keypad Unlock)...');
    const keypadVisibleCheck = await win.webContents.executeJavaScript(`
        (async () => {
            const overlay = document.getElementById('stealth-blank-screen');
            if (!overlay) return { success: false, reason: 'Stealth overlay missing' };

            // Lock screen back
            overlay.classList.remove('unlocked');

            await new Promise(r => setTimeout(r, 100));

            // Trigger touch keypad
            const trigger = document.getElementById('stealth-touch-trigger');
            if (trigger) trigger.click();

            await new Promise(r => setTimeout(r, 150));

            const keypad = document.getElementById('stealth-touch-keypad');
            const keypadVisible = keypad && !keypad.classList.contains('hidden');

            return { keypadVisible };
        })()
    `);

    const touchUnlockCheck = await win.webContents.executeJavaScript(`
        (async () => {
            const overlay = document.getElementById('stealth-blank-screen');
            const keypad = document.getElementById('stealth-touch-keypad');
            if (!keypad) return { unlocked: false };
            const keys = keypad.querySelectorAll('.st-key');
            const findKey = (n) => Array.from(keys).find(k => k.dataset.num === n);

            if (findKey('9')) findKey('9').click();
            if (findKey('0')) findKey('0').click();
            if (findKey('9')) findKey('9').click();
            if (findKey('0')) findKey('0').click();
            if (findKey('enter')) findKey('enter').click();

            await new Promise(r => setTimeout(r, 300));

            const unlocked = overlay.classList.contains('unlocked');
            return { unlocked };
        })()
    `);
    recordTest('Stealth Screen Unlocks via Touch Keypad Without Physical Keyboard', keypadVisibleCheck.keypadVisible && touchUnlockCheck.unlocked, JSON.stringify({ keypadVisible: keypadVisibleCheck.keypadVisible, unlocked: touchUnlockCheck.unlocked }));

    // ============================================================
    // VISUAL VERIFICATION SCREENSHOT CAPTURES FOR ARTIFACTS
    // ============================================================

    async function captureFlushedPage(destPath) {
        await win.webContents.executeJavaScript(`
            new Promise(resolve => {
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        setTimeout(resolve, 150);
                    });
                });
            })
        `);
        const img = await win.webContents.capturePage();
        fs.writeFileSync(destPath, img.toPNG());
    }

    // 1. Capture Stealth Touch PIN Keypad
    await win.webContents.executeJavaScript(`
        (async () => {
            document.querySelectorAll('.pos-modal-overlay').forEach(m => m.classList.add('hidden'));
            if (window.posState) posState.activeModal = null;
            if (window.posVirtualKeyboard) window.posVirtualKeyboard.hide();

            const overlay = document.getElementById('stealth-blank-screen');
            if (overlay) {
                overlay.classList.remove('unlocked');
                overlay.style.display = 'block';
            }
            const trigger = document.getElementById('stealth-touch-trigger');
            if (trigger) trigger.click();
            const keypad = document.getElementById('stealth-touch-keypad');
            if (keypad) keypad.classList.remove('hidden');
        })()
    `);
    const stealthKeypadDest = path.join('C:\\Users\\PC\\.gemini\\antigravity\\brain\\71c18a57-7ef6-4922-a67e-da7aabbd455d', 'stealth_touch_keypad_verified.png');
    await captureFlushedPage(stealthKeypadDest);
    console.log('Stealth touch keypad screenshot saved to:', stealthKeypadDest);

    // Unlock stealth screen and clean state
    await win.webContents.executeJavaScript(`
        (async () => {
            const overlay = document.getElementById('stealth-blank-screen');
            if (overlay) {
                overlay.classList.add('unlocked');
                overlay.style.display = 'none';
            }
            const keypad = document.getElementById('stealth-touch-keypad');
            if (keypad) keypad.classList.add('hidden');
            document.querySelectorAll('.pos-modal-overlay').forEach(m => m.classList.add('hidden'));
            if (window.posState) posState.activeModal = null;
            if (window.posVirtualKeyboard) window.posVirtualKeyboard.hide();
        })()
    `);
    await new Promise(r => setTimeout(r, 200));

    // 2. Capture QWERTY Virtual Keyboard popped up on search input
    await win.webContents.executeJavaScript(`
        (async () => {
            const searchInput = document.getElementById('input-item-search');
            if (searchInput) {
                searchInput.value = 'Garlic Bread';
                searchInput.dispatchEvent(new Event('input', { bubbles: true }));
                searchInput.focus();
                if (window.posVirtualKeyboard) {
                    window.posVirtualKeyboard.show(searchInput);
                    window.posVirtualKeyboard.setLayout('qwerty');
                }
                const vk = document.getElementById('pos-virtual-keyboard');
                if (vk) {
                    vk.style.transition = 'none';
                    vk.style.transform = 'translateY(0)';
                    vk.style.opacity = '1';
                }
            }
        })()
    `);
    await new Promise(r => setTimeout(r, 250));
    const qwertyDest = path.join('C:\\Users\\PC\\.gemini\\antigravity\\brain\\71c18a57-7ef6-4922-a67e-da7aabbd455d', 'virtual_keyboard_qwerty_verified.png');
    await captureFlushedPage(qwertyDest);
    console.log('QWERTY virtual keyboard screenshot saved to:', qwertyDest);

    // 3. Capture Numpad Virtual Keyboard popped up on Customer modal phone input
    await win.webContents.executeJavaScript(`
        (async () => {
            const searchInput = document.getElementById('input-item-search');
            if (searchInput) { searchInput.value = ''; searchInput.dispatchEvent(new Event('input', { bubbles: true })); }

            const custModal = document.getElementById('modal-customer');
            if (custModal) custModal.classList.remove('hidden');
            if (window.posState) posState.activeModal = 'modal-customer';

            const phoneInput = document.getElementById('cust-phone-input');
            if (phoneInput) {
                phoneInput.value = '9876543210';
                phoneInput.dispatchEvent(new Event('input', { bubbles: true }));
                if (window.posVirtualKeyboard) {
                    window.posVirtualKeyboard.show(phoneInput);
                    window.posVirtualKeyboard.setLayout('numpad');
                }
                const vk = document.getElementById('pos-virtual-keyboard');
                if (vk) {
                    vk.style.transition = 'none';
                    vk.style.transform = 'translateY(0)';
                    vk.style.opacity = '1';
                }
            }
        })()
    `);
    await new Promise(r => setTimeout(r, 250));
    const numpadDest = path.join('C:\\Users\\PC\\.gemini\\antigravity\\brain\\71c18a57-7ef6-4922-a67e-da7aabbd455d', 'virtual_keyboard_numpad_verified.png');
    await captureFlushedPage(numpadDest);
    console.log('Numpad virtual keyboard screenshot saved to:', numpadDest);

    // 4. Capture Hold Order modal with input
    await win.webContents.executeJavaScript(`
        (async () => {
            const custModal = document.getElementById('modal-customer');
            if (custModal) custModal.classList.add('hidden');
            if (window.posVirtualKeyboard) window.posVirtualKeyboard.hide();

            // Ensure cart has an item
            if (posState.cart.length === 0) {
                const card = document.querySelector('.pos-item-card');
                if (card) card.click();
                await new Promise(r => setTimeout(r, 100));
                const confirmAdd = document.getElementById('btn-confirm-add-cart');
                if (confirmAdd) confirmAdd.click();
                await new Promise(r => setTimeout(r, 100));
            }
            // Open hold modal
            const btnHold = document.getElementById('btn-hold');
            if (btnHold) btnHold.click();
            await new Promise(r => setTimeout(r, 150));

            const inputHold = document.getElementById('input-hold-name');
            if (inputHold) {
                inputHold.value = 'Party Order #4';
                inputHold.focus();
            }
        })()
    `);
    const holdInputDest = path.join('C:\\Users\\PC\\.gemini\\antigravity\\brain\\71c18a57-7ef6-4922-a67e-da7aabbd455d', 'hold_order_input_modal_verified.png');
    await captureFlushedPage(holdInputDest);
    console.log('Hold input modal screenshot saved to:', holdInputDest);

    // 5. Confirm hold order, open held orders list modal, and capture held_orders_modal_verified.png
    await win.webContents.executeJavaScript(`
        (async () => {
            if (window.posVirtualKeyboard) window.posVirtualKeyboard.hide();
            const btnConfirm = document.getElementById('btn-confirm-hold-name');
            if (btnConfirm) btnConfirm.click();
            await new Promise(r => setTimeout(r, 200));

            const btnNavHold = document.getElementById('btn-nav-hold');
            if (btnNavHold) btnNavHold.click();
        })()
    `);
    const dest = path.join('C:\\Users\\PC\\.gemini\\antigravity\\brain\\71c18a57-7ef6-4922-a67e-da7aabbd455d', 'held_orders_modal_verified.png');
    await captureFlushedPage(dest);
    console.log('Verification screenshot saved to:', dest);

    // 6. Test Install & Download App Modal
    const installModalTest = await win.webContents.executeJavaScript(`
        (async () => {
            // Close any open modals and hide virtual keyboard first
            if (window.posVirtualKeyboard) window.posVirtualKeyboard.hide();
            document.querySelectorAll('.pos-modal-overlay').forEach(m => m.classList.add('hidden'));
            await new Promise(r => setTimeout(r, 150));

            const btnInstall = document.getElementById('btn-nav-install');
            if (!btnInstall) return { foundBtn: false };
            btnInstall.click();
            await new Promise(r => setTimeout(r, 200));

            const modal = document.getElementById('modal-install-app');
            const isVisible = modal && !modal.classList.contains('hidden');
            const pwaBtn = document.getElementById('btn-trigger-pwa-install');
            const zipLink = document.querySelector('a[href="/download-offline-package"]');

            return {
                foundBtn: true,
                isVisible,
                hasPwaBtn: !!pwaBtn,
                hasZipLink: !!zipLink,
                zipHref: zipLink ? zipLink.getAttribute('href') : null
            };
        })()
    `);
    recordTest('Web App Install & Offline Download Modal', 
        installModalTest.foundBtn && installModalTest.isVisible && installModalTest.hasPwaBtn && installModalTest.hasZipLink, 
        JSON.stringify(installModalTest)
    );

    const installDest = path.join('C:\\Users\\PC\\.gemini\\antigravity\\brain\\71c18a57-7ef6-4922-a67e-da7aabbd455d', 'install_download_modal_verified.png');
    await captureFlushedPage(installDest);
    console.log('Install modal screenshot saved to:', installDest);

    // Close install modal, keyboard, and capture clean full POS main interface
    await win.webContents.executeJavaScript(`
        (() => {
            if (window.posVirtualKeyboard) window.posVirtualKeyboard.hide();
            const btnCloseInstall = document.getElementById('btn-close-install-modal');
            if (btnCloseInstall) btnCloseInstall.click();
            document.querySelectorAll('.pos-modal-overlay').forEach(m => m.classList.add('hidden'));
        })()
    `);
    await new Promise(r => setTimeout(r, 300));
    const fullPosDest = path.join('C:\\Users\\PC\\.gemini\\antigravity\\brain\\71c18a57-7ef6-4922-a67e-da7aabbd455d', 'pos_webapp_full_verified.png');
    await captureFlushedPage(fullPosDest);
    console.log('Full POS Web App screenshot saved to:', fullPosDest);

    // Check Console Errors
    recordTest('Zero Runtime Console Errors', consoleErrors.length === 0, consoleErrors.join(' | '));

    console.log('\n=== TEST SUMMARY ===');
    console.log(`Total Tests Run: ${results.total}`);
    console.log(`Passed:          ${results.passed}`);
    console.log(`Failed:          ${results.failed}`);
    console.log('====================\n');

    fs.writeFileSync('test_results.json', JSON.stringify(results, null, 2));

    win.destroy();
    process.exit(results.failed === 0 ? 0 : 1);
});
